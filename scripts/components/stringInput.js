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
	justifyContent = "center";

	focusValueOnTouch = false;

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

	updateValueElement()
	{
		const valueElementMaxWidth = this.appletControlElement.getBoundingClientRect().width - 20;

		this.valueElement.style.width = `calc(${this.valueElement.value.length}ch + 2px)`;
		this.valueElement.style.maxWidth = `${valueElementMaxWidth}px`;

		// Figure out how many rows this is.
		const style = getComputedStyle(this.valueElement);

		const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);

		this.valueElement.style.height = "0";
		const contentHeight = this.valueElement.scrollHeight - padding;
		this.valueElement.style.height = `${Math.max(contentHeight, 19)}px`;
	}

	onEditValueElement()
	{
		this.setValue({
			value: this.valueElement.value || this.defaultValue,
			callOnInput: true,
			updateValueElement: true,
		});

		if (this.persistState)
		{
			setPersistedState({ [this.id]: this.value });
		}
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
		
	}

	async onExpand(animationTime)
	{
		
	}

	beforeContract()
	{
		
	}

	resetToContractedState()
	{
		
	}

	async onContract(animationTime)
	{
		
	}

	onResize()
	{
		super.onResize();
	}
}