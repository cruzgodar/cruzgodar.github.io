import { KickedRotator } from "./class.js";
import { Button, DownloadButton } from "/scripts/components/button.js";
import { NumberInput } from "/scripts/components/numberInput.js";
import { $ } from "/scripts/src/main.js";

export default function()
{
	const applet = new KickedRotator({ canvas: $("#output-canvas") });

	const resolutionInput = new NumberInput({
		element: $("#resolution-input"),
		name: "Resolution",
		value: 500,
		min: 100,
		max: 1000,
		snapPoints: [500],
		integer: true,
		onConfirm: run
	});

	const kInput = new NumberInput({
		element: $("#k-input"),
		name: "K",
		value: 1,
		min: 0,
		max: 4,
		snapPoints: [1],
		onConfirm: run
	});

	new Button({
		element: $("#generate-button"),
		name: "Generate",
		onInput: run
	});

	new DownloadButton({
		element: $("#download-button"),
		applet,
		filename: () => "a-kicked-rotator.png"
	});

	function run()
	{
		applet.run({
			resolution: resolutionInput.value,
			k: kInput.value,
		});
	}

	run();
}