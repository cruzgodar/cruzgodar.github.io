import { compile } from "spruce";
import { sitemap } from "../scripts/src/sitemap.js";
import { write } from "./file-io.js";

function getIndexHTML(pageTitle, firstParagraphText, parentFolder)
{
	if (!pageTitle)
	{
		pageTitle = "Cruz Godar";
	}

	firstParagraphText ??= "Teacher, developer, mathematical illustrator.";

	// strip all tags from the text.
	firstParagraphText = firstParagraphText.replaceAll(/<[^>]*>/g, "");

	// strip dollar signs and asterisks
	firstParagraphText = firstParagraphText.replaceAll(/[$*]/g, "");

	// replace \times with x.
	firstParagraphText = firstParagraphText.replaceAll(/\\times/g, "x");

	// replace --- with em dashes.
	firstParagraphText = firstParagraphText.replaceAll(/&mdash;/g, "—");
	firstParagraphText = firstParagraphText.replaceAll(/&ndash;/g, "–");

	firstParagraphText = firstParagraphText.replaceAll(/&#x201C;/g, "\"");
	firstParagraphText = firstParagraphText.replaceAll(/&#x201D;/g, "\"");

	firstParagraphText = firstParagraphText.replaceAll(/&#x2018;/g, "'");
	firstParagraphText = firstParagraphText.replaceAll(/&#x2019;/g, "'");

	const length = firstParagraphText.length;

	if (length >= 137)
	{
		// Find the last space before the 137th character.
		let lastSpace = firstParagraphText.lastIndexOf(" ", 137);

		if (lastSpace === -1)
		{
			lastSpace = 137;
		}

		firstParagraphText = firstParagraphText.slice(0, lastSpace) + "...";
	}


	
	return /* html */`
<!DOCTYPE html>
<html lang="en">
<head>
	<title>${pageTitle}</title>

	<meta property="og:title" content="${pageTitle}"/>

	<meta property="og:type" content="website"/>

	<meta property="og:url" content="https://cruzgodar.com${parentFolder}"/>

	<meta property="og:image" content="https://cruzgodar.com${parentFolder}/cover.jpg"/>

	<meta property="og:image:type" content="image/jpeg"/>

	<meta property="og:description" content="${firstParagraphText}">

	<meta property="og:locale" content="en_US"/>

	<meta property="og:site_name" content="Cruz Godar"/>

	<meta name="keywords" content="cruz,godar,cruzgodar,math,teaching,blog,notes,applet">
	<meta name="author" content="Cruz Godar">
	<meta name="description" content="${firstParagraphText}">

	<meta charset="utf-8"/>

	<link rel="apple-touch-icon" sizes="57x57" href="/apple-icon-57x57.png">
	<link rel="apple-touch-icon" sizes="60x60" href="/apple-icon-60x60.png">
	<link rel="apple-touch-icon" sizes="72x72" href="/apple-icon-72x72.png">
	<link rel="apple-touch-icon" sizes="76x76" href="/apple-icon-76x76.png">
	<link rel="apple-touch-icon" sizes="114x114" href="/apple-icon-114x114.png">
	<link rel="apple-touch-icon" sizes="120x120" href="/apple-icon-120x120.png">
	<link rel="apple-touch-icon" sizes="144x144" href="/apple-icon-144x144.png">
	<link rel="apple-touch-icon" sizes="152x152" href="/apple-icon-152x152.png">
	<link rel="apple-touch-icon" sizes="180x180" href="/apple-icon-180x180.png">

	<link rel="icon" type="image/png" sizes="192x192"  href="/android-icon-192x192.png">
	<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
	<link rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png">
	<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">

	<link rel="manifest" href="/manifest.json">

	<link rel="stylesheet" type="text/css" href="/style/wilson.min.css">
	
	<link id="INDEXCSS" rel="stylesheet" type="text/css" href="/style/index.min.css">

	<link rel="preconnect" href="https://fonts.googleapis.com">
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
	<link href="https://fonts.googleapis.com/css2?family=Gentium+Book+Basic&family=Rubik&family=Source+Code+Pro&display=swap" rel="stylesheet">


	<meta name="msapplication-TileColor" content="#ffffff">
	<meta name="msapplication-TileImage" content="/ms-icon-144x144.png">
	<meta id="theme-color-meta" name="theme-color" content="#ffffff">

	<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">

	<meta name="apple-mobile-web-app-title" content="Cruz Godar">
	<meta name="apple-mobile-web-app-capable" content="yes">
	<meta name="mobile-web-app-capable" content="yes">
	<script>
		if (location.hostname === "cruzgodar.com" || location.hostname === "www.cruzgodar.com")
		{
			const beacon = document.createElement("script");

			beacon.type = "module";
			beacon.src = "https://static.cloudflareinsights.com/beacon.min.js";
			beacon.setAttribute("data-cf-beacon", '{"token": "cea85decd2f24b3fade40166c66cff45", "spa": false}');

			document.head.appendChild(beacon);
		}
	</script>

</head>

<body>
	<noscript>
		<div style="height: 5vh"></div>
		
		<p class="body-text" style="text-align: center">JavaScript is required to use this site and many others. Consider enabling it.</p>
	</noscript>
	
	<div id="card-container">
		<div id="card-close-button"><span>&#215;</span></div>
	</div>

	<div id="height-measurer"></div>
	
	<script type="module">
		const params = new URLSearchParams(window.location.search);

		window.OFFLINE = params.get("debug") === "2";
		window.DEBUG = window.OFFLINE || params.get("debug") === "1";

		if (window.DEBUG)
		{
			const style = document.createElement("link");
			style.setAttribute("rel", "stylesheet");
			style.setAttribute("type", "text/css");
			style.setAttribute("href", "/style/index.css");

			const oldStyle = document.head.querySelector("#INDEXCSS");
			oldStyle.before(style);
			oldStyle.remove();
		}

		import(window.DEBUG ? "/scripts/src/main.js" : "/scripts/src/main.min.js").then(module => module.loadSite("${parentFolder}"));
	</script>
</body>
</html>
`;
}



export default async function buildSpruceFile({
	source,
	absoluteFilePath,
	parentFolder,
	standardLibrary
}) {
	const html = (await compile(
		source,
		"html",
		{ filePath: absoluteFilePath, standardLibrary })
	).replaceAll(/[\t\n]/g, "");

	const matches = html.match(/<p.*?>(.+?)<\/p>/);
	
	const title = parentFolder === "/home"
		? "Cruz Godar"
		: sitemap[parentFolder]?.title;

	const firstParagraphText = parentFolder === "/home"
		? "Teacher, developer, mathematical illustrator."
		: matches?.[1];

	await write(`${parentFolder}/data.html`, html);

	if (sitemap[parentFolder])
	{
		const indexHtml = getIndexHTML(title, firstParagraphText, parentFolder);

		await write(`${parentFolder}/index.html`, indexHtml);
	}

	return html;
}