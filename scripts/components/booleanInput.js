import { addTemporaryParam } from "../src/main.js";
import {
	appletControlEasing,
	AppletInputControl
} from "./appletControl.js";

const toggleAnimationTime = 1200;

export class BooleanInput extends AppletInputControl
{
	canExpand = false;

	toggleSwitchElement;
	toggleThumbElement;
	toggleSwitchAnimation;

	constructor({
		element,
		name,
		value,
		onInput = () => {},
	}) {
		super({
			element,
			name,
			value,
			appletControlElement: element,
			onInput,
		});

		this.toggleSwitchElement = this.appletControlElement
			.querySelector(".applet-boolean-input-value");

		if (!this.toggleSwitchElement)
		{
			throw new Error("Cannot initialize a BooleanInput without a toggle switch");
		}

		this.toggleThumbElement = this.toggleSwitchElement.firstElementChild;

		if (!this.toggleThumbElement)
		{
			throw new Error("Cannot initialize a BooleanInput without a toggle thumb");
		}


		this.appletControlElement.addEventListener("click", () =>
		{
			this.setValue({
				value: !this.value
			});
		});



		if (this.persistState)
		{
			const value = new URLSearchParams(window.location.search).get(this.id);
			
			if (value)
			{
				this.setValue({
					value: decodeURIComponent(value) === "1"
				});
			}

			else
			{
				this.setValue({
					value: this.value,
					callOnInput: false,
				});
			}

			addTemporaryParam(this.id);
		}

		else
		{
			this.setValue({
				value: this.value,
				callOnInput: false,
			});
		};
	}



	setValue({
		value,
		callOnInput = true,
		animationTime = toggleAnimationTime
	}) {
		this.value = value;

		this.updateValueElement(animationTime);

		if (callOnInput)
		{
			this.onInput();
		}
	}

	async updateValueElement(animationTime)
	{
		// Read before canceling, since that reverts the thumb's position.
		const currentLeft = getComputedStyle(this.toggleThumbElement).left;
		const newLeft = this.value ? "15px" : "2px";

		this.toggleSwitchAnimation?.cancel?.();

		this.toggleSwitchAnimation = this.toggleThumbElement.animate([
			{ left: currentLeft },
			{ left: newLeft },
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		try { await this.toggleSwitchAnimation.finished; }
		catch { return; }

		this.toggleThumbElement.style.left = newLeft;

		// Cancel the alias in case multiple presses have happened.
		this.toggleSwitchAnimation.cancel();
	}



	onResize()
	{
		super.onResize();

		this.updateValueElement();
	}
}