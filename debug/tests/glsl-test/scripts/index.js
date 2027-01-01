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
		/* glsl */ `return equal_within_relative_tolerance(ctan(I),vec2(0.0,0.761594155955764888119458282604));`,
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
		/* glsl */ `return cabs(g2(rho)) < 0.001;`, //this one's pretty sensitive
		/* glsl */ `return equal_within_relative_tolerance(g3(rho),vec2(820.82443708,0.0));`,
		/* glsl */ `return equal_within_relative_tolerance(g2(I),vec2(189.072720129,0.0));`, //this one's pretty sensitive
		/* glsl */ `return cabs(g3(I)) < 0.001;`,
			// weierstrass p
		/* glsl */ `return equal_within_relative_tolerance(wp(I,rho),vec2(4.20405040844,0.0));`,
		/* glsl */ `return equal_within_relative_tolerance(wp(rho,I),vec2(5.36881887442,0.0));`,
			// weierstrass p'
		/* glsl */ `return equal_within_relative_tolerance(wpprime(I,rho),vec2(0.0,22.8826182834));`,
		/* glsl */ `return equal_within_relative_tolerance(wpprime(rho,I),vec2(0.0,-19.9019900156));`,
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
		/* glsl */ `return equal_within_relative_tolerance(hypergeometric2f1(0.1,0.2,0.3,rho),vec2(0.963371834399,0.0345873415881));`,
		/* glsl */ `return equal_within_relative_tolerance(hypergeometric2f1(1.1,-0.2,0.7,0.1*ONE-I),vec2(1.08966009221,0.262794864382));`,
			// F1 -still runs too slow to test
		// `return equal_within_absolute_tolerance(hypergeometricf1(0.3, 1.1, 0.4, 0.1, 0.1*ONE-I, -0.1*ONE+I),vec2(-0.620602, -0.834949));`,
			// Delta -- these are pretty cool
		/* glsl */ `return equal_within_relative_tolerance(delta(I),ONE*cpow(gamma(1.0/4.0),24.0)/(16777216.0* cpow(PI,18.0)));`, // .001785
		/* glsl */ `return equal_within_sharp_absolute_tolerance(delta(rho),-27.0*ONE*cpow(gamma(1.0/3.0),36.0)/(16777216.0* cpow(PI,24.0)));`, // -.004805
			// SU3 stuff
		/* glsl */ `return equal_within_relative_tolerance(su3_character(3,4,ZERO),vec2(90.0,0.0));`,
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
		/* glsl */ `return equal_within_relative_tolerance(ctet(I,2.0),vec2(0.207879576351,0.0));`,
			// Lambert W
		/* glsl */ `return equal_within_relative_tolerance(lambert_w(vec2(-3.249538538483136,3.2274562027852958)),vec2(0.983978108686,1.40107643704));`,
		/* glsl */ `return equal_within_relative_tolerance(lambert_w(vec2(-0.009898889724885729, 0.20871443884942303)),vec2(0.0308467991855,0.200240005179));`,
		/* glsl */ `return equal_within_relative_tolerance(lambert_w(ONE),vec2(0.56714329041,0.0));`,
/*80*/	/* glsl */ `return equal_within_relative_tolerance(lambert_w(-ONE*PI/2.0),vec2(0.0,1.57079632679));`,
		/* glsl */ `return cabs(lambert_w(-ONE*cinv(2.7181828459)) - vec2(-1.0,0.0)) < 0.01;`,
			// digamma
		/* glsl */ `return equal_within_relative_tolerance(digamma(40.45959427318573*ONE + 25.50759401525997*I),vec2(3.85877389385,0.568114054368));`,
		/* glsl */ `return equal_within_relative_tolerance(digamma(ONE),-0.57721566490153286060*ONE);`,
		/* glsl */ `return equal_within_relative_tolerance(digamma(ONE/2.0),vec2(-1.96351002602,0.0));`,
		/* glsl */ `return equal_within_relative_tolerance(digamma(-I),vec2(0.0946503206225,-2.07667404747));`,
			// polygamma
		/* glsl */ `return equal_within_relative_tolerance(polygamma(1,I),vec2(-0.536999903377,-0.794233542759));`,
		/* glsl */ `return equal_within_relative_tolerance(polygamma(10,2.0*ONE+I),vec2(-185.173065575,-484.878199418));`,
			// for fractional orders, this is e^(pi i (m+1)) gamma(m+1) zeta(m+1,z)
		/* glsl */ `return equal_within_relative_tolerance(polygamma(2.5,2.0*ONE+I),vec2(-0.284268317452,-0.0549917785154));`,
			// arithmetic_geometric_mean
		/* glsl */ `return equal_within_relative_tolerance(agm(2.0*ONE,I),vec2(1.01005159362,0.7426464224));`,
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
			// The tests above are mostly at special values, so these are at more general points.
			// trig functions at a general point, and their inverses in the left half-plane
		/* glsl */ `return equal_within_relative_tolerance(csin(vec2(0.7,-1.2)),vec2(1.16645634197,-1.15449972469));`,
		/* glsl */ `return equal_within_relative_tolerance(ccos(vec2(0.7,-1.2)),vec2(1.38486576453,0.972421703358));`,
		/* glsl */ `return equal_within_relative_tolerance(ctan(vec2(0.7,-1.2)),vec2(0.172073419763,-0.954480705999));`,
		/* glsl */ `return equal_within_relative_tolerance(ccsc(vec2(0.7,-1.2)),vec2(0.433065033379,0.428625953517));`,
		/* glsl */ `return equal_within_relative_tolerance(csec(vec2(0.7,-1.2)),vec2(0.483634183995,-0.339597085182));`,
		/* glsl */ `return equal_within_relative_tolerance(ccot(vec2(0.7,-1.2)),vec2(0.182931758719,1.01471124624));`,
		/* glsl */ `return equal_within_relative_tolerance(csinh(vec2(0.7,-1.2)),vec2(0.274878686781,-1.16986657274));`,
		/* glsl */ `return equal_within_relative_tolerance(ccosh(vec2(0.7,-1.2)),vec2(0.454820222369,-0.707029660092));`,
		/* glsl */ `return equal_within_relative_tolerance(ctanh(vec2(0.7,-1.2)),vec2(1.34721973991,-0.477864103833));`,
		/* glsl */ `return equal_within_relative_tolerance(ccsch(vec2(0.7,-1.2)),vec2(0.19033994455,0.810074950495));`,
		/* glsl */ `return equal_within_relative_tolerance(csech(vec2(0.7,-1.2)),vec2(0.643535470846,1.00039233708));`,
		/* glsl */ `return equal_within_relative_tolerance(ccoth(vec2(0.7,-1.2)),vec2(0.659317472803,0.233862482823));`,
		/* glsl */ `return equal_within_relative_tolerance(casin(vec2(-2.3,0.4)),vec2(-1.38079237312,1.49516902934));`,
		/* glsl */ `return equal_within_relative_tolerance(cacos(vec2(-2.3,0.4)),vec2(2.95158869991,-1.49516902934));`,
		/* glsl */ `return equal_within_relative_tolerance(catan(vec2(-2.3,0.4)),vec2(-1.16981071104,0.0623364809271));`,
		/* glsl */ `return equal_within_relative_tolerance(cacsc(vec2(-2.3,0.4)),vec2(-0.434155146013,-0.0808119386884));`,
		/* glsl */ `return equal_within_relative_tolerance(casec(vec2(-2.3,0.4)),vec2(2.00495147281,0.0808119386884));`,
		/* glsl */ `return equal_within_relative_tolerance(cacot(vec2(-2.3,0.4)),vec2(-0.400985615755,-0.0623364809271));`,
		/* glsl */ `return equal_within_relative_tolerance(casinh(vec2(-2.3,0.4)),vec2(-1.58185323702,0.158467170949));`,
		/* glsl */ `return equal_within_relative_tolerance(cacosh(vec2(-2.3,0.4)),vec2(1.49516902934,2.95158869991));`,
		/* glsl */ `return equal_within_relative_tolerance(catanh(vec2(-2.3,0.4)),vec2(-0.446811197218,1.48185869529));`,
		/* glsl */ `return equal_within_relative_tolerance(cacsch(vec2(-2.3,0.4)),vec2(-0.411291607932,-0.0676477196878));`,
		/* glsl */ `return equal_within_relative_tolerance(casech(vec2(-2.3,0.4)),vec2(0.0808119386884,-2.00495147281));`,
		/* glsl */ `return equal_within_relative_tolerance(cacoth(vec2(-2.3,0.4)),vec2(-0.446811197218,-0.088937631503));`,
			// exponentials, logs, and powers
		/* glsl */ `return equal_within_relative_tolerance(cexp(vec2(0.7,-1.2)),vec2(0.72969890915,-1.87689623283));`,
		/* glsl */ `return equal_within_relative_tolerance(clog(vec2(-2.3,0.4)),vec2(0.847807804338,2.96940183907));`,
		/* glsl */ `return equal_within_relative_tolerance(csqrt(vec2(-2.3,0.4)),vec2(0.131383990626,1.52225548217));`,
		/* glsl */ `return equal_within_relative_tolerance(cpow(vec2(-2.3,0.4),vec2(1.5,-0.7)),vec2(-21.4527485231,-18.7792866027));`,
		/* glsl */ `return equal_within_relative_tolerance(cpow(vec2(0.0001,0.0),-3.0)/1000000000000.0,vec2(1.0,0.0));`,
			// far from the origin
		/* glsl */ `return equal_within_relative_tolerance(ccoth(vec2(-50.0,1.0)),vec2(-1.0,0.0));`,
		/* glsl */ `return equal_within_relative_tolerance(ctan(vec2(1.0,50.0)),vec2(0.0,1.0));`,
			// theta functions
		/* glsl */ `return equal_within_relative_tolerance(theta1(vec2(0.3,0.2),I),vec2(0.886425498366,0.364581202443));`,
		/* glsl */ `return equal_within_relative_tolerance(theta1(vec2(1.2,-0.7),vec2(0.3,0.4)),vec2(-47.1102947392,11.9695355264));`,
		/* glsl */ `return equal_within_relative_tolerance(theta2(vec2(0.3,0.2),I),vec2(0.639857767383,-0.496324560145));`,
		/* glsl */ `return equal_within_relative_tolerance(theta2(vec2(1.2,-0.7),vec2(0.3,0.4)),vec2(46.1667250256,19.3856552012));`,
		/* glsl */ `return equal_within_relative_tolerance(theta3(vec2(0.3,0.2),I),vec2(0.949244469411,-0.132682156382));`,
		/* glsl */ `return equal_within_relative_tolerance(theta3(vec2(1.2,-0.7),vec2(0.3,0.4)),vec2(37.0665320601,16.7618851175));`,
		/* glsl */ `return equal_within_relative_tolerance(theta4(vec2(0.3,0.2),I),vec2(1.05068541355,0.132732435236));`,
		/* glsl */ `return equal_within_relative_tolerance(theta4(vec2(1.2,-0.7),vec2(0.3,0.4)),vec2(51.7359552508,-16.607807151));`,
		/* glsl */ `return equal_within_relative_tolerance(wsigma(vec2(0.3,0.2),vec2(0.3,0.4)),vec2(0.261604589929,0.256502817564));`,
		/* glsl */ `return equal_within_relative_tolerance(wsigma(vec2(-1.3,0.7),rho),vec2(-10.9607635389,4.86860214663));`,
			// weierstrass p, including a large tau and one outside the fundamental domain
		/* glsl */ `return equal_within_relative_tolerance(wp(vec2(0.3,0.2),vec2(0.3,0.4)),vec2(-20.8817783345,-1.38300821786));`,
		/* glsl */ `return equal_within_relative_tolerance(wpprime(vec2(0.3,0.2),vec2(0.3,0.4)),vec2(3.22128296292,295.595987027));`,
		/* glsl */ `return equal_within_relative_tolerance(wp(vec2(0.3,1.2),vec2(0.5,5.0)),vec2(-3.2833661663,-0.0199423903415));`,
		/* glsl */ `return equal_within_relative_tolerance(weierstrassp(vec2(0.3,0.2),I),vec2(3.37210367374,-5.99141860046));`,
			// modular forms, at a point in the fundamental domain and one near the real axis
		/* glsl */ `return equal_within_relative_tolerance(g2(vec2(0.2,0.9)),vec2(160.785074972,105.769720146));`,
		/* glsl */ `return equal_within_relative_tolerance(g2(vec2(0.32,0.1)),vec2(12777.0730015,-11698.4919837));`,
		/* glsl */ `return equal_within_relative_tolerance(g3(vec2(0.2,0.9)),vec2(177.732916922,-511.169791935));`,
		/* glsl */ `return equal_within_relative_tolerance(g3(vec2(0.32,0.1)),vec2(-343401.461548,84549.9341581));`,
		/* glsl */ `return equal_within_relative_tolerance(delta(vec2(0.2,0.9)),vec2(0.00131079590674,0.00315012049943));`,
		/* glsl */ `return equal_within_relative_tolerance(delta(vec2(0.32,0.1)),vec2(-1624.71415061,-676.36894246));`,
		/* glsl */ `return equal_within_relative_tolerance(kleinj(vec2(0.2,0.9))/1728.0,vec2(0.464876827462,0.297385524724));`,
		/* glsl */ `return equal_within_relative_tolerance(kleinj(vec2(0.32,0.1))/1728.0,vec2(0.676001200135,0.389783109167));`,
		/* glsl */ `return equal_within_relative_tolerance(eisenstein(4.0,vec2(0.2,0.9)),vec2(1.23796254486,0.814372552575));`,
		/* glsl */ `return equal_within_relative_tolerance(eisenstein(4.0,vec2(0.32,0.1)),vec2(98.3769035254,-90.0723833334));`,
		/* glsl */ `return equal_within_relative_tolerance(eisenstein(6.0,vec2(0.2,0.9)),vec2(0.623939397924,-1.79448454311));`,
		/* glsl */ `return equal_within_relative_tolerance(eisenstein(6.0,vec2(0.32,0.1)),vec2(-1205.52627434,296.816346273));`,
		/* glsl */ `return equal_within_relative_tolerance(eisenstein(14.0,vec2(0.2,0.9)),vec2(4.16068567463,-0.301967761668));`,
		/* glsl */ `return equal_within_relative_tolerance(eisenstein(14.0,vec2(0.32,0.1)),vec2(3373578.71617,21828950.2122));`,
		/* glsl */ `return equal_within_relative_tolerance(eisenstein(26.0,vec2(0.2,0.9)),vec2(-5.84456896544,4.65540230528));`,
		/* glsl */ `return equal_within_relative_tolerance(eisenstein(26.0,vec2(0.32,0.1)),vec2(29807642885100.0,-11569032522200.0));`,
			// modular forms in terms of q
		/* glsl */ `return equal_within_relative_tolerance(deltaq(vec2(0.3,-0.4)),vec2(-0.79621522048,-0.392522104639));`,
		/* glsl */ `return equal_within_relative_tolerance(deltaq(vec2(-0.8,0.2)),vec2(-374.761837028,-3417.11094393));`,
		/* glsl */ `return equal_within_relative_tolerance(kleinjq(vec2(0.3,-0.4))/1728.0,vec2(-243594.331213,-349079.934204));`,
		/* glsl */ `return equal_within_relative_tolerance(kleinjq(vec2(-0.8,0.2))/1728.0,vec2(-178439.933048,-46975.8586655));`,
		/* glsl */ `return equal_within_relative_tolerance(kleinJq(vec2(0.3,-0.4)),vec2(-243594.331213,-349079.934204));`,
		/* glsl */ `return equal_within_relative_tolerance(kleinJq(vec2(-0.8,0.2)),vec2(-178439.933048,-46975.8586655));`,
			// inverses
		/* glsl */ `return equal_within_relative_tolerance(kleinj(inverse_j(vec2(500.0,300.0)))/1728.0,vec2(0.289351851852,0.173611111111));`,
		/* glsl */ `return equal_within_relative_tolerance(kleinj(inverse_j(vec2(-20.0,-35.0)))/1728.0,vec2(-0.0115740740741,-0.0202546296296));`,
		/* glsl */ `return equal_within_relative_tolerance(kleinj(inverse_j(vec2(90000.0,50000.0)))/1728.0,vec2(52.0833333333,28.9351851852));`,
		/* glsl */ `return equal_within_relative_tolerance(kleinj(inverse_j_reduced(vec2(0.01,0.02)))/1728.0,vec2(0.885385081868,0.654942389327));`,
		/* glsl */ `return cabs(wp(inverse_wp(vec2(3.0,4.0),I),I) - vec2(3.0,4.0)) < 0.02;`,
		/* glsl */ `return cabs(wp(inverse_wp(vec2(-5.0,2.0),rho),rho) - vec2(-5.0,2.0)) < 0.02;`,
		/* glsl */ `return cabs(wp(inverse_wp(vec2(20.0,-10.0),vec2(0.3,1.1)),vec2(0.3,1.1)) - vec2(20.0,-10.0)) < 0.02;`,
		/* glsl */ `return cabs(wp(inverse_wp(vec2(0.5,0.5),I),I) - vec2(0.5,0.5)) < 0.02;`,
			// the fundamental domain
		/* glsl */ `return equal_within_relative_tolerance(map_to_fun_domain(vec2(-0.3,0.8)),vec2(0.41095890411,1.09589041096));`,
		/* glsl */ `return equal_within_relative_tolerance(map_to_fun_domain(vec2(0.05,0.03)),vec2(0.294117647059,8.82352941176));`,
		/* glsl */ `return equal_within_relative_tolerance(map_to_fun_domain(vec2(7.4,1.5)),vec2(0.4,1.5));`,
		/* glsl */ `return equal_within_relative_tolerance(apply_transform(vec4(2.0,1.0,1.0,1.0),vec2(0.3,0.4)),vec2(1.2972972973,0.216216216216));`,
		/* glsl */ `return equal_within_relative_tolerance(rational_approx(-0.714285714,50).xy,vec2(-5.0,7.0));`,
			// gamma and its derivatives
		/* glsl */ `return equal_within_relative_tolerance(gamma(vec2(-3.3,1.2)),vec2(-0.0124027555095,0.0152900603733));`,
		/* glsl */ `return equal_within_relative_tolerance(gamma(vec2(0.2,-4.0)),vec2(0.00147511985426,-0.0027150029215));`,
		/* glsl */ `return equal_within_relative_tolerance(gamma(vec2(-0.5,0.0)),vec2(-3.54490770181,0.0));`,
		/* glsl */ `return equal_within_relative_tolerance(gamma(-2.5),-0.945308720483);`,
		/* glsl */ `return equal_within_relative_tolerance(digamma(vec2(-3.3,1.2)),vec2(1.38784313787,2.83616098696));`,
		/* glsl */ `return equal_within_relative_tolerance(trigamma(vec2(-2.3,1.2)),vec2(-0.294153592988,-0.106701738598));`,
		/* glsl */ `return equal_within_relative_tolerance(trigamma(vec2(3.0,-2.0)),vec2(0.244931162141,0.192825550147));`,
		/* glsl */ `return equal_within_relative_tolerance(polygamma(3,vec2(0.7,0.4)),vec2(-6.34865652827,-13.0181640783));`,
		/* glsl */ `return equal_within_relative_tolerance(digamma(vec2(-250.3,0.5)),vec2(5.77571632152,3.04661787621));`,
		/* glsl */ `return equal_within_relative_tolerance(digamma(vec2(-2.7,-30.0)),vec2(3.40680939693,-1.67707084889));`,
		/* glsl */ `return equal_within_relative_tolerance(trigamma(vec2(-6.3,0.0)),vec2(14.9326179347,0.0));`,
		/* glsl */ `return equal_within_relative_tolerance(polygamma(2,vec2(-90.25,-0.375)),vec2(-21.6561900052,-8.59931918271));`,
		/* glsl */ `return equal_within_relative_tolerance(polygamma(3,vec2(-5.6,2.5)),vec2(-0.00296154120044,-0.00620673531416));`,
		/* glsl */ `return equal_within_relative_tolerance(polygamma(10,vec2(-3.3,-4.0)),vec2(-0.00549627302301,0.0114967489885));`,
		/* glsl */ `return equal_within_relative_tolerance(polygamma(2.5,vec2(-3.3,0.6)),vec2(-12.9913365358,-4.70148574382));`,
		/* glsl */ `return equal_within_relative_tolerance(polygamma(0.5,vec2(-1.7,-1.4)),vec2(1.05400223478,-0.304128348387));`,
			// zeta functions
		/* glsl */ `return equal_within_relative_tolerance(zeta(vec2(0.5,14.0)),vec2(0.02224114261,-0.103258123266));`,
		/* glsl */ `return equal_within_relative_tolerance(zeta(vec2(-3.5,2.0)),vec2(-0.00356097996492,0.0426225373148));`,
		/* glsl */ `return equal_within_relative_tolerance(zeta(vec2(1.2,-0.3)),vec2(2.13049721594,2.28643317949));`,
		/* glsl */ `return equal_within_relative_tolerance(zeta(vec2(-20.0,5.0)),vec2(-18726.4685454,56270.4371853));`,
		/* glsl */ `return equal_within_relative_tolerance(hurwitz_zeta(vec2(3.0,4.0),2.7),vec2(-0.0138019636899,0.0472277325282));`,
		/* glsl */ `return cabs(hurwitz_zeta(vec2(-1.5,-2.0),0.4) - vec2(-0.133885940038,0.0179878253186)) < 0.0001;`,
		/* glsl */ `return equal_within_relative_tolerance(hurwitz_zeta(vec2(0.3,8.0),1.0),vec2(1.26112914241,0.407895699117));`,
		/* glsl */ `return equal_within_relative_tolerance(hurwitz_zeta(vec2(2.0,1.0),vec2(0.4,0.6)),vec2(-0.239113203233,-6.19354599278));`,
			// Lambert W and agm
		/* glsl */ `return equal_within_relative_tolerance(lambert_w(vec2(-1.0,-2.0)),vec2(0.627121878627,-1.01645252269));`,
		/* glsl */ `return equal_within_relative_tolerance(lambert_w(vec2(40.0,-30.0)),vec2(2.85064148571,-0.47752664837));`,
		/* glsl */ `return equal_within_relative_tolerance(lambert_w(vec2(-0.3,0.05)),vec2(-0.456970746886,0.147936178148));`,
		/* glsl */ `return equal_within_relative_tolerance(lambert_w(vec2(1.05,0.02)),vec2(0.585015789372,0.00702967689381));`,
		/* glsl */ `return equal_within_relative_tolerance(agm(vec2(-0.002,0.001),ONE),vec2(0.185961583997,0.0664941044902));`,
		/* glsl */ `return equal_within_relative_tolerance(agm(vec2(30.0,-7.0),ONE),vec2(9.87327503619,-1.81439190752));`,
			// 2F1, including a-b and c-a-b being integers
		/* glsl */ `return equal_within_relative_tolerance(hypergeometric2f1(0.5,1.5,1.0,vec2(-4.0,3.0)),vec2(0.28677071116,0.0969139392448));`,
		/* glsl */ `return equal_within_relative_tolerance(hypergeometric2f1(0.3,0.7,0.7,vec2(0.9,0.3)),vec2(1.31452500533,0.516997413274));`,
		/* glsl */ `return equal_within_relative_tolerance(hypergeometric2f1(1.0,2.0,3.0,vec2(1.5,-0.5)),vec2(0.152780453072,-1.74160915039));`,
		/* glsl */ `return equal_within_relative_tolerance(hypergeometric2f1(2.5,0.5,1.25,vec2(0.2,-0.3)),vec2(1.06852608088,-0.423723472629));`,
		/* glsl */ `return equal_within_relative_tolerance(hypergeometric2f1(0.1,0.2,0.3,vec2(30.0,20.0)),vec2(0.763927193302,0.153319118786));`,
		/* glsl */ `return equal_within_relative_tolerance(hypergeometric2f1(0.5,1.5,1.0,-0.8),vec2(0.653921842622,0.0));`,
		/* glsl */ `return equal_within_relative_tolerance(f21(0.5,1.5,1.0,vec2(0.2,0.3)),vec2(1.07790277501,0.30342490353));`,
			// functions of two variables
		/* glsl */ `return equal_within_relative_tolerance(hypergeometricf1(0.3,0.4,0.2,1.3,vec2(-0.5,0.3),vec2(0.2,-0.6)),vec2(0.963679330573,-0.00697135014526));`,
		/* glsl */ `return equal_within_relative_tolerance(hypergeometricf1(0.5,0.5,0.5,1.5,vec2(0.3,0.0),vec2(-0.4,0.0)),vec2(0.995396801902,0.0));`,
		/* glsl */ `return equal_within_relative_tolerance(hypergeometricf2(0.3,0.4,0.2,1.3,0.8,vec2(-0.3,0.2),vec2(0.2,-0.3)),vec2(0.987044372057,-0.00786462495093));`,
		/* glsl */ `return equal_within_relative_tolerance(hypergeometricg2(0.1,0.2,0.4,0.5,vec2(0.3,0.2),vec2(-0.2,0.4)),vec2(0.991069058962,-0.0856335835982));`,
		/* glsl */ `return equal_within_relative_tolerance(hypergeometricg2(0.7,0.2,0.3,0.6,vec2(-0.3,0.1),vec2(0.1,0.3)),vec2(1.19358732607,-0.154728412767));`,
		/* glsl */ `return equal_within_relative_tolerance(hypergeometricg2(0.1,0.2,0.4,0.5,0.3,-0.2),vec2(1.01323885339,0.0));`,
			// SU(3) characters
		/* glsl */ `return equal_within_relative_tolerance(su3_character(3,4,vec2(0.9,-0.5)),vec2(-4.07692085015,0.114458002236));`,
		/* glsl */ `return equal_within_relative_tolerance(su3_character(3,4,vec2(0.2,0.3)),vec2(54.6714425288,-1.20556355678));`,
		/* glsl */ `return equal_within_relative_tolerance(su3_character(2,1,vec2(-1.3,0.9)),vec2(-0.590657190311,-0.386862188281));`,
		/* glsl */ `return equal_within_relative_tolerance(su3_character(1,0,vec2(0.5,0.0)),vec2(2.81540740531,-0.0153823799048));`,
			// combinatorics
		/* glsl */ `return equal_within_relative_tolerance(divisor(360360.0),1572480.0);`,
		/* glsl */ `return equal_within_relative_tolerance(binomial(-2.5,3.0),-6.5625);`,
		/* glsl */ `return equal_within_relative_tolerance(binomial(20.0,7.0),77520.0);`,
		/* glsl */ `return equal_within_relative_tolerance(bernoulli(20.0),-529.124242424);`,
		/* glsl */ `return equal_within_relative_tolerance(bernoulli(1.0),-0.5);`,
			// basic arithmetic
		/* glsl */ `return cabs(vec2(-3.0,4.0)) == 5.0 && cabs(-2.5) == 2.5 && cmag2(-2.5) == 6.25;`,
		/* glsl */ `return cconj(vec2(-3.0,4.0)) == vec2(-3.0,-4.0) && cconj(-2.5) == -2.5 && csign(-2.5) == -1.0;`,
		/* glsl */ `return equal_within_relative_tolerance(csign(vec2(-3.0,4.0)),vec2(-0.6,0.8));`,
		/* glsl */ `return equal_within_relative_tolerance(carg(-2.5),PI);`,
		/* glsl */ `return cadd(I,2.0) == vec2(2.0,1.0) && cadd(2.0,I) == vec2(2.0,1.0) && cadd(2.0,3.0) == 5.0;`,
		/* glsl */ `return csub(I,2.0) == vec2(-2.0,1.0) && csub(2.0,I) == vec2(2.0,-1.0) && csub(2.0,3.0) == -1.0;`,
		/* glsl */ `return cmul(I,2.0) == vec2(0.0,2.0) && cmul(2.0,I) == vec2(0.0,2.0) && cmul(2.0,3.0) == 6.0;`,
		/* glsl */ `return cdiv(I,2.0) == vec2(0.0,0.5) && cdiv(2.0,I) == vec2(0.0,-2.0) && cdiv(3.0,2.0) == 1.5;`,
			// The versions for real inputs give the real parts of the complex ones.
		/* glsl */ `return equal_within_relative_tolerance(clog(0.4),clog(0.4*ONE).x);`,
		/* glsl */ `return equal_within_relative_tolerance(ccos(0.4),ccos(0.4*ONE).x);`,
		/* glsl */ `return equal_within_relative_tolerance(ctan(0.4),ctan(0.4*ONE).x);`,
		/* glsl */ `return equal_within_relative_tolerance(ccsc(0.4),ccsc(0.4*ONE).x);`,
		/* glsl */ `return equal_within_relative_tolerance(csec(0.4),csec(0.4*ONE).x);`,
		/* glsl */ `return equal_within_relative_tolerance(ccot(0.4),ccot(0.4*ONE).x);`,
		/* glsl */ `return equal_within_relative_tolerance(ctanh(0.4),ctanh(0.4*ONE).x);`,
		/* glsl */ `return equal_within_relative_tolerance(ccsch(0.4),ccsch(0.4*ONE).x);`,
		/* glsl */ `return equal_within_relative_tolerance(csech(0.4),csech(0.4*ONE).x);`,
		/* glsl */ `return equal_within_relative_tolerance(ccoth(0.4),ccoth(0.4*ONE).x);`,
		/* glsl */ `return equal_within_relative_tolerance(casin(0.4),casin(0.4*ONE).x);`,
		/* glsl */ `return equal_within_relative_tolerance(cacos(0.4),cacos(0.4*ONE).x);`,
		/* glsl */ `return equal_within_relative_tolerance(catan(0.4),catan(0.4*ONE).x);`,
		/* glsl */ `return equal_within_relative_tolerance(casinh(0.4),casinh(0.4*ONE).x);`,
		/* glsl */ `return equal_within_relative_tolerance(catanh(0.4),catanh(0.4*ONE).x);`,
		/* glsl */ `return equal_within_relative_tolerance(cacsch(0.4),cacsch(0.4*ONE).x);`,
		/* glsl */ `return equal_within_relative_tolerance(casech(0.4),casech(0.4*ONE).x);`,
		/* glsl */ `return equal_within_relative_tolerance(cacsc(2.3),cacsc(2.3*ONE).x);`,
		/* glsl */ `return equal_within_relative_tolerance(casec(2.3),casec(2.3*ONE).x);`,
		/* glsl */ `return equal_within_relative_tolerance(cacot(2.3),cacot(2.3*ONE).x);`,
		/* glsl */ `return equal_within_relative_tolerance(cacosh(2.3),cacosh(2.3*ONE).x);`,
		/* glsl */ `return equal_within_relative_tolerance(cacoth(2.3),cacoth(2.3*ONE).x);`,
		/* glsl */ `return equal_within_relative_tolerance(csqrt(-0.4),csqrt(-0.4*ONE));`,
		/* glsl */ `return equal_within_relative_tolerance(zeta(-2.7),zeta(-2.7*ONE).x);`,
		/* glsl */ `return equal_within_relative_tolerance(hypergeometric2f1(0.5,1.5,1.0,0.3),hypergeometric2f1(0.5,1.5,1.0,0.3*ONE));`,
		/* glsl */ `return equal_within_relative_tolerance(hypergeometricf1(0.3,0.4,0.2,1.3,-0.5,0.3),hypergeometricf1(0.3,0.4,0.2,1.3,-0.5*ONE,0.3*ONE));`,
		/* glsl */ `return equal_within_relative_tolerance(hypergeometricf2(0.3,0.4,0.2,1.3,0.8,-0.4,0.3),hypergeometricf2(0.3,0.4,0.2,1.3,0.8,-0.4*ONE,0.3*ONE));`,
		/* glsl */ `return equal_within_relative_tolerance(inverse_j_reduced(0.01),inverse_j_reduced(0.01*ONE));`,
			// The versions for integer inputs match the ones for floats.
		/* glsl */ `return factorial(5) == 120.0;`,
		/* glsl */ `return equal_within_relative_tolerance(gamma(5),24.0);`,
		/* glsl */ `return binomial(6,2) == 15.0 && binomial(6.0,2) == 15.0 && binomial(6,2.0) == 15.0;`,
		/* glsl */ `return equal_within_relative_tolerance(rising_factorial(7.5,3.0),605.625);`,
		/* glsl */ `return equal_within_relative_tolerance(su3_character(3.0,4.0,vec2(0.9,-0.5)),su3_character(3,4,vec2(0.9,-0.5)));`,
			// The rest check identities at many points, in case something is only wrong in part of the plane.
			// tau for real curves is on the right side of the fundamental domain
		/* glsl */ `for (int k = 0; k < 200; k++) {
				float angle = 2.0*PI*float(k)/200.0 + 0.01;
				if (inverse_g2_g3(12.0*cos(angle),12.0*sin(angle)).x < -0.01) {
					return false;
				}
			}
			return true;`,
			// wp'^2 = 4wp^3 - g2 wp - g3
		/* glsl */ `for (int j = 0; j < 12; j++) {
				for (int k = 0; k < 12; k++) {
					vec2 z = vec2(-1.5 + 3.0*(float(j)+0.4)/12.0, -1.5 + 3.0*(float(k)+0.6)/12.0);
					vec2 tau = vec2(0.2, 0.9);
					vec2 p = wp(z,tau);
					vec2 dp = wpprime(z,tau);
					vec2 lhs = cmul(dp,dp);
					vec2 rhs = 4.0*cmul(p,cmul(p,p)) - cmul(g2(tau),p) - g3(tau);
					if (!(cabs(lhs - rhs) < 0.0001*(cabs(lhs) + cabs(g3(tau))))) {
						return false;
					}
				}
			}
			return true;`,
			// W e^W = z
		/* glsl */ `for (int j = 0; j < 12; j++) {
				for (int k = 0; k < 12; k++) {
					vec2 z = vec2(-6.0 + 12.0*(float(j)+0.4)/12.0, -6.0 + 12.0*(float(k)+0.6)/12.0);
					vec2 w = lambert_w(z);
					if (!equal_within_relative_tolerance(cmul(w,cexp(w)), z)) {
						return false;
					}
				}
			}
			return true;`,
			// gamma(z+1) = z gamma(z)
		/* glsl */ `for (int j = 0; j < 12; j++) {
				for (int k = 0; k < 12; k++) {
					vec2 z = vec2(-6.0 + 12.0*(float(j)+0.4)/12.0, -6.0 + 12.0*(float(k)+0.6)/12.0);
					if (!equal_within_relative_tolerance(gamma(z+ONE), cmul(z,gamma(z)))) {
						return false;
					}
				}
			}
			return true;`,
			// digamma(2z) = (digamma(z) + digamma(z+1/2))/2 + log(2)
		/* glsl */ `for (int j = 0; j < 12; j++) {
				for (int k = 0; k < 12; k++) {
					vec2 z = vec2(-6.0 + 12.0*(float(j)+0.4)/12.0, -6.0 + 12.0*(float(k)+0.6)/12.0);
					if (!equal_within_relative_tolerance(digamma(2.0*z), 0.5*(digamma(z) + digamma(z+0.5*ONE)) + log(2.0)*ONE)) {
						return false;
					}
				}
			}
			return true;`,
			// polygamma(3,z) = polygamma(3,z+1) + 6/z^4
		/* glsl */ `for (int j = 0; j < 12; j++) {
				for (int k = 0; k < 12; k++) {
					vec2 z = vec2(-6.0 + 12.0*(float(j)+0.4)/12.0, -6.0 + 12.0*(float(k)+0.6)/12.0);
					if (!equal_within_relative_tolerance(polygamma(3,z), polygamma(3,z+ONE) + 6.0*cpow(z,-4.0))) {
						return false;
					}
				}
			}
			return true;`,
			// theta3(z+tau) = e^(-pi i (tau + 2z)) theta3(z)
		/* glsl */ `for (int j = 0; j < 12; j++) {
				for (int k = 0; k < 12; k++) {
					vec2 z = vec2(-1.0 + 2.0*(float(j)+0.4)/12.0, -1.0 + 2.0*(float(k)+0.6)/12.0);
					vec2 tau = vec2(0.2, 0.9);
					if (!equal_within_relative_tolerance(theta3(z+tau,tau), cmul(cexp(-PI*cmul(I,tau+2.0*z)),theta3(z,tau)))) {
						return false;
					}
				}
			}
			return true;`,
			// j(inverse_j(z)) = z
		/* glsl */ `for (int j = 0; j < 12; j++) {
				for (int k = 0; k < 12; k++) {
					vec2 z = vec2(-5000.0 + 10000.0*(float(j)+0.4)/12.0, -5000.0 + 10000.0*(float(k)+0.6)/12.0);
					if (!(cabs(kleinj(inverse_j(z)) - z) < 0.0001*cabs(z))) {
						return false;
					}
				}
			}
			return true;`,
			// E_14 = E_4^2 E_6, including near the real axis
		/* glsl */ `for (int j = 0; j < 12; j++) {
				for (int k = 0; k < 12; k++) {
					vec2 z = vec2(-1.0 + 2.0*(float(j)+0.4)/12.0, 0.05 + 1.5*(float(k)+0.6)/12.0);
					vec2 e4 = eisenstein(4.0,z);
					if (!equal_within_relative_tolerance(eisenstein(14.0,z), cmul(cmul(e4,e4),eisenstein(6.0,z)))) {
						return false;
					}
				}
			}
			return true;`,
			// 2F1(a,b,c,z) = (1-z)^(c-a-b) 2F1(c-a,c-b,c,z)
		/* glsl */ `for (int j = 0; j < 12; j++) {
				for (int k = 0; k < 12; k++) {
					vec2 z = vec2(-4.0 + 8.0*(float(j)+0.4)/12.0, -4.0 + 8.0*(float(k)+0.6)/12.0);
					if (!equal_within_relative_tolerance(hypergeometric2f1(0.3,1.2,0.7,z), cmul(cpow(ONE-z,-0.8),hypergeometric2f1(0.4,-0.5,0.7,z)))) {
						return false;
					}
				}
			}
			return true;`,
			// zeta(s,a) = zeta(s,a+1) + a^(-s)
		/* glsl */ `for (int j = 0; j < 12; j++) {
				for (int k = 0; k < 12; k++) {
					vec2 z = vec2(-1.0 + 9.0*(float(j)+0.4)/12.0, -8.0 + 16.0*(float(k)+0.6)/12.0);
					if (!equal_within_relative_tolerance(hurwitz_zeta(z,0.3), hurwitz_zeta(z,1.3) + cpow(0.3,-z))) {
						return false;
					}
				}
			}
			return true;`,
	];

	const options =
	{
		canvasWidth: 1,

		shader: tempShader,

		verbose: window.DEBUG,
	};

	const wilson = new WilsonGL($("#output-canvas"), options);
	
	// GPU compilers evaluate constant expressions themselves, and can get different answers from
	// the GPU. Applets don't use constants for most inputs, so neither should the tests. Adding
	// a uniform that's always zero keeps the compiler from knowing what the inputs are.
	function hideConstants(shader)
	{
		return shader
			.replaceAll(/(?<![\w.])\d+\.\d*(e[+-]?\d+)?/g, match => `(${match} + zero)`)
			.replaceAll(/\b(ONE|ZERO|I|PI|rho)\b/g, match => `(${match} + zero)`);
	}

	function wrapShader(shader)
	{
		return /* glsl */`
			precision highp float;
			
			varying vec2 uv;

			uniform float zero;
			
			
			
			${getGlslBundle(shader)}
			
			
			
			bool unitTest(void)
			{
				${hideConstants(shader)}
			}
			
			
			
			void main(void)
			{
				if (unitTest())
				{
					gl_FragColor = vec4(zero, 1.0, 0.0, 1.0);
				}
				
				else
				{
					gl_FragColor = vec4(1.0, 0.0, 0.0, 1.0);
				}
			}
		`;
	}
	
	async function unitTest(shader)
	{
		try
		{
			const wrappedShader = wrapShader(shader);
			
			wilson.loadShader({
				id: "0",
				shader: wrappedShader,
				uniforms: { zero: 0 },
			});

			// Shaders compile asynchronously, and nothing is drawn until they finish.
			// This throws if the shader doesn't compile.
			await wilson.shaderReady("0");
			
			wilson.drawFrame();
			
			const pixelData = wilson.readPixels();
			
			// A canvas that hasn't been drawn to is black, so check for green specifically.
			if (pixelData[0] === 0 && pixelData[1] === 255)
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
		const result = await unitTest(test);
		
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