import { changeScale } from "./animation.js";
import { currentlyTouchDevice } from "./interaction.js";
import { $$ } from "./main.js";
import { prefetchPage } from "./navigation.js";
import { siteSettings } from "./settings.js";

const elementSelectors = [
	["a:not(.image-link)", 1, () => false],
	[".carousel-dot", 1, () => false],
];

const scaleUpEasing = "cubic-bezier(0.5, 1, 0.75, 1)";
const scaleDownEasing = "cubic-bezier(0.25, 0, 0.5, 0)";

// These elements need to have their scale increased when hovered.
const elementSelectorsWithScale =
{
	"#logo img": {
		scale: 1.035,
		addBounceOnTouch: () => false,
		preventScaleWithIncreasedContrast: false
	},
	".image-link:not([data-card-id], .no-scale)": {
		scale: 1.04,
		addBounceOnTouch: () => false,
		preventScaleWithIncreasedContrast: false
	},
	".image-link[data-card-id]:not(.no-scale)": {
		scale: 1.04,
		addBounceOnTouch: () => true,
		preventScaleWithIncreasedContrast: false
	},
	".section-text-with-image-link": {
		scale: 1.04,
		addBounceOnTouch: () => false,
		preventScaleWithIncreasedContrast: false
	},
	".text-button:not(.dropdown, .nav-button)": {
		scale: 1.075,
		addBounceOnTouch: () => true,
		preventScaleWithIncreasedContrast: false
	},
	".text-button.dropdown": {
		scale: 1.075,
		addBounceOnTouch: () => false,
		preventScaleWithIncreasedContrast: false
	},
	".text-button.nav-button": {
		scale: 1.075,
		addBounceOnTouch: () => false,
		preventScaleWithIncreasedContrast: false
	},
	".checkbox-container": {
		scale: 1.1,
		addBounceOnTouch: () => true,
		preventScaleWithIncreasedContrast: false
	},
	".gallery-image-1-1 img": {
		scale: 1.075,
		addBounceOnTouch: () => true,
		preventScaleWithIncreasedContrast: true
	},
	".gallery-image-2-2 img": {
		scale: 1.0375,
		addBounceOnTouch: () => true,
		preventScaleWithIncreasedContrast: true
	},
	".gallery-image-3-3 img": {
		scale: 1.025,
		addBounceOnTouch: () => true,
		preventScaleWithIncreasedContrast: true
	},
};


// Adds a listener to every element that needs a hover event.
export function initHoverEvents()
{
	for (const selector of elementSelectors)
	{
		for (const element of $$(selector[0]))
		{
			addHoverEventWithScale({
				element,
				scale: selector[1],
				addBounceOnTouch: selector[2]
			});
		}
	}
	
	for (const [selector, options] of Object.entries(elementSelectorsWithScale))
	{
		for (const element of $$(selector))
		{
			addHoverEventWithScale({
				element,
				scale: options.scale,
				addBounceOnTouch: options.addBounceOnTouch,
				preventScaleWithIncreasedContrast:
					options.preventScaleWithIncreasedContrast
			});
		}
	}

	for (const element of $$("a"))
	{
		element.addEventListener("mouseenter", () =>
		{
			// Not element.href -- that resolves to an absolute url, so it always
			// starts with "h" and this check never passed.
			const href = element.getAttribute("href");

			if (href && href[0] === "/")
			{
				prefetchPage(href);
			}
		});
	}
}

export function addHoverEvent({
	element,
	scale = 1.1,
	addBounceOnTouch = () => false,
	// eslint-disable-next-line no-unused-vars
	callback = (isHovering) => {}
}) {
	element.addEventListener("mouseenter", () =>
	{
		if (!currentlyTouchDevice && !element.classList.contains("no-hover"))
		{
			element.classList.add("hover");

			callback(true);
		}
	});

	element.addEventListener("mouseleave", () =>
	{
		if (!currentlyTouchDevice && !element.classList.contains("no-hover"))
		{
			element.classList.remove("hover");

			element.blur();

			callback(false);
		}
	});

	let increaseScaleAnimation;

	element.addEventListener("touchstart", async () =>
	{
		if (
			!addBounceOnTouch()
				|| siteSettings.reduceMotion
				|| element.classList.contains("no-hover")
		) {
			return;
		}

		const currentScale = getComputedStyle(element).scale;

		increaseScaleAnimation = element.animate([
			{ scale: currentScale },
			{ scale },
		], { duration: 100, easing: scaleUpEasing, fill: "forwards" });
	});

	element.addEventListener("touchend", async () =>
	{
		if (
			!addBounceOnTouch()
				|| siteSettings.reduceMotion
				|| element.classList.contains("no-hover")
		) {
			return;
		}

		try { await increaseScaleAnimation.finished; }
		catch {/* Canceled */}

		increaseScaleAnimation.cancel();
		increaseScaleAnimation = element.animate([
			{ scale },
			{ scale: 1 },
		], { duration: 100, easing: scaleDownEasing, fill: "forwards" });

		await increaseScaleAnimation.finished;
		increaseScaleAnimation.cancel();
	});
}

export function addHoverEventWithScale({
	element,
	scale,
	addBounceOnTouch = () => false,
	preventScaleWithIncreasedContrast = false,
	// eslint-disable-next-line no-unused-vars
	callback = (isHovering) => {}
}) {
	element.addEventListener("mouseenter", () =>
	{
		if (!currentlyTouchDevice && !element.classList.contains("no-hover"))
		{
			element.classList.add("hover");

			callback(true);

			if (siteSettings.reduceMotion)
			{
				element.classList.add("hover-reduce-motion");

				return;
			}

			if (siteSettings.increaseContrast && preventScaleWithIncreasedContrast)
			{
				return;
			}

			const targetScale = typeof scale === "number" ? scale : scale();

			changeScale({ element, scale: targetScale });
		}
	});

	element.addEventListener("mouseleave", () =>
	{
		if (currentlyTouchDevice || element.classList.contains("no-hover"))
		{
			return;
		}

		element.classList.remove("hover");
		element.classList.remove("hover-reduce-motion");

		callback(false);

		changeScale({ element, scale: 1 });
	});

	let increaseScaleAnimation;

	element.addEventListener("touchstart", async () =>
	{
		if (
			!addBounceOnTouch()
				|| siteSettings.reduceMotion
				|| element.classList.contains("no-hover")
		) {
			return;
		}

		const currentScale = getComputedStyle(element).scale;
		const targetScale = typeof scale === "number" ? scale : scale();

		increaseScaleAnimation = element.animate([
			{ scale: currentScale },
			{ scale: targetScale },
		], { duration: 100, easing: scaleUpEasing, fill: "forwards" });
	});

	const onTouchend = async () =>
	{
		if (
			!addBounceOnTouch()
				|| siteSettings.reduceMotion
				|| element.classList.contains("no-hover")
		) {
			return;
		}

		try { await increaseScaleAnimation.finished; }
		catch {/* Canceled */}

		const targetScale = typeof scale === "number" ? scale : scale();

		increaseScaleAnimation.cancel();
		increaseScaleAnimation = element.animate([
			{ scale: targetScale },
			{ scale: 1 },
		], { duration: 100, easing: scaleDownEasing, fill: "forwards" });

		await increaseScaleAnimation.finished;
		increaseScaleAnimation.cancel();
	};

	element.addEventListener("touchend", onTouchend);
	element.addEventListener("pointercancel", onTouchend);
}

export function removeHoverEvents()
{
	const globalSelector = elementSelectors.map(selector => selector[0])
		.concat(Object.keys(elementSelectorsWithScale))
		.join(",");

	for (const element of $$(globalSelector))
	{
		element.classList.remove("hover");
	}
}

export function initFocusEvents()
{
	for (const element of $$(".focus-on-child"))
	{
		element.addEventListener("focus", () =>
		{
			element.children[0].focus();
		});
	}
}