import { addTemporaryParam } from "../src/main.js";
import { siteSettings } from "../src/settings.js";
import {
	appletControlEasing,
	AppletInputControl
} from "./appletControl.js";

const toggleAnimationTime = 200;

const scaleUpEasing = "cubic-bezier(0.5, 1, 0.75, 1)";
const scaleDownEasing = "cubic-bezier(0.25, 0, 0.5, 0)";

const bounceScale = 1.075;

export class BooleanInput extends AppletInputControl
{
	canExpand = false;

	toggleSwitchElement;
	toggleThumbElement;
	toggleSwitchAnimation;
	toggleSwitchScaleAnimation;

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
		const newLeft = this.value ? "15px" : "2px";

		if (siteSettings.reduceMotion)
		{
			this.toggleThumbElement.style.left = newLeft;
			return;
		}

		// Read before canceling, since that reverts the thumb's position.
		const currentStyle = getComputedStyle(this.toggleThumbElement);
		const currentLeft = currentStyle.left;
		const currentScale = currentStyle.scale;

		this.toggleSwitchAnimation?.cancel?.();
		this.toggleSwitchScaleAnimation?.cancel?.();

		this.toggleSwitchAnimation = this.toggleThumbElement.animate([
			{ left: currentLeft },
			{ left: newLeft },
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });
		
		if (this.lastPointerType === "mouse")
		{
			this.toggleSwitchScaleAnimation = this.toggleSwitchElement.animate([
				{ scale: currentScale },
				{ scale: bounceScale },
			], { duration: animationTime / 2, easing: scaleUpEasing, fill: "forwards" });

			try { await this.toggleSwitchScaleAnimation.finished; }
			catch { return; }

			this.toggleSwitchScaleAnimation.cancel();
			this.toggleSwitchScaleAnimation = this.toggleSwitchElement.animate([
				{ scale: bounceScale },
				{ scale: 1 },
			], { duration: animationTime / 2, easing: scaleDownEasing, fill: "forwards" });

			try
			{
				await Promise.all([
					this.toggleSwitchAnimation.finished,
					this.toggleSwitchScaleAnimation.finished
				]);
			}
			catch { return; }

			this.toggleThumbElement.style.left = newLeft;

			this.toggleSwitchScaleAnimation.cancel();
			this.toggleSwitchAnimation.cancel();
		}

		else
		{
			try
			{
				await this.toggleSwitchAnimation.finished;
			}
			catch { return; }

			this.toggleThumbElement.style.left = newLeft;

			this.toggleSwitchAnimation.cancel();
		}
	}



	onResize()
	{
		super.onResize();

		this.updateValueElement();
	}
}