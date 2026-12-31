import { SimulatedAnnealing } from "./class.js";
import { BooleanInput } from "/scripts/components/booleanInput.js";
import { Button, DownloadButton } from "/scripts/components/button.js";
import { NumberInput } from "/scripts/components/numberInput.js";
import { $ } from "/scripts/src/main.js";

export default function()
{
	const applet = new SimulatedAnnealing({ canvas: $("#output-canvas") });

	const resolutionInput = new NumberInput({
		element: $("#resolution-input"),
		name: "Resolution",
		value: 1000,
		min: 500,
		max: 3000,
		integer: true,
		onConfirm: run,
	});

	const numNodesInput = new NumberInput({
		element: $("#num-nodes-input"),
		name: "Nodes",
		value: 20,
		min: 4,
		max: 100,
		integer: true,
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
		filename: () => "simulated-annealing.png"
	});

	function run()
	{
		applet.run({
			resolution: resolutionInput.value,
			numNodes: numNodesInput.value,
			maximumSpeed: maximumSpeedInput.value
		});
	}

	applet.run({
		resolution: resolutionInput.value,
		numNodes: numNodesInput.value,
		maximumSpeed: true
	});
}