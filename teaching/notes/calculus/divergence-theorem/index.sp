@@@
	import { aside, axiom, canvas, clickTap, color, cor, def, desmos, ex, exc, images, imageLinks, lem, meldedDesmos, navButtons, proof, prop, solution, thm } from "../../../../build/spruce.js";
@@@

@navButtons



With the language of triple integrals, we can finally state the last main result we'll see in this course. We've come a long way since discussing Green's Theorem, but I'd like to restate its vector forms and the discussion of its generalizations now that we've seen so much beyond it. Given a region $R$ and its positively-oriented boundary $\p R$ with unit tangent and normal vectors $\vec{T}$ and $\vec{n}$, respectively, Green's Theorem states that for any vector field $\vec{F}$ with continuous partial derivatives,

$$
	\iint_R \operatorname{curl} \vec{F}\,\d A &= \oint_{\p R} \vec{F} \bullet \vec{T}\,\d s

	\iint_R \operatorname{div} \vec{F}\,\d A &= \oint_{\p R} \vec{F} \bullet \vec{n}\,\d s.
$$

With the distance we now have from Green's Theorem, it can be easier to recognize that top equation as being identical to Stokes' Theorem, only restricted to surfaces that live in the $xy$-plane. Similarly, now that we've worked with surface integrals for some time, we can see the issue with trying to bring the bottom equation directly into $#R#^3$: curves in $#R#^3$ don't have unique normal vectors, only tangent vectors. Instead, it's surfaces that have normal vectors and therefore flux integrals, and so if we're trying to find a similar result, the right side will need to change into a surface integral:

$$
	\oiint_{\p R} \vec{F} \bullet \vec{n}\,\d\sigma.
$$

Compared to Stokes' Theorem, where we needed to handle changes to nearly every part of Green's Theorem to bring it to $#R#^3$, this integral only leaves a few loose ends. If $\p R$ is a surface, then $R$ must be a solid region. Similarly, $\p R$ is supposed to be positively-oriented relative to $R$, but we've already discussed how to define that orientation: it's the choice of normal vectors that point outward from $R$ at each point on the boundary. If $R$ is a solid region, then the object on the left side of the equation should be a triple integral, and divergence in $#R#^3$ is still a scalar like it is in $#R#^2$, so there isn't any additional complexity we'd expect with the integral. In a great display of mathematical structure, the exact result we'd hope for is true, with no additional caveats!

@thm[The Divergence Theorem][[

	Let $R$ be a region in $#R#^3$ with positively-oriented boundary surface $\p R$, and let $\vec{F}$ be a vector field with continuous partial derivatives. Then

	$$
		\iiint_R \Gbullet \vec{F}\,\d V = \oiint_{\p R} \vec{F} \bullet \vec{n}\,\d\sigma.
	$$

	In other words, the integral of the divergence of $\vec{F}$ throughout $R$ is equal to the flux of $\vec{F}$ through the boundary of $R$.

]]

We won't prove the Divergence Theorem, but it's intuitively true for the same reason as the flux form of Green's Theorem: a Riemann sum for the triple integral on the left adds up the divergence on tiny cubes, and since divergence is infinitesimal flux per volume, the Riemann sum is approximately adding up the flux on each cube. But the boundary wall of each cube is shared by a neighboring cube, only oriented the other way. That means the flux cancels out everywhere two cubes touch, and the only place where that *doesn't* happen is the boundary of the region. The result is the flux through the boundary, which is exactly the right side of the equation.

@ex[the Divergence Theorem][[
	
	Find the flux of the field $\vec{F}(x, y, z) = \left< x^4, \cos(x) + y, z - e^x \right>$ out of the tetrahedron with vertices at $(0, 0, 0)$, $(1, 0, 0)$, $(0, 1, 0)$, and $(0, 0, 1)$.

	Doing this directly requires a different surface integral for each of the four faces of the tetrahedron, and the flux integrals themselves don't look particularly pleasant. Instead, we can integrate the divergence of this field through the solid tetrahedron $T$. It lies over the triangle in the $xy$-plane bounded by $x = 0$, $y = 0$, and $y = 1 - x$, and the top face of the tetrahedron is given by the function $z = 1 - x - y$, so the integral becomes

	$$
		\oiint_{\p T} \vec{F} \bullet \d \vec{\sigma} &= \iiint_T \Gbullet \vec{F}\,\d V

		&= \int_0^1\int_0^{1 - x}\int_0^{1 - x - y} \left( 4x^3 + 1 + 1 \right)\d z\,\d y\,\d x

		&= \int_0^1\int_0^{1 - x} \left. \left[ \left( 4x^3 + 2 \right)z \right] \right|_0^{1 - x - y}\d y\,\d x

		&= \int_0^1\int_0^{1 - x} \left( 4x^3 + 2 \right)\left( 1 - x - y \right)\d y\,\d x

		&= \int_0^1 \left. \left[ \left( 4x^3 + 2 \right)\left( (1 - x)y - \frac{y^2}{2} \right) \right] \right|_0^{1 - x} \d x

		&= \int_0^1 \left( 4x^3 + 2 \right)\left( (1 - x)(1 - x) - \frac{(1 - x)^2}{2} \right) \d x

		&= \int_0^1 \left( 4x^3 + 2 \right)\left( \frac{1}{2}(1 - x)^2 \right) \d x

		&= \int_0^1 \left( 2x^5 - 4x^4 + 2x^3 + x^2 - 2x + 1 \right) \d x

		&= \left. \left[ \frac{1}{3}x^6 - \frac{4}{5}x^5 + \frac{1}{2}x^4 + \frac{1}{3}x^3 - x^2 + x \right] \right|_0^1

		&= \frac{11}{30}.
	$$

	Still a little computationally intensive, but much simpler than the alternative!

]]

@exc[the Divergence Theorem][[

	1. Find the flux of the field $\vec{G}(x, y, z) = \left< 3x^2 + yz, e^x, y\cos(\pi z) \right>$ out of the unit cube $[0, 1]^3$.

	2. Let $R$ be the region in the first octant that is both inside the unit sphere and above the cone $z = \frac{1}{\sqrt{3}} \sqrt{x^2 + y^2}$. Find the flux of $\vec{H}(x, y, z) = \left< x^3, y^3, z^3 \right>$ out of the surface $\p R$.

	@desmos{sphereWedge}

	3. (Challenge question) Use the Divergence Theorem to compute the volume of the region bounded by

	$$
		\vec{r}(u, \v) = \left< \sin(u)\cos(\v),\ \sin(u)\sin(\v),\ \cos(u) + \sqrt{\sin(u)} \right>,
	$$

	where $u \in [0, \pi]$ and $\v \in [0, 2\pi]$, as shown.

	@desmos{droplet}

	@solution[[

		1. Doing this directly requires a different surface integral for each face of the cube, and while the parameterizations look doable, the flux integrals themselves don't look pleasant. Instead, we can integrate the divergence of this field through the solid cube $C$:

		$$
			\oiint_{\p C} \vec{G} \bullet \d \vec{\sigma} &= \iiint_C \Gbullet \vec{G}\,\d V

			&= \int_0^1\int_0^1\int_0^1 \left( 6x + 0 - \pi y\sin(\pi z) \right)\d z\,\d y\,\d x

			&= \int_0^1\int_0^1 \left[ 6xz + y\cos(\pi z) \right]_0^1\,\d y\,\d x

			&= \int_0^1\int_0^1 \left( 6x - 2y \right)\d y\,\d x

			&= \int_0^1 \left. \left[ 6xy - y^2 \right] \right|_0^1 \d x

			&= \int_0^1 \left( 6x - 1 \right) \d x

			&= \left. \left[ 3x^2 - x \right] \right|_0^1

			&= 2.
		$$

		2. If we did this with a surface integral, we'd have an awful computation ahead of us: we can parameterize that surface into 4 pieces, but then all of those sines and cosines are getting raised to the power of $5$, resulting in an enormous integral. Instead, we can see what the Divergence Theorem has to offer. The triple integral over $R$ involves spheres and cones, so expressing it in spherical coordinates seems like a good idea. The outer sphere is $\rho = 1$, and the cone can be written as $z = \frac{1}{\sqrt{3}}r$ in cylindrical coordinates, meaning $\tan(\varphi) = \frac{r}{z} = \sqrt{3}$. That results in $\varphi = \frac{\pi}{3}$, and finally, the restriction to the first octant gives us $\theta$ bounds of $0$ and $\frac{\pi}{2}$. The integral then becomes

		$$
			\oiint_{\p R} \vec{H} \bullet \d \vec{\sigma} &= \iiint_R \Gbullet \vec{H}\,\d V

			&= \int_0^{\pi / 2} \int_0^{\pi / 3} \int_0^1 3\left( x^2 + y^2 + z^2 \right)\,\rho^2\sin(\varphi)\,\d\rho\,\d\varphi\,\d\theta

			&= \int_0^{\pi / 2} \int_0^{\pi / 3} \int_0^1 3\rho^2\,\rho^2\sin(\varphi)\,\d\rho\,\d\varphi\,\d\theta

			&= 3\int_0^{\pi / 2} \int_0^{\pi / 3} \int_0^1 \rho^4\sin(\varphi)\,\d\rho\,\d\varphi\,\d\theta

			&= 3\int_0^{\pi / 2} \int_0^{\pi / 3} \frac{1}{5}\sin(\varphi)\,\d\varphi\,\d\theta

			&= 3\int_0^{\pi / 2} \frac{1}{5} \left. \left[ -\cos(\varphi) \right] \right|_0^{\pi / 3}\d\theta

			&= 3\int_0^{\pi / 2} \frac{1}{5}\left( -\frac{1}{2} + 1 \right)\d\theta

			&= 3\int_0^{\pi / 2} \frac{1}{10}\,\d\theta

			&= \frac{3\pi}{20}.
		$$

		3. This is a lot more challenging! Let's begin by writing down the Divergence Theorem for this region. If $R$ is the region whose volume we're trying to compute and $\vec{F}$ is a vector field with continuous first partials, then

		$$
			\iiint_R \Gbullet \vec{F}\,\d V &= \oiint_{\p R} \vec{F} \bullet \vec{n}\,\d\sigma.

			&= \int_0^\pi \int_0^{2\pi} \vec{F} \bullet \left( \vec{r}_u \times \vec{r}_{\v} \right)\d \v\,\d u.
		$$

		Computing those partial derivatives,

		$$
			\vec{r}_u &= \left< \cos(u)\cos(\v),\ \cos(u)\sin(\v),\ -\sin(u) + \frac{1}{2}\sin(u)^{-1/2}\cos(u) \right>

			\vec{r}_{\v} &= \left< -\sin(u)\sin(\v),\ \sin(u)\cos(\v),\ 0 \right>.
		$$

		Now we can begin to consider the structure of the problem. We want that triple integral to have an integrand of $1$, since then it will be computing the volume of $R$, so we need $\vec{F}$ to be a field whose divergence is $1$. Three options that come to mind are $\left< x, 0, 0 \right>$, $\left< 0, y, 0 \right>$, and $\left< 0, 0, z \right>$. Whatever we pick, it will be dotted with $\vec{r}_u \times \vec{r}_{\v}$, and we can see before we compute it that its first two entries will be fairly horrendous: they involve the $\sin(u)^{-1/2}\cos(u)$ term. The $z$-component, though, deals only with the fairly simple first two entries, and so it's a great choice. If we let $\vec{F} = \left< 0, 0, z \right>$, then we can compute only the third term of the cross product:

		$$
			\vec{r}_u \times \vec{r}_{\v} &= \left< -, -, \sin(u)\cos(u)\cos^2(\v) + \sin(u)\cos(u)\sin^2(\v) \right>

			&= \left< -, -, \sin(u)\cos(u) \right>.
		$$

		Now $\Gbullet \vec{F} = 1$, and so our integral becomes

		$$
			\iiint_R 1\,\d V &= \int_0^\pi \int_0^{2\pi} \left< 0, 0, z \right> \bullet \left( \vec{r}_u \times \vec{r}_{\v} \right)\d \v\,\d u

			&= \int_0^\pi \int_0^{2\pi} z\left( \sin(u)\cos(u) \right)\d \v\,\d u

			&= \int_0^\pi \int_0^{2\pi} \left( \cos(u) + \sqrt{\sin(u)} \right)\left( \sin(u)\cos(u) \right)\d \v\,\d u

			&= 2\pi \int_0^\pi \left( \cos(u) + \sqrt{\sin(u)} \right)\left( \sin(u)\cos(u) \right)\d u

			&= 2\pi \int_0^\pi \left( \sin(u)\cos^2(u) + \sin^{3/2}(u)\cos(u) \right)\d u.
		$$

		We'll need to handle each of those terms separately, so let's split up the integral:

		$$
			\iiint_R 1\,\d V &= 2\pi \int_0^\pi \sin(u)\cos^2(u)\,\d u + 2\pi \int_0^\pi \sin^{3/2}(u)\cos(u)\,\d u.
		$$

		For the first, let's let $w = \cos(u)$, so that $\d w = -\sin(u)\,\d u$, and for the second, we can take $t = \sin(u)$ and $\d t = \cos(u)\,\d u$. Then the integrals become

		$$
			\iiint_R 1\,\d V &= 2\pi \int_0^\pi -w^2\,\d w + 2\pi \int_0^\pi t^{3/2}\,\d t

			&= 2\pi \left. \left[ -\frac{w^3}{3} \right] \right|_0^\pi + 2\pi \left. \left[ \frac{t^{5/2}}{5/2} \right] \right|_0^\pi

			&= 2\pi \left. \left[ -\frac{\cos^3(u)}{3} \right] \right|_0^\pi + 2\pi \left. \left[ \frac{\sin^{5/2}(u)}{5/2} \right] \right|_0^\pi

			&= 2\pi \left( \frac{2}{3} \right) + 0

			&= \frac{4\pi}{3}.
		$$

		Remarkably, this shape has exactly the same volume as the unit sphere! The graph includes a slider to remove the $\sqrt{\sin(u)}$ term, and we can see that the transformation of the sphere into this glass droplet shape does appear to be volume-preserving. Proving that would be a profoundly difficult task without calculus!
	]]
]]

As with the previous theorems, let's take just a moment to place the Divergence Theorem in context with the other results we've established. No other result that we've seen deals with triple integrals, and only one concerns surface integrals: Stokes' Theorem, which only applies to curls of fields. For any oriented surface $S$ with oriented boundary $\p S$,

$$
	\iint_S \left( \Gtimes \vec{F} \right) \bullet \d\vec{\sigma} &= \oint_{\p S} \vec{F} \bullet \d\vec{r}.
$$

The Divergence Theorem applies to that surface integral, but only if $S$ is a closed surface bounding a region $R$ --- and if that's the case, then there is no boundary of $S$! The result is two different expressions for the surface integral that both equal zero:

$$
	\iiint_R \Gbullet \left( \Gtimes \vec{F} \right)\, \d V &= \oiint_S \left( \Gtimes \vec{F} \right) \bullet \d\vec{\sigma} = \int_{\p S} \vec{F} \bullet \d\vec{r}

	\iiint_R 0\,\d V &= \oiint_S \left( \Gtimes \vec{F} \right) \bullet \d\vec{\sigma} = \int_{\emptyset} \vec{F} \bullet \d\vec{r}

	0 &= \iint_S \left( \Gtimes \vec{F} \right) \bullet \d\vec{\sigma} = 0.
$$

If $S$ weren't closed, though, we could still make the theorem work; let's see this in action in an example.

@ex[closing up a surface][[

	Let $\vec{F}(x, y, z) = \left< 3x + y\tan(z),\ y + 1 - e^{xz},\ x^2 \right>$. Find the flux of $\vec{F}$ through the top half of the unit sphere, oriented upward.

	@desmos{closedUpSurface}

	Let's call that surface $S$. The flux integral would be extraordinary difficult to compute, if not impossible, and the surface isn't closed, so we can't apply the Divergence Theorem. Stokes' Theorem also isn't of much help: the divergence of $\vec{F}$ is $\Gbullet \vec{F} = 3 + 1 + 0 = 4$, so $\vec{F}$ isn't incompressible, and that means we can't freely change the surface while keeping the boundary the same. However, we can do the next-best thing. If we can patch up the hole in the bottom of the sphere, we'll have a closed surface over which we can use the Divergence Theorem; we'll just need to handle the orientation carefully, as always.

	The boundary of $S$ is the @color[blue] unit circle plotted above, oriented counterclockwise when viewed from above. To patch the hole and form a closed surface, we can add in the solid unit disk --- since its normal vectors are all vertical and the $z$-component of $\vec{F}$ is particularly simple, that's a great choice. Let's call that disk $D$; since the entire surface needs to have one coherent orientation, $D$ must be oriented *downward* to match the orientation of $S$. If $R$ is the solid hemisphere that $S$ and $D$ jointly enclose, then the Divergence Theorem tells us

	$$
		\iiint_R \Gbullet \vec{F}\,\d V &= \oiint_{\p R} \vec{F} \bullet \d\vec{\sigma}

		&= \iint_S \vec{F} \bullet \d\vec{\sigma} + \iint_D \vec{F} \bullet \d\vec{\sigma}.
	$$

	Now the triple integral is $\iiint 4\,\d V = 4|R| = \frac{8\pi}{3}$, where $|R| = \frac{1}{2}\left( \frac{4\pi}{3} \right) = \frac{2\pi}{3}$ since it's half of a unit ball. That leaves us with just the flux integral over $D$. We can parameterize it with

	$$
		\vec{r}(u, \v) = \left< u\cos(\v),\ u\sin(\v),\ 0 \right>,
	$$

	for $u \in [0, 1]$ and $\v \in [0, 2\pi]$, which gives us

	$$
		\vec{r}_u \times \vec{r}_{\v} = \left< 0, 0, u \right>;
	$$

	since we want the downward orientation, though, we'll take $\left< 0, 0, -u \right>$. Then the integral is

	$$
		\iint_D \vec{F} \bullet \d\vec{\sigma} &= \int_0^1 \int_0^{2\pi} \left< 3x + y\tan(z),\ y + 1 - e^{xz},\ x^2 \right> \bullet \left< 0, 0, -u \right>\d\v\,\d u

		&= \int_0^1 \int_0^{2\pi} x^2(-u)\d\v\,\d u

		&= \int_0^1 \int_0^{2\pi} u^2\cos^2(\v)(-u)\,\d\v\,\d u

		&= \int_0^1 \int_0^{2\pi} -\frac{u^3}{2}\left( 1 + \cos(2\v) \right)\,\d\v\,\d u

		&= \int_0^1 \left. \left[ -\frac{u^3}{2}\left( \v + \frac{1}{2}\sin(2\v) \right) \right] \right|_0^{2\pi}\d u

		&= \int_0^1 -\pi u^3\,\d u

		&= \left. \left[  -\frac{\pi}{4} u^4 \right] \right|_0^1

		&= -\frac{\pi}{4}.
	$$

	In total, the original flux integral we're after is

	$$
		\iint_S \vec{F} \bullet \d\vec{\sigma} &= \iiint_R \Gbullet \vec{F}\,\d V - \iint_D \vec{F} \bullet \d\vec{\sigma}

		&= \frac{8\pi}{3} - \left( -\frac{\pi}{4} \right)

		&= \frac{35\pi}{12}.
	$$

]]

Let's pause here to carefully note the difference between what we just did and the surface-independence that Stokes' Theorem allowed. When we changed surfaces in [Section 6.6](/teaching/notes/calculus/stokes-theorem), we needed to preserve the boundary *and* its orientation in order to keep the curve integral side of Stokes' Theorem constant. In contrast, we need the new surface to have the same boundary, but with the *opposite* orientation, in order to use the Divergence Theorem in this way. That might seem a little contradictory, but we can phrase both of these situations in terms of the Divergence Theorem to straighten things out.

Let $S$ be a surface with boundary $\p S$ and let $S^*$ be another surface with boundary $-\p S$ (i.e. the same boundary as $S$, but with the opposite orientation). Then gluing $S$ and $S^*$ together along their boundaries forms a single oriented boundary of a region $R$, and by the Divergence Theorem,

$$
	\iint_S \vec{F} \bullet \d\vec{\sigma} + \iint_{S^*} \vec{F} \bullet \d\vec{\sigma} &= \iiint_R \Gbullet \vec{F}\,\d V

	\iint_S \vec{F} \bullet \d\vec{\sigma} &= \iiint_R \Gbullet \vec{F}\,\d V - \iint_{S^*} \vec{F} \bullet \d\vec{\sigma}.
$$

This is the manner in which we used the Divergence Theorem in the previous example. However, it also applies to surface-independence. If $\vec{F}$ is incompressible (i.e. equal to $\Gtimes \vec{G}$ for some field $\vec{G}$), then $\Gbullet \vec{F} = 0$, so the triple integral is zero. Then we have

$$
	\iint_S \vec{F} \bullet \d\vec{\sigma} &= -\iint_{S^*} \vec{F} \bullet \d\vec{\sigma}

	&= \iint_{-S^*} \vec{F} \bullet \d\vec{\sigma}.
$$

The surface $-S^*$ is the reversed-orientation version of as $S^*$, which means its boundary's orientation is reversed too. The boundary of $S^*$ had the opposite orientation as $\p S$, so the boundary of $-S^*$ has the same orientation as $\p S$. That's exactly the version of surface independence we saw in <a href="/teaching/notes/calculus/stokes-theorem">Section 6.6</a>: two surface integrals of an incompressible field over two different surfaces with the same oriented boundary are equal.

@exc[closing up a surface][[

	Let $F(x, y, z) = \left< x^3z,\ y^3z,\ z \right>$. Find the flux of $\vec{F}$ through the surface $S$ consisting of a cylinder centered on the $z$-axis from $z = 0$ to $z = 1$, oriented inward and capped on the bottom, as shown.

	@desmos{cappedCylinder}

	@solution[[
		
		Computing that flux directly looks possible but tedious, especially since there are two different surfaces. Instead, we can use the Divergence theorem to close up the cylinder with a surface $S^*$. It's usually a good idea to try using surfaces that are as flat as possible to start, which in this case means a flat disk at $z = 1$, oriented downward to match the orientation of the cylinder.
		
		@desmos{cappedCylinder2}

		We can try parameterizing that red surface $S^*$ with
		
		$$
			\vec{r}(u, \v) = \left< u\cos(\v), u\sin(\v), 1 \right>,
		$$

		but then
		
		$$
			\vec{r}_u \cross \vec{r}_{\v} = \left< 0, 0, u \right>,
		$$

		so the surface is oriented incorrectly. We can account for that by negating its flux integral; in total, the Divergence Theorem guarantees

		$$
			\iiint_R \Gbullet \vec{F} = \iint_S \vec{F} \bullet \vec{n}\,\d S + \iint_{S^*} \vec{F} \bullet \vec{n}\,\d S,
		$$

		where $R$ is the solid cylinder. For that triple integral, we can use cylindrical coordinates. The divergence is

		$$
			\Gbullet \vec{F} &= 3x^2z + 3y^2z + 1

			&= 3r^2z + 1.
		$$
		
		Now the integral is

		$$
			\iiint_R \Gbullet \vec{F} &= \int_0^{2\pi} \int_0^1 \int_0^1 \Gbullet \vec{F}\,\d z\,\d y\,\d x

			&= \int_0^{2\pi} \int_0^1 \int_0^1 \left( 3r^2z + 1 \right)\d z\,\d r\,\d \theta

			&= \int_0^{2\pi} \int_0^1 \left| \left[ \frac{3}{2}r^2z^2 + z \right] \right|_0^1\,\d r\,\d \theta

			&= \int_0^{2\pi} \int_0^1 \left( \frac{3}{2}r^2 + 1 \right)\d r\,\d \theta

			&= \int_0^{2\pi} \left| \left[ \frac{1}{2}r^3 + r \right] \right|_0^1\, \d \theta

			&= \int_0^{2\pi} \frac{3}{2} \, \d \theta

			&= 3\pi.
		$$

		For the surface integral over the top cap, our parameterization had the incorrect orientation, so we add a minus sign:

		$$
			\iint_{S^*} \vec{F} \bullet \vec{n}\,\d S &= -\int_0^1 \int_0^{2\pi} \left< u^3\cos^3(\v), u^3\sin^3(\v), 1 \right> \bullet \left< 0, 0, u \right>\d\v\,\d u

			&= -\int_0^1 \int_0^{2\pi} u\,\d\v\,\d u

			&= -\int_0^1 2\pi u\,\d u

			&= -\pi.
		$$

		In total,

		$$
			\iint_S \vec{F} \bullet \vec{n}\,\d S &= \iiint_R \Gbullet \vec{F} - \iint_{S^*} \vec{F} \bullet \vec{n}\,\d S

			&= 3\pi - (-\pi)

			&= 4\pi.
		$$
	]]
]]



## The Fundamental Theorems of Calculus: A Review

We've made it to the very end of the course, and to the end of the calculus sequence as a whole! To close, I'd like to briefly review the types of integrals we've seen and the theorems that relate them, since there are so many that it can get hard to distinguish them.

The most basic type of integral is the one we spent all of Chapter 3 developing: given a function $f : #R# \to #R#$, we can integrate it on the interval $[a, b]$ to get

$$
	\int_{[a, b]} f(x)\,\d x = \int_a^b f(x)\,\d x,
$$

which is the signed area under the graph of $f$ between $x = a$ and $x = b$. By parameterizing a curve $C$ in $#R#^2$ or $#R#^3$ with a function $\vec{r}(t)$ for $t \in [a, b]$, we can extend the notion of an integral to functions of multiple variables; this is a **scalar curve integral**

$$
	\int_C f\,\d s = \int_a^b f\left( \vec{r}(t) \right)\left| \left| \vec{r}'(t) \right| \right|\d t.
$$

We can integrate a vector field $\vec{F}$ along a curve in $#R#^2$ or $#R#^3$ by dotting it with a unit vector intrinsic to the curve --- that produces a scalar function along the curve, and we just discussed how to integrate those. The vector we typically take to be intrinsic to a curve is the unit tangent vector $\vec{T}(t)$, which results in the **circulation integral**

$$
	\int_C \vec{F} \bullet \vec{T}\,\d s = \int_C \vec{F} \bullet \d\vec{r} = \int_a^b \vec{F}\left( \vec{r}(t) \right) \bullet \vec{r}'(t)\,\d t.
$$

In $#R#^2$ specifically, curves also have well-defined normal vectors, and we can form the **flux integral**

$$
	\int_C \vec{F} \bullet \vec{n}\,\d s = \int_a^b \vec{F}\left( \vec{r}(t) \right) \bullet \left< y'(t), -x'(t) \right>\,\d t,
$$

where $\vec{r}(t) = \left< x(t), y(t) \right>$.

Our other major generalization of the notion of a single-variable integral came by expanding the dimension of the domain itself. For a function of two variables $f : #R#^2 \to #R#$, the signed volume under the graph of $f$ across a region $R$ in $#R#^2$ is the **double integral**

$$
	\iint_R f\,\d A = \int_{x_1}^{x_2} \! \int_{y_1(x)}^{y_2(x)} f(x, y)\,\d y\,\d x = \int_{y_1}^{y_2} \! \int_{x_1(y)}^{x_2(y)} f(x, y)\,\d x\,\d y,
$$

where the two expressions on the right are assuming $R$ is a region bounded by functions of $x$ or $y$, respectively. If instead it's easier to express the region $R$ in polar coordinates, we can also write

$$
	\iint_R f\,\d A = \int_{\theta_1}^{\theta_2} \! \int_{r_1(\theta)}^{r_2(\theta)} f(r\cos(\theta), r\sin(\theta))\,r\,\d r\,\d\theta.
$$

Next, we extended the concept of a double integral to surfaces in $#R#^3$, just like we extended single integrals to curves. Given a three-variable function $f : #R#^3 \to #R#$ and a surface $S$ parameterized by $\vec{r}(u, \v)$, where $(u, \v) \in R$ for some region $R$ in $#R#^2$, the result is the **scalar surface integral**

$$
	\iint_S f\,\d\sigma = \iint_R f\left( \vec{r}(u, \v) \right) \left| \left| \vec{r}_u \times \vec{r}_{\v} \right| \right| \d A.
$$

Integrating a vector field $\vec{F}$ over a surface is similar to the notion of a circulation integral, but now the only canonical choice of vector intrinsic to the surface is the unit normal vector. That choice of normal vector must be continuous across the surface $S$, which is another way of saying $S$ must be orientable. If it is, then we can form the **flux integral**

$$
	\iint_S \vec{F} \bullet \vec{n}\,\d\sigma = \iint_S \vec{F} \bullet \d\vec{\sigma} &= \iint_R \vec{F}\left( \vec{r}(u, \v) \right) \bullet \left( \vec{r}_u \times \vec{r}_{\v} \right) \d A.
$$

Finally, we could push the dimension of the domain one step further. For a function $f$ of three variables and a region $R$ in $#R#^3$, the **triple integral** of $f$ is

$$
	\iiint_R f \,\d V = \int_{x_1}^{x_2} \! \int_{y_1(x)}^{y_2(x)} \! \int_{z_1(x, y)}^{z_2(x, y)}f(x, y, z)\,\d z\,\d y\,\d x,
$$

or any other ordering of $\d x$, $\d y$, and $\d z$, depending on how the region is bounded. Equivalently, we can present the integral in cylindrical or spherical coordinates:

$$
	\iiint_R f \,\d V &= \int_{\theta_1}^{\theta_2} \! \int_{r_1(\theta)}^{r_2(\theta)} \! \int_{z_1(r, \theta)}^{z_2(r, \theta)} f\left( r\cos(\theta), r\sin(\theta), z \right)r\,\d z\,\d r\,\d\theta

	&= \int_{\theta_1}^{\theta_2} \! \int_{\varphi_1(\theta)}^{\varphi_2(\theta)} \! \int_{\rho_1(\varphi, \theta)}^{\rho_2(\varphi, \theta)} f\left( \rho \sin(\varphi)\cos(\theta),\ \rho \sin(\varphi)\sin(\theta),\ \rho \cos(\varphi) \right)\rho^2\sin(\varphi)\,\d\rho\,\d\varphi\,\d\theta.
$$

Now onto the theorems. There are five of them, and each has a similar form: evaluating/integrating a function over the oriented boundary of a region is equal to integrating the derivative of that function over the region itself.

@thm[The Fundamental Theorems of Calculus][[

	All functions referenced are differentiable with continuous derivatives.

	1. Let $f : [a, b] \to #R#$. Then

	$$
		\int_a^b f'(x)\,\d x = f(b) - f(a).
	$$

	2. (The Fundamental Theorem of Curve Integrals) Let $f : #R#^3 \to #R#$, and let $C$ be an oriented curve in $#R#^3$ parameterized by $\vec{r}(t)$ for $t \in [a, b]$. Then

	$$
		\int_C \G f \bullet \vec{T} \, \d s = f\left( \vec{r}(b) \right) - f\left( \vec{r}(a) \right).
	$$

	3. (Green's Theorem) Let $R$ be a region in $#R#^2$ with positively-oriented boundary $\p R$, and let $\vec{F} : #R#^2 \to #R#^2$ be a vector field. Then

	$$
		\text{(The circulation form) } & \iint_R \operatorname{curl} \vec{F}\, \d A = \oint_{\p R} \vec{F} \bullet \vec{T} \d s

		\text{(The flux form) } & \iint_R \operatorname{div} \vec{F}\, \d A = \oint_{\p R} \vec{F} \bullet \vec{n}\,\d s.
	$$

	4. (Stokes' Theorem) Let $S$ be an oriented surface in $#R#^3$ parameterized by $\vec{r}(u, \v)$, where $(u, \v) \in R$ for some region $R$ in $#R#^2$, and let $\p S$ be the positively-oriented boundary of $S$. Then for any vector field $\vec{F} : #R#^3 \to #R#^3$,

	$$
		\iint_S \left( \Gtimes \vec{F} \right) \bullet \vec{n}\,\d\sigma = \oint_{\p S} \vec{F} \bullet \vec{T}\,\d s.
	$$

	5. (The Divergence Theorem) Let $R$ be a solid region in $#R#^3$ with positively-oriented boundary $\p R$, and let $\vec{F} : #R#^3 \to #R#^3$ be a vector field. Then

	$$
		\iiint_R \Gbullet \vec{F} \,\d V = \oiint_{\p R} \vec{F} \bullet \vec{n}\,\d\sigma.
	$$

]]

Whether you've read through a single section, taken a whole course, or worked through the entirety of these notes, thank you sincerely for joining me on this journey through calculus. I've endeavored to show the full beauty of both its algebra and geometry, and most of all the elegance of the rich interplay between the two. If you've used these notes as a part of one of my courses or as an independent resource, then you've been a student of mine, in person or in spirit; please do keep in touch.



@navButtons