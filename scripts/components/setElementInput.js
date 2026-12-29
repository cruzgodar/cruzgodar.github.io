import { setPersistedState } from "../src/navigation.js";
import {
	appletControlEasing,
	AppletInputControl,
} from "./appletControl.js";

const maxSingleColumnOptions = 7;

export class SetElementInput extends AppletInputControl
{
	options;
	optionsContainerElement;
	optionsGridElement;

	optionElements;

	justifyContent = "center";

	expandVerticallyCentered = false;
	contractOnConfirm;

	overlayElement;
	#openHeight;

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

			option.setAttribute("data-option", id);
			option.textContent = name;

			if (id === this.value)
			{
				option.classList.add("selected");
			}

			this.optionsGridElement.appendChild(option);
			this.optionElements[id] = option;
		}

		if (Object.keys(this.options).length > maxSingleColumnOptions)
		{
			this.optionsGridElement.classList.add("two-column");
		}



		this.loadInitialValue();
	}

	updateValueElement()
	{
		this.resetToExpandedState();

		const optionElement = this.optionElements[this.value];

		const style = getComputedStyle(optionElement);
		const padding = {
			top: parseFloat(style.paddingTop),
			bottom: parseFloat(style.paddingBottom),
			left: parseFloat(style.paddingLeft),
			right: parseFloat(style.paddingRight),
		};

		const optionRect = optionElement.getBoundingClientRect();

		const gridRect = this.optionsGridElement.getBoundingClientRect();
		
		const left = gridRect.left - optionRect.left - padding.left;
		const top = gridRect.top - optionRect.top - padding.top;

		const width = optionRect.width - padding.left - padding.right;
		const height = optionRect.height - padding.top - padding.bottom;

		Object.assign(this.optionsGridElement.style, {
			width: `${width}px`,
			height: `${height}px`,
			transform: `translate(${left}px, ${top}px)`
		});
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



	resetToExpandedState()
	{
		Object.assign(this.optionsGridElement.style, {
			height: "auto",
			width: "auto",
			transform: "none"
		});
	}

	async onExpand(animationTime)
	{
		const expandValueElementAnimation = this.valueElement.animate([
			{ height: "19px" },
			{ height: `${this.#openHeight}px` },
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		const expandOverlayElementAnimation = this.overlayElement.animate([
			{
				paddingLeft: "0",
				paddingRight: "0",
				paddingTop: "0",
				paddingBottom: "0",
				marginTop: "2px",
				height: "19px",
			},
			{
				paddingLeft: "4px",
				paddingRight: "4px",
				paddingTop: "2px",
				paddingBottom: "2px",
				marginTop: `${this.expandedValueElementMarginTop}px`,
				height: `${this.#openHeight}px`,
			},
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		await Promise.all([
			expandValueElementAnimation.finished,
			expandOverlayElementAnimation.finished,
		]);

		expandValueElementAnimation.cancel();
		expandOverlayElementAnimation.cancel();
	}

	beforeContract()
	{
		this.setValue({
			value: this.value,
			callOnInput: false,
			updateValueElement: true,
		});
	}

	resetToContractedState()
	{
		this.valueElement.style.height = "19px";

		Object.assign(this.overlayElement.style, {
			paddingLeft: "0",
			paddingRight: "0",
			paddingTop: "0",
			paddingBottom: "0",
			marginTop: "2px",
			height: "19px",
		});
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

		const contractValueElementAnimation = this.valueElement.animate([
			{ height: `${this.#openHeight}px`, },
			{ height: "19px", }
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		const contractOverlayElementAnimation = this.overlayElement.animate([
			{
				paddingLeft: "4px",
				paddingRight: "4px",
				paddingTop: "2px",
				paddingBottom: "2px",
				marginTop: `${this.expandedValueElementMarginTop}px`,
				height: `${this.#openHeight}px`,
			},
			{
				paddingLeft: "0",
				paddingRight: "0",
				paddingTop: "0",
				paddingBottom: "0",
				marginTop: "2px",
				height: "19px",
			}
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		await Promise.all([
			contractValueElementAnimation.finished,
			contractOverlayElementAnimation.finished,
		]);

		contractValueElementAnimation.cancel();
		contractOverlayElementAnimation.cancel();
	}

	onResize()
	{
		super.onResize();

		this.updateValueElement();
	}
}