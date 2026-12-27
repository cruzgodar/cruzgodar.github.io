import { WilsonsAlgorithm } from "./class.js";
import { BooleanInput } from "/scripts/components/booleanInput.js";
import { Button, DownloadButton } from "/scripts/components/button.js";
import { NumberInput } from "/scripts/components/numberInput.js";
import { $ } from "/scripts/src/main.js";

export default function()
{
	const applet = new WilsonsAlgorithm({ canvas: $("#output-canvas") });

	const gridSizeInput = new NumberInput({
		element: $("#grid-size-input"),
		name: "Grid Size",
		value: 50,
		min: 5,
		max: 200,
		integer: true,
		onConfirm: run,
	});

	const animateMazeInput = new BooleanInput({
		element: $("#animate-maze-input"),
		name: "Animate paths",
		value: true
	});

	const animateColoringInput = new BooleanInput({
		element: $("#animate-color-input"),
		name: "Animate color",
		value: true
	});

	const drawBordersInput = new BooleanInput({
		element: $("#draw-borders-input"),
		name: "Draw borders",
		value: true
	});

	new Button({
		element: $("#generate-button"),
		name: "Generate",
		onInput: run
	});

	new DownloadButton({
		element: $("#download-button"),
		applet,
		filename: () => "wilsons-algorithm.png"
	});

	function run()
	{
		applet.run({
			gridSize: gridSizeInput.value,
			animateMaze: animateMazeInput.value,
			animateColoring: animateColoringInput.value,
			noBorders: !drawBordersInput.value
		});
	}

	applet.run({
		gridSize: gridSizeInput.value,
		animateMaze: false,
		animateColoring: false,
		noBorders: !drawBordersInput.value
	});
}