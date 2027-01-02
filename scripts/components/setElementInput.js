import { addHoverEvent } from "../src/hoverEvents.js";
import { addTemporaryListener } from "../src/main.js";
import { setPersistedState } from "../src/navigation.js";
import { sleep } from "../src/utils.js";
import {
	appletControlEasing,
	AppletInputControl,
} from "./appletControl.js";

const maxSingleColumnOptions = 9;

const borderOff = "2px solid transparent";
const borderOn = "2px solid var(--normal-contrast)";

// Mirroring the values in main.css.
const contractedContainerMarginTop = -4;
const contractedContainerMarginBottom = -6;
const expandedContainerMarginTop = 2;
const expandedContainerMarginBottom = 0;

const selectionChangeAnimationTime = 75;
const bounceAnimationTime = 100;
const bounceScale = 1.075;
const scaleUpEasing = "cubic-bezier(0.5, 1, 0.75, 1)";
const scaleDownEasing = "cubic-bezier(0.25, 0, 0.5, 0)";

export class SetElementInput extends AppletInputControl
{
	options;
	optionsContainerElement;
	optionsGridElement;

	buttonMode;
	closedBorderRadius = 12;

	#optionsGridElementContractedWidth;
	#optionsGridElementContractedHeight;
	#optionsGridElementContractedLeft;
	#optionsGridElementContractedTop;
	#optionsGridElementExpandedWidth;
	#optionsGridElementExpandedHeight;

	#bounceScaleAnimation;

	optionElements;

	justifyContent = "center";

	expandVerticallyCentered = false;
	contractOnConfirm;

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
		buttonMode = false,
	}) {
		super({
			element,
			name,
			value,
			appletControlElement: element,
			persistState: buttonMode ? false : persistState,
			onConfirm,
		});

		this.buttonMode = buttonMode;

		this.options = options;
		this.contractOnConfirm = contractOnConfirm;

		if (!(this.value in this.options) && !this.buttonMode)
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
					if (this.isExpanded && !this.disabled)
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

		

		const containerRect = this.optionsContainerElement.getBoundingClientRect();
		// Keeps the options wrapping when expanded the same way they do when contracted.
		this.optionsContainerElement.style.maxWidth = `${containerRect.width}px`;



		this.loadInitialValue();



		if (this.buttonMode)
		{
			const height = this.appletControlElement.getBoundingClientRect().height;
			this.closedBorderRadius = height / 2;
			this.appletControlElement.style.borderRadius = `${this.closedBorderRadius}px`;
		}
	}

	updateValueElement(overrideIsExpanded = false)
	{
		if (this.isExpanded && !overrideIsExpanded)
		{
			return;
		}

		this.resetToExpandedState();

		if (this.buttonMode)
		{
			this.#optionsGridElementContractedWidth = this.#optionsGridElementExpandedWidth;
			this.#optionsGridElementContractedHeight = this.#optionsGridElementExpandedHeight;
			this.#optionsGridElementContractedLeft = 0;
			this.#optionsGridElementContractedTop = 0;

			Object.assign(this.optionsContainerElement.style, {
				height: "0",
				marginTop: "0",
				marginBottom: "0",
			});

			this.appletControlElement.style.width = "auto";
			return;
		}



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
			// These are left and top rather than a transform because the width is animated
			// alongside them, and the two need to cancel out exactly to keep the option in place.
			// Safari runs transform animations on the compositor but width ones on the main thread,
			// so they drift out of sync and the option wiggles.
			left: `${left}px`,
			top: `${top}px`,
		});

		this.#optionsGridElementContractedWidth = width;
		this.#optionsGridElementContractedHeight = height;
		this.#optionsGridElementContractedLeft = left;
		this.#optionsGridElementContractedTop = top;

		// Necessary because resetToExpandedState sets these to their expanded values.
		this.optionsContainerElement.style.marginTop = `${contractedContainerMarginTop}px`;
		this.optionsContainerElement.style.marginBottom = `${contractedContainerMarginBottom}px`;

		this.appletControlElement.style.width = "auto";

		if (this.buttonMode)
		{
			this.optionsContainerElement.style.height = 0;
		}
	}



	setValue({
		value,
		callOnInput = true,
		updateValueElement = true,
	}) {
		const oldValue = this.value;
		this.value = value;

		if (updateValueElement)
		{
			if (this.isExpanded && !this.buttonMode)
			{
				this.animateBorderChange(oldValue, this.value);
			}
			
			this.updateValueElement();
		}

		if (this.contractOnConfirm)
		{
			this.contract();
		}

		if (callOnInput)
		{
			this.onConfirm();
		}
	}

	async animateBorderChange(oldValue, newValue)
	{
		const oldOption = this.optionElements[oldValue];
		const newOption = this.optionElements[newValue];

		// Clicking on the same element just makes it bounce.
		if (oldValue === newValue)
		{
			try {this.#bounceScaleAnimation.cancel();}
			catch { /* No running animation */ }

			this.optionsContainerElement.style.overflow = "visible";

			const style = getComputedStyle(newOption);
			const currentScale = style.scale;

			this.#bounceScaleAnimation = newOption.animate([
				{ scale: currentScale },
				{ scale: bounceScale },
			], { duration: bounceAnimationTime, easing: scaleUpEasing, fill: "forwards" });

			try { await this.#bounceScaleAnimation.finished; }
			catch { return; }

			this.#bounceScaleAnimation.cancel();
			this.#bounceScaleAnimation = newOption.animate([
				{ scale: bounceScale },
				{ scale: 1 },
			], { duration: bounceAnimationTime, easing: scaleDownEasing, fill: "forwards" });

			try { await this.#bounceScaleAnimation.finished; }
			catch { return; }
			
			// We do this here only and not in the catches. Doing it there makes double clicks
			// make the second animation clip, and the final animation will reach here regardless.
			this.optionsContainerElement.style.overflow = "hidden";
			this.#bounceScaleAnimation.cancel();
			return;
		}

		oldOption.style.border = borderOff;
		newOption.style.border = borderOn;

		const deselectOldOptionAnimation = oldOption.animate([
			{ border: borderOn },
			{ border: borderOff },
		], {
			duration: selectionChangeAnimationTime,
			easing: appletControlEasing,
			fill: "forwards"
		});

		const selectNewOptionAnimation = newOption.animate([
			{ border: borderOff },
			{ border: borderOn },
		], {
			duration: selectionChangeAnimationTime,
			easing: appletControlEasing,
			fill: "forwards"
		});

		await Promise.all([
			deselectOldOptionAnimation.finished,
			selectNewOptionAnimation.finished
		]);

		deselectOldOptionAnimation.cancel();
		selectNewOptionAnimation.cancel();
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
			left: "0",
			top: "0",
		});

		this.appletControlElement.style.width = "fit-content";

		this.optionsContainerElement.style.marginTop = `${expandedContainerMarginTop}px`;
		this.optionsContainerElement.style.marginBottom = `${expandedContainerMarginBottom}px`;

		this.optionsContainerElement.style.height = "auto";

		const gridRect = this.optionsGridElement.getBoundingClientRect();
		this.#optionsGridElementExpandedWidth = gridRect.width;
		this.#optionsGridElementExpandedHeight = gridRect.height;
	}

	async onExpand(animationTime)
	{
		const nonSelectedOptions = Object.entries(this.optionElements)
			.filter(data => this.buttonMode || data[0] !== this.value)
			.map(data => data[1]);
		
		nonSelectedOptions.forEach(option => option.style.opacity = 0);

		// Reset here because it needed to stay after resetToExpandedState so the parent class
		// could measure the width correctly.
		this.appletControlElement.style.width = "auto";

		const expandBorderRadiusAnimation = this.appletControlElement.animate([
			{
				borderRadius: `${this.closedBorderRadius}px`
			},
			{
				borderRadius: "12px"
			},
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		const expandContainerElementAnimation = this.optionsContainerElement.animate([
			{
				marginTop: `${this.buttonMode ? 0 : contractedContainerMarginTop}px`,
				marginBottom: `${this.buttonMode ? 0 : contractedContainerMarginBottom}px`,
				...(this.buttonMode && { height: "0px" }),
			},
			{
				marginTop: `${expandedContainerMarginTop}px`,
				marginBottom: `${expandedContainerMarginBottom}px`,
				...(this.buttonMode && { height: `${this.#optionsGridElementExpandedHeight}px` }),
			},
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		const expandValueElementAnimation = this.optionsGridElement.animate([
			{
				width: `${this.#optionsGridElementContractedWidth}px`,
				height: `${this.#optionsGridElementContractedHeight}px`,
				left: `${this.#optionsGridElementContractedLeft}px`,
				top: `${this.#optionsGridElementContractedTop}px`,
			},
			{
				width: `${this.#optionsGridElementExpandedWidth}px`,
				height: `${this.#optionsGridElementExpandedHeight}px`,
				left: "0",
				top: "0",
			},
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		const highlightSelectedOptionAnimation = this.buttonMode
			? undefined
			: this.optionElements[this.value].animate([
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
			expandBorderRadiusAnimation.finished,
			expandContainerElementAnimation.finished,
			expandValueElementAnimation.finished,
			highlightSelectedOptionAnimation?.finished,
			...(showOptionsAnimations.map(animation => animation.finished))
		]);

		nonSelectedOptions.forEach(option => option.style.opacity = 1);

		if (!this.buttonMode)
		{
			this.optionElements[this.value].style.border = borderOn;
		}

		this.appletControlElement.style.borderRadius = "12px";

		expandBorderRadiusAnimation.cancel();
		expandContainerElementAnimation.cancel();
		expandValueElementAnimation.cancel();
		highlightSelectedOptionAnimation?.cancel?.();
		showOptionsAnimations.forEach(animation => animation.cancel());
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

		const contractBorderRadiusAnimation = this.appletControlElement.animate([
			{
				borderRadius: "12px"
			},
			{
				borderRadius: `${this.closedBorderRadius}px`
			},
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		const contractContainerElementAnimation = this.optionsContainerElement.animate([
			{
				marginTop: `${expandedContainerMarginTop}px`,
				marginBottom: `${expandedContainerMarginBottom}px`,
				...(this.buttonMode && { height: `${this.#optionsGridElementExpandedHeight}px` }),
			},
			{
				marginTop: `${this.buttonMode ? 0 : contractedContainerMarginTop}px`,
				marginBottom: `${this.buttonMode ? 0 : contractedContainerMarginBottom}px`,
				...(this.buttonMode && { height: "0px" }),
			},
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		const contractValueElementAnimation = this.optionsGridElement.animate([
			{
				width: `${this.#optionsGridElementExpandedWidth}px`,
				height: `${this.#optionsGridElementExpandedHeight}px`,
				left: "0",
				top: "0",
			},
			{
				width: `${this.#optionsGridElementContractedWidth}px`,
				height: `${this.#optionsGridElementContractedHeight}px`,
				left: `${this.#optionsGridElementContractedLeft}px`,
				top: `${this.#optionsGridElementContractedTop}px`,
			},
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		const unhighlightSelectedOptionAnimation = this.buttonMode
			? undefined
			: this.optionElements[this.value].animate([
				{ border: borderOn },
				{ border: borderOff },
			], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		const hideOptionsAnimations = Object.entries(this.optionElements)
			.filter(data => this.buttonMode || data[0] !== this.value)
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
			contractContainerElementAnimation.finished,
			contractValueElementAnimation.finished,
			unhighlightSelectedOptionAnimation?.finished,
			...(hideOptionsAnimations.map(animation => animation.finished))
		]);

		if (!this.buttonMode)
		{
			this.optionElements[this.value].style.border = borderOff;
		}

		this.appletControlElement.style.borderRadius = `${this.closedBorderRadius}px`;

		contractBorderRadiusAnimation.cancel();
		contractContainerElementAnimation.cancel();
		contractValueElementAnimation.cancel();
		unhighlightSelectedOptionAnimation?.cancel();
		hideOptionsAnimations.map(animation => animation.cancel());
	}

	onResize()
	{
		super.onResize();

		if (this.buttonMode)
		{
			const rect = this.appletControlElement.getBoundingClientRect();

			this.nameElement.style.maxWidth = `${rect.width - 30}px`;
		}

		this.updateValueElement();
	}
}