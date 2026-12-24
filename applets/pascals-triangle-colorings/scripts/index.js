import { DownloadButton, GenerateButton } from "../../../scripts/components/buttonsOld.js";
import { PascalsTriangleColorings } from "./class.js";
import { TextBox } from "/scripts/components/textBoxes.js";
import { $ } from "/scripts/src/main.js";

export default function()
{
	const applet = new PascalsTriangleColorings({ canvas: $("#output-canvas") });

	new GenerateButton({
		element: $("#generate-button"),
		onClick: run
	});

	new DownloadButton({
		element: $("#download-button"),
		applet,
		filename: () => "a-pascals-triangle-coloring.png"
	});

	const resolutionInput = new TextBox({
		element: $("#resolution-input"),
		name: "Resolution",
		value: 2000,
		minValue: 500,
		maxValue: 4000,
		onEnter: run
	});

	const gridSizeInput = new TextBox({
		element: $("#grid-size-input"),
		name: "Triangle Size",
		value: 27,
		minValue: 9,
		maxValue: 243,
		onEnter: run
	});

	const numColorsInput = new TextBox({
		element: $("#num-colors-input"),
		name: "Colors",
		value: 3,
		minValue: 1,
		onEnter: run
	});

	function run()
	{
		applet.run({
			resolution: resolutionInput.value,
			gridSize: gridSizeInput.value,
			numColors: numColorsInput.value
		});
	}

	applet.run({
		resolution: 2000,
		gridSize: 27,
		numColors: 3,
		maximumSpeed: true
	});
}