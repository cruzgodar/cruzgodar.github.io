import { ChaosGame } from "./class.js";
import { Button, DownloadButton } from "/scripts/components/button.js";
import { NumberInput } from "/scripts/components/numberInput.js";
import { $ } from "/scripts/src/main.js";

export default function()
{
	const applet = new ChaosGame({ canvas: $("#output-canvas") });

	const resolutionInput = new NumberInput({
		element: $("#resolution-input"),
		name: "Resolution",
		value: 750,
		min: 100,
		max: 1500,
		snapPoints: [750],
		integer: true,
		onConfirm: run,
	});

	const numVerticesInput = new NumberInput({
		element: $("#num-vertices-input"),
		name: "Vertices",
		value: 6,
		min: 3,
		max: 8,
		integer: true,
		onConfirm: run,
	});

	new Button({
		element: $("#generate-button"),
		name: "Generate",
		onInput: run
	});

	new DownloadButton({
		element: $("#download-button"),
		applet,
		filename: () => "a-chaos-game.png"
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