import { BarnsleyFern } from "./class.js";
import { Button, DownloadButton } from "/scripts/components/button.js";
import { NumberInput } from "/scripts/components/numberInput.js";
import { $ } from "/scripts/src/main.js";

export default function()
{
	const applet = new BarnsleyFern({ canvas: $("#output-canvas") });

	const resolutionInput = new NumberInput({
		element: $("#resolution-input"),
		name: "Resolution",
		value: 1500,
		min: 500,
		max: 2500,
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
		filename: () => "the-barnsley-fern.png"
	});

	run();

	async function run()
	{
		await resolutionInput.loaded;
		
		applet.run({ resolution: resolutionInput.value });
	}
}