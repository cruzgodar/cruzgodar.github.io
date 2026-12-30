import { addHoverEvent } from "../src/hoverEvents.js";
import { addTemporaryListener } from "../src/main.js";
import { setPersistedState } from "../src/navigation.js";
import { sleep } from "../src/utils.js";
import {
	appletControlEasing,
	AppletInputControl,
} from "./appletControl.js";

const maxSingleColumnOptions = 7;

const borderOff = "2px solid transparent";
const borderOn = "2px solid var(--normal-contrast)";

// Mirroring the values in main.css.
const contractedContainerMarginTop = -4;
const contractedContainerMarginBottom = -6;
const expandedContainerMarginTop = 2;
const expandedContainerMarginBottom = 0;

export class SetElementInput extends AppletInputControl
{
	options;
	optionsContainerElement;
	optionsGridElement;

	#optionsGridElementContractedWidth;
	#optionsGridElementContractedHeight;
	#optionsGridElementContractedTransform;
	#optionsGridElementExpandedWidth;
	#optionsGridElementExpandedHeight;
	#optionsGridElementExpandedScale;

	optionElements;

	justifyContent = "center";

	expandVerticallyCentered = false;
	contractOnConfirm;

	overlayElement;

	expandedValueElementMarginTop = 8;
	expandedAppletControlPaddingTop = 2;

	constructor({
		element,
		name,
		value,
		options,
		contractOnConfirm = true,
		persistState = true,
		onConfirm = () => {},
	}) {
		super({
			element,
			name,
			value,
			appletControlElement: element,
			persistState,
			onConfirm,
		});

		this.options = options;
		this.contractOnConfirm = contractOnConfirm;

		if (!(this.value in this.options))
		{
			throw new Error("The default value for a SetElementInput is not in its options!");
		}

		this.optionsContainerElement = this.appletControlElement
			.querySelector(".applet-setelement-input-value-container");
		this.optionsGridElement = this.optionsContainerElement.firstElementChild;

		if (!this.optionsContainerElement || !this.optionsGridElement)
		{
			throw new Error("Cannot construct a SetElementInput without an options container.");
		}

		

		this.optionElements = {};

		for (const [id, name] of Object.entries(this.options))
		{
			const option = document.createElement("div");

			option.textContent = name;

			this.optionsGridElement.appendChild(option);
			this.optionElements[id] = option;

			addHoverEvent({
				element: option,
				scale: 1,
			});

			addTemporaryListener({
				object: option,
				event: "click",
				callback: () =>
				{
					if (this.isExpanded)
					{
						this.setValue({ value: id });
					}
				}
			});
		}

		if (Object.keys(this.options).length > maxSingleColumnOptions)
		{
			this.optionsGridElement.classList.add("two-column");
		}



		this.loadInitialValue();
	}

	updateValueElement(overrideIsExpanded = false)
	{
		if (this.isExpanded && !overrideIsExpanded)
		{
			return;
		}

		this.resetToExpandedState();

		const optionElement = this.optionElements[this.value];

		const optionRect = optionElement.getBoundingClientRect();

		const gridRect = this.optionsGridElement.getBoundingClientRect();
		
		const left = gridRect.left - optionRect.left;
		const top = gridRect.top - optionRect.top;

		const width = optionRect.width;
		const height = optionRect.height;

		Object.assign(this.optionsGridElement.style, {
			width: `${width}px`,
			height: `${height}px`,
			transform: `translate(${left}px, ${top}px)`
		});

		this.#optionsGridElementContractedWidth = width;
		this.#optionsGridElementContractedHeight = height;
		this.#optionsGridElementContractedTransform = `translate(${left}px, ${top}px)`;

		// Necessary because resetToExpandedState sets these to their expanded values.
		this.optionsContainerElement.style.marginTop = `${contractedContainerMarginTop}px`;
		this.optionsContainerElement.style.marginBottom = `${contractedContainerMarginBottom}px`;
	}



	setValue({
		value,
		callOnInput = true,
		updateValueElement = true,
	}) {
		this.value = value;

		if (updateValueElement)
		{
			this.updateValueElement();
		}

		if (callOnInput)
		{
			this.onInput();
		}
	}

	

	getExpandedLeftAndWidth(contractedLeft, contractedWidth)
	{
		const margin = window.innerWidth >= 500 ? 32 : 16;

		// Figure out the left/right positioning.
		const parentRect = this.appletControlParentElement.element.getBoundingClientRect();
		const canvasRect = this.appletControlParentElement.canvasElement !== null
			? this.appletControlParentElement.canvasElement.getBoundingClientRect()
			: undefined;

		this.resetToExpandedState();
		const rect = this.appletControlElement.getBoundingClientRect();

		const targetExpandedWidth = rect.width;

		const maxRight = window.innerWidth - margin; // The window edge.

		const minLeft = Math.max(
			// The window edge
			margin,
			// The canvas edge, but only in landscape.
			canvasRect && canvasRect.right <= parentRect.left
				? canvasRect.right + margin
				: -Infinity
		);

		const availableWidth = maxRight - minLeft;

		if (targetExpandedWidth > availableWidth)
		{
			this.#optionsGridElementExpandedScale = targetExpandedWidth / availableWidth;

			return [
				minLeft,
				maxRight - minLeft,
			];
		}

		// Start by expanding halfway to the right.
		let expandedRight = Math.min(
			contractedLeft + contractedWidth / 2 + targetExpandedWidth / 2,
			maxRight
		);

		// Now attempt to expand as far as possible to the left.
		let expandedLeft = Math.max(
			contractedLeft + contractedWidth / 2 - targetExpandedWidth / 2,
			minLeft
		);

		// If we didn't get the full width, try to get what we missed to either side.
		if (expandedRight === maxRight)
		{
			expandedLeft = Math.max(
				expandedLeft - (targetExpandedWidth - (expandedRight - expandedLeft)),
				minLeft
			);
		}

		else if (expandedLeft === minLeft)
		{
			expandedRight = Math.min(
				expandedRight + (targetExpandedWidth - (expandedRight - expandedLeft)),
				maxRight
			);
		}

		return [
			expandedLeft,
			expandedRight - expandedLeft,
		];
	}

	resetToExpandedState()
	{
		Object.assign(this.optionsGridElement.style, {
			height: "auto",
			width: "auto",
			transform: "none"
		});

		this.optionsContainerElement.style.marginTop = `${expandedContainerMarginTop}px`;
		this.optionsContainerElement.style.marginBottom = `${expandedContainerMarginBottom}px`;

		const rect = this.optionsGridElement.getBoundingClientRect();
		this.#optionsGridElementExpandedWidth = rect.width;
		this.#optionsGridElementExpandedHeight = rect.height;
	}

	async onExpand(animationTime)
	{
		const nonSelectedOptions = Object.entries(this.optionElements)
			.filter(data => data[0] !== this.value)
			.map(data => data[1]);
		
		nonSelectedOptions.forEach(option => option.style.opacity = 0);

		const scaleAppletControlElementAniamtion = this.appletControlElement.animate([
			{
				scale: 1,
			},
			{
				scale: this.#optionsGridElementExpandedScale,
			},
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		const expandContainerElementAnimation = this.optionsContainerElement.animate([
			{
				marginTop: `${contractedContainerMarginTop}px`,
				marginBottom: `${contractedContainerMarginBottom}px`,
			},
			{
				marginTop: `${expandedContainerMarginTop}px`,
				marginBottom: `${expandedContainerMarginBottom}px`,
			},
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		const expandValueElementAnimation = this.optionsGridElement.animate([
			{
				width: `${this.#optionsGridElementContractedWidth}px`,
				height: `${this.#optionsGridElementContractedHeight}px`,
				transform: this.#optionsGridElementContractedTransform,
			},
			{
				width: `${this.#optionsGridElementExpandedWidth}px`,
				height: `${this.#optionsGridElementExpandedHeight}px`,
				transform: "none",
			},
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		const highlightSelectedOptionAnimation = this.optionElements[this.value].animate([
			{ border: borderOff },
			{ border: borderOn },
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		// These get delayed on their starting, so the syntax is a bit more complicated.
		const showOptionsAnimationsPromises = nonSelectedOptions.map(option =>
		{
			return sleep(animationTime * 0.25).then(() =>
			{
				return option.animate(
					[{ opacity: 0 }, { opacity: 1 }],
					{
						duration: animationTime * 0.75,
						easing: appletControlEasing,
						fill: "forwards"
					}
				);
			});
		});

		const showOptionsAnimations = await Promise.all(showOptionsAnimationsPromises);

		await Promise.all([
			scaleAppletControlElementAniamtion.finished,
			expandContainerElementAnimation.finished,
			expandValueElementAnimation.finished,
			highlightSelectedOptionAnimation.finished,
			...(showOptionsAnimations.map(animation => animation.finished))
		]);

		nonSelectedOptions.forEach(option => option.style.opacity = 1);
		this.optionElements[this.value].style.border = borderOn;

		scaleAppletControlElementAniamtion.cancel();
		expandContainerElementAnimation.cancel();
		expandValueElementAnimation.cancel();
		highlightSelectedOptionAnimation.cancel();
		showOptionsAnimations.forEach(animation => animation.cancel());
	}

	beforeContract()
	{
		this.setValue({
			value: this.value,
			callOnInput: false,
		});
	}

	resetToContractedState()
	{
		this.updateValueElement(true);
	}

	async onContract(animationTime)
	{
		if (this.persistState)
		{
			if (this.value !== this.defaultValue)
			{
				setPersistedState({ [this.id]: this.value });
			}

			else
			{
				setPersistedState({ [this.id]: undefined });
			}
		}

		const scaleAppletControlElementAniamtion = this.appletControlElement.animate([
			{
				scale: this.#optionsGridElementExpandedScale,
			},
			{
				scale: 1,
			},
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		const contractContainerElementAnimation = this.optionsContainerElement.animate([
			{
				marginTop: `${expandedContainerMarginTop}px`,
				marginBottom: `${expandedContainerMarginBottom}px`,
			},
			{
				marginTop: `${contractedContainerMarginTop}px`,
				marginBottom: `${contractedContainerMarginBottom}px`,
			},
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		const contractValueElementAnimation = this.optionsGridElement.animate([
			{
				width: `${this.#optionsGridElementExpandedWidth}px`,
				height: `${this.#optionsGridElementExpandedHeight}px`,
				transform: "none"
			},
			{
				width: `${this.#optionsGridElementContractedWidth}px`,
				height: `${this.#optionsGridElementContractedHeight}px`,
				transform: this.#optionsGridElementContractedTransform
			},
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		const unhighlightSelectedOptionAnimation = this.optionElements[this.value].animate([
			{ border: borderOn },
			{ border: borderOff },
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		const hideOptionsAnimations = Object.entries(this.optionElements)
			.filter(data => data[0] !== this.value)
			.map(data => data[1])
			.map(option =>
			{
				return option.animate(
					[{ opacity: 1 }, { opacity: 0 }],
					{
						duration: animationTime * 0.4,
						easing: appletControlEasing,
						fill: "forwards"
					}
				);
			});

		await Promise.all([
			scaleAppletControlElementAniamtion.finished,
			contractContainerElementAnimation.finished,
			contractValueElementAnimation.finished,
			unhighlightSelectedOptionAnimation.finished,
			...(hideOptionsAnimations.map(animation => animation.finished))
		]);

		scaleAppletControlElementAniamtion.cancel();
		contractContainerElementAnimation.cancel();
		contractValueElementAnimation.cancel();
		unhighlightSelectedOptionAnimation.finished,
		hideOptionsAnimations.map(animation => animation.cancel());
	}

	onResize()
	{
		super.onResize();

		this.updateValueElement();
	}
}