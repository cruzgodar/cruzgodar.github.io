import { getGlslBundle, loadGlsl } from "../../../../scripts/src/complexGlsl.js";
import { tempShader } from "/scripts/applets/applet.js";
import { $ } from "/scripts/src/main.js";
import { WilsonGL } from "/scripts/wilson.js";

export default async function()
{
	await loadGlsl();
	
	const tests =
	[
/*0*/	/* glsl */ `return cadd(ONE, ONE) == vec2(2.0, 0.0);`,
		/* glsl */ `return csub(I, ONE) == vec2(-1.0, 1.0);`,
		/* glsl */ `return cmul(I+ONE,ONE-2.0*I) == vec2(3.0, -1.0);`,
		/* glsl */ `return cdiv(ONE, ONE+I) == vec2(0.5, -0.5);`,
		/* glsl */ `return cinv(I) == -I;`,
		/* glsl */ `return cpow(I, I) == vec2(cexp(-PI/2.0),0.0);`,
		/* glsl */ `return ctet(2.0, 3.0) == 16.0;`,
		/* glsl */ `return equal_within_relative_tolerance(cpow(ONE+I,ONE+I),vec2(0.273957253830121, 0.583700758758615));`, // this one bottlenecks TOL... fails for .0000000001
		/* glsl */ `return divisor(4.0,10.0) == 1049601.0;`,
		/* glsl */ `return factorial(8.0) == 40320.0;`,
/*10*/	/* glsl */ `return binomial(3.0,2.0) == 3.0;`,
		/* glsl */ `return binomial(10.0,4.0) == 210.0;`,
		/* glsl */ `return equal_within_relative_tolerance(gamma(4.0), 6.0);`,
		/* glsl */ `return equal_within_relative_tolerance(-30.0*bernoulli(4.0),1.0);`,
		// trig
			// sin
		/* glsl */ `return equal_within_relative_tolerance(csin(I), vec2(0.0,1.17520119364380145688238185059560));`,
		/* glsl */ `return equal_within_relative_tolerance(csin(ONE), vec2(0.84147098480789650665250232163,0.0));`,
			// cos
		/* glsl */ `return equal_within_relative_tolerance(ccos(ONE), vec2(0.54030230586813971740093660,0.0));`,
			// tan
		/* glsl */ `return ctan(ZERO) == ZERO;`,
		/* glsl */ `return ctan(I) == vec2(0.0,0.761594155955764888119458282604);`,
		/* glsl */ `return equal_within_relative_tolerance(ctan(ONE+I), cdiv(csin(ONE+I),ccos(ONE+I)));`,
/*20*/	/* glsl */ `return equal_within_relative_tolerance(ctan(ONE), vec2(1.55740772465490223050697480745,0.0));`,
			// csc
		/* glsl */ `return equal_within_relative_tolerance(ccsc(ONE-I), vec2(0.621518017170428, 0.303931001628426));`,
			// sec
		/* glsl */ `return equal_within_relative_tolerance(csec(2.0*ONE-I), vec2(-0.413149344266940, - 0.687527438655479));`,
			// cot
		/* glsl */ `return equal_within_relative_tolerance(ccot(PI*ONE/4.0),ONE);`,
		/* glsl */ `return equal_within_relative_tolerance(ccot(I),vec2(0.0, -1.31303528549933130363616));`,
		// arc trig
			// asin
		/* glsl */ `return casin(I) == cmul(I,clog(ONE+cpow(2.0,0.5)*ONE));`,
			// acos
		/* glsl */ `return equal_within_relative_tolerance(cacos(I), PI*ONE/2.0 + cmul(I,clog(-ONE+cpow(2.0,0.5)*ONE)));`,
			// atan
		/* glsl */ `return equal_within_relative_tolerance(catan(0.5*ONE),ONE*0.463647609000806116214256);`,
		/* glsl */ `return equal_within_relative_tolerance(catan(ONE+I), PI/4.0*ONE + 0.5*cmul(I,clog(2.0*ONE-I)));`,
			// acsc
		/* glsl */ `return cacsc(I) == cmul(-I,clog(ONE+cpow(2.0,0.5)*ONE));`,
			// asec
/*30*/	/* glsl */ `return casec(I) == PI*ONE/2.0 + cmul(I,clog(ONE+cpow(2.0,0.5)*ONE));`,
			// acot
		/* glsl */ `return equal_within_relative_tolerance(cacot(ONE), PI*ONE/4.0);`,
		// hyperbolic trig
			// sinh
		/* glsl */ `return csinh(I*PI/2.0) == I;`,
			// cosh
		/* glsl */ `return ccosh(I*PI) == -ONE;`,
			// tanh
		/* glsl */ `return equal_within_relative_tolerance(ctanh(I*PI/4.0), I);`,
			// csch
		/* glsl */ `return ccsch(I*PI/2.0) == -I;`,
			// sech
		/* glsl */ `return csech(I*PI) == -ONE;`,
			// coth
		/* glsl */ `return equal_within_relative_tolerance(ccoth(I*PI/4.0), -I);`,
		// hyperbolic arc trig -- these are a bit rougher in terms of accuracy
		// also important to test branch cuts since they're tricky
			// asinh
		/* glsl */ `return equal_within_relative_tolerance(casinh(I/2.0), I*PI/6.0);`,
		/* glsl */ `return equal_within_relative_tolerance(casinh(-I/2.0), -I*PI/6.0);`,
			// acosh
/*40*/	/* glsl */ `return equal_within_relative_tolerance(cacosh(I/2.0), vec2(0.481211825059603,1.57079632679490));`,
		/* glsl */ `return equal_within_relative_tolerance(cacosh(-I/2.0), vec2(0.481211825059603,-1.57079632679490));`,
			// atanh
		/* glsl */ `return equal_within_relative_tolerance(catanh(ONE+I/2.0), vec2(0.708303336014054, 0.907887494960880));`,
		/* glsl */ `return equal_within_relative_tolerance(catanh(ONE-I/2.0), vec2(0.708303336014054, -0.907887494960880));`,
			// acsch
		/* glsl */ `return equal_within_relative_tolerance(cacsch(ONE+I/2.0), vec2(0.763884345953711, -0.311225797244761));`,
		/* glsl */ `return equal_within_relative_tolerance(cacsch(ONE-I/2.0), vec2(0.763884345953711, 0.311225797244761));`,
			// asech
		/* glsl */ `return equal_within_relative_tolerance(casech(ONE+I/2.0), vec2(0.533218290584112, -0.797709970075392));`,
		
		/* glsl */ `return equal_within_relative_tolerance(casech(ONE-I/2.0), vec2(0.533218290584112, 0.797709970075392));`,
			// acoth
		/* glsl */ `return equal_within_relative_tolerance(cacoth(ONE+I/2.0), vec2(0.708303336014054, -0.662908831834016));`,
		/* glsl */ `return equal_within_relative_tolerance(cacoth(ONE-I/2.0), vec2(0.708303336014054, 0.662908831834016));`,
		// special functions
			// zeta
/*50*/ 	/* glsl */ `return equal_within_relative_tolerance(zeta(I), vec2(0.00330022368532410, -0.418155449141322));`,
		/* glsl */ `return equal_within_relative_tolerance(zeta(2.0*ONE-I), vec2(1.15035570325490, 0.437530865919608));`,
			// eisenstein series
		/* glsl */ `return equal_within_absolute_tolerance(g2(rho),ZERO);`, //this one's pretty sensitive
		/* glsl */ `return equal_within_absolute_tolerance(g3(rho),820.824 *ONE);`,
		/* glsl */ `return equal_within_absolute_tolerance(g2(I),189.073 *ONE);`, //this one's pretty sensitive
		/* glsl */ `return equal_within_absolute_tolerance(g3(I),ZERO);`,
			// weierstrass p
		/* glsl */ `return equal_within_absolute_tolerance(wp(I,rho),4.20405 *ONE);`,
		/* glsl */ `return equal_within_absolute_tolerance(wp(rho,I),5.36882 *ONE);`,
			// weierstrass p'
		/* glsl */ `return equal_within_absolute_tolerance(wpprime(I,rho),22.8826 *I);`,
		/* glsl */ `return equal_within_absolute_tolerance(wpprime(rho,I),-19.902 *I);`,
			// kleinj
/*60*/	/* glsl */ `return equal_within_relative_tolerance(kleinJ(I),ONE);`,
		/* glsl */ `return equal_within_relative_tolerance(kleinJ(25.0*ONE+2.0*I),166.375*ONE);`,
			// near a cusp, where this used to underflow
		/* glsl */ `return kleinJ(0.05*I).x > 10000000000.0;`,
		/* glsl */ `return equal_within_relative_tolerance(kleinj_from_g2_g3(1.0,0.0),1728.0);`,
		/* glsl */ `return equal_within_relative_tolerance(kleinj_from_g2_g3(-2.0,0.8),3756.5217391);`,
			// map_to_fun_domain (this is just outside the unit circle, and maps to the right side of it)
		/* glsl */ `return equal_within_relative_tolerance(map_to_fun_domain(vec2(-0.3,0.95394)),vec2(0.3,0.95394));`,
			// inverse_g2_g3
		/* glsl */ `return equal_within_relative_tolerance(inverse_g2_g3(4.0,0.0),I);`,
			// these two used to differ because of cancellation
		/* glsl */ `return equal_within_relative_tolerance(inverse_g2_g3(0.0,8.0),vec2(0.5,0.8660254038));`,
		/* glsl */ `return equal_within_relative_tolerance(inverse_g2_g3(0.0,-8.0),vec2(0.5,0.8660254038));`,
		/* glsl */ `return equal_within_relative_tolerance(inverse_g2_g3(g2(1.3*I),g3(1.3*I)),1.3*I);`,
		/* glsl */ `return equal_within_relative_tolerance(inverse_g2_g3(g2(vec2(0.5,1.2)),g3(vec2(0.5,1.2))),vec2(0.5,1.2));`,
			// 2F1
		/* glsl */ `return equal_within_absolute_tolerance(hypergeometric2f1(0.1,0.2,0.3,rho),vec2(0.96337183439893319229154, 0.0345873415880728314444805284));`,
		/* glsl */ `return equal_within_absolute_tolerance(hypergeometric2f1(1.1,-0.2,0.7,0.1*ONE-I),vec2(1.08966, 0.262795));`,
			// F1 -still runs too slow to test
		// `return equal_within_absolute_tolerance(hypergeometricf1(0.3, 1.1, 0.4, 0.1, 0.1*ONE-I, -0.1*ONE+I),vec2(-0.620602, -0.834949));`,
			// Delta -- these are pretty cool
		/* glsl */ `return equal_within_relative_tolerance(delta(I),ONE*cpow(gamma(1.0/4.0),24.0)/(16777216.0* cpow(PI,18.0)));`, // .001785
		/* glsl */ `return equal_within_sharp_absolute_tolerance(delta(rho),-27.0*ONE*cpow(gamma(1.0/3.0),36.0)/(16777216.0* cpow(PI,24.0)));`, // -.004805
			// SU3 stuff
		/* glsl */ `return equal_within_absolute_tolerance(su3_character(3,4,ZERO),90.0*ONE);`,
			// rising factorials
		/* glsl */ `return equal_within_relative_tolerance(rising_factorial(-8.0,2),56.0);`,
		/* glsl */ `return equal_within_relative_tolerance(rising_factorial(7.5,3),605.625);`,
		/* glsl */ `return equal_within_relative_tolerance(rising_factorial(-3.1,-3),-0.007840001254400200704032);`,
/*70*/  /* glsl */ `return equal_within_relative_tolerance(rising_factorial(-2.0,-3),-1.0/60.0);`,
		/* glsl */ `return equal_within_relative_tolerance(rising_factorial(-4.0,-3),-1.0/210.0);`,
			// negative float exponentiation
		/* glsl */ `return equal_within_relative_tolerance(cpow(-1.0,2.0),1.0);`,
		/* glsl */ `return equal_within_relative_tolerance(cpow(-1.0,-1.0),-1.0);`,
		/* glsl */ `return equal_within_relative_tolerance(cpow(-1.0,ONE),-ONE);`,
		/* glsl */ `return equal_within_relative_tolerance(cpow(-1.0,ONE/2.0),I);`,
		/* glsl */ `return equal_within_absolute_tolerance(ctet(I,2.0),0.2079*ONE);`,
			// Lambert W
		/* glsl */ `return equal_within_absolute_tolerance(lambert_w(vec2(-3.249538538483136,3.2274562027852958)),vec2(0.98397810868565668,1.4010764370433776));`,
		/* glsl */ `return equal_within_absolute_tolerance(lambert_w(vec2(-0.009898889724885729, 0.20871443884942303)),vec2(0.030846799185485886,0.20024000517866644));`,
		/* glsl */ `return equal_within_absolute_tolerance(lambert_w(ONE), 0.5671432904097838729999686622103*ONE);`,
/*80*/	/* glsl */ `return equal_within_absolute_tolerance(lambert_w(-ONE*PI/2.0), I*PI/2.0);`,
		/* glsl */ `return equal_within_absolute_tolerance(lambert_w(-ONE*cinv(2.7181828459)), -ONE);`,
			//digamma
		/* glsl */ `return equal_within_absolute_tolerance(digamma(40.45959427318573*ONE + 25.50759401525997*I),vec2(3.858773893848084409,0.5681140543684587976));`,
		/* glsl */ `return equal_within_relative_tolerance(digamma(ONE),-0.57721566490153286060*ONE);`,
		/* glsl */ `return equal_within_absolute_tolerance(digamma(ONE/2.0),-2.0*log(2.0)*ONE-0.57721566490153286060*ONE);`,
		/* glsl */ `return equal_within_absolute_tolerance(digamma(-I),vec2(0.094650320622476977271,-2.076674047468581174134));`,
			// polygamma
		/* glsl */ `return equal_within_absolute_tolerance(polygamma(1,I),vec2(-0.5369999033772362, -0.794233542759318865583));`,
		/* glsl */ `return equal_within_absolute_tolerance(polygamma(10,2.0*ONE+I),vec2(-185.17306557513192307, -484.8781994177458189));`,
			// honestly surprised this works 
		/* glsl */ `return equal_within_absolute_tolerance(polygamma(2.5,2.0*ONE+I),vec2(-0.0258830, -0.0752557 ));`,
			// arithmetic_geometric_mean
		/* glsl */ `return equal_within_absolute_tolerance(agm(2.0*ONE,I),vec2(1.010051593619580924333050617727020, 0.7426464223997775055939));`,
		/* glsl */ `return powermod(2,31,7) == 2;`,
		/* glsl */ `return powermod(3,600,4) == 1;`,
			// Everything from here on used to be wrong
			// far from the origin
		/* glsl */ `return equal_within_relative_tolerance(ctanh(50.0*ONE+I),ONE);`,
		/* glsl */ `return equal_within_relative_tolerance(ccot(ONE-50.0*I),I);`,
		/* glsl */ `return equal_within_relative_tolerance(gamma(30.5)/pow(10.0,31.0),4.8226969334909);`,
		/* glsl */ `return equal_within_relative_tolerance(zeta(vec2(-33.0,0.0)).x/1000000000.0,-12.635724795916667);`,
			// hypergeometric functions
		/* glsl */ `return equal_within_relative_tolerance(hypergeometric2f1(1.0,1.0,2.0,-3.0*ONE),log(4.0)/3.0*ONE);`,
		/* glsl */ `return equal_within_relative_tolerance(hypergeometric2f1(0.5,0.5,1.0,-3.0*ONE),0.686440250309*ONE);`,
		/* glsl */ `return equal_within_relative_tolerance(hypergeometricf1(0.3,0.4,0.2,1.0,0.3*ONE,0.2*I),vec2(1.04103959559, 0.0130092472334));`,
		/* glsl */ `return equal_within_relative_tolerance(hypergeometricf2(0.7,0.9,0.8,0.4,0.5,0.3*ONE,0.2*I),vec2(1.48148230538, 0.64790428853));`,
			// theta functions
		/* glsl */ `return equal_within_relative_tolerance(theta3(vec2(0.2,2.1),I)/100000.0,vec2(-8.73948169827, -5.66317102442));`,
		/* glsl */ `return equal_within_relative_tolerance(wsigma(vec2(0.2,2.1),I),vec2(157.283152331, -160.293945008));`,
			// modular forms
		/* glsl */ `return equal_within_relative_tolerance(eisenstein(18.0,1.2*I),vec2(0.961787266043,0.0));`,
		/* glsl */ `return equal_within_relative_tolerance(eisenstein(2.0,I),3.0/PI*ONE);`,
		/* glsl */ `return equal_within_relative_tolerance(kleinjq(0.95*I),kleinj(vec2(0.25,-log(0.95)/(2.0*PI))));`,
		/* glsl */ `return equal_within_relative_tolerance(kleinj(inverse_j(vec2(-3000.0,2000.0))),vec2(-3000.0,2000.0));`,
		/* glsl */ `return in_fun_domain(vec2(0.3,1.2)) && !in_fun_domain(vec2(0.7,1.2));`,
			// the left half-plane, where the principal square root is the wrong one
		/* glsl */ `return equal_within_relative_tolerance(agm(vec2(-2.5,2.8),ONE),vec2(-0.0195860407296, 1.66778265371));`,
			// hurwitz_zeta
		/* glsl */ `return equal_within_relative_tolerance(hurwitz_zeta(vec2(0.5,2.0),1.0/3.0),vec2(-0.97587115084, 0.855806271965));`,
		/* glsl */ `return equal_within_relative_tolerance(hurwitz_zeta(vec2(-4.5,3.0),1.0/3.0),vec2(0.0739532007891, 0.072814423938));`,
			// combinatorics
		/* glsl */ `return divisor(200.0) == 465.0;`,
		/* glsl */ `return equal_within_relative_tolerance(factorial(25.0)/pow(10.0,25.0),1.5511210043);`,
		/* glsl */ `return equal_within_relative_tolerance(binomial(5.5,4.0),9.0234375);`,
		/* glsl */ `return equal_within_relative_tolerance(bernoulli(36.0)/pow(10.0,13.0),-1.3711655205);`,
		/* glsl */ `return powermod(2,1000003,997) == 863;`,
	];

	const options =
	{
		canvasWidth: 1,

		shader: tempShader,

		verbose: window.DEBUG,
	};

	const wilson = new WilsonGL($("#output-canvas"), options);
	
	function wrapShader(shader)
	{
		return /* glsl */`
			precision highp float;
			
			varying vec2 uv;
			
			
			
			${getGlslBundle(shader)}
			
			
			
			bool unitTest(void)
			{
				${shader};
			}
			
			
			
			void main(void)
			{
				if (unitTest())
				{
					gl_FragColor = vec4(0.0, 1.0, 0.0, 1.0);
				}
				
				else
				{
					gl_FragColor = vec4(1.0, 0.0, 0.0, 1.0);
				}
			}
		`;
	}
	
	function unitTest(shader)
	{
		try
		{
			const wrappedShader = wrapShader(shader);
			
			wilson.loadShader({
				id: "0",
				shader: wrappedShader,
			});
			
			wilson.drawFrame();
			
			let pixelData = wilson.readPixels();
			
			if (pixelData[0] === 0)
			{
				return 0;
			}
			
			return 1;
		}
		
		// eslint-disable-next-line no-unused-vars
		catch(_ex)
		{
			return 2;
		}
	}
	
	let passes = 0;

	const testResults = [];
	
	for (const test of tests)
	{
		const result = unitTest(test);
		
		if (result === 0)
		{
			passes++;
		}

		testResults.push(result);
	}

	const failedShadersElement = $("#failed-shaders");

	if (passes !== tests.length)
	{
		const titleElement = document.createElement("p");
		titleElement.classList.add("body-text");
		titleElement.style.fontWeight = "bold";
		titleElement.textContent = "Failing shaders:";
		titleElement.style.margin = "0 auto";

		failedShadersElement.appendChild(titleElement);
	}

	for (let i = 0; i < tests.length; i++)
	{
		if (testResults[i] !== 0)
		{
			const shader = wrapShader(tests[i]);

			failedShadersElement.lastElementChild.insertAdjacentHTML(
				"afterend",
				`<textarea style="overflow: scroll; height: 300px; border-radius: 16px; border: 2px solid var(--normal-contrast); background-color: rgba(255, 0, 0, 0.5)">${shader}</textarea>`
			);

		}
	}

	$("#num-tests").textContent = `Tests passed: ${passes} / ${tests.length}`;

	$(".canvas-landscape").remove();
}