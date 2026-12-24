import { DownloadButton, GenerateButton } from "../../../scripts/components/buttonsOld.js";
import { BrownianTrees } from "./class.js";
import { TextBox } from "/scripts/components/textBoxes.js";
import { $ } from "/scripts/src/main.js";

export default function()
{
	const applet = new BrownianTrees({ canvas: $("#output-canvas") });

	new GenerateButton({
		element: $("#generate-button"),
		onClick: run
	});

	new DownloadButton({
		element: $("#download-button"),
		applet,
		filename: () => "a-brownian-tree.png"
	});

	const resolutionInput = new TextBox({
		element: $("#resolution-input"),
		name: "Resolution",
		value: 500,
		minValue: 200,
		maxValue: 2000,
		onEnter: run,
	});

	function run()
	{
		applet.run({ resolution: resolutionInput.value });
	}

	applet.run({ resolution: 500 });
}