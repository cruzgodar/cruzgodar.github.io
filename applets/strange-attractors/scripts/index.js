import { StrangeAttractors } from "./class.js";
import { BooleanInput } from "/scripts/components/booleanInput.js";
import { Button, DownloadButton } from "/scripts/components/button.js";
import { NumberInput } from "/scripts/components/numberInput.js";
import { $ } from "/scripts/src/main.js";

export default function()
{
	const applet = new StrangeAttractors({ canvas: $("#output-canvas") });

	const resolutionInput = new NumberInput({
		element: $("#resolution-input"),
		name: "Resolution",
		value: 750,
		min: 250,
		max: 1500,
		snapPoints: [750],
		integer: true,
		onConfirm: run
	});

	const sigmaInput = new NumberInput({
		element: $("#sigma-input"),
		value: 10,
		min: 5,
		max: 20,
		onConfirm: run
	});

	const rhoInput = new NumberInput({
		element: $("#rho-input"),
		value: 28,
		min: 10,
		max: 50,
		onConfirm: run
	});

	const betaInput = new NumberInput({
		element: $("#beta-input"),
		value: 2.67,
		min: .6,
		max: 3.6,
		onConfirm: run
	});

	const maximumSpeedInput = new BooleanInput({
		element: $("#maximum-speed-input"),
		name: "Maximum speed"
	});

	new Button({
		element: $("#generate-button"),
		name: "Generate",
		onInput: run
	});

	new DownloadButton({
		element: $("#download-button"),
		applet,
		filename: () => "a-strange-attractor.png"
	});

	function run()
	{
		applet.run({
			resolution: resolutionInput.value,
			sigma: sigmaInput.value,
			rho: rhoInput.value,
			beta: betaInput.value,
			maximumSpeed: maximumSpeedInput.value
		});
	}

	applet.run({
		resolution: 500,
		sigma: 10,
		rho: 28,
		beta: 2.67,
		maximumSpeed: true
	});
}