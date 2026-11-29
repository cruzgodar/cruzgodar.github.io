import { addHoverEventWithScale } from "../src/hoverEvents.js";
import { addStyle, addTemporaryListener, addTemporaryParam } from "../src/main.js";
import { setPersistedState } from "../src/navigation.js";
import { clamp } from "../src/utils.js";
import { uncapEverything } from "./cappedInputElement.js";
import { AppletInputControl, appletControlEasing } from "./inputElement.js";

const thumbWidth = 24;

export class Slider
{
	value;
	min;
	max;

	trackElement;
	thumbElement;
	tickElements = [];

	snapPoints;
	snapProportionThreshhold;

	precision;
	exponentialMode;
	integerMode;
	percentMode;

	#currentlyDragging = false;
	#dragOffset;

	onDrag;
	onRelease;

	constructor({
		thumbElement,
		trackElement,
		value,
		min,
		max,
		snapProportionThreshhold = 0.02,
		snapPoints = [],
		exponentialMode = false,
		integerMode = false,
		percentMode = false,
		onDrag = () => {},
		onRelease = () => {}
	}) {
		this.thumbElement = thumbElement;
		this.trackElement = trackElement;

		this.exponentialMode = exponentialMode;
		this.integerMode = integerMode;
		this.percentMode = percentMode;

		this.value = value;
		this.min = min;
		this.max = max;

		this.snapPoints = snapPoints;
		this.snapProportionThreshhold = snapProportionThreshhold;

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

		this.updateDisplayValue();

		

		addHoverEventWithScale({
			element: this.thumbElement,
			scale: 1.1,
		});

		this.element.addEventListener("pointerdown", (e) =>
		{
			this.onGrabThumb();

			this.#dragOffset = e.clientX - this.element.getBoundingClientRect().left;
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
					
					const trackRect = this.trackElement.getBoundingClientRect();
					const x = e.clientX - trackRect.left - this.#dragOffset;
					const maxX = trackRect.width - thumbWidth - 2.5 * 2;
					const clampedX = clamp(x, 0, maxX);
					this.element.style.left = `${clampedX}px`;

					this.setRawValue(clampedX / maxX);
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
					
					const trackRect = this.trackElement.getBoundingClientRect();
					const x = e.touches[0].clientX - trackRect.left - this.#dragOffset;
					const maxX = trackRect.width - thumbWidth - 2.5 * 2;
					const clampedX = clamp(x, 0, maxX);
					this.element.style.left = `${clampedX}px`;

					this.setRawValue(clampedX / maxX);
				}
			},
			options: { passive: false }
		});

		this.addTickMarks();



		setTimeout(() =>
		{
			if (this.persistState)
			{
				const value = new URLSearchParams(window.location.search).get(this.element.id);
				
				if (value)
				{
					this.setValue(parseFloat(decodeURIComponent(value)), true);
				}

				else
				{
					this.setValue(this.value);
				}

				addTemporaryParam(this.element.id);
			}

			else
			{
				this.setValue(this.value);
			}

			this.loadResolve();
		}, 50);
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
		for (const tick of this.tickElements)
		{
			tick.remove();
		}

		const ticks = this.snapPoints.length
			? this.snapPoints
			: this.integerMode && this.max - this.min < 10
				? Array.from({ length: this.max - this.min + 1 }, (_, i) => this.min + i)
				: [];

		const trackRect = this.trackElement.getBoundingClientRect();
		const usableWidth = trackRect.width - (thumbWidth + 5);

		for (const tick of ticks)
		{
			const tickElement = document.createElement("div");
			tickElement.classList.add("slider-tick");

			const proportion = this.exponentialMode
				? (Math.log(tick) - this.logMin) / (this.logMax - this.logMin)
				: (tick - this.min) / (this.max - this.min);

			const left = proportion * usableWidth + (thumbWidth + 5) / 2 - 2.5 / 2;
			tickElement.style.left = `${left}px`;
			this.element.parentElement.appendChild(tickElement);

			this.tickElements.push(tickElement);
		}
	}

	onGrabThumb()
	{
		this.#currentlyDragging = true;

		this.temporaryStyleElement = addStyle(`
			*
			{
				user-select: none;
				-webkit-user-select: none;
				cursor: pointer;
			}
		`);

		for (const tickElement of this.tickElements)
		{
			tickElement.style.top = "-2.5px";
			tickElement.style.height = "7.5px";
		}
	}

	onReleaseThumb()
	{
		this.#currentlyDragging = false;

		this.temporaryStyleElement.remove();

		for (const tickElement of this.tickElements)
		{
			tickElement.style.top = "0px";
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
		if (min > max)
		{
			throw new Error(`Minimum slider value of ${min} is larger than maximum of ${max}!`);
		}

		this.min = min;
		this.max = max;

		this.logMin = Math.log(this.min);
		this.logMax = Math.log(this.max);

		this.precision = Math.max(
			0,
			3 - Math.floor(
				Math.log10(this.max - this.min)
			)
		);

		this.setValue(clamp(this.value, this.min, this.max), callOnInput);

		this.addTickMarks();
	}
}



export class NumberInput extends AppletInputControl
{
	sliderContainerElement;
	sliderTrackElement;
	sliderThumbElement;
	#expandedSliderWidth;

	focusValueOnTouch = true;

	constructor({
		element,
		name,
		value,
		min,
		max,
		snapThreshhold = 1 / 50,
		snapPoints = [],
		logarithmic = false,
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

		this.sliderContainerElement = this.appletControlElement.querySelector(".slider-container");
		this.sliderTrackElement = this.sliderContainerElement.querySelector(".slider-track");
		this.sliderThumbElement = this.sliderContainerElement.querySelector(".slider-thumb");

		if (!this.sliderContainerElement || !this.sliderTrackElement || !this.sliderThumbElement)
		{
			throw new Error("Cannot find slider elements");
		}
	}

	resetToExpandedState()
	{
		Object.assign(this.sliderContainerElement.style, {
			width: "100%",
			marginLeft: "8px",
			marginRight: "8px",
			display: "block",
			transform: "translateX(0)",
		});

		this.#expandedSliderWidth = this.sliderContainerElement.getBoundingClientRect().width;
	}

	async onExpand(animationTime, nameValueElementDistance)
	{
		Object.assign(this.sliderContainerElement.style, {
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
		const showSliderAnimation = this.sliderContainerElement.animate([
			{ transform: `translateX(${nameValueElementDistance}px)`, opacity: 0 },
			{ transform: "translateX(0)", opacity: 1 }
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		await showSliderAnimation.finished;

		showSliderAnimation.cancel();

		// Make it resizable again.
		Object.assign(this.sliderContainerElement.style, {
			width: "100%",
			flexShrink: 1,
		});
	}

	beforeContract()
	{
		this.#expandedSliderWidth = this.sliderContainerElement.getBoundingClientRect().width;
	}

	resetToContractedState()
	{
		// We need to make the element disappear here so the measurements taken are correct.
		Object.assign(this.sliderContainerElement.style, {
			width: "0",
			margin: "0",
			transform: "translateX(0)",
			flexShrink: 1,
		});
	}

	async onContract(animationTime, nameValueElementDistance)
	{
		Object.assign(this.sliderContainerElement.style, {
			width: `${this.#expandedSliderWidth}px`,
			marginLeft: "8px",
			marginRight: "8px",
			transform: "translateX(0)",
			flexShrink: 0,
		});

		const hideSliderAnimation = this.sliderContainerElement.animate([
			{ transform: "translateX(0)", opacity: 1 },
			{ transform: `translateX(${nameValueElementDistance}px)`, opacity: 0 },
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		await hideSliderAnimation.finished;

		hideSliderAnimation.cancel();

		// Make it gone.
		Object.assign(this.sliderContainerElement.style, {
			width: "0",
			margin: "0",
			display: "none",
			transform: "translateX(0)",
			flexShrink: 1,
		});
	}
}