import { addTemporaryParam } from "../src/main.js";
import { setPersistedState } from "../src/navigation.js";
import { AppletControl, AppletInputControl } from "./inputElement.js";

export class Textarea extends AppletControl
{
	defaultValue;
	overlayElement;
	syncOverlay;

	constructor({
		element,
		name,
		value = "",
		persistState = true,
		syncOverlay = true,
		allowEnter = false,
		onInput = () => {},
		onEnter = () => {},
	}) {
		super({ element, name });
		this.element.parentElement.nextElementSibling.textContent = this.name;

		this.overlayElement = this.element.nextElementSibling;

		this.value = value;
		this.persistState = persistState;
		this.syncOverlay = syncOverlay;
		this.allowEnter = allowEnter;
		this.onInput = onInput;
		this.onEnter = onEnter;
		
		this.element.value = this.value;
		this.updateOverlayElement();

		this.element.addEventListener("input", () => this.inputCallback());

		this.element.addEventListener("keydown", (e) =>
		{
			if (e.key === "Enter")
			{
				if (this.allowEnter && !(e.shiftKey || e.metaKey || e.ctrlKey))
				{
					return;
				}
				
				e.preventDefault();
				
				if (!this.disabled)
				{
					this.onEnter();
				}
			}
		});

		// Whenever the textarea changes size, update the overlay's size and position.
		const observer = new ResizeObserver(() =>
		{
			this.updateOverlayElement();
		});

		observer.observe(this.element);

		if (this.persistState)
		{
			const value = new URLSearchParams(window.location.search).get(this.element.id);
			
			if (value)
			{
				setTimeout(() =>
				{
					this.setValue(decodeURIComponent(value), true);
					this.loadResolve();
				}, 10);
			}

			else
			{
				this.loadResolve();
			}

			addTemporaryParam(this.element.id);
		}

		else
		{
			this.loadResolve();
		}
	}

	updateOverlayElement()
	{
		if (this.syncOverlay)
		{
			this.overlayElement.innerHTML = this.value
				.replaceAll(/</g, "&lt;");
		}

		this.element.style.height = "fit-content";

		this.overlayElement.style.height = this.element.scrollHeight + "px";
		this.overlayElement.style.width = this.element.scrollWidth + "px";
		this.overlayElement.style.left = this.element.offsetLeft + "px";

		this.element.style.height = this.element.scrollHeight + "px";

		// Remove empty elements.
		setTimeout(() =>
		{
			const elements = Array.from(this.overlayElement.children);

			const removables = elements.filter(element => !element.textContent);

			for (const element of removables)
			{
				element.remove();
			}
		}, 50);
	}

	inputCallback()
	{
		if (this.disabled)
		{
			return;
		}

		this.setValue(this.element.value, true);
	}

	setValue(newValue, callOnInput = false)
	{
		this.value = newValue;
		this.element.value = this.value;
		this.updateOverlayElement();

		if (this.persistState)
		{
			setPersistedState({ [this.element.id]: this.value });
		}

		if (callOnInput)
		{
			this.onInput();
		}
	}
}



export class StringInput extends AppletInputControl
{
	// TODO: this needs to be fixed
	focusValueOnTouch = () => true;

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
	}

	onDragSlider()
	{
		this.setValue({
			value: this.slider.value,
			updateSlider: false
		});
	}

	onReleaseSlider()
	{
		this.onEnter();

		if (this.persistState)
		{
			setPersistedState({ [this.id]: this.slider.value });
		}
	}

	updateValueElement()
	{
		if (this.slider.integerMode)
		{
			this.valueElement.value = `${this.value}`;
		}

		else
		{
			this.valueElement.value = this.value.toFixed(this.slider.precision);
		}

		this.setValueElementFontSize();
	}

	
	beforeEditValueElement(e)
	{
		const allowed = this.slider.integerMode
			? /^-?[0-9]*$/
			: /^-?[0-9]*(\.[0-9]*)?$/;

		const text = e.data ?? e.dataTransfer?.getData("text/plain");

		// Deleting from a valid value always leaves a valid value.
		if (!text)
		{
			return;
		}

		const next = this.valueElement.value.slice(0, this.valueElement.selectionStart)
			+ text
			+ this.valueElement.value.slice(this.valueElement.selectionEnd);

		if (!allowed.test(next))
		{
			e.preventDefault();
		}
	}

	setValueElementFontSize()
	{
		const valueElementMinWidth = 25;
		const valueElementMaxWidth = 100;

		// 8px due to 4px of horizontal padding, plus 2 for the extra amount we give for the cursor
		// on iOS.
		const valueElementExtraWidth = 10;

		this.valueElement.style.fontSize = "100%";
		this.valueElement.style.minWidth = "";
		this.valueElement.style.width = `calc(${this.valueElement.value.length}ch + 2px)`;

		const valueElementTextRequestedWidth = this.valueElement.getBoundingClientRect().width
			- valueElementExtraWidth;

		const valueElementTextPercentage = 100 * Math.min(
			(valueElementMaxWidth - valueElementExtraWidth) / valueElementTextRequestedWidth,
			1
		);

		this.valueElement.style.fontSize = `${valueElementTextPercentage}%`;
		this.valueElement.style.minWidth = `${valueElementMinWidth - valueElementExtraWidth}px`;
	}

	onEditValueElement()
	{
		this.setValueElementFontSize();

		this.setValue({
			value: parseFloat(this.valueElement.value || this.defaultValue),
			callOnInput: true,
			updateValueElement: false,
		});

		if (this.persistState)
		{
			setPersistedState({ [this.id]: this.slider.value });
		}
	}



	setValue({
		value,
		callOnInput = true,
		updateValueElement = true,
		updateSlider = true
	}) {
		this.value = value;

		if (isNaN(this.value))
		{
			this.value = this.defaultValue;
		}

		this.value = clamp(this.value, this.slider.min, this.slider.max);

		if (updateSlider)
		{
			this.slider.value = this.value;
			this.slider.updateProportion();
			this.value = this.slider.value;
		}
		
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
			{ left: `${nameValueElementDistance}px`, opacity: 0 },
			{ left: "0", opacity: 1 }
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

		this.setValue({
			value: this.value,
			callOnInput: false,
			updateValueElement: true,
		});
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
			{ left: "0", opacity: 1 },
			{ left: `${nameValueElementDistance}px`, opacity: 0 },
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

	onResize()
	{
		super.onResize();

		this.slider.onResize();
	}
}