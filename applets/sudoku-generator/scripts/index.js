import { SudokuGenerator } from "./class.js";
import { Button } from "/scripts/components/button.js";
import { $ } from "/scripts/src/main.js";

export default function()
{
	const applet = new SudokuGenerator({ canvas: $("#output-canvas") });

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
			applet.wilson.downloadFrame("a-sudoku-puzzle.png");
			applet.drawGrid(false);
		}
	});



	function run()
	{
		applet.run();
	}

	applet.run();
}