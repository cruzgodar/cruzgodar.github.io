import { addTemporaryParam } from "../src/main.js";
import { setPersistedState } from "../src/navigation.js";
import {
	appletControlEasing,
	AppletInputControl,
} from "./appletControl.js";

export class StringInput extends AppletInputControl
{
	justifyContent = "center";

	selectEntireValueOnFocus = false;

	overlayElement;

	expandedValueElementMarginTop = 8;

	constructor({
		element,
		name,
		value,
		onInput = () => {},
		onEnter = () => {}
	}) {
		super({
			element,
			name,
			value,
			appletControlElement: element,
			onInput,
			onEnter
		});

		this.overlayElement = this.appletControlElement
			.querySelector(".applet-input-control-value-overlay");

		if (!this.overlayElement)
		{
			throw new Error("Cannot initialize a StringInput without an overlay");
		}

		this.valueElement.style.color = "transparent";

		if (this.persistState)
		{
			const value = new URLSearchParams(window.location.search).get(this.id);
			
			if (value)
			{
				this.setValue({
					value: decodeURIComponent(value)
				});
			}

			else
			{
				this.setValue({
					value: this.value,
					callOnInput: false,
				});
			};

			addTemporaryParam(this.id);
		}

		else
		{
			this.setValue({
				value: this.value,
				callOnInput: false,
			});
		};

		this.updateValueElement();
	}

	updateValueElement()
	{
		const appletControlRect = this.appletControlElement.getBoundingClientRect();

		const maxWidth = appletControlRect.width - 20;

		this.valueElement.style.maxWidth = `${maxWidth}px`;
		this.overlayElement.style.maxWidth = `${maxWidth}px`;

		this.valueElement.style.width = `calc(${this.valueElement.value.length}ch + 2px)`;

		// Figure out how many rows this is.
		const style = getComputedStyle(this.valueElement);

		const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);

		this.valueElement.style.height = "0";
		const contentHeight = this.valueElement.scrollHeight - padding;
		const height = Math.max(contentHeight, 19);
		this.valueElement.style.height = `${height}px`;

		

		// Copy everything over to the overlay.
		this.overlayElement.style.width = `calc(${this.valueElement.value.length}ch + 2px)`;
		this.overlayElement.style.height = `${height}px`;

		this.overlayElement.innerHTML = this.value;
	}

	onEditValueElement()
	{
		this.setValue({
			value: this.valueElement.value,
			callOnInput: false,
		});

		// Ensures the default value takes effect, but not visually.
		this.value = this.value || this.defaultValue;

		this.onInput();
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
		Object.assign(this.overlayElement.style, {
			paddingLeft: "4px",
			paddingRight: "4px",
			paddingTop: "2px",
			paddingBottom: "2px",
			marginTop: `${this.expandedValueElementMarginTop}px`,
		});
	}

	async onExpand(animationTime)
	{
		const expandOverlayElementAnimation = this.overlayElement.animate([
			{
				paddingLeft: "0",
				paddingRight: "0",
				paddingTop: "0",
				paddingBottom: "0",
				marginTop: "2px",
			},
			{
				paddingLeft: "4px",
				paddingRight: "4px",
				paddingTop: "2px",
				paddingBottom: "2px",
				marginTop: `${this.expandedValueElementMarginTop}px`
			},
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		await Promise.all([
			expandOverlayElementAnimation.finished,
		]);

		expandOverlayElementAnimation.cancel();
	}

	beforeContract()
	{
		this.setValue({
			value: this.value || this.defaultValue,
			callOnInput: false,
			updateValueElement: true,
		});
	}

	resetToContractedState()
	{
		Object.assign(this.overlayElement.style, {
			paddingLeft: "0",
			paddingRight: "0",
			paddingTop: "0",
			paddingBottom: "0",
			marginTop: "2px",
		});
	}

	async onContract(animationTime)
	{
		if (this.persistState)
		{
			setPersistedState({ [this.id]: this.value });
		}

		const contractOverlayElementAnimation = this.overlayElement.animate([
			{
				paddingLeft: "4px",
				paddingRight: "4px",
				paddingTop: "2px",
				paddingBottom: "2px",
				marginTop: `${this.expandedValueElementMarginTop}px`
			},
			{
				paddingLeft: "0",
				paddingRight: "0",
				paddingTop: "0",
				paddingBottom: "0",
				marginTop: "2px",
			}
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		await Promise.all([
			contractOverlayElementAnimation.finished,
		]);

		contractOverlayElementAnimation.cancel();
	}

	onResize()
	{
		super.onResize();

		this.updateValueElement();
	}
}