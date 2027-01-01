import anime from "../anime.js";
import { addStyle } from "./main.js";

const scriptsLoaded =
{
	glsl: 0
};

// Loads a script with the given source and returns a promise for when it completes.
export function loadScript(src, isModule = false)
{
	return new Promise((resolve, reject) =>
	{
		if (scriptsLoaded[src])
		{
			resolve();
			return;
		}

		const script = document.createElement("script");

		if (isModule)
		{
			script.setAttribute("type", "module");
		}

		document.body.appendChild(script);

		script.onload = () =>
		{
			scriptsLoaded[src] = true;

			resolve();
		};

		script.onerror = reject;
		script.async = true;
		script.src = src;
	});
}



// Loads a style with the given href.
export function loadStyle(href)
{
	const style = document.createElement("link");

	style.setAttribute("rel", "stylesheet");
	style.setAttribute("type", "text/css");

	document.head.appendChild(style);

	style.setAttribute("href", href);

	return style;
}

export function sleep(ms)
{
	return new Promise(resolve => setTimeout(resolve, ms));
}

export function clamp(value, min, max)
{
	return Math.min(Math.max(value, min), max);
}

export function downloadFile(filename)
{
	const link = document.createElement("a");
	link.href = filename;
	link.download = filename.slice(filename.lastIndexOf("/") + 1);
	document.body.appendChild(link);
	link.click();
	link.remove();
}

export function downloadBlob(blob, filename)
{
	const url = URL.createObjectURL(blob);
	
	const anchor = document.createElement("a");
	anchor.href = url;
	anchor.download = filename;
	anchor.click();
	
	URL.revokeObjectURL(url);
}

export function downloadString(text, filename)
{
	downloadBlob(new Blob([text], { type: "text/plain" }), filename);
}

// GitHub Pages occasionally sheds burst load with a 5xx, and without a status
// check the error page's html gets spliced straight into the page as content or
// as a <style> tag. Check the status and give transient failures a few tries.
const numFetchAttempts = 3;

export async function asyncFetch(url)
{
	let lastError;

	for (let attempt = 0; attempt < numFetchAttempts; attempt++)
	{
		if (attempt !== 0)
		{
			// 200ms, then 600ms.
			await sleep(200 * 3 ** (attempt - 1));
		}

		try
		{
			const response = await fetch(url);

			if (!response.ok)
			{
				// Nothing on the site is generated on the fly, so a 4xx is a
				// missing file and will never succeed. Only retry 5xx and 429.
				if (response.status !== 429 && response.status < 500)
				{
					throw new Error(`Failed to fetch ${url}: ${response.status}`);
				}

				lastError = new Error(`Failed to fetch ${url}: ${response.status}`);

				continue;
			}

			return await response.text();
		}

		catch(ex)
		{
			// A network-level failure (offline, connection reset) is worth
			// retrying, but a status we already decided is fatal isn't.
			if (ex instanceof Error && /: \d{3}$/.test(ex.message))
			{
				throw ex;
			}

			lastError = ex;
		}
	}

	throw lastError;
}

export async function animate(
	update,
	duration,
	easing = "easeOutQuad",
) {
	if (duration === 0)
	{
		update(1);
		return;
	}
	
	const dummy = { t: 0 };
	
	await anime({
		targets: dummy,
		t: 1,
		duration,
		easing,
		update: () => update(dummy.t),
		complete: () => update(1),
	}).finished;
}

export async function viewTransition(transitionFunction, duration)
{
	if (!document.startViewTransition)
	{
		await transitionFunction();
		return;
	}

	const temporaryStyleElement = addStyle(`
		::view-transition-group(*),
		::view-transition-old(*),
		::view-transition-new(*)
		{
			animation-duration: ${duration}ms;
		}
	`);

	const transition = document.startViewTransition(transitionFunction);

	if (transition.finished !== undefined)
	{
		await transition.finished;
	}

	else
	{
		await sleep(duration);
	}

	temporaryStyleElement.remove();
}

export function fuzzySearch(query, names, threshold = 0.3)
{
	const results = [];
	const lowerQuery = query.toLowerCase();
	
	for (const name of names)
	{
		const score = calculateSimilarity(lowerQuery, name.toLowerCase());
		
		if (score >= threshold)
		{
			results.push({ name, score });
		}
	}
	
	// Sort by score (highest first)
	return results
		.sort((a, b) => b.score - a.score)
		.map(result => result.name);
}

function calculateSimilarity(query, target)
{
	// Handle exact matches
	if (query === target)
	{
		return 1.0;
	}
	
	// Handle empty strings
	if (query.length === 0 || target.length === 0)
	{
		return 0;
	}
	
	// Strong bias for starts-with matches
	if (target.startsWith(query))
	{
		return 0.95 + (0.05 * (query.length / target.length));
	}
	
	// Check for matches at word boundaries (after spaces)
	const words = target.split(" ");
	for (const word of words)
	{
		if (word.startsWith(query))
		{
			return 0.85 + (0.1 * (query.length / word.length));
		}
	}
	
	// Substring match (but not at start)
	if (target.includes(query))
	{
		return 0.6 + (0.2 * (query.length / target.length));
	}
	
	// Calculate positional character matching with heavy start bias
	let score = 0;
	let queryIndex = 0;
	
	for (let i = 0; i < target.length && queryIndex < query.length; i++)
	{
		if (target[i] === query[queryIndex])
		{
			// Give much higher weight to earlier matches
			const positionWeight = 1.0 - (i / target.length * 0.8);
			score += positionWeight;
			queryIndex++;
		}
	}
	
	// Normalize by query length
	return Math.min(score / query.length, 0.5); // Cap at 0.5 for non-substring matches
}

export function shuffleArray(array)
{
	for (let i = 0; i < array.length - 1; i++)
	{
		const j = Math.floor(Math.random() * (array.length - i - 1)) + i;

		const temp = array[i];
		array[i] = array[j];
		array[j] = temp;
	}
}


// Separation = 0 gives fully random hues.
// Separation = 1-3 gives a soft spread.
// Separation -> infty converges to maximally spaced hues
export function getRandomNonGreenHues({
	count,
	excludedRanges = [[45 / 360, 200 / 360]],
	separation = 4
}) {
	const sorted = [...excludedRanges].sort((a, b) => a[0] - b[0]);
	const allowed = [];
	let cursor = 0;

	for (const [start, end] of sorted)
	{
		if (cursor < start)
		{
			allowed.push([cursor, start]);
		}

		cursor = Math.max(cursor, end);
	}

	if (cursor < 1)
	{
		allowed.push([cursor, 1]);
	}

	const totalLength = allowed.reduce((sum, [a, b]) => sum + (b - a), 0);

	function sampleUniform()
	{
		let r = Math.random() * totalLength;

		for (const [start, end] of allowed)
		{
			const len = end - start;

			if (r <= len)
			{
				return start + r;
			}

			r -= len;
		}

		return allowed.at(-1)[1];
	}

	function hueDist(a, b)
	{
		const d = Math.abs(a - b);
		return Math.min(d, 1 - d);
	}

	const hues = [];

	for (let i = 0; i < count; i++)
	{
		let best = null;
		let bestDist = -1;

		for (let attempt = 0; attempt < 1000; attempt++)
		{
			const candidate = sampleUniform();

			if (hues.length === 0)
			{
				best = candidate;
				break;
			}

			const minDist = Math.min(...hues.map(h => hueDist(h, candidate)));

			if (minDist > bestDist)
			{
				best = candidate;
				bestDist = minDist;
			}

			// Normalize: max circular distance is 0.5, so minDist * 2 ∈ [0, 1].
			// At separation = 0, acceptance is always 1 (fully random).
			// Higher separation = stronger repulsion.
			if (Math.random() < (minDist * 2) ** separation)
			{
				break;
			}
		}

		hues.push(best);
	}

	return hues;
}



// Finds named properties in a (usually Desmos calculator) object.
export function searchProperties(obj, regex, seen = new WeakSet(), path = "")
{
	const results = [];

	if (obj === null || typeof obj !== "object")
	{
		return results;
	}

	if (seen.has(obj))
	{
		return results;
	}

	seen.add(obj);

	for (const key of Object.keys(obj))
	{
		const currentPath = path
			? `${path}.${key}`
			: key;

		if (regex.test(key))
		{
			results.push({ path: currentPath, key, value: obj[key] });
		}

		if (obj[key] !== null && typeof obj[key] === "object")
		{
			results.push(...searchProperties(obj[key], regex, seen, currentPath));
		}
	}

	return results;
}



export function addHapticTrigger(element)
{
	if (!element)
	{
		return;
	}

	const switchEl = document.createElement("input");

	switchEl.type = "checkbox";
	switchEl.setAttribute("switch", "");

	const styles = {
		position: "absolute",
		top: 0,
		left: 0,
		width: "100%",
		height: "100%",
		margin: 0,
		opacity: 0,
		cursor: "pointer",
		clipPath: "inset(0 round 999px)",
		touchAction: "manipulation"
	};

	Object.assign(switchEl.style, styles);

	switchEl.style.setProperty("-webkit-tap-highlight-color", "transparent");

	element.style.position = "relative";

	element.insertAdjacentElement("beforeend", switchEl);
	console.log(switchEl);
}