@@@
	import { canvas, controls } from "../../build/spruce.js";
@@@

The Butterfly Effect is one of those results in physics that's percolated all the way down to pop culture --- the smallest action can lead to complete unpredictability. We see it everywhere from weather forecasts to time travel stories, and yet the math behind it isn't as commonly known. That's perfectly understandable, but it's still something worth seeing.

The **Lorenz system** is a bare-bones model of atmospheric convection. Constants $\sigma$, $\rho$, and $\beta$ specify the particular conditions, and once they're chosen, a particle is placed into empty space and allowed to move around. The path it traces is sometimes a simple one, converging to a specific location, but some choices of the three constants make the particle behave bizarrely --- its path has a fractal structure. True to the butterfly effect, two points chosen arbitrarily close together in these situations will eventually diverge completely, but the picture drawn makes it clear that the paths need not be staticky chaos --- here, they're surprisingly beautiful. This is just one example of a strange atractor, but it's a classic, and it's not hard to see why.

<div id="canvas-and-controls">
	@canvas

	@controls({
		"resolution": "number",
		"sigma": { type: "number", name: "$\\sigma$" },
		"rho": { type: "number", name: "$\\rho$" },
		"beta": { type: "number", name: "$\\beta$" },
		"maximum-speed": "boolean",
		"generate": "button",
		"download": "button",
	})
</div>