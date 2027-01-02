import { headerElement } from "../src/header.js";
import { addHoverEventWithScale } from "../src/hoverEvents.js";
import { viewportHeight } from "../src/layout.js";
import { addTemporaryListener, addTemporaryParam } from "../src/main.js";
import { siteSettings } from "../src/settings.js";
import { clamp, viewTransition } from "../src/utils.js";

export const appletControlEasing = "cubic-bezier(0.5, 1, 0.75, 1)";

const inOutEasing = "cubic-bezier(0.5, 0, 0.5, 1)";

const maxColumnsInLandscape = 3;
const stringInputMaxSpanAmount = 3;
// Must be kept in sync with the grid-template-columns attribute of .applet-controls.
const nonStretchyAppletControlSize = 115;
const maxCanvasSizePortrait = 1000;
const maxCanvasSizeLandscape = 1000;
const minCanvasSize = 200;

// When a control expands over other controls, this many pixels are subtracted from its
// width so a tiny edge of the controls underneath peek out, reminding the user they're there.
const expandedCoveringControlWidthSubtract = 12;

// Similarly, this many pixels more than the contracted height is the minimum expanded height.
const expandedCoveringControlHeightAdd = 12;



const expandAnimationTime = 170;

// If the value element blurs within this many milliseconds of a pointer event, then
// the blur came from touching the page and not from dismissing the keyboard.
const keyboardDismissPointerDelay = 250;

const expandedControlBoxShadow = "0px 0px 12px 2px rgba(0, 0, 0, 0.25)";

export const valueElementBoxShadow = "0px 0px 4px 0px inset rgba(0, 0, 0, calc(1 - var(--theme)))";
export const valueElementBoxShadowOff = "0px 0px 4px 0px inset rgba(0, 0, 0, 0)";
export const valueElementOutline = "1px solid rgba(255, 255, 255, var(--theme))";
export const valueElementOutlineOff = "1px solid rgba(255, 255, 255, 0)";



// To avoid needing to manually construct the class for the parent elements,
// which need their own logic, each AppletControl tries to construct its parent
// and only succeeds if it's the first one to do so.
const appletControlParentElements = new Map();

export function resetAppletControlParentElements()
{
	for (const [, appletControlParentElement] of appletControlParentElements)
	{
		clearTimeout(appletControlParentElement.timeoutId);
	}

	appletControlParentElements.clear();
}

class AppletControlParentElement
{
	// The previous sibling. May be null.
	canvasElement;

	element;

	maxExpandedControlWidth;

	lastViewportHeight;
	maxWidthAnimation;

	constructor(element)
	{
		this.element = element;

		this.canvasElement = this.element.previousElementSibling;

		addTemporaryListener({
			object: window,
			event: "resize",
			callback: () => this.onResize()
		});

		this.onResize();
	}

	onResize()
	{
		this.updateAppletControlElement();
		this.updateCanvasElement();
	}

	updateAppletControlElement()
	{
		const inLandscape = window.innerWidth >= window.innerHeight;

		this.element.style.gridTemplateColumns = "";
		this.element.style.width = "100%";

		const children = Array.from(this.element.children)
			.filter(e => !e.classList.contains("expanded"));


		
		// We'll set these to their actual widths later, but it's easiest to assume they'll be at
		// their max width at first.
		const stringInputs = this.element
			.querySelectorAll(".applet-string-input, .applet-string-input-placeholder");
		
		for (const e of stringInputs)
		{
			e.style.gridColumn = `span ${stringInputMaxSpanAmount}`;
		}



		// Split the children into groups based on the presence of .new-row elements.
		const groups = [];
		let currentGroup = [];

		for (const child of children)
		{
			if (child.classList.contains("new-row"))
			{
				groups.push(currentGroup);
				currentGroup = [];
			}

			currentGroup.push(child);
		}

		groups.push(currentGroup);


		
		// Find the number of columns in each group. StringInputs can take up more than
		// one column.
		const numColumnsPerGroup = groups.map(group =>
		{
			return group.reduce((total, child) =>
			{
				const span = getComputedStyle(child).gridColumn.match(/span (\d+)/);
				return total + (span ? parseInt(span[1]) : 1);
			}, 0);
		});

		const maxColumnsInAGroup = Math.max(...numColumnsPerGroup);


		
		// In landscape, using more than the max number of columns means the element
		// can just have constant-width columns, which will make them wrap properly.
		// The elephant in the room is the string elements, because in theory they could
		// take up fewer than their max number of columns. However, if this if statement resolves,
		// it will result in a valid layout, since it results in static-width columns.
		if (inLandscape && maxColumnsInAGroup > maxColumnsInLandscape)
		{
			this.element.style.gridTemplateColumns = `repeat(${maxColumnsInLandscape}, ${nonStretchyAppletControlSize}px)`;
			this.element.style.width = "fit-content";
		}

		else
		{
			const containerRect = this.element.getBoundingClientRect();
			
			let anyRowIsFullWidth = false;

			for (const group of groups)
			{
				const firstChildRect = group[0].getBoundingClientRect();
				const lastChildRect = group[group.length - 1].getBoundingClientRect();

				if (
					// more than one row
					firstChildRect.top !== lastChildRect.top
					// full row
					|| Math.abs(
						containerRect.width - (lastChildRect.right - firstChildRect.left)
					) < 10
				) {
					anyRowIsFullWidth = true;
					break;
				}
			}

			// If any group is taking up more than one row, then we don't need to
			// do anything, since the elements will stretch to the full width.
			// Otherwise, we fix the columns to their non-stretchy width and make the
			// control element have fit-content width, so the controls are constant width
			// and visually centered.
			if (!anyRowIsFullWidth)
			{
				this.element.style.gridTemplateColumns = `repeat(${maxColumnsInAGroup}, ${nonStretchyAppletControlSize}px)`;
				this.element.style.width = "fit-content";
			}
		}



		// Now we can make the string inputs the right width. To count the number of columns that
		// are actually present, we need to temporarily set all the string inputs to span only one
		// column, since otherwise any one of them present would force the column count to the max.
		
		for (const e of stringInputs)
		{
			e.style.gridColumn = "span 1";
		}

		const columns = getComputedStyle(this.element).gridTemplateColumns
			.replace(/\[[^\]]*\]/g, "")	// Strip line names, e.g. "[a] 100px [b]".
			.trim();

		const numColumns =
			(!columns || columns === "none")
				? 0
				: columns.split(/\s+/).length;

		for (const e of stringInputs)
		{
			e.style.gridColumn = `span ${Math.min(numColumns, stringInputMaxSpanAmount)}`;
		}



		// Now adjust each section to be centered. This first requires recomputing the number
		// of columns in each group.
		for (let i = 0; i < groups.length; i++)
		{
			for (const element of groups[i])
			{
				const span = getComputedStyle(element).gridColumn.match(/span (\d+)/);
				const spanNumber = span ? parseInt(span[1]) : 1;

				const numEmptyColumns = Math.max(numColumns - numColumnsPerGroup[i], 0);
				// For each empty column, the control needs to gain half the missing width
				// in its left value. That means 50% of a column's width + 8/2 = 4px in gap.
				// Conveniently, percents scale relative to this element's width. Unfortunately,
				// this element might be a StringInput. In that case, we need to effectvely have
				// a left of (100% - 8*2px) / 3 / 2 + 4px.
				element.style.left =
					`calc(
						${numEmptyColumns} * (
							((50% - (${spanNumber - 1} * 4px)) / ${spanNumber}) + 4px
						)
					)`;
			}
		}



		// Figure out the max width of an expanded element.
		const firstChild = this.element.firstElementChild;

		const span = getComputedStyle(firstChild).gridColumn.match(/span (\d+)/);
		const numColsSpanned = (span ? parseInt(span[1]) : 1);
		const width = firstChild.getBoundingClientRect().width;

		if (numColsSpanned === 1)
		{
			this.maxExpandedControlWidth = width * stringInputMaxSpanAmount
				+ 8 * (stringInputMaxSpanAmount - 1);
		}

		else
		{
			this.maxExpandedControlWidth = width;
		}
	}



	async updateCanvasElement()
	{
		if (!this.canvasElement)
		{
			return;
		}

		const margin = window.innerWidth >= 500 ? 64 : 32;

		const inLandscape = window.innerWidth >= window.innerHeight;

		// Measured from vh so that it doesn't change abruptly on iOS when scrolling.
		const headerHeight = headerElement.getBoundingClientRect().height;
		const maxLandscapeWidth = window.innerHeight - headerHeight - margin;

		const maxPortraitWidth = maxLandscapeWidth
			- this.element.getBoundingClientRect().height;

		const maxWidth = inLandscape
			? clamp(maxLandscapeWidth, minCanvasSize, maxCanvasSizeLandscape)
			: clamp(maxPortraitWidth, minCanvasSize, maxCanvasSizePortrait);

		// Indicative of chrome resizing on iOS.
		if (this.lastViewportHeight === viewportHeight)
		{
			const oldMaxWidth = getComputedStyle(this.canvasElement).maxWidth;

			this.maxWidthAnimation = this.canvasElement.animate([
				{ maxWidth: oldMaxWidth }, { maxWidth: `${maxWidth}px` }
			], { duration: 300, easing: inOutEasing, fill: "forwards" });

			try { await this.maxWidthAnimation.finished; }
			catch { return; }

			this.canvasElement.style.maxWidth = `${maxWidth}px`;

			this.maxWidthAnimation.cancel();
		}

		else
		{
			this.canvasElement.style.maxWidth = `${maxWidth}px`;
		}

		this.lastViewportHeight = viewportHeight;
	}
}



// Includes both input elements and buttons.
export class AppletControl
{
	element;
	appletControlParentElement;
	name;
	disabled = false;
	#disabledAnimation;
	loaded;
	loadResolve;

	constructor({ element, name })
	{
		this.element = element;
		this.name = name;
		this.loaded = new Promise(resolve => this.loadResolve = resolve);

		const parentElement = this.element.parentElement;

		if (appletControlParentElements.has(parentElement))
		{
			this.appletControlParentElement = appletControlParentElements.get(parentElement);
		}

		else
		{
			this.appletControlParentElement = new AppletControlParentElement(parentElement);

			appletControlParentElements.set(parentElement, this.appletControlParentElement);
		}
	}

	async setDisabled(disabled)
	{
		this.disabled = disabled;

		const filter = getComputedStyle(this.element).filter;
		const opacityMatch = filter.match(/opacity\(([^)]+)\)/);
		const oldOpacity = opacityMatch ? parseFloat(opacityMatch[1]) : 1;
		
		if (this.disabled)
		{
			this.element.classList.add("disabled");
			this.element.dispatchEvent(new MouseEvent("mouseleave"));
		}

		else
		{
			this.element.classList.remove("disabled");
		}

		if (this.disabled && this.isExpanded)
		{
			this.contract?.();
		}

		this.#disabledAnimation = this.element.animate([
			{ filter: `opacity(${oldOpacity})` },
			{ filter: `opacity(${this.disabled ? 0.5 : 1})` },
		], { duration: expandAnimationTime, easing: appletControlEasing, fill: "forwards" });

		try { await this.#disabledAnimation.finished; }
		catch { return; }

		this.element.style.filter = `opacity(${this.disabled ? 0.5 : 1})`;

		this.#disabledAnimation.cancel();
	}
}



// The base class for number, string, boolean, and dropdown inputs. Those all handle the specifics
// of what elements they put in, what events they listen for, etc. This class handles the resizing.

const expandedElements = new Map();

export function resetExpandedAppletControls()
{
	expandedElements.clear();
}

export class AppletInputControl extends AppletControl
{
	id;
	appletControlElement;

	canExpand = true;
	bounceOnTouch = false;
	addHoverEvent;

	// If false, the control will try to expand only downward instead of symmetrically.
	expandVerticallyCentered = true;

	// If true, the expanded width will fit the content rather than the constant width.
	expandWidthToFit = false;

	nameElement;
	// May be undefined.
	valueElement;
	nameValueElement;

	expandedValueElementMarginTop = 4;
	expandedAppletControlPaddingTop = 0;

	beforeEditValueElement() {};
	onEditValueElement() {};

	// May be undefined.
	value;
	defaultValue;

	// When true, focusing the value element selects the whole thing.
	selectEntireValueOnFocus = true;

	onInput;
	onConfirm;

	attemptingConfirm = false;

	lastPointerType;
	#lastPointerTime = -Infinity;
	isExpanded = false;
	#isAnimating = false;
	#lastPlaceholderHeight;
	#boundOnPointerdown;
	#boundOnKeydown;

	justifyContent = "flex-start";

	persistState;

	constructor({
		element,
		name,
		value,
		onInput = () => {},
		onConfirm = () => {},
		persistState = true,
		addHoverEvent = true,
		appletControlElement
	}) {
		super({ element, name });

		this.onInput = onInput;
		this.onConfirm = onConfirm;

		this.persistState = persistState;

		this.addHoverEvent = addHoverEvent;

		this.appletControlElement = appletControlElement;

		this.id = this.appletControlElement.getAttribute("data-control-id");
		this.valueElement = this.appletControlElement.querySelector(".applet-input-control-value");
		this.nameElement = this.appletControlElement.querySelector(".applet-input-control-name");

		this.nameValueElement = this.appletControlElement.querySelector(".name-value");

		if (!this.nameElement)
		{
			throw new Error("Cannot initialize an input control without a name!");
		}

		if (name !== undefined)
		{
			this.nameElement.innerHTML = name;
		}

		// A name containing math is rendered into the page at build time.
		else if (this.nameElement.innerHTML)
		{
			this.name = this.id;
		}

		else
		{
			throw new Error(`No name given for input control ${this.id}!`);
		}

		this.value = value;
		this.defaultValue = value;

		this.#boundOnPointerdown = (e) =>
		{
			const composedPath = e.composedPath();

			if (!composedPath.includes(this.appletControlElement))
			{
				// In reduced motion, opening a different control calls contract, so that
				// it can be part of the same view transition.
				if (
					document.startViewTransition
					&& siteSettings.reduceMotion
					&& composedPath.some(
						element => element.classList?.contains?.("applet-input-control") ?? false
					)
				) {
					return;
				}

				this.contract();
			}
		};

		this.#boundOnKeydown = async (e) =>
		{
			if (e.key === "Enter" && (
				e.ctrlKey || e.metaKey || e.altKey || e.shiftKey
			)) {
				if (this.attemptingConfirm)
				{
					return;
				}
				
				e.preventDefault();

				await this.attemptConfirm();

				return;
			}

			if (e.key === "Escape" || e.key === "Enter")
			{
				if (this.attemptingConfirm)
				{
					return;
				}

				e.preventDefault();

				await this.attemptConfirm();

				this.contract();
			}
		};



		this.appletControlElement.addEventListener("pointerdown", (e) =>
		{
			this.lastPointerType = e.pointerType;
		});

		this.appletControlElement.addEventListener("click", (e) =>
		{
			if (!this.isExpanded && this.canExpand && !this.disabled)
			{
				// Used to set the caret position when open for StringInputs.
				const caret = document.caretPositionFromPoint?.(e.clientX, e.clientY);

				const caretIndex = caret && caret.offsetNode === this.valueElement
					? caret.offset
					// If the element wasn't clicked, place the cursor at the end.
					: this.valueElement?.value?.length;
					
				if (document.startViewTransition && siteSettings.reduceMotion)
				{
					this.isExpanded = true;

					viewTransition(() =>
					{
						for (const [, data] of expandedElements)
						{
							data.appletInputControl.#contract(0);
						}

						return this.expand(0);
					}, expandAnimationTime);

					if (this.lastPointerType === "mouse")
					{
						this.focusValueElement(true, caretIndex);
					}
				}

				else
				{
					this.expand();

					if (this.lastPointerType === "mouse")
					{
						this.focusValueElement(true, caretIndex);
					}
				}
			}
		});

		if (this.valueElement)
		{
			this.valueElement.addEventListener("click", () =>
			{
				if (
					this.isExpanded
					&& !this.#isAnimating
					&& this.lastPointerType === "touch"
					&& !this.disabled
				) {
					this.focusValueElement(false);
				}
			});

			this.valueElement.addEventListener("input", (e) =>
			{
				this.onEditValueElement(e);

				this.onResize();
			});

			this.valueElement.addEventListener("beforeinput", (e) =>
			{
				this.beforeEditValueElement(e);
			});

			this.valueElement.addEventListener("focus", () =>
			{
				if (!this.isExpanded)
				{
					this.valueElement.blur();
				}
			});

			for (const event of ["pointerdown", "pointerup"])
			{
				addTemporaryListener({
					object: document.documentElement,
					event,
					callback: () => this.#lastPointerTime = performance.now()
				});
			}

			// The numeric keyboards on iOS don't have a done key, only a button to
			// blur the input. To treat that as pressing enter, this listens for the blur,
			// but only on a touchscreen, and only when what caused the blur was not a
			// pointer event (i.e. there is enough time since the last event).
			this.valueElement.addEventListener("blur", async () =>
			{
				if (
					this.isExpanded
					&& !this.#isAnimating
					&& this.lastPointerType === "touch"
					&& performance.now() - this.#lastPointerTime > keyboardDismissPointerDelay
				) {
					await this.attemptConfirm();

					this.contract();
				}
			});
		}

		if (this.addHoverEvent)
		{
			addHoverEventWithScale({
				element: this.element,
				scale: () =>
				{
					if (this.disabled)
					{
						return 1;
					}

					const rect = this.element.getBoundingClientRect();
					const d = rect.height + rect.width * 0.5;
					return (d + 7) / d;
				},
				addBounceOnTouch: () => this.bounceOnTouch
			});
		}

		addTemporaryListener({
			object: window,
			event: "resize",
			callback: () => this.onResize()
		});

		addTemporaryListener({
			object: window,
			event: "scroll",
			callback: () => this.onResize(true)
		});
	}
	


	// Must be called at the end of the subclass's constructor, since setValue
	// relies on fields that don't exist until super() returns.
	loadInitialValue(parse = value => value)
	{
		const persistedValue = this.persistState
			? new URLSearchParams(window.location.search).get(this.id)
			: null;

		this.setValue({
			value: persistedValue ? parse(decodeURIComponent(persistedValue)) : this.value,
			callOnInput: false,
			animationTime: 0,
		});

		if (this.persistState)
		{
			addTemporaryParam(this.id);
		}

		// Wait for the current synchronous code to finish so that onInput
		// can reference this input and anything declared after it.
		queueMicrotask(() =>
		{
			if (persistedValue)
			{
				this.onInput();
			}

			this.loadResolve();
		});
	}

	focusValueElement(preventScroll, caretIndex)
	{
		if (!this.valueElement)
		{
			return;
		}

		this.valueElement.focus({ preventScroll: true });

		if (!preventScroll)
		{
			this.#scrollAboveKeyboard();
		}

		if (this.selectEntireValueOnFocus)
		{
			setTimeout(() => this.valueElement.select(), 0);
		}

		else if (caretIndex !== undefined)
		{
			this.valueElement.setSelectionRange(caretIndex, caretIndex);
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

		const targetExpandedWidth = this.appletControlParentElement.maxExpandedControlWidth;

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

		// This keeps non-string controls from perfectly covering others when they expand.
		// The extra checks are because we don't care about covering the placeholder.
		// The weird tolerances are because otherwise the new width triggers the check on the next
		// resize event so the width flickers.
		if (expandedRight - expandedLeft >= contractedWidth * 1.5)
		{
			if (Math.abs(expandedLeft - contractedLeft) > expandedCoveringControlWidthSubtract)
			{
				expandedLeft += expandedCoveringControlWidthSubtract / 2;
			}

			if (
				Math.abs(expandedRight - (contractedLeft + contractedWidth))
					> expandedCoveringControlWidthSubtract
			) {
				expandedRight -= expandedCoveringControlWidthSubtract / 2;
			}
		}

		return [
			expandedLeft,
			expandedRight - expandedLeft,
		];
	}

	async expand(animationTime = expandAnimationTime)
	{
		if (expandedElements.size > 0)
		{
			return;
		}

		this.isExpanded = true;
		this.#isAnimating = true;

		this.beforeExpand();



		this.appletControlElement.classList.add("expanded");
		this.appletControlElement.classList.add("no-hover");


		// Cache any current tranform.
		const computed = getComputedStyle(this.appletControlElement);
		const originalTransform = computed.transform;
		const originalScale = computed.scale;

		this.appletControlElement.style.transition = "none";
		this.appletControlElement.style.transform = "none";
		this.appletControlElement.style.scale = "none";

		// Stop a pending changeScale from resetting the transition mid-animation.
		clearTimeout(this.appletControlElement.getAttribute("data-scale-timeout-id"));

		const appletControlRect = this.appletControlElement.getBoundingClientRect();
		const nameValueElementInitialLeft = this.nameValueElement.getBoundingClientRect().left
			- appletControlRect.left;

		// Holds the element's grid cell and row height so nothing reflows.
		const placeholder = document.createElement("div");
		placeholder.style.gridColumn = computed.gridColumn;
		placeholder.style.gridRow = computed.gridRow;
		placeholder.style.left = computed.left;
		placeholder.style.height = `${appletControlRect.height}px`;
		this.#lastPlaceholderHeight = appletControlRect.height;
		placeholder.style.maxWidth = computed.maxWidth;
		placeholder.style.borderRadius = "10px";
		placeholder.style.opacity = 1;
		
		if (this.appletControlElement.classList.contains("applet-string-input"))
		{
			placeholder.classList.add("applet-string-input-placeholder");
		}

		this.appletControlElement.before(placeholder);

		expandedElements.set(this.appletControlElement, {
			placeholder,
			originalCssText: this.appletControlElement.style.cssText,
			appletInputControl: this,
		});

		const expandedAppletControlTop = window.scrollY + appletControlRect.top;

		const expandedAppletControlLeftAndWidth = this.getExpandedLeftAndWidth(
			appletControlRect.left, appletControlRect.width
		);
		


		Object.assign(this.appletControlElement.style, {
			position: "absolute",
			top: `${expandedAppletControlTop}px`,
			left: `${expandedAppletControlLeftAndWidth[0]}px`,
			width: `${expandedAppletControlLeftAndWidth[1]}px`,
			height: "auto",
			paddingTop: `${this.expandedAppletControlPaddingTop}px`,
			maxWidth: "none",
			margin: "0",
			boxSizing: "border-box",
			zIndex: 51,
			justifyContent: this.justifyContent,
			boxShadow: expandedControlBoxShadow,
			transition: "none",
			transform: "none",
			scale: "none",
		});

		if (this.valueElement)
		{
			Object.assign(this.valueElement.style, {
				boxShadow: valueElementBoxShadow,
				outline: valueElementOutline,
				paddingLeft: "4px",
				paddingRight: "4px",
				paddingTop: "2px",
				paddingBottom: "2px",
				marginTop: `${this.expandedValueElementMarginTop}px`
			});
		}

		this.resetToExpandedState({
			expandedAppletControlLeft: expandedAppletControlLeftAndWidth[0],
			expandedAppletControlWidth: expandedAppletControlLeftAndWidth[1],
			nameValueElementInitialLeft
		});

		// Natural height at full width.
		const expandedNaturalAppletControlHeight = this.appletControlElement
			.getBoundingClientRect().height;


		// Ensures the expanded rect isn't tangent to its neighbors.
		const expandedAppletControlHeight = Math.max(
			expandedNaturalAppletControlHeight,
			appletControlRect.height + expandedCoveringControlHeightAdd
		);

		this.appletControlElement.style.pointerEvents = "none";



		// Account for the header to guarantee the expanded element is on-screen.
		const headerHeight = headerElement.getBoundingClientRect().height;

		const adjustedTop = expandedAppletControlTop - (
			this.expandVerticallyCentered
				? (expandedAppletControlHeight - appletControlRect.height) / 2
				: 0
		);

		const expandedAppletControlTopClamped = clamp(
			adjustedTop,
			window.scrollY + headerHeight + 8,
			window.scrollY + window.innerHeight - expandedAppletControlHeight - 8
		);

		this.appletControlElement.style.top = `${expandedAppletControlTopClamped}px`;

		

		const expandAppletControlAnimation = this.appletControlElement.animate([
			{
				top: `${appletControlRect.top + window.scrollY}px`,
				left: `${appletControlRect.left}px`,
				width: `${appletControlRect.width}px`,
				height: `${appletControlRect.height}px`,
				paddingTop: "0",
				boxShadow: "none",
				transform: originalTransform,
				scale: originalScale
			},
			{
				top: `${expandedAppletControlTopClamped}px`,
				left: `${expandedAppletControlLeftAndWidth[0]}px`,
				width: `${expandedAppletControlLeftAndWidth[1]}px`,
				height: `${expandedAppletControlHeight}px`,
				paddingTop: `${this.expandedAppletControlPaddingTop}px`,
				boxShadow: expandedControlBoxShadow,
				transform: "none",
				scale: "none"
			}
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		const expandValueElementAnimation = this.valueElement?.animate?.([
			{
				boxShadow: valueElementBoxShadowOff,
				outline: valueElementOutlineOff,
				paddingLeft: "0",
				paddingRight: "0",
				paddingTop: "0",
				paddingBottom: "0",
				marginTop: "2px",
			},
			{
				boxShadow: valueElementBoxShadow,
				outline: valueElementOutline,
				paddingLeft: "4px",
				paddingRight: "4px",
				paddingTop: "2px",
				paddingBottom: "2px",
				marginTop: `${this.expandedValueElementMarginTop}px`
			},
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		await Promise.all([
			expandAppletControlAnimation.finished,
			expandValueElementAnimation?.finished ?? Promise.resolve(),
			this.onExpand(animationTime)
		]);

		expandAppletControlAnimation.cancel();
		expandValueElementAnimation?.cancel?.();

		this.afterExpand();

		this.#isAnimating = false;

		this.onResize();

		this.appletControlElement.style.pointerEvents = "auto";

		document.documentElement.addEventListener("pointerdown", this.#boundOnPointerdown);
		document.documentElement.addEventListener("keydown", this.#boundOnKeydown);
	}



	async contract(animationTime = expandAnimationTime)
	{
		if (this.isExpanded)
		{
			if (document.startViewTransition && siteSettings.reduceMotion)
			{
				viewTransition(() => this.#contract(0), expandAnimationTime);
			}

			else
			{
				this.#contract(animationTime);
			}
		}
	}

	async #contract(animationTime)
	{
		const expandedData = expandedElements.get(this.appletControlElement);

		if (!expandedData)
		{
			return;
		}

		this.#isAnimating = true;

		this.valueElement?.blur?.();

		this.beforeContract();



		// Removing this immediately prevents a second close from starting mid-animation.
		expandedElements.delete(this.appletControlElement);

		const appletControlRect = this.appletControlElement.getBoundingClientRect();

		// If the document had scrolled and the element is now position sticky, it needs to
		// go back to absolute at its current position so it can animate properly.
		this.appletControlElement.style.position = "absolute";
		this.appletControlElement.style.top = `${appletControlRect.top + window.scrollY}px`;

		const { placeholder, originalCssText } = expandedData;

		// We copy these off the placeholder because they may have changed since opening.
		const gridRow = placeholder.style.gridRow;
		const gridColumn = placeholder.style.gridColumn;
		const left = placeholder.style.left;

		// First measure where everything should go.
		placeholder.remove();

		this.appletControlElement.style.gridRow = gridRow;
		this.appletControlElement.style.gridColumn = gridColumn;
		this.appletControlElement.style.left = left;

		const cssText = this.appletControlElement.style.cssText;
		this.appletControlElement.style.cssText = originalCssText;

		Object.assign(this.appletControlElement.style, {
			transform: "",
			scale: "",
			transition: "",
			gridRow,
			gridColumn,
			left
		});

		if (this.valueElement)
		{
			Object.assign(this.valueElement.style, {
				boxShadow: valueElementBoxShadowOff,
				outline: valueElementOutlineOff,
				paddingLeft: "0",
				paddingRight: "0",
				paddingTop: "0",
				paddingBottom: "0",
				marginTop: "2px"
			});
		}

		this.resetToContractedState();



		const appletControlFinalRect = this.appletControlElement.getBoundingClientRect();

		// Now put it all back so the animation works.
		this.appletControlElement.style.cssText = cssText;

		this.appletControlElement.before(placeholder);

		this.appletControlElement.style.pointerEvents = "none";
		this.appletControlElement.style.zIndex = 50;

		const contractAppletControlAnimation = this.appletControlElement.animate([
			{
				top: `${appletControlRect.top + window.scrollY}px`,
				left: `${appletControlRect.left}px`,
				width: `${appletControlRect.width}px`,
				height: `${appletControlRect.height}px`,
				paddingTop: `${this.expandedAppletControlPaddingTop}px`,
				boxShadow: expandedControlBoxShadow,
			},
			{
				top: `${appletControlFinalRect.top + window.scrollY}px`,
				left: `${appletControlFinalRect.left}px`,
				width: `${appletControlFinalRect.width}px`,
				height: `${appletControlFinalRect.height}px`,
				paddingTop: "0",
				boxShadow: "none",
			}
		], {
			duration: animationTime,
			easing: appletControlEasing,
			fill: "forwards"
		});

		const contractValueElementAnimation = this.valueElement?.animate?.([
			{
				boxShadow: valueElementBoxShadow,
				outline: valueElementOutline,
				paddingLeft: "4px",
				paddingRight: "4px",
				paddingTop: "2px",
				paddingBottom: "2px",
				marginTop: `${this.expandedValueElementMarginTop}px`
			},
			{
				boxShadow: valueElementBoxShadowOff,
				outline: valueElementOutlineOff,
				paddingLeft: "0",
				paddingRight: "0",
				paddingTop: "0",
				paddingBottom: "0",
				marginTop: "2px"
			}
		], { duration: animationTime, easing: appletControlEasing, fill: "forwards" });

		await Promise.all([
			contractAppletControlAnimation.finished,
			contractValueElementAnimation?.finished ?? Promise.resolve(),
			this.onContract(animationTime)
		]);

		// And finally restore the inline styles.
		this.appletControlElement.style.cssText = originalCssText;
		Object.assign(this.appletControlElement.style, {
			gridRow,
			gridColumn,
			left
		});
		placeholder.remove();

		this.appletControlElement.classList.remove(
			"expanded",
			"no-hover",
			"hover",
			"hover-reduce-motion"
		);

		
		contractAppletControlAnimation.cancel();
		contractValueElementAnimation?.cancel?.();

		this.isExpanded = false;
		this.#isAnimating = false;

		this.afterContract();

		document.documentElement.removeEventListener("pointerdown", this.#boundOnPointerdown);
		document.documentElement.removeEventListener("keydown", this.#boundOnKeydown);
	}

	// Classes that extend this can use these to add additional logic before/after the animation,
	// or additional animations entirely.

	beforeExpand() {}
	resetToExpandedState() {}
	async onExpand(_animationTime, _nameValueElementDistance) {}
	afterExpand() {}

	beforeContract() {}
	resetToContractedState() {}
	async onContract(_animationTime, _nameValueElementDistance) {}
	afterContract() {}

	onResize(fromScroll = false)
	{
		if (
			!this.isExpanded
			|| this.#isAnimating
			|| fromScroll && this.lastPointerType === "touch"
		) {
			return;
		}

		const expandedData = expandedElements.get(this.appletControlElement);

		if (!expandedData)
		{
			throw new Error("Cannot find expanded data");
		}

		const placeholder = expandedData.placeholder;

		const rect = placeholder.getBoundingClientRect();

		const expandedLeftAndWidth = this.getExpandedLeftAndWidth(rect.left, rect.width);

		Object.assign(this.appletControlElement.style, {
			left: `${expandedLeftAndWidth[0]}px`,
			width: `${expandedLeftAndWidth[1]}px`,
			height: "auto",
		});



		// The height of the placeholder can change due to other elements' height changing,
		// so we need to recalculate it. However, there are multiple problems:
		// first, setting the height to auto can make it zero if it's the only thing on its row.
		// Second, if there is something else on the row, then setting the height to auto
		// can shrink them, because this element was the only thing keeping the
		// height where it was.
		const previousSibling = placeholder.previousElementSibling;
		// The next sibling is the expanded element.
		const nextSibling = placeholder.nextElementSibling?.nextElementSibling;

		const previousSiblingHeight = previousSibling?.getBoundingClientRect?.()?.height;
		const nextSiblingHeight = nextSibling?.getBoundingClientRect?.()?.height;

		// Collapsing the placeholder can briefly make the page shorter, and if it's scrolled to
		// the bottom, measuring it in that state makes the browser clamp the scroll position
		// and never restore it. Holding the body's height prevents that.
		const originalBodyMinHeight = document.body.style.minHeight;
		document.body.style.minHeight = `${document.body.getBoundingClientRect().height}px`;

		placeholder.style.height = "auto";

		const rect2 = placeholder.getBoundingClientRect();
		let placeholderHeight = rect2.height;

		const newPreviousSiblingHeight = previousSibling?.getBoundingClientRect?.()?.height;
		const newNextSiblingHeight = nextSibling?.getBoundingClientRect?.()?.height;

		if (
			placeholderHeight === 0
			|| newPreviousSiblingHeight !== previousSiblingHeight
			|| newNextSiblingHeight !== nextSiblingHeight
		) {
			placeholder.style.height = `${this.#lastPlaceholderHeight}px`;
			placeholderHeight = this.#lastPlaceholderHeight;
		}

		document.body.style.minHeight = originalBodyMinHeight;

		const rect3 = placeholder.getBoundingClientRect();
		this.#lastPlaceholderHeight = rect3.height;

		const expandedNaturalAppletControlHeight = this.appletControlElement
			.getBoundingClientRect().height;

		const expandedAppletControlHeight = Math.max(
			expandedNaturalAppletControlHeight,
			rect3.height + expandedCoveringControlHeightAdd
		);

		this.appletControlElement.style.height = `${expandedAppletControlHeight}px`;

		const headerHeight = headerElement.getBoundingClientRect().height;

		// Viewport coordinates.
		const naturalTop = rect3.top;

		const adjustedTop = naturalTop - (
			this.expandVerticallyCentered
				? (expandedAppletControlHeight - rect3.height) / 2
				: 0
		);

		const clampedTop = clamp(
			adjustedTop,
			headerHeight + 8,
			window.innerHeight + (window.visualViewport?.offsetTop ?? 0)
				- expandedAppletControlHeight - 8
		);

		if (this.attemptingConfirm)
		{
			this.appletControlElement.style.position = "absolute";
			this.appletControlElement.style.top = `${naturalTop + window.scrollY}px`;
			return;
		}

		// Like position sticky, pin to the viewport only while clamped, and otherwise
		// scroll with the document. On touchscreens, this is skipped and the control only
		// ever gets absolute positioning: iOS is really weird with position fixed elements
		// in general (specifically resizing the browser chrome is super choppy) and if the user
		// opened the control with touch, it's reasonable to assume they can't scroll the document
		// without touching the screen, which closes the control anyway.
		if (
			clampedTop !== naturalTop
			&& this.lastPointerType !== "touch"
		) {
			this.appletControlElement.style.position = "fixed";
			this.appletControlElement.style.top = `${clampedTop}px`;
		}

		else
		{
			this.appletControlElement.style.position = "absolute";
			this.appletControlElement.style.top = `${clampedTop + window.scrollY}px`;
		}
	}

	#scrollAboveKeyboard()
	{
		// The keyboard only shrinks the visual viewport, and only once it opens.
		window.visualViewport?.addEventListener("resize", () =>
		{
			if (document.activeElement !== this.valueElement)
			{
				return;
			}

			const { bottom } = this.appletControlElement.getBoundingClientRect();
			const overlap = bottom + 8 - window.visualViewport.height;

			if (overlap > 0)
			{
				window.scrollBy({
					top: overlap,
					behavior: "smooth"
				});
			}
		}, { once: true });
	}



	async attemptConfirm()
	{
		this.attemptingConfirm = true;

		this.onConfirm();

		this.attemptingConfirm = false;
	}
}