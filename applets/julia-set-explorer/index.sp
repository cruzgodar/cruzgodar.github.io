@@@
	import { canvas, card, clickTap, controls } from "../../build/spruce.js";
@@@

It's hard to find a fractal more famous than the Mandelbrot set. It falls into a class of fractals called **Iterated Function Systems**, which all revolve around applying functions to points repeatedly and analyzing the output. Here, those points are in the complex plane, and the function is $f(z) = z^2 + c$, where $c$ is fixed at the initial value of the point. For example, the point $-i$ gives

$$
	f(i) = (-i)^2 + i = -1 + i
$$

when run through the function, and then $-1 + i$ gives

$$
	f(-1 + i) = (-1 + i)^2 + i = -i
$$

again. The function will flip-flop between those two numbers forever, and what's relevant to us is that their magnitudes will never blow up to infinity. Starting points with that property are the ones in the Mandelbrot set, and we color them black. For all the points that do induce sequences with unbounded magnitude, we color them according to how quickly those sequences grow --- bright for slow and dark for fast. Using the same $c$ for every point results in a related type of fractal called a **Julia Set**, which resembles the Mandelbrot set at that point.

 

<div id="canvas-and-controls">
	<div style="position: relative; margin-top: 32px">
		@canvas

		<canvas id="preview-canvas"></canvas>
	</div>

	@controls({
		"test": "string",
		"resolution": "number",
		"num-iterations": "number",
		"show-preview-canvas": "boolean",
		"switch-julia-mode": "button",
		"download": "button",
		"switch-julia-mode-2": "button",
		"download-2": "button"
	})
</div>

@card{applet-controls}[Controls][[
	Drag on the scene to look around and @clickTap[scroll][pinch] to zoom. @clickTap[Hover][Drag] on the Mandelbrot set to pick a Julia set after @clickTap[clicking][tapping] the button and @clickTap[click][release] to explore that Julia set.
]]