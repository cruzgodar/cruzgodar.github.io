import { BrownianTrees } from "./class.js";
import { Button, DownloadButton } from "/scripts/components/button.js";
import { NumberInput } from "/scripts/components/numberInput.js";
import { $ } from "/scripts/src/main.js";

export default function()
{
	const applet = new BrownianTrees({ canvas: $("#output-canvas") });

	const resolutionInput = new NumberInput({
		element: $("#resolution-input"),
		name: "Resolution",
		value: 500,
		min: 200,
		max: 2000,
		integer: true,
		snapPoints: [500, 1000],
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
		filename: () => "a-brownian-tree.png"
	});

	function run()
	{
		applet.run({ resolution: resolutionInput.value });
	}

	run();
}