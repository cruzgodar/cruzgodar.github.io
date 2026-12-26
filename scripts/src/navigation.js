import { clearCurrentlyLoadedApplets, currentlyLoadedApplets } from "../applets/applet.js";
import { resetAppletControlParentElements, resetExpandedAppletControls } from "../components/appletControl.js";
import { destroyCarousels } from "../components/carousels.js";
import {
	fadeDownOut,
	fadeLeftOut,
	fadeOut,
	fadeRightOut,
	fadeUpOut,
	opacityAnimationTime
} from "./animation.js";
import {
	bannerElement,
	bannerPages,
	preloadBanner
} from "./banners.js";
import { cardIsOpen, closeCard } from "./cards.js";
import { clearDesmosGraphs, desmosGraphs, returnPersistent3dGraphsToPool } from "./desmos.js";
import { loadPage } from "./loadPage.js";
import {
	clearTemporaryIntervals,
	clearTemporaryListeners,
	clearTemporaryParams,
	pageElement,
	pageUrl,
	setPageUrl,
	temporaryIntervals,
	temporaryListeners,
	temporaryParams
} from "./main.js";
import {
	forceThemePages,
	getQueryParams,
	revertTheme,
	setForcedTheme,
	setOnThemeChange,
	setRevertThemeTo,
	siteSettings,
	toggleDarkTheme
} from "./settings.js";
import { sitemap } from "./sitemap.js";
import { asyncFetch, sleep, viewTransition } from "./utils.js";

export let currentlyRedirecting = false;

export function setCurrentlyRedirecting(newCurrentlyRedirecting)
{
	currentlyRedirecting = newCurrentlyRedirecting;
}

let lastPageScroll = 0;

export let navigationTransitionType = 0;

const urlsFetched = new Set();



// Handles virtually all links.
export async function redirect({
	url,
	inNewTab = false,
	noStatePush = false,
	restoreScroll = false,
	noFadeOut = false,
	noFadeIn = false,
}) {
	if (currentlyRedirecting)
	{
		return;
	}

	// If we're going somewhere outside of the site,
	// open it in a new tab and don't screw with the opacity.
	if (
		inNewTab
		|| url.indexOf("http") !== -1
		|| url.slice(0, 4) === "data"
		|| url.indexOf("mailto:") !== -1
		|| url.slice(-4) == ".pdf"
	) {
		window.open(url, "_blank");
		return;
	}

	if (url === pageUrl)
	{
		return;
	}

	const additionalQueryParams = {};

	if (url.indexOf("?") !== -1)
	{
		const searchParams = new URLSearchParams(url.slice(url.indexOf("?")));

		for (const [key, value] of searchParams)
		{
			additionalQueryParams[key] = value;
		}

		url = url.slice(0, url.indexOf("?"));
	}

	if (url[url.length - 1] === "/")
	{
		url = url.slice(0, -1);
	}

	// Any pending param write belongs to the page we're leaving.
	flushPersistedState();

	currentlyRedirecting = true;

	const temp = window.scrollY;

	navigationTransitionType = getTransitionType(url);
	
	async function swapPageContents()
	{
		// Get the new data, fade out the page,
		// and preload the next page's banner if it exists.
		// When all of those things are successfully done,
		// replace the current html with the new stuff.
		
		const [text] = await Promise.all([
			asyncFetch(`${url}/data.html`),
			preloadBanner(url),
			fadeOutPage(noFadeOut),
			cardIsOpen ? closeCard() : Promise.resolve()
		]);

		// The incoming banner is warm in the cache now thanks to preloadBanner.
		// initBanner() does the rest once the new html is actually in the dom --
		// running it here would point bannerElement at the outgoing page's
		// banner, and everything else it does is either undone by unloadPage()
		// below or redone by initBanner() a moment later.

		if (url in forceThemePages)
		{
			setForcedTheme(forceThemePages[url]);

			if (siteSettings.darkTheme !== forceThemePages[url])
			{
				setRevertThemeTo(siteSettings.darkTheme);
				await toggleDarkTheme({ force: true, noAnimation: siteSettings.reduceMotion });
			}
		}

		else
		{
			revertTheme();
		}

		unloadPage();

		document.body.firstElementChild.insertAdjacentHTML(
			"beforebegin",
			`<div class="page"${opacityAnimationTime ? " style=\"opacity: 0\"" : ""}>${text}</div>`
		);

		setPageUrl(url);

		urlsFetched.add(url);

		loadPage(noFadeIn);
	}


	try
	{
		if (siteSettings.reduceMotion && document.startViewTransition)
		{
			const transition = viewTransition(swapPageContents, 170);

			// A view transition hands back three promises and we only await
			// .finished. An unobserved rejection on either of the others shows
			// up as an uncaught error in the console -- .ready rejects with an
			// InvalidStateError whenever a transition is superseded, and
			// .updateCallbackDone rejects with whatever swapPageContents threw.
			// .finished still rejects too, so the catch below is what acts.
			transition.ready.catch(() => {});
			transition.updateCallbackDone.catch(() => {});

			await transition.finished;
		}

		else
		{
			await swapPageContents();
		}
	}

	catch(ex)
	{
		// The new page's html is fetched before anything is torn down, so a
		// failure here leaves the current page intact -- just faded out. Fade it
		// back in and release the lock, since otherwise redirect() would return
		// early forever and every later navigation would silently do nothing.
		console.error(ex);

		pageElement.style.opacity = 1;

		if (bannerElement)
		{
			bannerElement.style.opacity = 1;
		}

		currentlyRedirecting = false;

		return;
	}


	
	// Record the page change in the url bar and in the browser history.
	if (noStatePush)
	{
		history.replaceState({ url }, document.title, getDisplayUrl(additionalQueryParams) || "/");
	}

	else
	{
		history.pushState({ url }, document.title, getDisplayUrl(additionalQueryParams) || "/");
	}



	// Restore the ability to scroll in case it was removed.
	document.documentElement.style.overflowY = "scroll";
	document.body.style.overflowY = "visible";

	document.body.style.userSelect = "auto";
	document.body.style.WebkitUserSelect = "auto";


	if (restoreScroll)
	{
		window.scrollTo(0, lastPageScroll);
	}

	else if (navigationTransitionType === -1)
	{
		const savedScroll = parseInt(sessionStorage.getItem("scroll-" + url) ?? 0);
		window.scrollTo(0, savedScroll);
	}

	lastPageScroll = temp;
}



// Figures out what type of transition to use to get to this url.
// Returns 1 for deeper, -1 for shallower, 2 for a sibling to the right,
// -2 for one to the left, and 0 for anything else.
function getTransitionType(url)
{
	if (!(url in sitemap) || url === pageUrl || !pageUrl)
	{
		return 0;
	}



	let parent = pageUrl;

	while (parent !== "")
	{
		parent = sitemap[parent].parent;

		if (url === parent)
		{
			return -1;
		}
	}



	parent = url;

	while (parent !== "")
	{
		parent = sitemap[parent].parent;

		if (pageUrl === parent)
		{
			return 1;
		}
	}



	if (sitemap[url].parent === sitemap[pageUrl].parent)
	{
		const parent = sitemap[url].parent;

		if (sitemap[parent].children.indexOf(url) > sitemap[parent].children.indexOf(pageUrl))
		{
			return 2;
		}

		return -2;
	}

	return 0;
}



export function getDisplayUrl(additionalQueryParams = {})
{
	const queryParams = getQueryParams(additionalQueryParams);

	let displayUrl = pageUrl.replace(/\/home/, "/");
	
	if (displayUrl[displayUrl.length - 1] === "/")
	{
		displayUrl = displayUrl.slice(0, -1);
	}
	
	displayUrl = displayUrl + (queryParams ? `/?${queryParams}` : "");

	return displayUrl;
}



// Input components used to call history.replaceState() directly on every input
// event. A textarea fires one per keystroke, which the Cloudflare Web Analytics
// beacon logs as a separate pageload --- /applets/lambda-calculus was reporting
// 70,643 pageloads against 280 real visits because of it.
//
// Pending params accumulate instead of replacing each other: getQueryParams()
// merges into the *current* url, so dropping an intermediate call would lose
// that component's param entirely rather than just delaying it.

const persistedStateDelay = 500;

let pendingPersistedParams = {};
let persistedStateTimeoutId;

export function flushPersistedState()
{
	clearTimeout(persistedStateTimeoutId);

	persistedStateTimeoutId = undefined;

	if (Object.keys(pendingPersistedParams).length === 0)
	{
		return;
	}

	const params = pendingPersistedParams;

	pendingPersistedParams = {};

	window.history.replaceState({ url: pageUrl }, "", getDisplayUrl(params));
}

export function setPersistedState(additionalQueryParams = {})
{
	Object.assign(pendingPersistedParams, additionalQueryParams);

	clearTimeout(persistedStateTimeoutId);

	persistedStateTimeoutId = setTimeout(flushPersistedState, persistedStateDelay);
}



async function fadeOutPage(noFadeOut)
{
	if (!opacityAnimationTime)
	{
		return;
	}

	if (noFadeOut || siteSettings.reduceMotion)
	{
		pageElement.style.opacity = 0;

		if (bannerElement)
		{
			bannerElement.style.opacity = 0;
		}

		return;
	}



	// Fade out the current page's content.
	await (() =>
	{
		if (navigationTransitionType === 1)
		{
			return bannerElement
				? Promise.all([
					fadeUpOut({
						element: bannerElement,
						noOpacityChange: true
					}),
					fadeUpOut({ element: pageElement })
				])
				: fadeUpOut({ element: pageElement });
		}

		else if (navigationTransitionType === -1)
		{
			return bannerElement
				? Promise.all([
					fadeDownOut({
						element: bannerElement,
						noOpacityChange: true
					}),
					fadeDownOut({ element: pageElement })
				])
				: fadeDownOut({ element: pageElement });
		}

		else if (navigationTransitionType === 2)
		{
			return bannerElement
				? Promise.all([
					fadeLeftOut({
						element: bannerElement,
						noOpacityChange: true
					}),
					fadeLeftOut({ element: pageElement })
				])
				: fadeLeftOut({ element: pageElement });
		}

		else if (navigationTransitionType === -2)
		{
			return bannerElement
				? Promise.all([
					fadeRightOut({
						element: bannerElement,
						noOpacityChange: true
					}),
					fadeRightOut({ element: pageElement })
				])
				: fadeRightOut({ element: pageElement });
		}

		else
		{
			return bannerElement
				? Promise.all([
					fadeOut({
						element: bannerElement,
						noOpacityChange: true
					}),
					fadeOut({ element: pageElement })
				])
				: fadeOut({ element: pageElement });
		}
	})();

	await sleep(33);
}



function unloadPage()
{
	// Remove temporary things outside the page element.
	const elements = document.querySelectorAll(
		"script, .temporary-style, .WILSON_fullscreen-container, .temporary-element"
	);

	for (const element of elements)
	{
		element.remove();
	}
	
	for (const temporaryListener of temporaryListeners)
	{
		temporaryListener[0].removeEventListener(temporaryListener[1], temporaryListener[2]);
	}

	clearTemporaryListeners();



	for (const refreshId of temporaryIntervals)
	{
		clearInterval(refreshId);
	}

	clearTemporaryIntervals();



	// Return 3D calculators to the persistent pool (don't destroy them).
	returnPersistent3dGraphsToPool();

	// Destroy remaining (2D only) graphs.
	for (const key in desmosGraphs)
	{
		if (desmosGraphs[key]?.destroy)
		{
			desmosGraphs[key].destroy();
		}
	}

	clearDesmosGraphs();

	destroyCarousels();

	resetExpandedAppletControls();
	resetAppletControlParentElements();



	const searchParams = new URLSearchParams(window.location.search);

	for (const key of temporaryParams)
	{
		searchParams.delete(key);
	}

	const string = searchParams.toString();

	let displayUrl = pageUrl.replace(/\/home/, "/");

	if (displayUrl[displayUrl.length - 1] === "/")
	{
		displayUrl = displayUrl.slice(0, -1);
	}

	window.history.replaceState(
		{ url: pageUrl },
		"",
		displayUrl + (string ? `?${string}` : "")
	);

	clearTemporaryParams();

	document.documentElement.style.overscrollBehaviorY = "auto";



	setOnThemeChange(() => {});


	
	for (const applet of currentlyLoadedApplets)
	{
		if (applet?.destroy)
		{
			applet.destroy();
		}
	}

	clearCurrentlyLoadedApplets();

	pageElement.remove();
}

// Fetches (and caches) a url, including all the page images
// and banner images, and its scripts and styles.
export async function prefetchPage(url)
{
	url = url.replace(/^https*:\/\/.+?(\/.+)$/, (match, $1) => $1);

	// Strip any query string or hash, then the trailing slash, so the url
	// matches the keys in the sitemap.
	url = url.replace(/[?#].*$/, "");

	if (url[url.length - 1] === "/")
	{
		url = url.slice(0, -1);
	}

	const sitemapEntry = sitemap[url];

	// Anything not in the sitemap has no data.html to prefetch, and asking for
	// one is a guaranteed 404.
	if (!sitemapEntry || urlsFetched.has(url))
	{
		return;
	}

	urlsFetched.add(url);

	const urlsToFetch = [`${url}/data.html`];

	if (bannerPages.includes(url))
	{
		urlsToFetch.push(`${url}/banners/small.webp`);
	}

	if (sitemapEntry.customScript)
	{
		urlsToFetch.push(`${url}/scripts/index.min.js`);
	}

	if (sitemapEntry.customStyle)
	{
		urlsToFetch.push(`${url}/style/index.min.css`);
	}

	try
	{
		await Promise.all(urlsToFetch.map(urlToFetch => asyncFetch(urlToFetch)));
	}

	// eslint-disable-next-line no-unused-vars
	catch(_ex)
	{
		// A prefetch is pure optimization -- if it fails, drop it from the
		// cache set so the real navigation tries again, and stay quiet.
		urlsFetched.delete(url);
	}
}