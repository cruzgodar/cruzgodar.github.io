import { CalcudokuGenerator } from "./class.js";
import { Button } from "/scripts/components/button.js";
import { NumberInput } from "/scripts/components/numberInput.js";
import { $ } from "/scripts/src/main.js";

export default function()
{
	const applet = new CalcudokuGenerator({ canvas: $("#output-canvas") });

	const gridSizeInput = new NumberInput({
		element: $("#grid-size-input"),
		name: "Grid Size",
		value: 6,
		min: 3,
		max: 10,
		integer: true,
		onConfirm: run,
	});

	const maxCageSizeInput = new NumberInput({
		element: $("#max-cage-size-input"),
		name: "Max Cage Size",
		value: 3,
		min: 2,
		max: 5,
		integer: true,
		onConfirm: run,
	});

	new Button({
		element: $("#generate-button"),
		name: "Generate",
		onInput: run
	});

	new Button({
		element: $("#download-button"),
		name: "Download",
		onInput: () =>
		{
			applet.drawGrid(true);
			applet.wilson.downloadFrame("a-calcudoku-puzzle.png");
			applet.drawGrid(false);
		}
	});

	function run()
	{
		applet.run({
			gridSize: gridSizeInput.value,
			maxCageSize: maxCageSizeInput.value
		});
	}

	applet.run({
		gridSize: 6,
		maxCageSize: 3
	});
}