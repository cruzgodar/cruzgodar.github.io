import { ComplexMaps } from "../../complex-maps/scripts/class.js";
import { EllipticCurve } from "./class.js";
import { Slider } from "/scripts/components/sliders.js";
import { TextBox } from "/scripts/components/textBoxes.js";
import { $ } from "/scripts/src/main.js";
import { typesetMath } from "/scripts/src/math.js";

// The largest imaginary part of tau that can be dragged to. Past about 3, the curve is
// too close to singular for the shaders to tell the difference.
const maxTauY = 3;

// The largest absolute value of g_2 and g_3, from the sliders.
const maxG = 5;

export default function()
{
	let g2 = -2;
	let g3 = 2;

	// Dragging tau only determines g_2 and g_3 up to scaling (g_2, g_3) to (u^4 g_2, u^6 g_3),
	// so it keeps the size of the last curve chosen with the sliders or the other draggable.
	let curveSize = getCurveSize(g2, g3);

	const ecApplet = new EllipticCurve({ canvas: $("#ec-plot-canvas") });

	const uniformCode = "uniform float g2Arg; uniform float g3Arg;";

	const wpApplet = new ComplexMaps({
		canvas: $("#wp-canvas"),
		generatingCode: "wp(z, inverse_g2_g3(-4.0 * g2Arg, -4.0 * g3Arg))",
		uniformCode,
		uniforms: {
			g2Arg: g2,
			g3Arg: g3
		},
		worldWidth: 2
	});

	const wpprimeApplet = new ComplexMaps({
		canvas: $("#wpprime-canvas"),
		generatingCode: "wpprime(z, inverse_g2_g3(-4.0 * g2Arg, -4.0 * g3Arg))",
		uniformCode,
		uniforms: {
			g2Arg: g2,
			g3Arg: g3
		},
		worldWidth: 2
	});

	const kleinjApplet = new ComplexMaps({
		canvas: $("#kleinj-canvas"),
		generatingCode: "kleinJ(z)",
		worldCenterX: 0,
		worldCenterY: 1,
		worldWidth: 2,
		addIndicatorDraggable: true,
		draggableCallback: onDragTau
	});

	kleinjApplet.wilson.setDraggables({ draggableArg: getTau(g2, g3) });
	kleinjApplet.wilson.setCurrentStateAsDefault();

	const g2Applet = new ComplexMaps({
		canvas: $("#g2-canvas"),
		// Divided by 1728 to match kleinJ.
		generatingCode: "kleinj_from_g2_g3(z.x, z.y) / 1728.0 * ONE",
		worldWidth: 10,
		addIndicatorDraggable: true,
		draggableCallback: onDragDraggable
	});

	g2Applet.wilson.setDraggables({ draggableArg: [g2, g3] });



	const resolutionInput = new TextBox({
		element: $("#resolution-input"),
		name: "Resolution",
		value: 500,
		minValue: 100,
		maxValue: 1000,
		onEnter: run,
		onInput: changeResolution
	});

	const g2Slider = new Slider({
		element: $("#g2-slider"),
		name: "$g_2$",
		value: g2,
		min: -5,
		max: 5,
		onInput: onSliderInput
	});

	const g3Slider = new Slider({
		element: $("#g3-slider"),
		name: "$g_3$",
		value: g3,
		min: -5,
		max: 5,
		onInput: onSliderInput
	});

	typesetMath();

	function onDragDraggable({ x, y })
	{
		g2 = x;
		g3 = y;

		g2Slider.setValue(g2);
		g3Slider.setValue(g3);

		updateTau();

		run();
	}

	function onDragTau({ x, y })
	{
		const tau = getClosestRealTau(x, y);

		[g2, g3] = getCurve(tau, curveSize, g3);

		g2Slider.setValue(g2);
		g3Slider.setValue(g3);

		g2Applet.wilson.setDraggables({ draggableArg: [g2, g3] });

		// Wilson records the location of the mouse after this callback returns, so wait for that.
		queueMicrotask(() => kleinjApplet.wilson.setDraggables({ draggableArg: tau }));

		run();
	}

	// Moves the dot on the plot of j(tau) to match g_2 and g_3.
	function updateTau()
	{
		// When these are both zero, there is no tau.
		if (g2 === 0 && g3 === 0)
		{
			return;
		}

		curveSize = getCurveSize(g2, g3);

		kleinjApplet.wilson.setDraggables({ draggableArg: getTau(g2, g3) });
	}

	function run()
	{
		ecApplet.run({ g2, g3 });

		wpApplet.wilson.setUniforms({ g2Arg: g2, g3Arg: g3 });
		wpApplet.needNewFrame = true;

		wpprimeApplet.wilson.setUniforms({ g2Arg: g2, g3Arg: g3 });
		wpprimeApplet.needNewFrame = true;
	}

	function changeResolution()
	{
		const resolution = resolutionInput.value;

		ecApplet.changeResolution(resolution);

		wpApplet.wilson.resizeCanvas({ width: resolution });
		wpprimeApplet.wilson.resizeCanvas({ width: resolution });
		kleinjApplet.wilson.resizeCanvas({ width: resolution });
		g2Applet.wilson.resizeCanvas({ width: resolution });

		run();
	}

	function onSliderInput()
	{
		g2 = g2Slider.value;
		g3 = g3Slider.value;

		g2Applet.wilson.setDraggables({ draggableArg: [g2, g3] });

		updateTau();

		run();
	}
}



function agm(a, b)
{
	for (let i = 0; i < 50 && Math.abs(a - b) > 1e-15 * a; i++)
	{
		[a, b] = [(a + b) / 2, Math.sqrt(a * b)];
	}

	return a;
}

// This scales by u^12 when (g_2, g_3) scales to (u^4 g_2, u^6 g_3).
function getCurveSize(g2, g3)
{
	return 4 * Math.abs(g2) ** 3 + 27 * g3 * g3;
}

// Finds tau for y^2 = x^3 + g_2 x + g_3 in the same fundamental domain as inverse_g2_g3 in GLSL.
// Since g_2 and g_3 are real, it's on the imaginary axis, the unit circle, or the line x = 1/2.
function getTau(g2, g3)
{
	// Negating g_3 doesn't change tau, and this sign avoids cancellation in the roots.
	const b = Math.abs(g3);

	const discriminant = 4 * g2 ** 3 + 27 * b * b;

	// tau goes to infinity as the curve becomes singular.
	const maxY = 100;

	if (discriminant < 0)
	{
		// There are three real roots, and the periods come from their differences.
		const r = 2 * Math.sqrt(-g2 / 3);
		const theta = Math.acos(Math.max(3 * b / (g2 * r), -1)) / 3;

		const high = r * Math.cos(theta);
		const middle = r * Math.cos(theta - 2 * Math.PI / 3);
		const low = r * Math.cos(theta + 2 * Math.PI / 3);

		const a = Math.sqrt(high - low);
		const y = agm(a, Math.sqrt(high - middle)) / agm(a, Math.sqrt(middle - low));

		return [0, Math.min(Math.max(y, 1 / y), maxY)];
	}

	// There's one real root e, and tau is equivalent to 1/2 + iy.
	const u = -Math.cbrt(b / 2 + Math.sqrt(discriminant / 108));
	const e = u - g2 / (3 * u);
	const m = 3 * e / (4 * Math.sqrt(3 * e * e + g2));

	const ratio = agm(1, Math.sqrt(Math.max(0.5 + m, 0)))
		/ agm(1, Math.sqrt(Math.max(0.5 - m, 0)));

	const y = Math.min(Math.max(ratio, 1 / ratio) / 2, maxY);

	// When 1/2 + iy is inside the unit circle, 1 - 1/tau is the equivalent point on it.
	const magnitude = 0.25 + y * y;

	return magnitude >= 1 ? [0.5, y] : [1 - 0.5 / magnitude, y / magnitude];
}

// Finds the closest point to (x, y) among the values of tau that come from real g_2 and g_3.
function getClosestRealTau(x, y)
{
	const angle = Math.min(Math.max(Math.atan2(y, x), Math.PI / 3), Math.PI / 2);

	const candidates = [
		[0, Math.min(Math.max(y, 1), maxTauY)],
		[0.5, Math.min(Math.max(y, Math.sqrt(3) / 2), maxTauY)],
		[Math.cos(angle), Math.sin(angle)]
	];

	const distances = candidates.map(tau => Math.hypot(tau[0] - x, tau[1] - y));

	return candidates[distances.indexOf(Math.min(...distances))];
}

// Finds g_2 and g_3 from one of the points given by getClosestRealTau. Both signs of g_3
// have the same tau, so this uses the sign of oldG3.
function getCurve([x, y], size, oldG3)
{
	// Points on the unit circle are equivalent to ones on the line x = 1/2,
	// so that q = e^(2 pi i tau) is always real.
	const onCircle = x > 0 && x < 0.5;
	const q = onCircle
		? -Math.exp(-2 * Math.PI * Math.sqrt(0.5 / (1 - x) - 0.25))
		: Math.sign(0.25 - x) * Math.exp(-2 * Math.PI * y);

	let e4 = 1;
	let e6 = 1;

	for (let n = 1; n <= 20; n++)
	{
		const term = q ** n / (1 - q ** n);

		e4 += 240 * n ** 3 * term;
		e6 -= 504 * n ** 5 * term;
	}

	// These are for the lattice generated by 1 and tau.
	const g2 = -(Math.PI ** 4) / 3 * e4;
	const g3 = 2 * Math.PI ** 6 / 27 * Math.abs(e6);

	const scale = Math.min(
		(size / getCurveSize(g2, g3)) ** (1 / 12),
		(maxG / Math.abs(g2)) ** (1 / 4),
		(maxG / g3) ** (1 / 6)
	);

	return [scale ** 4 * g2, (oldG3 < 0 ? -1 : 1) * scale ** 6 * g3];
}