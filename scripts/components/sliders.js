import { addHoverEvent } from "../src/hoverEvents.js";
import { addStyle, addTemporaryListener } from "../src/main.js";
import { setPersistedState } from "../src/navigation.js";
import { animate, clamp } from "../src/utils.js";
import { uncapEverything } from "./cappedInputElement.js";
import { AppletInputControl, appletControlEasing } from "./inputElement.js";

const thumbWidth = 24;

export class Slider
{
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
	snapThreshhold = 3;

	precision;
	exponentialMode;
	integerMode;
	percentMode;

	#currentlyDragging = false;
	#dragOffset;

	onDrag;
	onRelease;

	// Used as a target when teleporting the thumb.
	#requestedProportion;
	#thumbAnimationTime = 130;
	#currentlyAnimatingThumb = false;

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
		percentMode = false,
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
		this.percentMode = percentMode;

		this.value = value;
		this.min = min;
		this.max = max;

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
		
		// this.updateDisplayValue();

		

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

		this.thumbElement.addEventListener("pointerdown", (e) =>
		{
			this.onGrab();
			
			const currentLeft = parseFloat(getComputedStyle(this.thumbElement).left) || 0;
			this.#dragOffset = e.clientX - this.#trackRect.left - currentLeft;
		});

		this.containerElement.addEventListener("pointerdown", (e) =>
		{
			if (e.composedPath().includes(this.thumbElement))
			{
				return;
			}
			
			this.onGrab();

			this.#dragOffset = 14.5;

			const x = e.clientX - this.#trackRect.left - this.#dragOffset;
			const clampedX = clamp(x, 0, this.#maxThumbLeft);

			const proportion = clampedX / this.#maxThumbLeft;

			this.animateThumbToProportion(proportion);
		});

		addTemporaryListener({
			object: document.documentElement,
			event: "touchend",
			callback: this.onEndDrag.bind(this)
		});
		addTemporaryListener({
			object: document.documentElement,
			event: "mouseup",
			callback: this.onEndDrag.bind(this)
		});

		addTemporaryListener({
			object: document.documentElement,
			event: "mousemove",
			callback: (e) =>
			{
				if (this.#currentlyDragging)
				{
					e.preventDefault();
					
					const x = e.clientX - this.#trackRect.left - this.#dragOffset;
					const clampedX = clamp(x, 0, this.#maxThumbLeft);
					
					const proportion = clampedX / this.#maxThumbLeft;

					this.setProportion(proportion);
				}
			},
			options: { passive: false }
		});

		addTemporaryListener({
			object: document.documentElement,
			event: "touchmove",
			callback: (e) =>
			{
				if (this.#currentlyDragging)
				{
					e.preventDefault();
					
					const x = e.clientX - this.#trackRect.left - this.#dragOffset;
					const clampedX = clamp(x, 0, this.#maxThumbLeft);

					const proportion = clampedX / this.#maxThumbLeft;

					this.setProportion(proportion);
				}
			},
			options: { passive: false }
		});

		this.addTickMarks();



		// setTimeout(() =>
		// {
		// 	if (this.persistState)
		// 	{
		// 		const value = new URLSearchParams(window.location.search).get(this.element.id);
				
		// 		if (value)
		// 		{
		// 			this.setValue(parseFloat(decodeURIComponent(value)), true);
		// 		}

		// 		else
		// 		{
		// 			this.setValue(this.value);
		// 		}

		// 		addTemporaryParam(this.element.id);
		// 	}

		// 	else
		// 	{
		// 		this.setValue(this.value);
		// 	}

		// 	this.loadResolve();
		// }, 50);
	}



	setProportion(proportion, overrideAnimation = false)
	{
		if (this.#currentlyAnimatingThumb && !overrideAnimation)
		{
			this.#requestedProportion = proportion;
			return;
		}

		// Don't snap while animating the thumb.
		if (!this.#currentlyAnimatingThumb)
		{
			for (const [, tickProportion] of this.ticks)
			{
				const proportionToTick = Math.abs(tickProportion - proportion);
				const pixelsToTick = proportionToTick * this.#trackRect.width;
				console.log(pixelsToTick);

				if (pixelsToTick < this.snapThreshhold)
				{
					proportion = tickProportion;
					break;
				}
			}
		}

		this.#proportion = proportion;

		const left = this.#maxThumbLeft * this.#proportion;
		this.thumbElement.style.left = `${left}px`;
	}

	async animateThumbToProportion(proportion)
	{
		this.#requestedProportion = proportion;

		this.#currentlyAnimatingThumb = true;
		const startProportion = this.#proportion;

		await animate((t) =>
		{
			this.setProportion(
				this.#requestedProportion + (startProportion - this.#requestedProportion) * (1 - t),
				true
			);
		}, this.#thumbAnimationTime);

		this.#currentlyAnimatingThumb = false;

		// Ensure snapping happens at the end.
		this.setProportion(this.#proportion);
	}



	updateDisplayValue()
	{
		if (this.percentMode)
		{
			this.displayValue =  `${Math.round(this.value * 100)}%`;
			return;
		}

		if (this.integerMode)
		{
			this.displayValue = `${this.value}`;
			return;
		}

		this.displayValue = this.value.toFixed(this.precision);
	}



	addTickMarks()
	{
		const ticks = this.snapPoints.length
			? this.snapPoints
			: this.integerMode && this.max - this.min < 10
				? Array.from({ length: this.max - this.min + 1 }, (_, i) => this.min + i)
				: [];

		for (const tick of ticks)
		{
			const tickElement = document.createElement("div");
			tickElement.classList.add("slider-tick");

			const proportion = this.exponentialMode
				? (Math.log(tick) - this.logMin) / (this.logMax - this.logMin)
				: (tick - this.min) / (this.max - this.min);

			this.containerElement.appendChild(tickElement);

			this.ticks.push([tickElement, proportion]);
		}
	}

	onGrab()
	{
		this.#currentlyDragging = true;
		this.containerElement.classList.add("dragging");

		this.temporaryStyleElement = addStyle(`
			*
			{
				user-select: none;
				-webkit-user-select: none;
				cursor: grabbing;
			}
		`);

		for (const [tickElement, ] of this.ticks)
		{
			tickElement.style.top = "20.25px";
			tickElement.style.height = "10px";
		}
	}

	onReleaseThumb()
	{
		this.#currentlyDragging = false;
		this.#currentlyAnimatingThumb = false;
		this.containerElement.classList.remove("dragging");

		this.temporaryStyleElement.remove();

		for (const [tickElement, ] of this.ticks)
		{
			tickElement.style.top = "24px";
			tickElement.style.height = "2.5px";
		}
	}

	onEndDrag()
	{
		if (this.#currentlyDragging)
		{
			this.onReleaseThumb();

			this.updatePersistedState();
		}
	}

	onResize()
	{
		this.#trackRect = this.trackElement.getBoundingClientRect();
		this.#maxThumbLeft = this.#trackRect.width - thumbWidth - 2.5 * 2;
		this.#proportion = (this.value - this.min) / (this.max - this.min);

		this.setProportion(this.#proportion);



		const usableWidth = this.#trackRect.width - (thumbWidth + 5);

		for (const [tickElement, proportion] of this.ticks)
		{
			const left = proportion * usableWidth + (thumbWidth + 5) / 2 - 2.5 / 2;
			tickElement.style.left = `${left}px`;
		}
	}

	updatePersistedState()
	{
		if (this.persistState)
		{
			setPersistedState({ [this.element.id]: this.value });
		}
	}



	// Sets the value using a proportion between 0 and 1.
	setRawValue(newValue)
	{
		const oldValue = this.value;

		this.value = this.exponentialMode
			? Math.exp(parseFloat(this.logMin + newValue * (this.logMax - this.logMin)))
			: parseFloat(this.min + newValue * (this.max - this.min));

		for (let i = 0; i < this.snapPoints.length; i++)
		{
			const snapPointProportion = this.exponentialMode
				? (Math.log(this.snapPoints[i]) - this.logMin) / (this.logMax - this.logMin)
				: (this.snapPoints[i] - this.min) / (this.max - this.min);

			const distanceToSnapPoint = Math.abs(snapPointProportion - newValue);

			if (distanceToSnapPoint < this.snapProportionThreshhold)
			{
				this.value = this.snapPoints[i];
				break;
			}
		}

		this.value = this.integerMode
			? Math.round(this.value)
			: this.value;

		this.updateDisplayValue();

		this.valueElement.textContent = this.displayValue;

		this.value = parseFloat(this.value);
		
		this.setValue(this.value, oldValue !== this.value);
	}

	setValue(newValue, callOnInput = false, updateValueElement = true)
	{
		this.value = newValue;

		if (isNaN(this.value))
		{
			this.value = this.defaultValue;
		}

		if (this.value >= this.max && !uncapEverything)
		{
			this.value = this.max;
		}

		else if (this.value <= this.min && !uncapEverything)
		{
			this.value = this.min;
		}

		else
		{
			this.capClassElement.classList.remove("capped-input-max");
			this.capClassElement.classList.remove("capped-input-min");
		}

		const sliderProportion = this.exponentialMode
			? (Math.log(this.value) - this.logMin) / (this.logMax - this.logMin)
			: (this.value - this.min) / (this.max - this.min);

		const clampedSliderProportion = clamp(sliderProportion, 0, 1);

		void(this.trackElement.offsetWidth);

		const trackRect = this.trackElement.getBoundingClientRect();
		const maxX = trackRect.width - thumbWidth - 2.5 * 2;
		this.element.style.left = `${clampedSliderProportion * maxX}px`;

		this.updateDisplayValue();

		
		
		if (updateValueElement)
		{
			this.valueElement.textContent = this.displayValue;
		}

		if (callOnInput)
		{
			this.onInput();
		}
	}

	setBounds({
		min = this.min,
		max = this.max,
		callOnInput = false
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

	#expandedSliderWidth;

	focusValueOnTouch = true;

	constructor({
		element,
		name,
		value,
		min,
		max,
		snapPoints = [],
		exponential = false,
		integer = false,
		percent = false,
		persistState = true,
		onInput = () => {}
	}) {
		super({
			element,
			name,
			value,
			appletControlElement: element,
			onInput,
		});

		this.slider = new Slider({
			containerElement: this.appletControlElement.querySelector(".slider-container"),
			trackElement: this.appletControlElement.querySelector(".slider-track"),
			thumbElement: this.appletControlElement.querySelector(".slider-thumb"),
			min,
			max,
			value,
			exponentialMode: exponential,
			integerMode: integer,
			percentMode: percent,
			snapPoints,
		});
	}

	resetToExpandedState()
	{
		Object.assign(this.slider.containerElement.style, {
			width: "100%",
			marginLeft: "8px",
			marginRight: "8px",
			display: "block",
			transform: "translateX(0)",
		});

		this.#expandedSliderWidth = this.slider.containerElement.getBoundingClientRect().width;

		this.slider.onResize();
	}

	async onExpand(animationTime, nameValueElementDistance)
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
			{ transform: `translateX(${nameValueElementDistance}px)`, opacity: 0 },
			{ transform: "translateX(0)", opacity: 1 }
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		await showSliderAnimation.finished;

		showSliderAnimation.cancel();

		// Make it resizable again.
		Object.assign(this.slider.containerElement.style, {
			width: "100%",
			flexShrink: 1,
		});
	}

	beforeContract()
	{
		this.#expandedSliderWidth = this.slider.containerElement.getBoundingClientRect().width;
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
	}

	async onContract(animationTime, nameValueElementDistance)
	{
		Object.assign(this.slider.containerElement.style, {
			width: `${this.#expandedSliderWidth}px`,
			marginLeft: "8px",
			marginRight: "8px",
			transform: "translateX(0)",
			flexShrink: 0,
		});

		const hideSliderAnimation = this.slider.containerElement.animate([
			{ transform: "translateX(0)", opacity: 1 },
			{ transform: `translateX(${nameValueElementDistance}px)`, opacity: 0 },
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		await hideSliderAnimation.finished;

		hideSliderAnimation.cancel();

		// Make it gone.
		Object.assign(this.slider.containerElement.style, {
			width: "0",
			margin: "0",
			display: "none",
			transform: "translateX(0)",
			flexShrink: 1,
		});
	}
}