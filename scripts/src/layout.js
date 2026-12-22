import { setBannerMaxScroll } from "./banners.js";
import { currentCard, resizeCard } from "./cards.js";
import { headerElement } from "./header.js";
import {
	$$
} from "./main.js";

export const pageWidth = 1150;

export let aspectRatio = window.innerWidth / window.innerHeight;
export let navigationAnimationDistanceVertical = Math.min(window.innerHeight / 20, 25);
export let navigationAnimationDistanceHorizontal = Math.min(window.innerWidth / 20, 25);

// A somewhat hack to make the content not have wildly varying margins
// between e.g. desktop Chrome and iOS Safari.
export const heightMeasurerElement = document.body.querySelector("#height-measurer");

export let viewportHeight = heightMeasurerElement
	? 100 * heightMeasurerElement.getBoundingClientRect().height
	: window.innerHeight;

export const likelyWindowChromeHeight = viewportHeight - window.innerHeight;

export function onResize()
{
	viewportHeight = heightMeasurerElement
		? 100 * heightMeasurerElement.getBoundingClientRect().height - likelyWindowChromeHeight
		: window.innerHeight;
		
	setBannerMaxScroll(
		Math.min(
			viewportHeight - 40 - (headerElement ? headerElement.offsetHeight : 0),
			document.body.offsetHeight - window.innerHeight
		)
	);

	navigationAnimationDistanceVertical = Math.min(window.innerHeight / 20, 25);
	navigationAnimationDistanceHorizontal = Math.min(window.innerWidth / 20, 25);

	aspectRatio = window.innerWidth / window.innerHeight;



	resizeCard();



	// Fix the logo cause Firefox is dumb.
	const element = headerElement?.children[0]?.children[0];

	if (element)
	{
		element.style.width = `${element.getBoundingClientRect().height}px`;
	}

	updateImageLinks();



	// Handle images in cards.

	if (currentCard)
	{
		const image = currentCard.querySelector("img.gallery-card-image");

		if (image)
		{
			const rectHeight = currentCard.getBoundingClientRect().height;
			const imageHeight = image.getBoundingClientRect().height;
			const margin = window.innerWidth <= 500 ? 8 : 16;

			image.style.maxHeight = `calc(100vh - ${rectHeight - imageHeight + 2 * margin}px)`;
		}
	}
}

export function initOnResize()
{
	window.addEventListener("resize", onResize);
}



function updateImageLinks()
{
	const mainWidth = window.innerWidth - (window.innerWidth <= 500 ? 32 : 64);
	const imageLinksWidth = Math.min(mainWidth, 6 * 175 + 5 * 16);
	const breakpoints = [289, 545, 711, 877, 1043];
	let numImageLinksPerRow = 1;
	let index = 0;

	while (window.innerWidth > breakpoints[index] && index < breakpoints.length)
	{
		numImageLinksPerRow++;
		index++;
	}

	const imageLinkWidth = (imageLinksWidth - 16 * (numImageLinksPerRow - 1)) / numImageLinksPerRow;



	for (const imageLinksElement of $$(".image-links"))
	{
		if (imageLinksElement.children.length <= numImageLinksPerRow)
		{
			imageLinksElement.style.gridTemplateColumns = `repeat(${imageLinksElement.children.length}, ${imageLinkWidth}px)`;
		}

		else
		{
			imageLinksElement.style.removeProperty("grid-template-columns");
		}
	}
}