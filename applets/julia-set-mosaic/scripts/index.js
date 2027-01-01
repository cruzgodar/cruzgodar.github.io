import { NumberInput } from "../../../scripts/components/numberInput.js";
import { JuliaSetMosaic } from "./class.js";
import { DownloadButton } from "/scripts/components/button.js";
import { $ } from "/scripts/src/main.js";

export default function()
{
	const applet = new JuliaSetMosaic({ canvas: $("#output-canvas") });

	const resolutionInput = new NumberInput({
		element: $("#resolution-input"),
		name: "Resolution",
		value: 1000,
		min: 200,
		max: 2000,
		integer: true,
		snapPoints: [1000],
		onInput: changeResolution
	});

	const setDensitySlider = new NumberInput({
		element: $("#set-density-input"),
		name: "Set Density",
		value: 10,
		min: 2,
		max: 20,
		snapPoints: [10],
		onInput: onSliderInput
	});

	new DownloadButton({
		element: $("#download-button"),
		applet,
		filename: () => "a-julia-set-mosaic.png"
	});

	function changeResolution()
	{
		applet.wilson.resizeCanvas({ width: resolutionInput.value });

		applet.wilson.drawFrame();
	}

	function onSliderInput()
	{
		applet.wilson.setUniforms({ setDensity: setDensitySlider.value });
		applet.needNewFrame = true;
	}
}