import { NumberInput } from "../../../scripts/components/numberInput.js";
import { StringInput } from "../../../scripts/components/stringInput.js";
import { JuliaSetExplorer } from "/applets/julia-set-explorer/scripts/class.js";
import { getRandomGlsl } from "/scripts/applets/applet.js";
import { BooleanInput } from "/scripts/components/booleanInput.js";
import { DownloadButton, ToggleButton } from "/scripts/components/button.js";
import { SetElementInput } from "/scripts/components/setElementInput.js";
import { changeOpacity } from "/scripts/src/animation.js";
import { $ } from "/scripts/src/main.js";

export default function()
{
	// eslint-disable-next-line prefer-const
	let applet;

	const switchJuliaModeButton = new ToggleButton({
		element: $("#switch-julia-mode-button"),
		names: ["Pick Julia Set", "Return to Mandelbrot"],
		onInputs: [() => applet.advanceJuliaMode(), () => applet.advanceJuliaMode()],
		persistState: false,
	});

	applet = new JuliaSetExplorer({
		canvas: $("#output-canvas"),
		previewCanvas: $("#preview-canvas"),
		switchJuliaModeButton,
		maxWorldSize: 100,
		bailoutRadius: 10000,
	});

	applet.wilsonPreview.canvas.style.display = "none";

	new DownloadButton({
		element: $("#download-button"),
		applet,
		filename: () => applet.juliaMode === "mandelbrot"
			? "a-generalized-mandelbrot-set.png"
			: "a-generalized-julia-set.png"
	});

	const examples =
	{
		mandelbrot: "cadd(cpow(z, 2.0), c)",
		variedExponent: "cadd(cpow(z, vec2(4.0, 0.0)), c)",
		trig: "csin(cmul(z, c))",
		cornucopia: "ccos(z) + ccos(2.0*c) - cdiv(c,z)",
		burningShip: "cadd(cpow(vec2(abs(z.x), -abs(z.y)), 2.0), c)",
		rationalMap: "cadd(csub(cpow(z, 3.0), cmul(.04, cpow(z, -3.0))), c)",
		mandelbrotDust: "cadd(csub(cpow(z, 2.0), vec2(0.0, cmul(.05, cpow(z, -2.0).y))), c)",
	};

	const loadExampleButton = new SetElementInput({
		element: $("#load-example-button"),
		name: "Load Example",
		options: {
			mandelbrot: "Classical Mandelbrot",
			variedExponent: "Varied Exponent",
			trig: "Trig Example",
			cornucopia: "Julia Set Cornucopia",
			burningShip: "Burning Ship",
			rationalMap: "Rational Map",
			mandelbrotDust: "Mandelbrot Dust",
			...(window.DEBUG && { random: "Random" })
		},
		buttonMode: true,
		onConfirm: loadExample
	});

	const glslInput = new StringInput({
		element: $("#glsl-input"),
		name: "Generating Code",
		value: "cadd(cpow(z, 2.0), c)",
		onConfirm: run
	});

	const resolutionInput = new NumberInput({
		element: $("#resolution-input"),
		name: "Resolution",
		value: 500,
		min: 100,
		max: 2000,
		snapPoints: [1000],
		integer: true,
		onInput: changeResolution
	});

	const showPreviewCanvasInput = new BooleanInput({
		element: $("#show-preview-canvas-input"),
		name: "Preview Julia Set",
		onInput: onCheckboxInput,
	});

	const numIterationsInput = new NumberInput({
		element: $("#num-iterations-input"),
		name: "Iterations",
		value: applet.numIterations,
		min: 100,
		max: 8000,
		snapPoints: [500, 1000, 2000],
		exponential: true,
		integer: true,
		onInput: () =>
		{
			applet.numIterations = numIterationsInput.value;
			applet.needNewFrame = true;
		}
	});

	async function run()
	{
		await Promise.all([
			glslInput.loaded,
			resolutionInput.loaded,
			switchJuliaModeButton.loaded,
			showPreviewCanvasInput.loaded,
		]);

		switchJuliaModeButton.setValue({ value: 0 });
		switchJuliaModeButton.setDisabled(false);

		applet.run({
			generatingCode: glslInput.value,
		});
	}

	function changeResolution()
	{
		applet.resolution = resolutionInput.value;
		applet.wilson && applet.wilson.resizeCanvas({ width: applet.resolution });
		applet.wilsonPreview && applet.wilsonPreview.resizeCanvas({
			width: Math.ceil(applet.resolution / 4)
		});

		applet.wilson.drawFrame();
	}

	function loadExample()
	{
		if (loadExampleButton.value === "random")
		{
			const glsl = getRandomGlsl({
				variables: ["z", "c"]
			});

			console.log(glsl);

			glslInput.setValue({ value: glsl });
		}

		else
		{
			glslInput.setValue({ value: examples[loadExampleButton.value] });
		}

		run();
	}

	async function onCheckboxInput()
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

	run();
}