import { addTemporaryParam } from "../src/main.js";
import { setPersistedState } from "../src/navigation.js";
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
	toggleThumbAnimation;
	toggleSwitchScaleAnimation;
	toggleSwitchBackgroundAnimation;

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

		if (this.persistState)
		{
			if (this.value !== this.defaultValue)
			{
				setPersistedState({ [this.id]: this.value ? "1" : "0" });
			}

			else
			{
				setPersistedState({ [this.id]: undefined });
			}
		}
	}

	async updateValueElement(animationTime)
	{
		const newLeft = this.value ? "15px" : "2px";
		const newThumbBackground = this.value ? "var(--high-contrast)" : "var(--normal-contrast)";
		const newToggleSwitchBackground = `rgba(calc(var(--theme) * 255), calc(var(--theme) * 255), calc(var(--theme) * 255), ${this.value * 0.25})`;

		if (siteSettings.reduceMotion)
		{
			this.toggleThumbElement.style.left = newLeft;
			this.toggleThumbElement.style.background = newThumbBackground;
			this.toggleSwitchElement.style.background = newToggleSwitchBackground;
			return;
		}

		// Read before canceling, since that reverts the thumb's position.
		const thumbStyle = getComputedStyle(this.toggleThumbElement);
		const currentLeft = thumbStyle.left;
		const currentThumbBackground = thumbStyle.background;

		const toggleSwitchStyle = getComputedStyle(this.toggleSwitchElement);
		const currentScale = toggleSwitchStyle.scale;
		const currentToggleSwitchBackground = toggleSwitchStyle.background;

		this.toggleThumbAnimation?.cancel?.();
		this.toggleSwitchScaleAnimation?.cancel?.();
		this.toggleSwitchBackgroundAnimation?.cancel?.();

		this.toggleThumbAnimation = this.toggleThumbElement.animate([
			{ left: currentLeft, background: currentThumbBackground },
			{ left: newLeft, background: newThumbBackground },
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		this.toggleSwitchBackgroundAnimation = this.toggleSwitchElement.animate([
			{ background: currentToggleSwitchBackground },
			{ background: newToggleSwitchBackground },
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		

		const bounceSwitch = this.lastPointerType === "mouse";
		
		if (bounceSwitch)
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
		}

		try
		{
			await Promise.all([
				bounceSwitch ? this.toggleSwitchScaleAnimation.finished : Promise.resolve(),
				this.toggleThumbAnimation.finished,
				this.toggleSwitchBackgroundAnimation.finished
			]);
		}
		catch { return; }

		this.toggleThumbElement.style.left = newLeft;
		this.toggleThumbElement.style.background = newThumbBackground;
		this.toggleSwitchElement.style.background = newToggleSwitchBackground;

		if (bounceSwitch)
		{
			this.toggleSwitchScaleAnimation.cancel();
		}
		
		this.toggleThumbAnimation.cancel();
		this.toggleSwitchBackgroundAnimation.cancel();
	}



	onResize()
	{
		super.onResize();

		this.updateValueElement();
	}
}