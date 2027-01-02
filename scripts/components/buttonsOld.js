import {
	$$,
	pageUrl
} from "../src/main.js";
import { redirect } from "../src/navigation.js";
import { sitemap } from "../src/sitemap.js";


function initNavButtons()
{
	const parent = sitemap[pageUrl].parent;

	if (!parent)
	{
		return;
	}

	const list = sitemap[sitemap[pageUrl].parent].children;
	const index = list.indexOf(pageUrl);

	if (index === -1)
	{
		console.error("Page not found in page list!");

		return;
	}

	if (index > 0)
	{
		for (const element of $$(".previous-nav-button"))
		{
			element.addEventListener("click", (e) =>
			{
				redirect({ url: list[index - 1], inNewTab: e.metaKey });
			});
		}
	}

	else
	{
		for (const element of $$(".previous-nav-button"))
		{
			element.parentNode.remove();
		}
	}


	for (const element of $$(".home-nav-button"))
	{
		element.addEventListener("click", (e) =>
		{
			redirect({ url: sitemap[pageUrl].parent, inNewTab: e.metaKey });
		});
	}



	if (index < list.length - 1)
	{
		for (const element of $$(".next-nav-button"))
		{
			element.addEventListener("click", (e) =>
			{
				redirect({ url: list[index + 1], inNewTab: e.metaKey });
			});
		}
	}

	else
	{
		for (const element of $$(".next-nav-button"))
		{
			element.parentNode.remove();
		}
	}



	const navButtons = $$(".nav-buttons");
	if (navButtons && navButtons.length > 0)
	{
		navButtons[0].style.marginTop = "0";
		navButtons[0].style.marginBottom = "32px";
	}

	requestAnimationFrame(equalizeTextButtons);
}