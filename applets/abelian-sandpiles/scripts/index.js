import { NumberInput } from "../../../scripts/components/numberInput.js";
import { AbelianSandpiles } from "./class.js";
import { Button, DownloadButton } from "/scripts/components/button.js";
import { SetElementInput } from "/scripts/components/setElementInput.js";
import { $ } from "/scripts/src/main.js";

const palettes = {
	sakura: [[229, 190, 237], [149, 147, 217], [124, 144, 219]],
	desert: [[124, 106, 10], [186, 189, 141], [255, 218, 198]],
	nectarine: [[232, 247, 238], [184, 196, 187], [102, 63, 70]],
	parchment: [[32, 44, 57], [40, 56, 69], [184, 176, 141]],
	ivory: [[35, 44, 51], [90, 125, 124], [218, 223, 247]]
};

export default function()
{
	const applet = new AbelianSandpiles({ canvas: $("#output-canvas") });

	const resolutionInput = new NumberInput({
		element: $("#resolution-input"),
		name: "Grid Size",
		value: 319,
		min: 10,
		max: 2000,
		onConfirm: run,
	});

	const centerGrainsInput = new NumberInput({
		element: $("#center-grains-input"),
		name: "Center Grains",
		value: 16384,
		min: 1,
		max: 1000000,
		integer: true,
		exponential: true,
		onConfirm: run,
	});

	const surroundingGrainsInput = new NumberInput({
		element: $("#surrounding-grains-input"),
		name: "Surrounding Grains",
		value: 0,
		min: 0,
		max: 8,
		integer: true,
		onConfirm: run,
	});

	const computationSpeedInput = new NumberInput({
		element: $("#computation-speed-input"),
		name: "Computation Speed",
		value: 1,
		min: 1,
		max: 500,
		logarithmic: true,
		integer: true,
		onInput: onSliderInput,
	});

	const palettesDropdown = new SetElementInput({
		element: $("#palette-input"),
		name: "Palette",
		value: "nectarine",
		options: {
			nectarine: "Nectarine test",
			desert: "Desert",
			sakura: "Sakura",
			parchment: "Parchment",
			ivory: "Ivory"
		},
		contractOnConfirm: false,
		onConfirm: setPalette
	});

	new Button({
		element: $("#generate-button"),
		name: "Generate",
		onInput: run
	});

	new DownloadButton({
		element: $("#download-button"),
		applet,
		filename: () => "an-abelian-sandpile.png"
	});

	function run()
	{
		applet.run({
			resolution: resolutionInput.value,
			numGrains: centerGrainsInput.value,
			floodGrains: surroundingGrainsInput.value,
			computationsPerFrame: computationSpeedInput.value,
			palette: palettes[palettesDropdown.value || "nectarine"]
		});
	}

	function setPalette()
	{
		applet.setPalette(palettes[palettesDropdown.value || "nectarine"]);
	}

	applet.run({
		resolution: 50,
		numGrains: 2048,
		computationsPerFrame: 100,
		palette: palettes[palettesDropdown.value || "nectarine"]
	});

	function onSliderInput()
	{
		applet.computationsPerFrame = computationSpeedInput.value;
	}
}