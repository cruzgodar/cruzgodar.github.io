import { ComplexMaps } from "../../complex-maps/scripts/class.js";
import { EllipticCurve } from "./class.js";
import { Slider } from "/scripts/components/sliders.js";
import { TextBox } from "/scripts/components/textBoxes.js";
import { $ } from "/scripts/src/main.js";
import { typesetMath } from "/scripts/src/math.js";

// The largest imaginary part of tau that can be dragged to. Past this, the curve
// is nearly singular and hardly changes.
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

	let tau = getTau(g2, g3);

	const ecApplet = new EllipticCurve({ canvas: $("#ec-plot-canvas") });

	const uniformCode = "uniform vec2 tauArg;";

	const wpApplet = new ComplexMaps({
		canvas: $("#wp-canvas"),
		generatingCode: "wp(z, tauArg)",
		uniformCode,
		uniforms: {
			tauArg: tau
		},
		worldWidth: 2
	});

	const wpprimeApplet = new ComplexMaps({
		canvas: $("#wpprime-canvas"),
		generatingCode: "wpprime(z, tauArg)",
		uniformCode,
		uniforms: {
			tauArg: tau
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

	kleinjApplet.wilson.setDraggables({ draggableArg: tau });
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
		const onAxis = isOnAxis({
			x,
			y,
			wasOnAxis: getDiscriminant(g2, g3) < 0,
			// This is a fixed distance on the screen, unless the canvas is zoomed out.
			tolerance: Math.min(0.1 * kleinjApplet.wilson.worldWidth, 0.2)
		});

		tau = onAxis ? getClosestTauOnAxis(x, y) : getTauOnBoundary(x, y);

		[g2, g3] = getCurve(tau, onAxis, curveSize);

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

		tau = getTau(g2, g3);

		kleinjApplet.wilson.setDraggables({ draggableArg: tau });
	}

	function run()
	{
		ecApplet.run({ g2, g3 });

		wpApplet.wilson.setUniforms({ tauArg: tau });
		wpApplet.needNewFrame = true;

		wpprimeApplet.wilson.setUniforms({ tauArg: tau });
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

function getDiscriminant(g2, g3)
{
	return 4 * g2 ** 3 + 27 * g3 * g3;
}

// The next functions use the values of tau that come from real g_2 and g_3. When the
// discriminant above is negative, tau is on the imaginary axis. Otherwise, it's on the
// boundary of the fundamental domain: the lines x = 1/2 and x = -1/2, and the part of the
// unit circle between them.
//
// Negating g_3 gives an equivalent tau, so to make every point a different curve, g_3 is
// negative on the left side of the boundary and on the part of the axis below i. That's also
// what makes the curve change continuously along each one. They cross at i, but g_2 has
// opposite signs there, so the curve has to jump when switching between them.

// Finds tau for y^2 = x^3 + g_2 x + g_3.
function getTau(g2, g3)
{
	// Use the sign that avoids cancellation in the roots, and account for it at the end.
	const b = Math.abs(g3);

	const discriminant = getDiscriminant(g2, b);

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
		const ratio = agm(a, Math.sqrt(middle - low)) / agm(a, Math.sqrt(high - middle));
		const y = Math.min(ratio, maxY);

		return [0, g3 < 0 ? 1 / y : y];
	}

	// There's one real root e, and tau is equivalent to 1/2 + iy.
	const u = -Math.cbrt(b / 2 + Math.sqrt(discriminant / 108));
	const e = u - g2 / (3 * u);
	const m = 3 * e / (4 * Math.sqrt(3 * e * e + g2));

	const ratio = agm(1, Math.sqrt(Math.max(0.5 + m, 0)))
		/ agm(1, Math.sqrt(Math.max(0.5 - m, 0)));

	const y = Math.min(Math.max(ratio, 1 / ratio) / 2, maxY);

	const sign = g3 < 0 ? -1 : 1;

	// When 1/2 + iy is inside the unit circle, 1 - 1/tau is the equivalent point on it.
	const magnitude = 0.25 + y * y;

	return magnitude >= 1
		? [sign * 0.5, y]
		: [sign * (1 - 0.5 / magnitude), y / magnitude];
}

function getClosestTauOnAxis(x, y)
{
	return [0, Math.min(Math.max(y, 1 / maxTauY), maxTauY)];
}

// Using the closest point on the boundary would skip over the corners between the lines and the
// circle, so points above the circle move directly away from 2i until they reach the boundary.
function getTauOnBoundary(x, y)
{
	const sign = x < 0 ? -1 : 1;
	const cappedX = Math.min(Math.max(Math.abs(x), 1e-9), 0.5);

	if (Math.hypot(cappedX, y) <= 1)
	{
		const angle = Math.max(Math.atan2(y, cappedX), Math.PI / 3);

		return [sign * Math.cos(angle), Math.sin(angle)];
	}

	const yOnLine = 2 + (y - 2) * 0.5 / cappedX;

	if (yOnLine >= Math.sqrt(3) / 2)
	{
		return [sign * 0.5, Math.min(yOnLine, maxTauY)];
	}

	// Solve |2i + t(x + iy - 2i)| = 1 for the smaller value of t.
	const a = cappedX ** 2 + (y - 2) ** 2;
	const b = 2 * (2 - y);
	const t = (b - Math.sqrt(b * b - 3 * a)) / a;

	return [sign * t * cappedX, 2 + t * (y - 2)];
}

// Only switches between the axis and the boundary when the other one is closer by more than
// the tolerance, so that dragging past i along one of them doesn't briefly jump to the other.
function isOnAxis({ x, y, wasOnAxis, tolerance })
{
	const axisDistance = Math.hypot(x, y - getClosestTauOnAxis(x, y)[1]);

	const boundaryDistance = Math.min(
		Math.abs(Math.hypot(x, y) - 1),
		Math.hypot(Math.abs(x) - 0.5, Math.max(Math.sqrt(3) / 2 - y, 0))
	);

	return wasOnAxis
		? axisDistance <= boundaryDistance + tolerance
		: axisDistance < boundaryDistance - tolerance;
}

// Finds g_2 and g_3 from a point on the axis or the boundary.
function getCurve([x, y], onAxis, size)
{
	// Every one of these points is equivalent to one on the axis above i or on the line
	// x = 1/2, which makes q = e^(2 pi i tau) real.
	const isOnCircle = !onAxis && Math.abs(x) < 0.5;
	const equivalentY = onAxis
		? Math.max(y, 1 / y)
		: isOnCircle
			? Math.sqrt(0.5 / (1 - Math.abs(x)) - 0.25)
			: y;

	const q = (onAxis ? 1 : -1) * Math.exp(-2 * Math.PI * equivalentY);

	let e4 = 1;
	let e6 = 1;

	for (let n = 1; n <= 20; n++)
	{
		const term = q ** n / (1 - q ** n);

		e4 += 240 * n ** 3 * term;
		e6 -= 504 * n ** 5 * term;
	}

	// These are for the lattice generated by 1 and the equivalent point.
	const g2 = -(Math.PI ** 4) / 3 * e4;
	const g3 = 2 * Math.PI ** 6 / 27 * Math.abs(e6);

	const scale = Math.min(
		(size / getCurveSize(g2, g3)) ** (1 / 12),
		(maxG / Math.abs(g2)) ** (1 / 4),
		(maxG / g3) ** (1 / 6)
	);

	const sign = (onAxis ? y < 1 : x < 0) ? -1 : 1;

	return [scale ** 4 * g2, sign * scale ** 6 * g3];
}