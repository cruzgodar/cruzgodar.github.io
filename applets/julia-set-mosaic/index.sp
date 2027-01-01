@@@
	import { canvas, card, controls } from "../../build/spruce.js";
@@@

The [Mandelbrot set and Julia sets](/applets/julia-set-explorer) share a close relationship: the Julia set with parameter $c$ "looks like" the Mandelbrot set at $z = c$. But just how close is that resemblance? Something we might try is picking a bunch of points in the complex plane and drawing a small Julia set at every one. We'd expect to get something vaguely resembling the Mandelbrot set --- but it's remarkable just how accurate that picture is.

<div id="canvas-and-controls">
	@canvas

	@controls({
		"resolution": "number",
		"set-density": "number",
		"download": "button",
	})
</div>

@card{applet-controls}[Controls][[
	Drag on the scene to look around, and pinch or scroll to zoom.
]]