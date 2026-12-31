import { NewtonsMethod } from "./class.js";
import { Button, DownloadButton, ToggleButton } from "/scripts/components/button.js";
import { NumberInput } from "/scripts/components/numberInput.js";
import { $ } from "/scripts/src/main.js";

export default function()
{
	const applet = new NewtonsMethod({
		canvas: $("#output-canvas"),
	});

	const resolutionInput = new NumberInput({
		element: $("#resolution-input"),
		name: "Resolution",
		value: 1000,
		min: 100,
		max: 3000,
		integer: true,
		onInput: changeResolution
	});

	new ToggleButton({
		element: $("#switch-method-button"),
		names: ["Use Secant Method", "Use Newton's Method"],
		onInputs: [
			 (instant) => applet.switchMethod(instant),
			 (instant) => applet.switchMethod(instant)
		]
	});

	new Button({
		element: $("#add-root-button"),
		name: "Add Root",
		onInput: () => applet.addRoot()
	});

	new Button({
		element: $("#remove-root-button"),
		name: "Remove Root",
		onInput: () => applet.removeRoot()
	});

	new Button({
		element: $("#spread-roots-button"),
		name: "Spread Roots",
		onInput: () =>
		{
			applet.spreadRoots({
				animate: true,
				randomize: false
			});
		}
	});

	new Button({
		element: $("#randomize-roots-button"),
		name: "Randomize Roots",
		onInput: () =>
		{
			applet.spreadRoots({
				animate: true,
				randomize: true
			});
		}
	});

	new Button({
		element: $("#randomize-colors-button"),
		name: "Randomize Colors",
		onInput: () => applet.randomizeColors()
	});

	new DownloadButton({
		element: $("#download-button"),
		applet,
		filename: () => "newtons-method.png"
	});

	function changeResolution()
	{
		applet.resolution = resolutionInput.value;

		applet.wilson.resizeCanvas({ width: applet.resolution });

		// Drawing is existential here to avoid flickering.
		applet.drawFrame();
	}
}