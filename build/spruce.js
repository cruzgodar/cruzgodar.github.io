import { sitemap } from "../scripts/src/sitemap.js";
import { renderMathInText } from "./renderMath.js";
import { document } from "./spruceStdlib.js";

export async function bannerDocument(body)
{
	return /* html */`<div id="banner">
	<div id="banner-small"></div>
	<div id="banner-large"></div>
</div>

<div id="content-container">
	<div id="content">
		${await document(body)}
	</div>
</div>`;
}



export function link({ displayText, url, inNewTab = false })
{
	const inNewTabHtml = inNewTab ? " data-in-new-tab=\"1\"" : "";

	return /* html */`<a href="${url}"${inNewTabHtml}>${displayText}</a>`;
}


export const gap = "<div style=\"height: 32px\"></div>";



export function carousel(...blocks)
{
	return /* html */`
		<div class="carousel">
			<div class="carousel-content">
				${blocks.map(block => `<div class="carousel-entry">${block}</div>`).join("")}
			</div>

			<div class="carousel-dots">
				${"<div class=\"carousel-dot\"><div class=\"fill\"></div></div>".repeat(blocks.length)}
			</div>
		</div>
	`;
}

export function clickTap(clickText, tapText)
{
	return /* html */`<span class="click-tap"><span>${clickText}</span><span>${tapText}</span></span>`;
}

// The arguments alternate id, size, id, size...
export function galleryBlock(...data)
{
	if (data.length % 2 !== 0)
	{
		throw new Error("Invalid number of arguments");
	}

	let html = "<div class=\"gallery-block\">";

	for (let i = 0; i < data.length; i += 2)
	{
		const id = data[i];
		const size = data[i + 1];

		html = /* html */`${html}
		<div class="gallery-image-${size}-${size}">
			<img src="/graphics/general-icons/placeholder.png" data-src="/gallery/thumbnails/${id}.webp" data-image-id="${id}" />
		</div>`;
	}

	return /* html */`${html}</div>`;
}


// data is an array of objects of the form
// {
//   url,
//   name,
//   forCard: boolean,
//   inNewTab: boolean
//   // optional override for the default path.
//   coverPath: string
// },
// or alternately strings, in which case they're just treated as urls.
export async function imageLinks(data)
{
	const html = (await Promise.all(data.map(async item =>
	{
		if (typeof item === "string")
		{
			item = { url: item };
		}

		const url = resolveUrl(item.url);

		const idPieces = url.split(".")[0].split("/");
		const id = idPieces[idPieces.length - 1];

		if (
			item.name === undefined
			&& sitemap[url] === undefined
			&& item.coverPath === undefined
		) {
			throw new Error(`${url} is not in sitemap!`);
		}

		const name = item.name ?? sitemap[url].title;

		// A title can contain math ("Section 3.6: $u$-Substitution"), which has
		// to be rendered where it's shown but left as written in the alt text.
		const displayName = await renderMathInText(name);

		if (item.forCard)
		{
			const slicedUrl = url.slice(0, url.lastIndexOf("/"));
			const src = `${slicedUrl}/cards/${id}/cover.webp`;

			return /* html */`
				<a href="${slicedUrl}/?card=${id}" data-card-id="${id}" class="image-link">
					<img src="/graphics/general-icons/placeholder.png" data-src="${item.coverPath ?? src}" alt="${name}" tabindex="1" />

					<p class="image-link-subtext">${displayName}</p>
				</a>
			`;
		}

		// pdf files, etc.
		const imgSrc = url.includes(".")
			? `${url.slice(0, url.lastIndexOf("/"))}/cover.webp`
			: `${url}/cover.webp`;

		return /* html */`
		<a href="${url}"${item.inNewTab ? " data-in-new-tab=\"1\"" : ""} class="image-link">
			<img src="/graphics/general-icons/placeholder.png" data-src="${item.coverPath ?? imgSrc}" alt="${name}" tabindex="1" />

			<p class="image-link-subtext">${displayName}</p>
		</a>`;
	}))).join("");

	return /* html */`<div style="display: flex; justify-content: center; width: 100%;">
	<div class="image-links">${html}</div>
</div>`;
}



export function card(id, name, body)
{
	if (name)
	{
		return /* html */`<div id="${id}-card" class="card"><h1 class="heading-text">${name}</h1>${body}</div>`;
	}

	return /* html */`<div id="${id}-card" class="card">${body}</div>`;
}

export function externalCard(id)
{
	return /* html */`<div id="${id}-card" class="card external-card"></div>`;
}



export function debug(body)
{
	return /* html */`<div class="DEBUG">${body}</div>`;
}



export function center(body)
{
	return /* html */`<p class="body-text center-if-needed"><span>${body}</span></p>`;
}



export function desmos(id)
{
	return /* html */`<div class="desmos-border"><div id="${id}" class="desmos-container"></div></div>`;
}



function resolveUrl(url)
{
	if (url.startsWith("http"))
	{
		return url;
	}

	const repoPath = globalThis.filePath.replace(/^.+?cruzgodar\.github\.io/, "");
	const pageUrl = repoPath.slice(0, repoPath.lastIndexOf("/"));

	return url[0] === "/" ? url : pageUrl + "/" + url;
}



const controlsFunctions = {
	number,
	string,
	boolean,
	setelement,
	button,
	setelementbutton,
};

const controlsFunctionCategories = {
	number: "input",
	string: "input",
	boolean: "input",
	setelement: "input",
	button: "button",
	setelementbutton: "button"
};

// data is an object whose keys are IDs and whose values are either types or
// objects of the form { type, name }. Names normally come from the applet's JS,
// but nothing typesets math in the browser, so a name containing math has to be
// given here instead and left out of the JS.
export async function controls(data)
{
	let html = "<div class=\"applet-controls\">";
	let lastType = "";

	for (const [id, value] of Object.entries(data))
	{
		const { type, name = "" } = typeof value === "string" ? { type: value } : value;

		// Start a new row every time there is a change in type from buttons
		// to inputs and vice versa.
		const startNewRow = controlsFunctionCategories[type]
			!== controlsFunctionCategories[lastType]
			&& lastType.length;
		const newRowClass = startNewRow ? " new-row" : "";

		lastType = type;

		const controlFunction = controlsFunctions[type];

		if (!controlFunction)
		{
			throw new Error(`${type} is not a valid control type`);
		}

		// Buttons can have multiple names, so their JS always sets the current one.
		if (name && type === "button")
		{
			throw new Error(`${id} is a button, so its name must be set in JS`);
		}

		const displayName = await renderMathInText(name);

		html = `${html}${controlFunction(id, newRowClass, displayName)}`;
	}

	return `${html}</div>`;
}

function number(id, newRowClass, name)
{
	return /* html */`
		<div id="${id}-input" data-control-id="${id}" class="applet-input-control applet-number-input${newRowClass}">
			<div class="name-value">
				<div class="applet-input-control-name">${name}</div>
				<input class="applet-input-control-value" type="text" enterkeyhint="done">
			</div>

			<div class="slider-container">
				<div class="slider-track"></div>
				<div class="slider-thumb"></div>
			</div>
		</div>
	`;
}

function string(id, newRowClass, name)
{
	return /* html */`
		<div id="${id}-input" data-control-id="${id}" class="applet-input-control applet-string-input${newRowClass}">
			<div class="name-value">
				<div class="applet-input-control-name">${name}</div>
				<div class="applet-input-control-value-container">
					<textarea class="applet-input-control-value" enterkeyhint="done" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea>
					<div class="applet-input-control-value-overlay"></div>
				</div>
			</div>
		</div>
	`;
}

function boolean(id, newRowClass, name)
{
	return /* html */`
		<div id="${id}-input" data-control-id="${id}" class="applet-input-control applet-boolean-input${newRowClass}">
			<div class="name-value">
				<div class="applet-input-control-name">${name}</div>
				<div class="applet-boolean-input-value"><div></div></div>
			</div>
		</div>
	`;
}

function setelement(id, newRowClass, name)
{
	return /* html */`
		<div id="${id}-input" data-control-id="${id}" class="applet-input-control applet-setelement-input${newRowClass}">
			<div class="name-value">
				<div class="applet-input-control-name">${name}</div>
				<div class="applet-setelement-input-value-container">
					<div class="applet-setelement-input-value"></div>
				</div>
			</div>
		</div>
	`;
}

function button(id, newRowClass)
{
	return /* html */`
		<div id="${id}-button" data-control-id="${id}" class="applet-input-control applet-button${newRowClass}">
			<div class="name-value">
				<div class="applet-input-control-name"></div>
			</div>
		</div>
	`;
}

function setelementbutton(id, newRowClass, name)
{
	return /* html */`
		<div id="${id}-button" data-control-id="${id}" class="applet-input-control applet-setelement-input${newRowClass}">
			<div class="name-value">
				<div class="applet-input-control-name">${name}</div>
				<div class="applet-setelement-input-value-container">
					<div class="applet-setelement-input-value"></div>
				</div>
			</div>
		</div>
	`;
}

export function navButtons()
{
	return /* html */`
		<div class="applet-controls nav-buttons">
			<div class="focus-on-child" tabindex="1">
				<button class="text-button linked-text-button nav-button previous-nav-button" type="button" tabindex="-1">Previous</button>
			</div>
			
			<div class="focus-on-child" tabindex="1">
				<button class="text-button linked-text-button nav-button home-nav-button" type="button" tabindex="-1">Home</button>
			</div>
			
			<div class="focus-on-child" tabindex="1">
				<button class="text-button linked-text-button nav-button next-nav-button" type="button" tabindex="-1">Next</button>
			</div>
		</div>
	`;
}



let count = 1;

export function problem(body)
{
	const output = `<p class="body-text homework-problem">${count}. ${body}</p>`;

	count++;

	return output;
}

export function problemNumber(offset)
{
	return count + offset;
}

export function problemNumberRange(startOffset, stopOffset)
{
	return `${count + startOffset}&ndash;${count + stopOffset}`;
}

export function problemNumberNextRange(length)
{
	return problemNumberRange(0, length - 1);
}

export function problemNumberPreviousRange(length)
{
	return problemNumberRange(-length, -1);
}


const notesEnvironmentNames =
{
	ex: "Example",
	exc: "Exercise",
	def: "Definition",
	prop: "Proposition",
	thm: "Theorem",
	method: "Method",
	cor: "Corollary",
	lem: "Lemma",
	proof: "Proof",
	axiom: "Axiom",
	aside: "Aside"
};

// options is an optional object.
function notesEnvironment(type, title, body, options)
{
	// Avoids awkward things like Theorem: The Fundamental Theorem.
	if (options?.title)
	{
		return /* html */`<div class="notes-${type} notes-environment"><div class="notes-${type}-title notes-title">${options.title}: ${title}</div>${body}</div>`;
	}

	if (
		title.toLowerCase().includes(notesEnvironmentNames[type].toLowerCase())
		|| options?.noTitle
	) {
		return /* html */`<div class="notes-${type} notes-environment"><div class="notes-${type}-title notes-title">${title}</div>${body}</div>`;
	}

	return /* html */`<div class="notes-${type} notes-environment"><div class="notes-${type}-title notes-title">${notesEnvironmentNames[type]}: ${title}</div>${body}</div>`;
}

export const ex = (title, body, options) => notesEnvironment("ex", title, body, options);
export const exc = (title, body, options) => notesEnvironment("exc", title, body, options);
export const def = (title, body, options) => notesEnvironment("def", title, body, options);
export const prop = (title, body, options) => notesEnvironment("prop", title, body, options);
export const thm = (title, body, options) => notesEnvironment("thm", title, body, options);
export const method = (title, body, options) => notesEnvironment("method", title, body, options);
export const cor = (title, body, options) => notesEnvironment("cor", title, body, options);
export const lem = (title, body, options) => notesEnvironment("lem", title, body, options);
export const proof = (title, body, options) => notesEnvironment("proof", title, body, options);
export const axiom = (title, body, options) => notesEnvironment("axiom", title, body, options);
export const aside = (title, body, options) => notesEnvironment("aside", title, body, options);



export function solution(body)
{
	return /* html */`<div class="solution">${body}</div>`;
}



export function color(text)
{
	const colors = {
		purple: "purple",
		blue: "blue",
		red: "red",
		orange: "orange",
		black: "black",
		gray: "black",
		green: "green",
	};

	const normalizedColor = colors[text.toLowerCase()];

	if (!normalizedColor)
	{
		throw new Error(`Unrecognized color: ${text}`);
	}

	return /* html */`<span class="distinguished-color-text ${normalizedColor}">${text}</span>`;
}



export function images(urls, invertible = false)
{
	const invertibleString = invertible ? " invertible" : "";

	const imgString = urls.map(url =>
	{
		return /* html */`
		<div class="notes-image${invertibleString}">
			<img src="/graphics/general-icons/placeholder.png" data-src="${resolveUrl(url)}"></img>
		</div>
		`;
	}).join("");

	return /* html */`<div class="notes-images">${imgString}</div>`;
}

export function canvas(id)
{
	if (id)
	{
		return /* html */`<div class="desmos-border canvas-container"><canvas id="${id}-canvas" class="output-canvas"></canvas></div>`;
	}

	else
	{
		return "<canvas id=\"output-canvas\" class=\"output-canvas\"></canvas>";
	}
}

export function meldedDesmos(id)
{
	return /* html */`<div class="desmos-border no-stretch" style="position: relative">
		<canvas id="${id}-canvas" style="width: 100%; height: 100%; border-radius: 16px; background: rgb(0, 0, 0)"></canvas>

		<div style="position: absolute; top: 0; left: 0; width: 100%; height: 100%">
			<div id="${id}" class="desmos-container melded"></div>
		</div>
	</div>`;
}