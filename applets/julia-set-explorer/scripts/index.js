import { NumberInput } from "../../../scripts/components/numberInput.js";
import { JuliaSetExplorer } from "./class.js";
import { BooleanInput } from "/scripts/components/booleanInput.js";
import { DownloadButton, ToggleButton } from "/scripts/components/button.js";
import { StringInput } from "/scripts/components/stringInput.js";
import { changeOpacity } from "/scripts/src/animation.js";
import { $ } from "/scripts/src/main.js";

export default function()
{
	const test = new StringInput({
		element: $("#test-input"),
		name: "Test",
		value: ";igbs;igb;sigub;dgbdkjgb;igrba;eibfaieubg;ieurbg;iebg;iuebsrg;iube;igb;eiubga;eirub;aieubg",
	});

	const resolutionInput = new NumberInput({
		element: $("#resolution-input"),
		name: "Resolution",
		value: 500,
		min: 100,
		max: 2000,
		snapPoints: [500, 1000],
		exponential: true,
		integer: true,
		onInput: changeResolution
	});

	const numIterationsInput = new NumberInput({
		element: $("#num-iterations-input"),
		name: "Iterations",
		value: 500,
		min: 100,
		max: 2000,
		snapPoints: [500],
		exponential: true,
		integer: true,
		onInput: setNumIterations
	});

	const showPreviewCanvasInput = new BooleanInput({
		element: $("#show-preview-canvas-input"),
		name: "Preview Julia Set",
		onInput: setShowPreviewCanvas,
	});

	const switchJuliaModeButton = new ToggleButton({
		element: $("#switch-julia-mode-button"),
		names: ["Pick Julia Set", "Return to Mandelbrot"],
		onInputs: [advanceJuliaMode, advanceJuliaMode],
		persistState: false,
	});
	const switchJuliaModeButton2 = new ToggleButton({
		element: $("#switch-julia-mode-2-button"),
		names: ["Pick Julia Set", "Return to Mandelbrot"],
		onInputs: [advanceJuliaMode, advanceJuliaMode],
		persistState: false,
	});

	const applet = new JuliaSetExplorer({
		canvas: $("#output-canvas"),
		previewCanvas: $("#preview-canvas"),
		switchJuliaModeButton,
		generatingCode: "vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + c",
		worldAdjust: [-0.625, 0],
	});

	applet.wilsonPreview.canvas.style.display = "none";

	// TODO: replace with a download hires button
	new DownloadButton({
		element: $("#download-button"),
		applet,
		filename: () => applet.juliaMode === "mandelbrot"
			? "the-mandelbrot-set.png"
			: "a-julia-set.png"
	});

	// TODO: replace with a download hires button
	new DownloadButton({
		element: $("#download-2-button"),
		applet,
		filename: () => applet.juliaMode === "mandelbrot"
			? "the-mandelbrot-set.png"
			: "a-julia-set.png"
	});

	function changeResolution()
	{
		applet.resolution = resolutionInput.value;
		applet.wilson && applet.wilson.resizeCanvas({ width: applet.resolution });
		applet.wilsonPreview && applet.wilsonPreview.resizeCanvas({
			width: Math.ceil(applet.resolution / 4)
		});

		// Drawing is existential here to avoid flickering.
		applet.drawFrame();
	}

	function setNumIterations()
	{
		applet.numIterations = numIterationsInput.value;
		applet.needNewFrame = true;
	}

	function advanceJuliaMode()
	{
		applet.advanceJuliaMode();
	}

	async function setShowPreviewCanvas()
	{
		if (showPreviewCanvasInput.value)
		{
			applet.wilsonPreview.canvas.style.display = "block";
			applet.wilsonPreview.canvas.style.opacity = 0;

			await new Promise(r => requestAnimationFrame(r));

			await changeOpacity({
				element: applet.wilsonPreview.canvas,
				opacity: 1,
				duration: 100,
			});
		}

		else
		{
			await changeOpacity({
				element: applet.wilsonPreview.canvas,
				opacity: 0,
				duration: 100,
			});

			applet.wilsonPreview.canvas.style.display = "none";
		}
	}
}