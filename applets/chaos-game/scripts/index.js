import { DownloadButton, GenerateButton } from "../../../scripts/components/buttonsOld.js";
import { ChaosGame } from "./class.js";
import { TextBox } from "/scripts/components/textBoxes.js";
import { $ } from "/scripts/src/main.js";

export default function()
{
	const applet = new ChaosGame({ canvas: $("#output-canvas") });

	new GenerateButton({
		element: $("#generate-button"),
		onClick: run
	});

	new DownloadButton({
		element: $("#download-button"),
		applet,
		filename: () => "a-chaos-game.png"
	});

	const resolutionInput = new TextBox({
		element: $("#resolution-input"),
		name: "Resolution",
		value: 1000,
		minValue: 100,
		maxValue: 3000,
		onEnter: run,
	});

	const numVerticesInput = new TextBox({
		element: $("#num-vertices-input"),
		name: "Vertices",
		value: 6,
		minValue: 3,
		maxValue: 8,
		onEnter: run,
	});

	function run()
	{
		applet.run({
			resolution: resolutionInput.value,
			numVertices: numVerticesInput.value
		});
	}

	run();
}