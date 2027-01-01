import { addHoverEvent, addHoverEventWithScale } from "../src/hoverEvents.js";
import { addStyle, addTemporaryListener, pageElement } from "../src/main.js";
import { setPersistedState } from "../src/navigation.js";
import { siteSettings } from "../src/settings.js";
import { animate, clamp, viewTransition } from "../src/utils.js";
import { AppletInputControl, appletControlEasing } from "./appletControl.js";

const thumbWidth = 24;
const maxIntegerRangeForForcedSnapping = 20;

let uncapInputs = false;
let uncapModalContainer = false;

export class Slider
{
	appletControlId;

	#proportion;
	value;
	min;
	max;

	containerElement;
	trackElement;
	thumbElement;

	// Each element is of the form [element, proportion]
	ticks = [];

	#trackRect;
	#maxThumbLeft;

	snapPoints;
	snapThreshold = 4;

	precision;
	exponentialMode;
	integerMode;

	#currentlyDragging = false;
	#dragOffset;

	onDrag;
	onRelease;

	// Used as a target when teleporting the thumb.
	#requestedProportion;
	#thumbAnimationTime = 130;
	#currentlyAnimatingThumb = false;
	#doneAnimatingThumb = Promise.resolve();

	constructor({
		containerElement,
		thumbElement,
		trackElement,
		value,
		min,
		max,
		snapPoints = [],
		exponentialMode = false,
		integerMode = false,
		onDrag = () => {},
		onRelease = () => {}
	}) {
		this.containerElement = containerElement;
		this.thumbElement = thumbElement;
		this.trackElement = trackElement;

		if (!this.containerElement || !this.trackElement || !this.thumbElement)
		{
			throw new Error("Cannot find slider elements");
		}



		this.exponentialMode = exponentialMode;
		this.integerMode = integerMode;

		this.value = value;
		this.min = min;
		this.max = max;

		if (this.integerMode && this.max - this.min < maxIntegerRangeForForcedSnapping)
		{
			this.snapThreshold = Infinity;
		}

		if (this.value < this.min || this.value > this.max)
		{
			throw new Error("Initial value out of range!");
		}

		this.logMin = Math.log(this.min);
		this.logMax = Math.log(this.max);

		if (this.exponentialMode && (this.logMin === -Infinity || this.logMax === -Infinity))
		{
			throw new Error("Invalid bounds on an exponential slider!");
		}

		this.snapPoints = snapPoints;

		this.onDrag = onDrag;
		this.onRelease = onRelease;

		// The number of decimal places to round to to get 4 significant figures.
		this.precision = Math.max(
			0,
			3 - Math.floor(
				Math.log10(this.max - this.min)
			)
		);

		this.value = this.integerMode
			? Math.round(this.value)
			: this.value;

		

		addHoverEvent({
			element: this.thumbElement,
			scale: 1,
		});

		addTemporaryListener({
			object: window,
			event: "resize",
			callback: () => this.onResize()
		});

		this.onResize();

		this.containerElement.addEventListener("pointerdown", (e) =>
		{
			this.onGrab();

			this.#dragOffset = 14.5;

			const x = e.clientX - this.#trackRect.left - this.#dragOffset;
			const clampedX = clamp(x, 0, this.#maxThumbLeft);

			const proportion = clampedX / this.#maxThumbLeft;

			this.animateThumbToProportion(proportion);
		});

		addTemporaryListener({
			object: document.documentElement,
			event: "pointerup",
			callback: this.onEndDrag.bind(this)
		});

		addTemporaryListener({
			object: document.documentElement,
			event: "pointermove",
			callback: (e) =>
			{
				if (this.#currentlyDragging)
				{
					e.preventDefault();
					
					const x = e.clientX - this.#trackRect.left - this.#dragOffset;
					const clampedX = clamp(x, 0, this.#maxThumbLeft);
					
					const proportion = clampedX / this.#maxThumbLeft;

					this.setProportion({ proportion });
				}
			},
			options: { passive: false }
		});

		this.addTickMarks();
	}



	setProportion({
		proportion,
		overrideAnimation = false,
		doSnapping = true
	}) {
		const lastProportion = this.#proportion;

		if (this.#currentlyAnimatingThumb && !overrideAnimation)
		{
			this.#requestedProportion = proportion;
			return;
		}

		if (doSnapping || this.integerMode)
		{
			let minDistance = Infinity;
			let minProportion = undefined;

			for (const [, tickProportion] of this.ticks)
			{
				const proportionToTick = Math.abs(tickProportion - proportion);
				const pixelsToTick = proportionToTick * this.#trackRect.width;

				if (pixelsToTick < minDistance)
				{
					minProportion = tickProportion;
					minDistance = pixelsToTick;
				}
			}

			if (minDistance < this.snapThreshold)
			{
				proportion = minProportion;
			}
		}

		this.#proportion = proportion;

		this.value = this.exponentialMode
			? Math.exp(parseFloat(this.logMin + this.#proportion * (this.logMax - this.logMin)))
			: parseFloat(this.min + this.#proportion * (this.max - this.min));

		this.value = this.integerMode
			? Math.round(this.value)
			: this.value;

		const left = this.#maxThumbLeft * clamp(this.#proportion, 0, 1);
		this.thumbElement.style.left = `${left}px`;

		if (this.#proportion !== lastProportion)
		{
			this.onDrag();
		}
	}

	async animateThumbToProportion(proportion)
	{
		this.#requestedProportion = proportion;

		this.#currentlyAnimatingThumb = true;

		let resolve;
		this.#doneAnimatingThumb = new Promise(r => resolve = r);

		const startProportion = this.#proportion;

		await animate((t) =>
		{
			this.setProportion({
				proportion: this.#requestedProportion
					+ (startProportion - this.#requestedProportion) * (1 - t),
				overrideAnimation: true,
				// Don't snap while animating the thumb.
				doSnapping: false,
			});
		}, this.#thumbAnimationTime);

		this.#currentlyAnimatingThumb = false;
		resolve();

		// Ensure snapping happens at the end.
		this.setProportion({ proportion: this.#proportion });
	}



	addTickMarks()
	{
		for (const tick of this.snapPoints)
		{
			const tickElement = document.createElement("div");
			tickElement.classList.add("slider-tick");

			const proportion = this.exponentialMode
				? (Math.log(tick) - this.logMin) / (this.logMax - this.logMin)
				: (tick - this.min) / (this.max - this.min);

			this.containerElement.appendChild(tickElement);

			this.ticks.push([tickElement, proportion]);
		}

		if (this.integerMode && this.max - this.min < maxIntegerRangeForForcedSnapping)
		{
			for (let tick = this.min; tick <= this.max; tick++)
			{
				const proportion = this.exponentialMode
					? (Math.log(tick) - this.logMin) / (this.logMax - this.logMin)
					: (tick - this.min) / (this.max - this.min);

				this.ticks.push([undefined, proportion]);
			}
		}
	}

	onGrab()
	{
		this.#currentlyDragging = true;
		this.containerElement.classList.add("dragging");

		if (!this.temporaryStyleElement)
		{
			this.temporaryStyleElement = addStyle(`
				*
				{
					user-select: none;
					-webkit-user-select: none;
					cursor: grabbing;
				}
			`);
		}
	}

	onReleaseThumb()
	{
		this.#currentlyDragging = false;
		this.#currentlyAnimatingThumb = false;
		this.containerElement.classList.remove("dragging");

		if (this.temporaryStyleElement)
		{
			this.temporaryStyleElement.remove();
			this.temporaryStyleElement = undefined;
		}
	}

	async onEndDrag()
	{
		if (this.#currentlyDragging)
		{
			await this.#doneAnimatingThumb;
			
			this.onReleaseThumb();

			this.onRelease();
		}
	}

	updateProportion()
	{
		// Values <= 0 have no logarithm, so put the thumb at the far left.
		this.#proportion = this.exponentialMode
			? (Math.log(Math.max(this.value, 0)) - this.logMin) / (this.logMax - this.logMin)
			: (this.value - this.min) / (this.max - this.min);

		const left = this.#maxThumbLeft * clamp(this.#proportion, 0, 1);
		this.thumbElement.style.left = `${left}px`;
	}

	onResize()
	{
		this.#trackRect = this.trackElement.getBoundingClientRect();
		this.#maxThumbLeft = this.#trackRect.width - thumbWidth - 2.5 * 2;

		this.updateProportion();



		const usableWidth = this.#trackRect.width - (thumbWidth + 5);

		for (const [tickElement, proportion] of this.ticks)
		{
			const left = proportion * usableWidth + (thumbWidth + 5) / 2 - 2.5 / 2;

			if (tickElement)
			{
				tickElement.style.left = `${left}px`;
			}
		}
	}



	setBounds({
		_min = this.min,
		_max = this.max,
		_callOnInput = false
	}) {
		// if (min > max)
		// {
		// 	throw new Error(`Minimum slider value of ${min} is larger than maximum of ${max}!`);
		// }

		// this.min = min;
		// this.max = max;

		// this.logMin = Math.log(this.min);
		// this.logMax = Math.log(this.max);

		// this.precision = Math.max(
		// 	0,
		// 	3 - Math.floor(
		// 		Math.log10(this.max - this.min)
		// 	)
		// );

		// this.setValue(clamp(this.value, this.min, this.max), callOnInput);

		throw new Error("unimplemented!");
	}
}



export class NumberInput extends AppletInputControl
{
	slider;

	#attemptedOutOfBoundsValue = undefined;

	#sliderPadding;
	#expandedSliderWidth;
	#nameValueElementDistance;
	#nameValueElementLeft;

	constructor({
		element,
		name,
		value,
		min,
		max,
		snapPoints = [],
		exponential = false,
		integer = false,
		persistState = true,
		onInput = () => {},
		onConfirm = () => {}
	}) {
		super({
			element,
			name,
			value,
			appletControlElement: element,
			persistState,
			onInput,
			onConfirm
		});
		
		this.slider = new Slider({
			appletControlId: this.id,
			containerElement: this.appletControlElement.querySelector(".slider-container"),
			trackElement: this.appletControlElement.querySelector(".slider-track"),
			thumbElement: this.appletControlElement.querySelector(".slider-thumb"),
			min,
			max,
			value,
			exponentialMode: exponential,
			integerMode: integer,
			snapPoints,
			onDrag: () => this.onDragSlider(),
			onRelease: () => this.onReleaseSlider()
		});

		this.valueElement.setAttribute(
			"inputmode",
			this.slider.integerMode ? "numeric" : "decimal"
		);

		this.valueElement.setAttribute("name", this.name);

		

		this.loadInitialValue(parseFloat);

		this.#attemptedOutOfBoundsValue = this.value;
	}

	// Keeps the name wrapped as it is when contracted, and makes the slider give up space instead.
	#lockNameWidth()
	{
		this.#unlockNameWidth();

		// Ignores potential hover scale.
		this.nameElement.style.width = getComputedStyle(this.nameElement).width;
		this.nameValueElement.style.flexShrink = 0;
	}

	#unlockNameWidth()
	{
		this.nameElement.style.width = "";
		this.nameValueElement.style.flexShrink = "";
	}

	beforeExpand()
	{
		this.#lockNameWidth();
	}

	afterContract()
	{
		this.#unlockNameWidth();
	}

	onDragSlider()
	{
		this.#attemptedOutOfBoundsValue = this.slider.value;

		this.setValue({
			value: this.slider.value,
			updateSlider: false
		});
	}

	async onReleaseSlider()
	{
		await this.attemptConfirm();
	}

	updateValueElement()
	{
		if (this.slider.integerMode)
		{
			this.valueElement.value = `${this.value}`;
		}

		else
		{
			this.valueElement.value = this.value.toFixed(this.slider.precision);
		}

		this.setValueElementFontSize();
	}

	
	beforeEditValueElement(e)
	{
		const allowed = this.slider.integerMode
			? /^-?[0-9]*$/
			: /^-?[0-9]*(\.[0-9]*)?$/;

		const text = e.data ?? e.dataTransfer?.getData("text/plain");

		// Deleting from a valid value always leaves a valid value.
		if (!text)
		{
			return;
		}

		const next = this.valueElement.value.slice(0, this.valueElement.selectionStart)
			+ text
			+ this.valueElement.value.slice(this.valueElement.selectionEnd);

		if (!allowed.test(next))
		{
			e.preventDefault();
		}
	}

	setValueElementFontSize()
	{
		const valueElementMinWidth = 25;
		const valueElementMaxWidth = 100;

		// 8px due to 4px of horizontal padding, plus 2 for the extra amount we give for the cursor
		// on iOS.
		const valueElementExtraWidth = 10;

		this.valueElement.style.fontSize = "100%";
		this.valueElement.style.minWidth = "";
		this.valueElement.style.width = `calc(${this.valueElement.value.length}ch + 2px)`;

		const valueElementTextRequestedWidth = this.valueElement.getBoundingClientRect().width
			- valueElementExtraWidth;

		const valueElementTextPercentage = 100 * Math.min(
			(valueElementMaxWidth - valueElementExtraWidth) / valueElementTextRequestedWidth,
			1
		);

		this.valueElement.style.fontSize = `${valueElementTextPercentage}%`;
		this.valueElement.style.minWidth = `${valueElementMinWidth - valueElementExtraWidth}px`;
	}

	onEditValueElement()
	{
		this.setValueElementFontSize();

		this.#attemptedOutOfBoundsValue = parseFloat(this.valueElement.value || this.defaultValue);

		this.setValue({
			value: this.#attemptedOutOfBoundsValue,
			callOnInput: true,
			updateValueElement: false,
		});
	}



	setValue({
		value,
		callOnInput = true,
		updateValueElement = true,
		updateSlider = true
	}) {
		this.value = value;

		if (isNaN(this.value))
		{
			this.value = this.defaultValue;
		}

		if (!uncapInputs)
		{
			this.value = clamp(this.value, this.slider.min, this.slider.max);
		}

		if (updateSlider)
		{
			this.slider.value = this.value;
			this.slider.updateProportion();
			this.value = this.slider.value;
		}
		
		if (updateValueElement)
		{
			this.updateValueElement();
		}

		if (callOnInput)
		{
			requestAnimationFrame(timestamp => this.#callOnInput(timestamp));
		}
	}

	#lastOnInputTimestamp;
	#callOnInput(timestamp)
	{
		if (timestamp === this.#lastOnInputTimestamp)
		{
			return;
		}

		this.#lastOnInputTimestamp = timestamp;

		this.onInput();
	}



	resetToExpandedState({
		expandedAppletControlLeft,
		nameValueElementInitialLeft
	}) {
		Object.assign(this.slider.containerElement.style, {
			width: "100%",
			marginLeft: "4px",
			marginRight: "8px",
			display: "block",
			transform: "translateX(0)",
		});

		const appletControlRect = this.appletControlElement.getBoundingClientRect();

		// Remove the border and the slider track's heights.
		this.#sliderPadding = `${(appletControlRect.height - 4 - 2.5) / 2}px`;

		// CSS variables can't be set with Object.assign.
		this.slider.containerElement.style.setProperty("--slider-padding", this.#sliderPadding);

		this.#expandedSliderWidth = this.slider.containerElement.getBoundingClientRect().width;

		const nameValueElementFinalLeft = this.nameValueElement.getBoundingClientRect().left
			- expandedAppletControlLeft;

		this.#nameValueElementDistance = nameValueElementInitialLeft - nameValueElementFinalLeft;

		this.slider.onResize();
	}

	async onExpand(animationTime)
	{
		Object.assign(this.slider.containerElement.style, {
			// We explicitly *don't* animate width here, since it should start at full width and be
			// progressively revealed.
			width: `${this.#expandedSliderWidth}px`,
			// This ensures the whole width is present, so it appears to be revealed rather than
			// expanded.
			flexShrink: 0,
			opacity: 1,
		});

		// The nameValueElementDistance transform is because this
		// whole thing is expanded with absolute positioning and transforms, and the initial
		// transform on the name-value element is nameValueElementDistance.
		const showSliderAnimation = this.slider.containerElement.animate([
			{ "left": `${this.#nameValueElementDistance}px`, "opacity": 0,  "--slider-padding": "0px" },
			{ "left": "0", "opacity": 1, "--slider-padding": this.#sliderPadding }
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		const moveNameValueElementAnimation = this.nameValueElement.animate([
			{ left: `${this.#nameValueElementDistance}px` },
			{ left: "0" }
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		await Promise.all([
			showSliderAnimation.finished,
			moveNameValueElementAnimation.finished
		]);

		showSliderAnimation.cancel();
		moveNameValueElementAnimation.cancel();

		// Make it resizable again.
		Object.assign(this.slider.containerElement.style, {
			width: "100%",
			flexShrink: 1,
		});
	}

	beforeContract()
	{
		this.#expandedSliderWidth = this.slider.containerElement.getBoundingClientRect().width;
		
		const appletControlRect = this.appletControlElement.getBoundingClientRect();
		this.#nameValueElementLeft = this.nameValueElement.getBoundingClientRect().left
			- appletControlRect.left;

		this.setValue({
			value: this.value,
			callOnInput: false,
			updateValueElement: true,
		});
	}

	resetToContractedState()
	{
		// We need to make the element disappear here so the measurements taken are correct.
		Object.assign(this.slider.containerElement.style, {
			width: "0",
			margin: "0",
			transform: "translateX(0)",
			flexShrink: 1,
		});

		// The padding would otherwise stretch the grid rows and throw off the measurements.
		this.slider.containerElement.style.setProperty("--slider-padding", "0px");

		// The contracted width may have changed if the window was resized while expanded.
		this.#lockNameWidth();

		const appletControlFinalRect = this.appletControlElement.getBoundingClientRect();

		const nameValueElementFinalLeft = this.nameValueElement.getBoundingClientRect().left
			- appletControlFinalRect.left;

		this.#nameValueElementDistance = nameValueElementFinalLeft - this.#nameValueElementLeft;
	}

	async onContract(animationTime)
	{
		if (this.persistState)
		{
			if (this.slider.value !== this.defaultValue)
			{
				setPersistedState({ [this.id]: this.slider.value });
			}

			else
			{
				setPersistedState({ [this.id]: undefined });
			}
		}
		
		Object.assign(this.slider.containerElement.style, {
			width: `${this.#expandedSliderWidth}px`,
			marginLeft: "4px",
			marginRight: "8px",
			transform: "translateX(0)",
			flexShrink: 0,
		});

		const hideSliderAnimation = this.slider.containerElement.animate([
			{ "left": "0", "opacity": 1, "--slider-padding": this.#sliderPadding },
			{ "left": `${this.#nameValueElementDistance}px`, "opacity": 0, "--slider-padding": "0px" },
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		const moveNameValueElementAnimation = this.nameValueElement.animate([
			{ left: "0" },
			{ left: `${this.#nameValueElementDistance}px` }
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		await Promise.all([
			hideSliderAnimation.finished,
			moveNameValueElementAnimation.finished
		]);

		hideSliderAnimation.cancel();
		moveNameValueElementAnimation.cancel();

		// Make it gone.
		Object.assign(this.slider.containerElement.style, {
			width: "0",
			margin: "0",
			display: "none",
			transform: "translateX(0)",
			flexShrink: 1,
		});
	}

	onResize()
	{
		// If we don't zero this out beforehand, the slider will keep the control from shrinking to
		// its natural height.
		this.slider.containerElement.style.setProperty("--slider-padding", "0px");

		super.onResize();

		const appletControlRect = this.appletControlElement.getBoundingClientRect();

		this.#sliderPadding = `${(appletControlRect.height - 4 - 2.5) / 2}px`;

		this.slider.containerElement.style.setProperty("--slider-padding", this.#sliderPadding);

		this.slider.onResize();



		if (uncapModalContainer)
		{
			const rect = this.appletControlParentElement.element.getBoundingClientRect();

			const width = Math.max(rect.width, 500);
			const leftAdjust = (width - rect.width) / 2;

			uncapModalContainer.style.top = `${window.scrollY + rect.top}px`;
			uncapModalContainer.style.left = `${rect.left - leftAdjust}px`;
			uncapModalContainer.style.width = `${width}px`;
			uncapModalContainer.style.height = `${rect.height}px`;
		}
	}

	async attemptConfirm()
	{
		this.attemptingConfirm = true;

		if (this.#attemptedOutOfBoundsValue !== this.value)
		{
			await this.showUncapModal();

			if (uncapInputs)
			{
				this.setValue({
					value: this.#attemptedOutOfBoundsValue,
					callOnInput: true,
					updateValueElement: true,
				});
			}
		}

		this.onConfirm();

		this.attemptingConfirm = false;
	}

	async showUncapModal()
	{
		let resolve;
		const promise = new Promise(r => resolve = r);

		if (uncapModalContainer)
		{
			return Promise.resolve();
		}

		uncapModalContainer = document.createElement("div");
		uncapModalContainer.classList.add("uncap-modal-container");

		const rect = this.appletControlParentElement.element.getBoundingClientRect();

		const width = Math.max(rect.width, 500);
		const leftAdjust = (width - rect.width) / 2;

		uncapModalContainer.style.top = `${window.scrollY + rect.top}px`;
		uncapModalContainer.style.left = `${rect.left - leftAdjust}px`;
		uncapModalContainer.style.width = `${width}px`;
		uncapModalContainer.style.height = `${rect.height}px`;

		pageElement.appendChild(uncapModalContainer);

		uncapModalContainer.innerHTML = /* html */`
			<div class="uncap-modal">
				<p class="body-text" style="margin-top: -6px; width: calc(100% - 32px); padding-top: 14px; padding-bottom: 4px">That value is outside the slider range; it may take a long time to compute, cause substantial lag, or crash the tab or entire browser. Do you want to disable all slider caps until the next time you reload the page?</p>

				<div class="applet-controls">
					<div class="applet-input-control applet-button"><div class="name-value"><div class="applet-input-control-name">Cancel</div></div></div>

					<div class="applet-input-control applet-button"><div class="name-value"><div class="applet-input-control-name">Disable Caps</div></div></div>
				</div>
			</div>
		`;

		uncapModalContainer.scrollIntoView();

		if (siteSettings.reduceMotion)
		{
			uncapModalContainer.style.opacity = 0;

			await viewTransition(() =>
			{
				uncapModalContainer.style.opacity = 1;
			}, 250);
		}

		else
		{
			const animation = uncapModalContainer.animate([
				{ opacity: 0, scale: 0.95 },
				{ opacity: 1, scale: 1 }
			], { duration: 125, easing: appletControlEasing, fill: "forwards" });

			await animation.finished;

			animation.cancel();
		}

		const buttons = uncapModalContainer.querySelectorAll(".applet-button");
		const cancelButton = buttons[0];
		const confirmButton = buttons[1];

		addHoverEventWithScale({
			element: cancelButton,
			scale: 1.05,
			addBounceOnTouch: () => true,
		});

		addHoverEventWithScale({
			element: confirmButton,
			scale: 1.05,
			addBounceOnTouch: () => true,
		});

		const boundOnKeyDown = async (e) =>
		{
			if (e.key === "Escape")
			{
				closeModal();
			}
			
			else if (e.key === "Enter")
			{
				uncapInputs = true;
				closeModal();
			}
		};

		async function closeModal()
		{
			if (siteSettings.reduceMotion)
			{
				await viewTransition(() =>
				{
					uncapModalContainer.style.opacity = 0;
				}, 250);
			}

			else
			{
				const animation = uncapModalContainer.animate([
					{ opacity: 1, scale: 1 },
					{ opacity: 0, scale: 0.95 },
				], { duration: 125, easing: appletControlEasing, fill: "forwards" });

				await animation.finished;

				animation.cancel();
			}

			uncapModalContainer.remove();

			uncapModalContainer = undefined;

			document.documentElement.removeEventListener("keydown", boundOnKeyDown);

			resolve();
		}

		cancelButton.addEventListener("click", closeModal);
		confirmButton.addEventListener("click", () =>
		{
			uncapInputs = true;
			closeModal();
		});

		document.documentElement.addEventListener("keydown", boundOnKeyDown);

		return promise;
	}
}