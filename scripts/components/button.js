import { setPersistedState } from "../src/navigation.js";
import {
	AppletInputControl
} from "./appletControl.js";

const toggleAnimationTime = 200;
const fadeOutEasing = "cubic-bezier(0.5, 1, 0.75, 1)";
const fadeInEasing = "cubic-bezier(0.25, 0, 0.5, 0)";

export class Button extends AppletInputControl
{
	canExpand = false;
	bounceOnTouch = true;

	constructor({
		element,
		name,
		onInput = () => {},
	}) {
		super({
			element,
			name,
			appletControlElement: element,
			onInput,
		});

		this.loadResolve();


		this.appletControlElement.addEventListener("click", () =>
		{
			if (this.disabled)
			{
				return;
			}

			this.onInput();
		});
	}
}

export class DownloadButton extends Button
{
	constructor({
		element,
		applet,
		filename = () => {}
	}) {
		super({
			element,
			name: "Download",
			onInput: () =>
			{
				if (applet.downloadFrame)
				{
					applet.downloadFrame(filename());
					return;
				}

				applet.wilson.downloadFrame(filename());
			},
		});
	}
}

export class ToggleButton extends AppletInputControl
{
	canExpand = false;
	bounceOnTouch = true;

	names;
	onInputs;
	numStates;

	toggleOpacityAnimation;
	changeHeightAnimation;

	constructor({
		element,
		// An array of names to use. Starts at the first one and cycles through on click.
		names,
		// Similarly, an array of callbacks.
		onInputs,
		persistState = true,
	}) {
		super({
			element,
			name: names[0],
			value: 0,
			appletControlElement: element,
			persistState,
		});

		this.names = names;
		this.onInputs = onInputs;
		this.numStates = this.names.length;

		if (this.numStates !== this.onInputs.length)
		{
			throw new Error("Number of names and onInputs must match in a ToggleButton!");
		}

		this.appletControlElement.addEventListener("click", () =>
		{
			if (this.disabled)
			{
				return;
			}
			
			this.setValue({});
		});

		this.loadInitialValue();
	}

	async setValue({
		value = (this.value + 1) % this.numStates,
		callOnInput = true
	}) {
		if (value === this.value)
		{
			return;
		}
		
		if (callOnInput)
		{
			this.onInputs[this.value]();
		}

		const oldValue = this.value;

		this.value = value;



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



		// Unlike getBoundingClientRect, this ignores the scale from hovering and bouncing.
		const oldHeight = parseFloat(getComputedStyle(this.nameValueElement).height);

		// Clear any height left over from an interrupted toggle.
		this.changeHeightAnimation?.cancel?.();
		this.nameValueElement.style.height = "auto";

		this.nameElement.innerHTML = this.names[this.value];

		const newHeight = parseFloat(getComputedStyle(this.nameValueElement).height);

		this.nameElement.innerHTML = this.names[oldValue];
		this.nameValueElement.style.height = `${oldHeight}px`;



		const opacity = getComputedStyle(this.appletControlElement).opacity;

		this.toggleOpacityAnimation?.cancel?.();
		this.changeHeightAnimation?.cancel?.();

		this.toggleOpacityAnimation = this.appletControlElement.animate([
			{ opacity },
			{ opacity: 0 }
		], { duration: toggleAnimationTime / 2, easing: fadeOutEasing, fill: "forwards" } );

		if (newHeight > oldHeight)
		{
			this.changeHeightAnimation = this.nameValueElement.animate([
				{ height: `${oldHeight}px` },
				{ height: `${newHeight}px` }
			], { duration: toggleAnimationTime / 2, easing: fadeOutEasing, fill: "forwards" } );
		}

		try { await this.toggleOpacityAnimation.finished; }
		catch { return; }

		this.toggleOpacityAnimation.cancel();
		this.changeHeightAnimation?.cancel?.();

		this.nameElement.innerHTML = this.names[this.value];
		this.nameValueElement.style.height = "auto";

		this.toggleOpacityAnimation = this.appletControlElement.animate([
			{ opacity: 0 },
			{ opacity: 1 }
		], { duration: toggleAnimationTime / 2, easing: fadeInEasing, fill: "forwards" } );

		if (oldHeight > newHeight)
		{
			this.changeHeightAnimation = this.nameValueElement.animate([
				{ height: `${oldHeight}px` },
				{ height: `${newHeight}px` }
			], { duration: toggleAnimationTime / 2, easing: fadeOutEasing, fill: "forwards" } );
		}

		try { await this.toggleOpacityAnimation.finished; }
		catch { return; }

		this.nameValueElement.style.height = "auto";

		this.toggleOpacityAnimation?.cancel?.();
		this.changeHeightAnimation?.cancel?.();
	}

	onResize()
	{
		const rect = this.appletControlElement.getBoundingClientRect();

		this.nameElement.style.maxWidth = `${rect.width - 30}px`;
	}
}