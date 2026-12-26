// \0rolldown/runtime.js
var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod, mod.exports), cb = null), mod.exports);
// src/scene/chalkdraw.ts
const hash = (x, y) => {
	let h = x * 374761393 + y * 668265263 | 0;
	h = Math.imul(h ^ h >>> 13, 1274126177);
	return ((h ^ h >>> 16) >>> 0) / 4294967295;
};
const rnd = (seed) => {
	let s = seed >>> 0 || 1;
	return () => {
		s ^= s << 13;
		s ^= s >>> 17;
		s ^= s << 5;
		return (s >>> 0) / 4294967295;
	};
};
const BAYER = [
	0,
	8,
	2,
	10,
	12,
	4,
	14,
	6,
	3,
	11,
	1,
	9,
	15,
	7,
	13,
	5
];
const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)] / 16;
const chaikin = (pts) => {
	let p = pts;
	for (let k = 0; k < 2; k++) {
		const o = [p[0]];
		for (let i = 0; i < p.length - 1; i++) {
			const [x0, y0] = p[i];
			const [x1, y1] = p[i + 1];
			o.push([x0 * .75 + x1 * .25, y0 * .75 + y1 * .25], [x0 * .25 + x1 * .75, y0 * .25 + y1 * .75]);
		}
		o.push(p[p.length - 1]);
		p = o;
	}
	return p;
};
const glyphV = (cx, cy, g, cells) => {
	const hf = g * 1.65;
	return {
		s: [{ p: [[cx - hf, cy - hf], [cx - hf, cy + hf]] }, { p: [[cx + hf, cy - hf], [cx + hf, cy + hf]] }],
		dots: cells.map((i) => [
			cx + (i % 3 - 1) * g,
			cy + (Math.floor(i / 3) - 1) * g,
			1.1
		])
	};
};
const tongue = (cx, base, h, w) => ({
	p: [
		[cx - w / 2, base],
		[cx - w * .46, base - h * .4],
		[cx - w * .16, base - h * .75],
		[cx + w * .06, base - h],
		[cx + w * .14, base - h * .72],
		[cx + w * .46, base - h * .38],
		[cx + w / 2, base]
	],
	c: true
});
const brazier = (cx, top, w, flame) => {
	const h = w * .3;
	return [
		{ p: [[cx - w / 2 - 1.5, top], [cx + w / 2 + 1.5, top]] },
		{
			p: [
				[cx - w / 2, top],
				[cx - w * .42, top + h * .6],
				[cx - w * .28, top + h],
				[cx + w * .28, top + h],
				[cx + w * .42, top + h * .6],
				[cx + w / 2, top]
			],
			c: true
		},
		{ p: [[cx - w * .08, top + h], [cx - w * .08, top + h * 1.9]] },
		{ p: [[cx + w * .08, top + h], [cx + w * .08, top + h * 1.9]] },
		{ p: [[cx - w * .3, top + h * 2], [cx + w * .3, top + h * 2]] },
		...flame > 0 ? [
			tongue(cx - w * .2, top - 1, flame * .6, w * .26),
			tongue(cx + w * .02, top - 1, flame, w * .3),
			tongue(cx + w * .23, top - 1, flame * .7, w * .24)
		] : []
	];
};
[...brazier(50, 42, 40, 30)], (() => {
	const gr = glyphV(26, 64, 4, [
		0,
		2,
		6,
		8
	]);
	const pe = glyphV(79, 64, 4, [4]);
	return {
		s: [
			...brazier(26, 25, 32, 22),
			...brazier(79, 41, 11, 8),
			...gr.s,
			...pe.s
		],
		dots: [...gr.dots, ...pe.dots]
	};
})();
// src/ui/conto/gente.ts
const G$3 = Math.PI / 180;
const TAU$2 = Math.PI * 2;
const tubo = (ps) => (d) => {
	const n = ps.length;
	const E = [];
	const D = [];
	let a0 = 0;
	let a1 = 0;
	for (let i = 0; i < n; i++) {
		const p = ps[Math.max(0, i - 1)];
		const q = ps[Math.min(n - 1, i + 1)];
		const a = Math.atan2(q[1] - p[1], q[0] - p[0]);
		if (i === 0) a0 = a;
		a1 = a;
		const r = ps[i][2] + d;
		E.push([ps[i][0] - Math.sin(a) * r, ps[i][1] + Math.cos(a) * r]);
		D.push([ps[i][0] + Math.sin(a) * r, ps[i][1] - Math.cos(a) * r]);
	}
	const f = ps[n - 1];
	const c = ps[0];
	const ponta = (x, y, r, a) => [
		1,
		2,
		3,
		4
	].map((k) => [x + Math.cos(a + Math.PI / 2 - k / 5 * Math.PI) * r, y + Math.sin(a + Math.PI / 2 - k / 5 * Math.PI) * r]);
	return [
		...E,
		...ponta(f[0], f[1], f[2] + d, a1),
		...D.reverse(),
		...ponta(c[0], c[1], c[2] + d, a0 + Math.PI)
	];
};
const chapa = (ps, liso = 1) => {
	let q = ps;
	for (let k = 0; k < liso; k++) q = q.flatMap((p, i) => {
		const b = q[(i + 1) % q.length];
		return [[mix(p[0], b[0], .25), mix(p[1], b[1], .25)], [mix(p[0], b[0], .75), mix(p[1], b[1], .75)]];
	});
	let ar = 0;
	for (let i = 0; i < q.length; i++) {
		const b = q[(i + 1) % q.length];
		ar += q[i][0] * b[1] - b[0] * q[i][1];
	}
	const s = ar > 0 ? 1 : -1;
	return (d) => d === 0 ? q : q.map((p, i) => {
		const a = q[(i + q.length - 1) % q.length];
		const b = q[(i + 1) % q.length];
		const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
		return [p[0] + (b[1] - a[1]) / L * d * s, p[1] - (b[0] - a[0]) / L * d * s];
	});
};
const dentroDe = (p, q) => {
	let c = false;
	for (let i = 0, j = q.length - 1; i < q.length; j = i++) if (q[i][1] > p[1] !== q[j][1] > p[1] && p[0] < (q[j][0] - q[i][0]) * (p[1] - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) c = !c;
	return c;
};
const corpoSo = (ps, e, halo, fio = true, eFio = 0) => {
	const i = [];
	for (const p of ps) for (const f of p.fs) i.push({
		f: f(e / 2 + halo),
		k: 0
	});
	for (const p of ps) for (const f of p.fs) i.push({
		f: f(e / 2),
		k: .97
	});
	const antes = [];
	for (const p of ps) {
		const meus = p.fs.map((f) => f(-e / 2));
		for (const f of meus) i.push({
			f,
			k: p.k,
			t: p.t
		});
		if (fio && !p.mudo && antes.length) meus.forEach((f, n) => {
			let l = [];
			const fecha = () => {
				if (l.length > 1) i.push({
					p: l,
					apaga: true,
					fino: eFio < .24,
					e: eFio
				});
				l = [];
			};
			for (let k = 0; k <= f.length; k++) {
				const q = f[k % f.length];
				if (antes.some((a) => dentroDe(q, a)) && !meus.some((m, j) => j !== n && dentroDe(q, m)) && !(p.nos ?? []).some((c) => (q[0] - c[0]) ** 2 + (q[1] - c[1]) ** 2 < c[2] ** 2)) l.push(q);
				else fecha();
			}
			fecha();
		});
		if (p.dep) i.push(...p.dep);
		antes.push(...meus);
	}
	return i;
};
const di = (a, l) => [Math.sin(a * G$3) * l, Math.cos(a * G$3) * l];
const so = (a, b) => [a[0] + b[0], a[1] + b[1]];
const gira = (q, a) => [q[0] * Math.cos(a * G$3) - q[1] * Math.sin(a * G$3), q[0] * Math.sin(a * G$3) + q[1] * Math.cos(a * G$3)];
const alcanca = (o, alvo, l1, l2, lado) => {
	const dx = alvo[0] - o[0];
	const dy = alvo[1] - o[1];
	const D = cl(Math.hypot(dx, dy), Math.abs(l1 - l2) + .001, l1 + l2 - .001);
	const a = Math.atan2(dx, dy);
	const a1 = a + lado * Math.acos(cl((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1));
	const j = [o[0] + Math.sin(a1) * l1, o[1] + Math.cos(a1) * l1];
	return [a1 / G$3, Math.atan2(o[0] + Math.sin(a) * D - j[0], o[1] + Math.cos(a) * D - j[1]) / G$3];
};
function figura(x, gy, h, p, o = {}, maos) {
	const chao0 = gy;
	if (o.pontas) gy -= .036 * h * o.pontas;
	const kid = !!o.crianca;
	const k = kid ? .88 : 1;
	const c1 = .245 * h * k;
	const c2 = .225 * h * k;
	const l1 = .168 * h * (kid ? .92 : 1);
	const l2 = .15 * h * (kid ? .92 : 1);
	const HR = (kid ? .092 : .073) * h * (o.cabeca ?? 1);
	const E = h > 30 ? .0105 * h : h > 14 ? .36 : .26;
	const perto = h > 13;
	const sd = hash(Math.round(h * 13), Math.round((o.saia ?? 0) * 900) + (o.listras ?? 0) * 7 + (o.cabelo?.length ?? 0) * 31) * 40;
	const T0 = HORA.t + sd;
	const viv = Math.min(1, h / 9);
	const resp = Math.sin(T0 * 1.7) * viv;
	const peso = Math.sin(T0 * .62) * viv;
	p = {
		...p,
		be: [p.be[0] + 1.8 * Math.sin(T0 * 1.1) * viv, p.be[1] + 3.2 * Math.sin(T0 * 1.1 - .7) * viv],
		bd: [p.bd[0] - 1.8 * Math.sin(T0 * 1.05 + 1) * viv, p.bd[1] - 3.2 * Math.sin(T0 * 1.05 + .3) * viv],
		inc: (p.inc ?? 0) + .9 * peso,
		cab: (p.cab ?? 0) + (2.2 * Math.sin(T0 * .83 + 2) + 1.2 * Math.sin(T0 * 1.9)) * viv
	};
	const ri = o.ri ?? 0;
	const pisca = o.semPiscar ? cl(o.chora ?? 0) > .6 : ri > .45 || cl(o.chora ?? 0) > .6 || T0 % 3.9 < .13 || sd > 20 && T0 % 3.9 > .3 && T0 % 3.9 < .42;
	const piscaT = pisca;
	const v = (o.vento ?? 0) + .035 * Math.sin(T0 * 2.3);
	const s = o.saia ?? .06;
	const face = o.rosto;
	const perna = (q, lado) => {
		const a = [lado * .042 * h, 0];
		const j = so(a, di(q[0], c1));
		return [
			a,
			j,
			so(j, di(q[1], c2))
		];
	};
	const L = perna(p.le, -1);
	const D = perna(p.ld, 1);
	const alt = Math.max(L[2][1], D[2][1]) + .026 * h;
	const w = (q) => [x + q[0], gy - alt + q[1]];
	const inc = p.inc ?? 0;
	const tr = .3 * h * (kid ? .92 : 1);
	const fino = o.cabelo === "coque" || o.cabelo === "solto" || o.cabelo === "pano" || o.cabelo === "tranca";
	const lado3 = face === 1 || face === -1 ? .86 : 1;
	const sh = (fino ? .094 : .106) * h * (kid ? .88 : 1) * lado3 * (o.ombros ?? 1);
	const oE = gira([-sh, -tr + (.018 - .0035 * resp) * h], inc);
	const oD = gira([sh, -tr + (.018 - .0035 * resp) * h], inc);
	const pe = p.cab ?? 0;
	const pesc = gira([0, -tr - .005 * h], inc);
	const [hx, hy] = w(so(gira([face === 1 || face === -1 ? face * .012 * h : 0, -tr - .034 * h], inc), gira([0, -HR * .92], inc + pe)));
	let be = p.be;
	let bd = p.bd;
	if (o.pegaE) be = alcanca(w(oE), o.pegaE, l1, l2 + .03 * h, o.pegaE[2] ?? -1);
	if (o.pegaD) bd = alcanca(w(oD), o.pegaD, l1, l2 + .03 * h, o.pegaD[2] ?? 1);
	else if (o.jarro) bd = alcanca(w(oD), [hx + .07 * h, hy - HR - .055 * h], l1, l2 + .03 * h, 1);
	if (o.cochicha && (face === 1 || face === -1)) {
		const m = [hx + face * HR * 1.5, hy + HR * .85];
		const q = face === 1 ? alcanca(w(oD), m, l1, l2, -1) : alcanca(w(oE), m, l1, l2, 1);
		if (face === 1) bd = [mix(bd[0], q[0], o.cochicha), mix(bd[1], q[1], o.cochicha)];
		else be = [mix(be[0], q[0], o.cochicha), mix(be[1], q[1], o.cochicha)];
	}
	const ps = [];
	const pele = (fs, longe = false, dep, nos) => ps.push({
		fs,
		k: longe ? .66 : .86,
		dep,
		nos
	});
	const kp = o.cheio ?? .5;
	const pes = inc > 2 ? 1 : inc < -2 ? -1 : face === 1 || face === -1 ? face : 0;
	const pernaF = (q, lado) => {
		const [a, j, b] = q.map(w);
		const t = (u, m, n) => [mix(m[0], n[0], u), mix(m[1], n[1], u)];
		const f = Math.atan2(b[0] - j[0], b[1] - j[1]);
		const d = pes || lado;
		const ar = cl((gy - .03 * h - b[1]) / (.06 * h));
		const g = d * 90 * G$3 - (d > 0 ? 1 : -1) * ar * .5 + f * .5 * ar;
		const aberto = pes ? 1 : .62;
		if (o.pontas) return [tubo([
			[...a, .05 * h],
			[...t(.5, a, j), .043 * h],
			[...j, .031 * h],
			[...t(.3, j, b), .034 * h],
			[...t(.72, j, b), .024 * h],
			[...b, .019 * h]
		]), tubo([
			[
				b[0],
				b[1] + .008 * h,
				.0205 * h
			],
			[
				b[0] + lado * .006 * h,
				mix(b[1], chao0, .6),
				.019 * h
			],
			[
				b[0] + lado * mix(.036, .012, o.pontas) * h,
				chao0 - .013 * h,
				.0165 * h
			]
		])];
		const calc = [b[0] - Math.sin(g) * .012 * h, b[1] + .012 * h];
		const ponta = [b[0] + Math.sin(g) * .058 * h * aberto, b[1] + .017 * h + Math.max(-.02 * h, Math.cos(g) * .05 * h) * ar];
		return [tubo([
			[...a, .05 * h],
			[...t(.5, a, j), .043 * h],
			[...j, .031 * h],
			[...t(.3, j, b), .034 * h],
			[...t(.72, j, b), .024 * h],
			[...b, .019 * h]
		]), tubo([
			[...calc, .019 * h],
			[
				mix(calc[0], ponta[0], .5),
				mix(calc[1], ponta[1], .5) - .002 * h,
				.018 * h
			],
			[...ponta, .012 * h]
		])];
	};
	const sandalia = (q) => {
		const b = w(q[2]);
		return h > 24 ? [{
			p: [[b[0] - .022 * h, b[1] - .012 * h], [b[0] + .022 * h, b[1] - .006 * h]],
			apaga: true,
			fino: h < 40,
			e: .006 * h
		}] : [];
	};
	const tras = face === -1 ? L : D;
	const frente = face === -1 ? D : L;
	pele(pernaF(tras, tras === L ? -1 : 1), perto, sandalia(tras));
	pele(pernaF(frente, frente === L ? -1 : 1), false, sandalia(frente));
	const longo = () => {
		if (o.cabelo !== "solto" || !perto) return;
		{
			const c = [
				[-.72, -.5],
				[-.95, .4],
				[-.9 + v * .5, 1.5],
				[-.6 + v * 1.4, 2.5],
				[.2 + v * 1.7, 2.7],
				[.75 + v * 1.1, 2.1],
				[.92 + v * .3, .9],
				[.8, -.4]
			].map(([a, b]) => [hx + a * HR * .92, hy + b * HR]);
			const fl = [];
			for (const m of [
				-.55,
				-.2,
				.2,
				.55
			]) fl.push({
				p: [
					[hx + m * HR, hy],
					[hx + (m * 1.1 + v * .4) * HR, hy + 1.3 * HR],
					[hx + (m * .9 + v * 1.5) * HR, hy + 2.45 * HR]
				],
				c: true,
				fino: true
			});
			ps.push({
				fs: [chapa(c, 2)],
				k: .12,
				t: 0,
				dep: fl,
				mudo: true
			});
		}
	};
	if (face !== 2) longo();
	const bracoP = (o0, q) => {
		const j = so(o0, di(q[0], l1));
		return [
			o0,
			j,
			so(j, di(q[1], l2))
		].map(w);
	};
	const livre = (o0, c, m) => {
		const a = w(o0);
		return [[
			a,
			[c[0], c[1]],
			[m[0], m[1]]
		], [Math.atan2(c[0] - a[0], c[1] - a[1]) / G$3, Math.atan2(m[0] - c[0], m[1] - c[1]) / G$3]];
	};
	let pE = bracoP(oE, be);
	let pD = bracoP(oD, bd);
	if (o.cotE && o.pegaE) [pE, be] = livre(oE, o.cotE, o.pegaE);
	if (o.cotD && o.pegaD) [pD, bd] = livre(oD, o.cotD, o.pegaD);
	const manga = .6;
	const braco = (q, ang, lado, longe) => {
		const ap = lado > 0 ? o.dedoE : o.dedoD;
		const n0 = ps.length;
		const [a, j, b] = q;
		const sua = lado > 0 ? o.maoE : o.maoD;
		const m = (u, c, d) => [mix(c[0], d[0], u), mix(c[1], d[1], u)];
		const u = [Math.sin(ang * G$3), Math.cos(ang * G$3)];
		const n = [u[1] * lado, -u[0] * lado];
		const at = (c, d) => [b[0] + (u[0] * c + n[0] * d) * h, b[1] + (u[1] * c + n[1] * d) * h];
		const mao = sua ? [...sua] : lado > 0 && o.semMaoE ? [] : [ap ? tubo([
			[...b, .0135 * h],
			[...at(.018, 0), .02 * h],
			[...at(.034, -.003), .0205 * h]
		]) : tubo([
			[...b, .0175 * h],
			[...at(.022, 0), .0225 * h],
			[...at(.042, -.002), .02 * h]
		])];
		if (sua || lado > 0 && o.semMaoE) {} else if (ap) {
			if (h > 24) for (const i of [
				-.0165,
				-.007,
				.0025
			]) mao.push(tubo([[...at(.036, i), .0088 * h], [...at(.048, i + .001), .0076 * h]]));
			if (h > 24) mao.push(tubo([
				[...at(.01, .015), .0078 * h],
				[...at(.032, .0215), .0068 * h],
				[...at(.047, .012), .006 * h]
			]));
			const g = h > 24 ? .0084 : .0098;
			mao.push(tubo([
				[...at(.034, .0125), g * 1.12 * h],
				[...at(.064, .0145), g * h],
				[...at(.092, .012), g * .8 * h]
			]));
		} else if (h > 24 && o.aberta) {
			for (const [i, l] of [
				[-1.5, .036],
				[-.5, .044],
				[.5, .042],
				[1.5, .034]
			]) mao.push(tubo([
				[...at(.038, i * .0098), .0066 * h],
				[...at(.038 + l * .6, i * .0165), .0058 * h],
				[...at(.038 + l, i * .021), .005 * h]
			]));
			mao.push(tubo([
				[...at(.012, .016), .0075 * h],
				[...at(.028, .035), .0062 * h],
				[...at(.038, .047), .005 * h]
			]));
		} else if (h > 24) {
			for (const [i, l] of [
				[-1.5, .03],
				[-.5, .036],
				[.5, .034],
				[1.5, .026]
			]) mao.push(tubo([
				[...at(.04, i * .0092), .0066 * h],
				[...at(.04 + l * .6, i * .0094 + .001), .006 * h],
				[...at(.04 + l, i * .0086 + .004), .0046 * h]
			]));
			mao.push(tubo([
				[...at(.012, .016), .0075 * h],
				[...at(.032, .03), .0062 * h],
				[...at(.047, .031), .0048 * h]
			]));
		} else mao.push(tubo([[...at(.04, 0), .019 * h], [...at(.066, .002), .012 * h]]));
		const dd = [];
		if (h > 24 && !sua && !ap && !o.aberta && !(lado > 0 && o.semMaoE)) for (const c of [
			-1,
			0,
			1
		]) dd.push({
			p: [at(.047, c * .0095), at(.064, c * .0092)],
			apaga: true,
			fino: true
		});
		if (h > 24 && ap) for (const c of [-.0118, -.0022]) dd.push({
			p: [at(.036, c), at(.055, c)],
			apaga: true,
			fino: h < 60,
			e: .004 * h
		});
		const bra = ap ? [
			.0285,
			.0265,
			.0215,
			.0205,
			.0125
		] : [
			.027,
			.0265,
			.0225,
			.0245,
			.0155
		];
		pele([
			tubo([
				[...m(.42, a, j), bra[0] * h],
				[...m(.6, a, j), bra[1] * h],
				[...j, bra[2] * h],
				[...m(.28, j, b), bra[3] * h],
				[...b, bra[4] * h]
			]),
			...o.cotovelo ? [(d) => roda(j[0], j[1], .026 * h + d, 12)] : [],
			...mao
		], longe, dd, [[
			a[0],
			a[1],
			.07 * h
		]]);
		const f = m(manga, a, j);
		const dn = [j[1] - a[1], -(j[0] - a[0])].map((c) => c / ((lado > 0 ? o.cotE : o.cotD) ? Math.hypot(j[0] - a[0], j[1] - a[1]) || 1 : l1));
		const lg = .039 * h;
		const mg = [
			[a[0] + dn[0] * .031 * h, a[1] + dn[1] * .031 * h],
			[a[0] - (j[0] - a[0]) * .05, a[1] - (j[1] - a[1]) * .05],
			[a[0] - dn[0] * .031 * h, a[1] - dn[1] * .031 * h],
			[f[0] - dn[0] * lg + v * .01 * h, f[1] - dn[1] * lg],
			[f[0] + v * .014 * h, f[1] + .012 * h],
			[f[0] + dn[0] * lg + v * .01 * h, f[1] + dn[1] * lg]
		];
		const c0 = w([0, -tr * .6]);
		const cd = Math.hypot(c0[0] - a[0], c0[1] - a[1]) || 1;
		const q0 = [
			a[0] + (c0[0] - a[0]) / cd * .04 * h,
			a[1] + (c0[1] - a[1]) / cd * .04 * h,
			.03 * h
		];
		const bar = perto ? [{
			p: [[f[0] - dn[0] * lg * .8 - (j[0] - a[0]) * .09, f[1] - dn[1] * lg * .8 - (j[1] - a[1]) * .09], [f[0] + dn[0] * lg * .8 - (j[0] - a[0]) * .09, f[1] + dn[1] * lg * .8 - (j[1] - a[1]) * .09]],
			apaga: true,
			fino: true
		}, {
			p: [
				m(.3, a, j),
				[mix(a[0], j[0], .42) + dn[0] * .012 * h, mix(a[1], j[1], .42) + dn[1] * .012 * h],
				m(.5, a, j)
			],
			c: true,
			apaga: true,
			fino: true
		}] : [];
		ps.push({
			fs: longe ? [chapa(mg, 1)] : [chapa(mg, 1), tubo([[...m(.2, a, j), .029 * h], q0])],
			k: kp * (longe ? .78 : 1),
			dep: bar,
			nos: [[
				a[0],
				a[1],
				.062 * h
			], [
				q0[0],
				q0[1],
				.045 * h
			]]
		});
		if (o.manta) {
			const n0 = w(gira([-lado * .03 * h, -tr - .012 * h], inc));
			const c = [
				[...n0, .03 * h],
				[
					mix(n0[0], a[0], .75),
					mix(n0[1], a[1], .75) - .006 * h,
					.04 * h
				],
				[...m(.2, a, j), .046 * h],
				[...m(.62, a, j), .05 * h]
			];
			const lm = (o.mantaCaida ? .041 : .052) * h;
			const ls = [
				.12,
				.34,
				.56
			].map((q) => ({
				p: [
					m(q, a, j).map((v2, k) => v2 - dn[k] * lm),
					m(q + .05, a, j),
					m(q, a, j).map((v2, k) => v2 + dn[k] * lm)
				],
				c: true,
				apaga: true,
				fino: h < 20,
				e: .015 * h
			}));
			const om = [
				mix(n0[0], a[0], .72),
				mix(n0[1], a[1], .72) + .008 * h,
				.043 * h
			];
			ps.push({
				fs: o.mantaCaida ? [
					tubo([c[0], om]),
					(d) => roda(om[0], om[1], om[2] + d, 16),
					tubo([om, c[3]])
				] : [tubo(c)],
				k: longe ? .7 : .92,
				dep: ls,
				mudo: true
			});
		}
		for (let k = n0; k < ps.length; k++) {
			ps[k].br = true;
			ps[k].la = lado;
		}
	};
	if (maos) {
		const pt = (b, a) => [b[0] + Math.sin(a * G$3) * .036 * h, b[1] + Math.cos(a * G$3) * .036 * h];
		maos.push(pt(pE[2], be[1]), pt(pD[2], bd[1]));
	}
	const alto = (q) => q[2][1] < q[0][1] - .02 * h;
	const trE = face === -1 && !alto(pE);
	const trD = face === 1 && !alto(pD);
	if (trE) braco(pE, be[1], 1, true);
	if (trD) braco(pD, bd[1], -1, true);
	const iPesc = ps.length;
	const npe = w(pesc);
	pele([tubo([
		[
			npe[0],
			npe[1] + .02 * h,
			.03 * h
		],
		[
			mix(npe[0], hx, .45),
			mix(npe[1], hy, .4),
			.0255 * h
		],
		[
			hx,
			hy + HR * .4,
			.026 * h
		]
	])]);
	const lag = v * .1 * h;
	const abre = .078 * h + s * .27 * h;
	const mx = (L[1][0] + D[1][0]) * .25;
	const jb = Math.min(1, s * 5);
	const bE = [Math.min(-abre, (L[1][0] - .05 * h) * jb) + mx + lag, s * h];
	const bD = [Math.max(abre, (D[1][0] + .05 * h) * jb) + mx + lag, s * h];
	const g = (a, b) => gira([a * h, b * h], inc);
	const T = tr / h;
	const cin = fino ? .058 : .07;
	const corpo = [
		g(-.03, -T - .016),
		[oE[0] * .62 + g(0, -T - .008)[0] * .38, mix(oE[1], g(0, -T - .012)[1], .55)],
		so(oE, [-.012 * h, -.006 * h]),
		g(-sh / h * .96, -T + .075),
		g(-.082 * (kid ? .9 : 1), -T + .125),
		g(-cin, -T * .34),
		[-.082 * h + mx * .4, 0],
		bE,
		[mix(bE[0], bD[0], .3) + lag * .2, s * h + .016 * h],
		[mix(bE[0], bD[0], .7) + lag * .2, s * h + .012 * h],
		bD,
		[.082 * h + mx * .4, 0],
		g(cin, -T * .34),
		g(.082 * (kid ? .9 : 1), -T + .125),
		g(sh / h * .96, -T + .075),
		so(oD, [.012 * h, -.006 * h]),
		[oD[0] * .62 + g(0, -T - .008)[0] * .38, mix(oD[1], g(0, -T - .012)[1], .55)],
		g(.03, -T - .016)
	].map(w);
	const out = [];
	ps.push({
		fs: [chapa(corpo, perto ? 2 : 1)],
		k: kp,
		dep: out,
		nos: [[
			npe[0],
			npe[1],
			.05 * h
		]]
	});
	const risco = (q, e, c = true) => ({
		p: q.map(w),
		c,
		apaga: true,
		fino: e * h < .24,
		e: e * h
	});
	if (h > 9) {
		const y = -T * .32;
		out.push(risco([
			g(-cin - .004, y),
			g(0, y + .012),
			g(cin + .004, y)
		], .014), ...h > 24 ? [{
			p: [
				g(-cin, y + .001),
				g(0, y + .012),
				g(cin, y + .001)
			].map(w),
			c: true,
			e: .0045 * h
		}] : []);
		for (let i = 1; i <= Math.min(3, o.listras ?? 0); i++) {
			const u = 1 - i * (s > .15 ? .13 : .24);
			const a = [mix(-.082 * h + mx * .4, bE[0], u), s * h * u];
			const b = [mix(.082 * h + mx * .4, bD[0], u), s * h * u];
			const m = [(a[0] + b[0]) / 2 + lag * .2, a[1] + .013 * h];
			if (i === 2 && h > 24) out.push({
				p: Array.from({ length: 15 }, (_, n) => {
					const t = n / 14;
					return [mix(a[0], b[0], t), mix(a[1], b[1], t) + Math.sin(t * Math.PI) * .013 * h + (n % 2 ? .008 : -.008) * h];
				}).map(w),
				apaga: true,
				e: .006 * h
			});
			else out.push(risco([
				a,
				m,
				b
			], .009));
		}
	}
	if (perto) {
		const y = -T * .3 * h;
		const nd = s > .15 ? 5 : 3;
		for (let i = 0; i < nd; i++) {
			const u = (i + .7) / (nd + .4);
			const a = gira([mix(-cin, cin, u) * h, y], inc);
			const b = [mix(bE[0], bD[0], u) + lag * .15, s * h * (.72 + .24 * (i * 7 % 3) / 2)];
			out.push(risco([
				a,
				[mix(a[0], b[0], .35) + v * .01 * h, mix(a[1], b[1], .5)],
				b
			], .0058));
		}
		if (h > 24) {
			out.push(risco([
				g(-.07, -T + .085),
				g(-.045, -T * .62),
				g(-.035, -T * .4)
			], .005), risco([
				g(.072, -T + .09),
				g(.05, -T * .6),
				g(.03, -T * .4)
			], .005));
			if (face !== 2) out.push(risco([
				g(-.034, -T - .012),
				g((face ?? 0) * .012, -T + .042),
				g(.034, -T - .012)
			], .009));
			else out.push(risco([
				g(-.036, -T - .006),
				g(0, -T + .01),
				g(.036, -T - .006)
			], .007));
		}
	}
	if (o.manta) {
		const l = face === 1 || face === -1 ? face : 0;
		const ba = -T + .27;
		const vv = v * .1;
		const abas = l ? [[
			[.036 * l, -T - .03],
			[-.05 * l, -T - .022],
			...o.mantaCaida ? [
				[-.078 * l, -T - .006],
				[-.098 * l, -T + .022],
				[-.113 * l, -T + .066]
			] : [[-.112 * l, -T + .03]],
			[-.13 * l + vv * .4, -T + .14],
			[-.142 * l + vv, ba + .02],
			[-.03 * l + vv * .6, ba + .035],
			[.012 * l, -T + .15],
			[.05 * l, -T + .03]
		]] : face === 2 ? [[
			[-.03, -T - .03],
			[-.105, -T - .004],
			[-.14, -T + .06],
			[-.146 + vv * .5, ba],
			[vv * .7, ba + .03],
			[.146 + vv, ba],
			[.14, -T + .06],
			[.105, -T - .004],
			[.03, -T - .03]
		]] : [-1, 1].map((q) => [
			[.026 * q, -T - .03],
			[.1 * q, -T - .006],
			[.135 * q, -T + .06],
			[.138 * q + vv * .6, ba],
			[.062 * q + vv * .6, ba + .02],
			[.05 * q, -T + .12]
		]);
		const li = [];
		for (const a of abas) {
			const xs = a.map((q) => q[0]);
			const [x0, x1] = [Math.min(...xs) - .02, Math.max(...xs) + .02];
			for (const d of [
				.028,
				.055,
				.105,
				.155,
				.205
			]) {
				const p = Array.from({ length: 9 }, (_, k) => [mix(x0, x1, k / 8), ba + .014 - d + .014 * Math.sin(k / 8 * Math.PI)]).filter((q) => dentroDe(q, a)).map(([m, n]) => w(g(m, n)));
				if (p.length > 1) li.push({
					p,
					c: true,
					apaga: true,
					fino: h < 20,
					e: (d === .055 ? .01 : .017) * h
				});
			}
			if (perto) for (let k = 0; k <= 8; k++) {
				const q = [mix(x0 + .03, x1 - .03, k / 8), ba + .018];
				li.push({
					p: [w(g(q[0], q[1])), w(g(q[0] + vv * .2, q[1] + .022))],
					fino: true
				});
			}
		}
		ps.push({
			fs: abas.map((a) => chapa(a.map(([m, n]) => w(g(m, n))), 1)),
			k: .92,
			dep: li
		});
	}
	const ro = [];
	const iCab = ps.length;
	const pasmo = o.pasmo ?? 0;
	const ca = pe + inc * .5;
	const at = (a, b) => {
		const q = gira([a * HR, b * HR], ca);
		return [hx + q[0], hy + q[1]];
	};
	const P = (q, l = 1) => q.map(([a, b]) => at(a * l, b));
	const cabelo = (q, l = 1) => ps.push({
		fs: [chapa(P(q, l), 1)],
		k: .14,
		t: 0,
		mudo: true,
		dep: fios = []
	});
	let fios = [];
	const S0 = o.sobe ?? 0;
	const fy = (b) => S0 > 0 ? b - .3 * S0 * (1 + .15 * b) : b - .24 * S0 * (1 - .45 * Math.max(0, b));
	const yw = o.yaw === void 0 ? null : Math.abs(o.yaw) < 50 ? 0 : Math.abs(o.yaw) < 128 ? o.yaw > 0 ? 1 : -1 : 2;
	const th = yw === 0 ? o.yaw * G$3 : 0;
	const Ya = th ? (a) => .8 * Math.sin(cl(Math.asin(cl(a / .8, -1, 1)) + th, -Math.PI / 2, Math.PI / 2)) : (a) => a;
	const PF = S0 || th ? (q, l = 1) => P(q.map(([a, b]) => [Ya(a * l), S0 ? fy(b) : b])) : P;
	const PY = th ? (q, l = 1) => P(q.map(([a, b]) => [Ya(a * l), b])) : P;
	const emV = (q) => th ? q.map(([a, b]) => Math.abs(a) > .8 || b < -.9 ? [a, b] : [Ya(a), b]) : q;
	const franja = (q) => S0 ? q.map(([a, b]) => b < -.62 ? [a, b * (1 - .02 * S0)] : [a, Math.max(-.98, b - (S0 > 0 ? .19 : .16) * S0)]) : q;
	const franjaB = (q) => S0 ? q.map(([a, b]) => [a, b > .9 ? b - .03 * S0 : fy(b)]) : q;
	const fio = (q, l = 1, t = 1) => ({
		p: P(q, l),
		c: true,
		fino: true,
		t
	});
	const barba = (q, l, boca) => ro.push({
		f: chapa(P(q, l), 1)(0),
		k: 0
	}, {
		f: chapa(P(q, l), 1)(0),
		k: .14,
		t: 0
	}, ...h > 24 ? [{
		p: P(boca, l),
		c: true,
		e: .06 * HR
	}] : []);
	if (h < 7) ps.push({
		fs: [chapa(P([
			[0, -1.1],
			[.7, -.8],
			[.8, 0],
			[.5, .8],
			[0, 1.05],
			[-.5, .8],
			[-.8, 0],
			[-.7, -.8]
		]), 0)],
		k: .97,
		mudo: true
	});
	else {
		const F = o.vira ?? yw ?? face ?? pes;
		if (F === 0 || F === 2) {
			ps.push({
				fs: (th ? [th > 0 ? -1 : 1].filter(() => Math.abs(th) < .3) : [-1, 1]).map((l) => tubo([[...at(l * .8, -.08 + .2 * S0), HR * .12], [...at(l * .78, .2 + .2 * S0), HR * .09]])),
				k: .8,
				mudo: true
			});
			ps.push({
				fs: [chapa(P([
					[0, -1.02],
					[.5, -.9],
					[.77, -.45],
					[.79, .05],
					[.68, .5],
					[.36, .92],
					[0, 1.03],
					[-.36, .92],
					[-.68, .5],
					[-.79, .05],
					[-.77, -.45],
					[-.5, -.9]
				]), 1)],
				k: .92,
				dep: ro
			});
			if (F === 2) {
				cabelo([
					[0, -1.1],
					[.56, -.98],
					[.86, -.45],
					[.86, .1],
					[.66, .55],
					[.3, .74],
					[0, .68],
					[-.3, .74],
					[-.66, .55],
					[-.86, .1],
					[-.86, -.45],
					[-.56, -.98]
				]);
				if (perto) for (const m of [
					-.62,
					-.36,
					-.12,
					.14,
					.38,
					.62
				]) fios.push(fio([
					[.08 + m * .15, -.8],
					[m * 1.05, -.35],
					[m * 1.02, .2],
					[m * .8, .6 - Math.abs(m) * .2]
				]));
			} else {
				cabelo(emV(franja([
					[0, -1.12],
					[.56, -1],
					[.88, -.5],
					[.87, .12],
					[.74, .1],
					[.66, -.3],
					[.34, -.56],
					[.02, -.46],
					[-.36, -.58],
					[-.68, -.28],
					[-.74, .1],
					[-.87, .12],
					[-.88, -.5],
					[-.56, -1]
				])));
				if (perto) for (const f of [
					[
						[.05, -1.05],
						[.45, -.85],
						[.78, -.3]
					],
					[
						[.05, -1.05],
						[.25, -.8],
						[.52, -.52]
					],
					[
						[0, -1.05],
						[-.4, -.86],
						[-.78, -.3]
					],
					[
						[0, -1.05],
						[-.22, -.8],
						[-.5, -.55]
					]
				]) fios.push(fio(emV(franja(f))));
				if (Math.abs(th) >= .3) {
					const e = -.8 * Math.sign(th) * Math.cos(th);
					ps.push({
						fs: [tubo([[...at(e, -.06 + .2 * S0), HR * .13], [...at(e * .97, .2 + .2 * S0), HR * .09]])],
						k: .84,
						mudo: true,
						dep: [{
							p: P([
								[e, -.08 + .2 * S0],
								[e * .9, .04 + .2 * S0],
								[e * .98, .14 + .2 * S0]
							]),
							c: true,
							apaga: true,
							fino: true
						}]
					});
				}
				if (S0 > .15 && h > 20) {
					const k = cl((S0 - .15) / .5);
					ro.push({
						f: P([
							[-.8, .3],
							[-.6, .55],
							[-.3, 1 - .2 * k],
							[0, 1.03 - .17 * k],
							[.3, 1 - .2 * k],
							[.6, .55],
							[.8, .3],
							[.68, .6],
							[.4, .95],
							[0, 1.06],
							[-.4, .95],
							[-.68, .6]
						]),
						k: .62,
						x: true
					});
				}
				if (o.sobe !== void 0 && S0 <= .15 && h > 60) ro.push({
					p: P([
						[-.66, .56],
						[-.36, .95],
						[0, 1.05],
						[.36, .95],
						[.66, .56]
					]),
					c: true,
					apaga: true,
					fino: true
				});
				if (h > 20) for (const l of [-1, 1]) {
					const pisca = o.pisca1 ? o.pisca1 === l : piscaT;
					const br = pisca ? .1 : 0;
					ro.push({
						p: PF([
							[.17, .02 + br * .6],
							[.3, -.04 + br * 1.4],
							[.43, .03 + br * .4]
						], l),
						c: true,
						apaga: true,
						e: Math.max(.26, .085 * HR)
					});
					if ((o.sobe !== void 0 && h > 60 || o.olhar) && !pisca) ro.push({
						f: chapa(PF([
							[.12, .05],
							[.2, -.07],
							[.38, -.08],
							[.48, .03],
							[.37, .13],
							[.22, .13]
						], l), 1)(0),
						k: 0
					}, {
						f: chapa(PF([
							[.16, .05],
							[.23, -.02],
							[.37, -.03],
							[.44, .04],
							[.36, .1],
							[.23, .1]
						], l), 1)(0),
						k: 1,
						t: 3
					});
					if (h > 34) ro.push({
						f: roda(...at(Ya(l * .3 + .1 * (o.olhar?.[0] ?? 0)), (S0 ? fy(.03) - .045 * S0 : .03) + .07 * (o.olhar?.[1] ?? 0)), HR * (pisca ? .01 : .065), 8),
						k: 0
					}, {
						p: PF(o.serio ? [
							[.11, -.135],
							[.29, -.2],
							[.48, -.155]
						] : [
							[.13, -.17],
							[.3, -.24],
							[.48, -.16]
						], l),
						c: true,
						apaga: true,
						e: (o.serio ? .065 : .05) * HR
					});
				}
				if (o.barba) barba(emV(franjaB([
					[-.82, .02],
					[-.76, .52],
					[-.46, .98],
					[0, 1.17],
					[.46, .98],
					[.76, .52],
					[.82, .02],
					[.66, .2],
					[.5, .42],
					[.22, .4],
					[0, .45],
					[-.22, .4],
					[-.5, .42],
					[-.66, .2]
				])), 1, th ? [
					[Ya(-.18), fy(.62)],
					[Ya(0), fy(.6)],
					[Ya(.18), fy(.62)]
				] : S0 ? [
					[-.18, fy(.62)],
					[0, fy(.6)],
					[.18, fy(.62)]
				] : [
					[-.18, .62],
					[0, .6],
					[.18, .62]
				]);
				if (h > 34) ro.push({
					p: th ? PF([[.03, .08]]).concat(P([[Ya(.05) + .26 * Math.sin(th), fy(.28)], [Ya(-.02), fy(.35)]])) : PF([
						[.03, .08],
						[.09, .3],
						[-.03, .34]
					]),
					c: true,
					apaga: true,
					fino: h < 60,
					e: .035 * HR
				});
				if (h > 14 && pasmo > .2) ro.push({
					f: roda(...at(Ya(0), S0 ? fy(.6) : .6), HR * .17, 12, HR * .24 * pasmo),
					k: 0
				}, ...[-1, 1].map((l) => ({
					p: PF([
						[.13, -.27],
						[.3, -.37],
						[.48, -.25]
					], l),
					c: true,
					apaga: true,
					e: .06 * HR
				})));
				else if (h > 20 && ri > .2) ro.push({
					f: chapa(PY([
						[-.32, .5],
						[0, .56],
						[.32, .5],
						[.2, .5 + .26 * ri],
						[-.2, .5 + .26 * ri]
					]), 1)(0),
					k: 0
				}, ...o.dentes ? [{
					f: PY([
						[-.42, .42],
						[-.2, .52],
						[0, .55],
						[.2, .52],
						[.42, .42],
						[.3, .68],
						[0, .78],
						[-.3, .68]
					]),
					k: 0
				}, {
					f: PY([
						[-.33, .49],
						[0, .6],
						[.33, .49],
						[.24, .63],
						[0, .69],
						[-.24, .63]
					]),
					k: 1,
					t: 3
				}] : []);
				else if (h > 34 && o.serio) ro.push({
					p: PF([
						[-.17, .6],
						[0, .575],
						[.17, .6]
					]),
					c: true,
					apaga: true,
					e: .06 * HR
				});
				else if (h > 34) ro.push({
					p: PF([
						[-.18, .58],
						[0, .61],
						[.18, .57]
					]),
					c: true,
					apaga: true,
					e: .05 * HR
				}, {
					p: PF([[-.08, .72], [.08, .72]]),
					apaga: true,
					fino: true
				});
			}
		} else {
			const l = F;
			ps.push({
				fs: [chapa(P([
					[.12, -1],
					[.52, -.84],
					[.72, -.48],
					[.71, -.16],
					[.76, -.02],
					[.92, .21],
					[.89, .29],
					[.73, .33],
					[.8, .46],
					[.73, .53],
					[.77, .63],
					[.7, .72],
					[.7, .9],
					[.48, 1.02],
					[.12, .84],
					[-.2, .48],
					[-.5, .56],
					[-.78, .22],
					[-.9, -.22],
					[-.78, -.68],
					[-.36, -.98]
				], l), 1)],
				k: .92,
				dep: ro
			});
			cabelo([
				[.6, -.8],
				[.28, -1.06],
				[-.3, -1.1],
				[-.82, -.8],
				[-1.02, -.24],
				[-.9, .32],
				[-.56, .66],
				[-.36, .56],
				[-.32, .12],
				[-.12, -.16],
				[.02, .1],
				[.12, -.3],
				[.44, -.54]
			], l);
			if (perto) {
				for (const f of [
					[
						[.46, -.76],
						[-.2, -.86],
						[-.82, -.3],
						[-.72, .36]
					],
					[
						[.36, -.62],
						[-.2, -.6],
						[-.62, -.05],
						[-.5, .5]
					],
					[
						[.1, -.98],
						[-.55, -.84],
						[-.94, -.2]
					]
				]) fios.push(fio(f, l));
				fios.push({
					f: chapa(P([
						[-.2, -.12],
						[-.02, -.14],
						[.02, .06],
						[-.08, .26],
						[-.18, .16]
					], l), 1)(0),
					k: .84
				}, {
					p: P([
						[-.14, -.04],
						[-.05, 0],
						[-.09, .14]
					], l),
					c: true,
					apaga: true,
					fino: true
				});
			}
			if (o.barba) barba([
				[-.3, .02],
				[-.22, .5],
				[.08, .96],
				[.5, 1.2],
				[.82, 1],
				[.84, .66],
				[.8, .44],
				[.56, .38],
				[.36, .5],
				[.12, .34],
				[-.06, .02]
			], l, [
				[.58, .6],
				[.68, .61],
				[.8, .58]
			]);
			const br = pisca ? .1 : 0;
			if (h > 20) ro.push({
				p: P([
					[.4, 0 + br * .6],
					[.52, -.06 + br * 1.4],
					[.64, .02 + br * .4]
				], l),
				c: true,
				apaga: true,
				e: Math.max(.26, .085 * HR)
			});
			if (h > 34) ro.push({
				f: roda(...at(l * .55, .01), HR * (pisca ? .01 : .06), 8),
				k: 0
			}, {
				p: P([
					[.36, -.18],
					[.54, -.25],
					[.68, -.17]
				], l),
				c: true,
				apaga: true,
				e: .05 * HR
			}, ...ri > .2 || pasmo > .2 ? [] : [{
				p: P([
					[.56, .52],
					[.66, .53],
					[.78, .5]
				], l),
				c: true,
				apaga: true,
				e: .045 * HR
			}], {
				p: P([
					[.74, .32],
					[.68, .27],
					[.72, .2]
				], l),
				c: true,
				apaga: true,
				fino: true
			});
			if (h > 14 && pasmo > .2) ro.push({
				f: chapa(P([
					[.52, .5],
					[.7, .42],
					[.86, .46],
					[.82, .5 + .32 * pasmo],
					[.6, .5 + .3 * pasmo]
				], l), 1)(0),
				k: 0
			}, {
				p: P([
					[.36, -.28],
					[.54, -.37],
					[.7, -.26]
				], l),
				c: true,
				apaga: true,
				e: .06 * HR
			});
			else if (h > 20 && ri > .2) ro.push({
				f: chapa(P([
					[.4, .44],
					[.62, .49],
					[.84, .44],
					[.78, .5 + .2 * ri],
					[.56, .5 + .22 * ri]
				], l), 1)(0),
				k: 0
			});
		}
		if (F === 2) longo();
		const lc = F === 1 || F === -1 ? -F : 0;
		if (o.cabelo === "coque") {
			const c = th ? o.coqueAlto ? at(-.12 * Math.sin(th), -1.3) : at(-.86 * Math.sin(th), mix(-1.24, -.62, Math.abs(Math.sin(th)))) : o.coqueAlto ? at(lc * .12, -1.3) : at(lc * .86, lc ? -.62 : F === 2 ? -.86 : -1.24);
			ps.push({
				fs: [(d) => roda(c[0], c[1], HR * .36 + d, 12, HR * .33 + d)],
				k: .14,
				t: 0,
				mudo: true,
				dep: fios = []
			});
			if (perto) fios.push({
				p: [
					[c[0] - HR * .2, c[1] + HR * .1],
					[c[0], c[1] - HR * .18],
					[c[0] + HR * .2, c[1] + HR * .08]
				],
				c: true,
				fino: true
			});
		}
		if (o.cabelo === "pano") {
			const f = lc ? [
				[.68, -.62],
				[.2, -.72],
				[-.5, -.42],
				[-.98, -.02],
				[-.98, -.3],
				[-.54, -.72],
				[.2, -1],
				[.6, -.84]
			] : [
				[-.82, -.42],
				[0, -.62],
				[.82, -.42],
				[.8, -.68],
				[0, -.92],
				[-.8, -.68]
			];
			ps.push({
				fs: [chapa(P(f, lc ? -lc : 1), 1)],
				k: .72,
				dep: fios = []
			});
			if (perto) {
				const a = at(lc ? lc * .95 : .7, -.15);
				fios.push({
					p: [
						a,
						[a[0] + (lc || 1) * HR * .35 + v * HR * .5, a[1] + HR * .4],
						[a[0] + (lc || 1) * HR * .45 + v * HR * 1.4, a[1] + HR * .85]
					],
					c: true,
					e: HR * .16
				});
			}
		}
		if (o.faixa) {
			const no = at(lc ? lc * .96 : F === 2 ? 0 : .8, lc ? -.1 : F === 2 ? -.26 : -.34);
			const dl = lc || (F === 2 ? .25 : .8);
			const pt = (k) => {
				const b = Math.sin(T0 * 3.1 + k * 1.7) * .12;
				const f2 = F === 2 ? (k - .5) * .5 : 0;
				return [
					[
						no[0],
						no[1],
						HR * .1
					],
					[
						no[0] + (dl * (.2 + k * .2) + v * .2 + b * .4 + f2) * HR,
						no[1] + (.5 - k * .12) * HR,
						HR * .085
					],
					[
						no[0] + (dl * (.24 + k * .42) + v * .7 + b + f2 * 1.8) * HR,
						no[1] + (1.12 - k * .2) * HR,
						HR * .1
					]
				];
			};
			const de1 = h > 60 ? .72 : 1;
			const pp = [0, 1].map((k) => pt(k).map(([a, b, c]) => [
				a,
				b,
				c * de1
			]));
			const pontas = {
				fs: pp.map((q) => tubo(q)),
				k: h > 60 ? .7 : .95,
				...h > 60 ? { dep: pp.flatMap((q) => [{
					p: q.map(([a, b]) => [a, b]),
					c: true,
					apaga: true,
					e: .035 * HR
				}, ...[.72, .86].map((u) => {
					const x = mix(q[1][0], q[2][0], u);
					const y = mix(q[1][1], q[2][1], u);
					return {
						p: [[x - HR * .09, y + HR * .02], [x + HR * .09, y - HR * .02]],
						apaga: true,
						e: .04 * HR
					};
				})]) } : {}
			};
			if (F === 0) ps.splice(Math.max(0, ps.length - 3), 0, pontas);
			const f = lc ? [
				[.76, -.68],
				[.1, -.68],
				[-.55, -.52],
				[-1.02, -.32],
				[-1.02, .04],
				[-.55, -.14],
				[.1, -.3],
				[.76, -.34]
			] : F === 2 ? [
				[-.9, -.44],
				[0, -.5],
				[.9, -.44],
				[.9, -.08],
				[0, -.13],
				[-.9, -.08]
			] : [
				[-.88, -.6],
				[0, -.74],
				[.88, -.6],
				[.86, -.24],
				[0, -.36],
				[-.86, -.24]
			];
			const l1 = lc ? -lc : 1;
			ps.push({
				fs: [chapa(P(f, l1), 0)],
				k: .97,
				dep: fios = []
			});
			if (perto) {
				const n = lc ? 10 : 12;
				const y0 = (u) => lc ? u > .1 ? -.49 : -.49 + (.1 - u) * .32 : F === 2 ? -.29 : -.44 - .1 * (1 - (u / .88) ** 2);
				fios.push({
					p: Array.from({ length: n + 1 }, (_, k) => {
						const u = lc ? -.92 + 1.6 * k / n : -.8 + 1.6 * k / n;
						return at(u * l1, y0(u) + (k % 2 ? .085 : -.085));
					}),
					apaga: true,
					fino: h < 40,
					e: .075 * HR
				});
			}
			if (F !== 0) ps.push(pontas);
		}
	}
	const iFim = ps.length;
	if (!trE) braco(pE, be[1], 1, false);
	if (!trD) braco(pD, bd[1], -1, false);
	if (o.cabelo === "tranca" && h >= 7) {
		const F = face ?? pes;
		const lc = F === 1 || F === -1 ? -F : 0;
		const c = o.yaw !== void 0 && o.rosto === 2 ? at(-.72 * Math.sin(o.yaw * Math.PI / 180), .6) : lc ? at(lc * .7, .3) : F === 2 ? at(0, .6) : o.trancaAtras ? at(.62, .35) : at(.72, .5);
		const n = 12;
		const q = Array.from({ length: 13 }, (_, k) => {
			const u = k / n;
			return [
				c[0] + (lc * (.25 + 1.05 * Math.sin(u * 2.4)) * Math.min(1, u * 5) + (F === 0 ? o.trancaAtras ? .75 : .3 : 0) * Math.sin(u * 2.2) + v * 1.5 * u * u + .1 * Math.sin(T0 * 2.1 - u * 3) * u) * HR,
				c[1] + u * 4.3 * HR,
				HR * (.3 - .11 * u) * (1 + .16 * Math.sin(u * 8 * Math.PI))
			];
		});
		ps.splice(o.trancaAtras ? iCab : ps.length, 0, {
			fs: [tubo(q)],
			k: .16,
			t: 0,
			mudo: true,
			dep: fios = []
		});
		const bt = tubo(q)(0);
		if (perto) {
			fios.push({
				p: [...bt, bt[0]],
				fino: true,
				t: 1
			});
			for (let k = 1; k < n; k++) {
				const s2 = k % 2 ? 1 : -1;
				const r = q[k][2];
				fios.push({
					p: [[q[k][0] - s2 * r * .9, q[k][1] - .1 * HR], [q[k][0] + s2 * r * .8, q[k][1] + .16 * HR]],
					fino: true,
					t: 1
				});
			}
			const f = q[n];
			fios.push({
				p: [[f[0] - .17 * HR, f[1] - .05 * HR], [f[0] + .17 * HR, f[1] - .05 * HR]],
				e: .14 * HR
			}, {
				p: [[f[0], f[1]], [f[0] + v * .2 * HR, f[1] + .35 * HR]],
				e: .12 * HR,
				t: 1
			});
		}
	}
	if (o.jarro) {
		const y = hy - HR * 1.02;
		const j = [
			[-.03, 0],
			[-.07, -.05],
			[-.055, -.1],
			[-.024, -.122],
			[-.04, -.142],
			[.04, -.142],
			[.024, -.122],
			[.055, -.1],
			[.07, -.05],
			[.03, 0]
		].map(([a, b]) => [hx + a * h, y + b * h]);
		const jd = [];
		ps.push({
			fs: [chapa(j, 1)],
			k: .42,
			dep: jd
		});
		if (h > 9) jd.push({
			p: [
				[hx - .062 * h, y - .065 * h],
				[hx, y - .058 * h],
				[hx + .062 * h, y - .065 * h]
			],
			c: true,
			apaga: true,
			fino: h < 24,
			e: .008 * h
		});
		if (h > 24) jd.push({
			p: Array.from({ length: 9 }, (_, n) => [hx + (-.058 + n * .0145) * h, y - (n % 2 ? .088 : .078) * h]),
			apaga: true,
			e: .005 * h
		});
	}
	o.coleta?.({
		ps,
		h,
		E,
		HR,
		cab: [hx, hy],
		ang: ca,
		pesc: npe,
		oE: w(oE),
		oD: w(oD),
		bE: pE,
		bD: pD,
		pE: L.map(w),
		pD: D.map(w),
		quad: w([0, 0]),
		iPesc,
		iCab,
		iFim
	});
	return corpoSo(o.soBracos ? ps.filter((q) => q.br) : ps, E, perto ? E * .9 : .12, perto, .0045 * h);
}
const costas = (x, y, R, o) => {
	const a = (o.cab ?? 0) * G$3;
	const v = o.vento;
	const L = o.crianca ? .86 : o.cabelo === "curto" ? 1.06 : .96;
	const bx = x;
	const by = y + 1.5 * R;
	const at = (p, q) => {
		const m = p * R;
		const n = (q - 1.5) * R;
		return [bx + m * Math.cos(a) - n * Math.sin(a), by + m * Math.sin(a) + n * Math.cos(a)];
	};
	const cp = (p, q) => [x + p * R * L, y + q * R];
	const re = Math.sin(HORA.t * 1.6 + x) * .02;
	const ps = [];
	let out = [];
	const m = [
		cp(-.4, 1.42),
		cp(-.75, 1.72),
		cp(-1.5, 1.98),
		cp(-2.02, 2.3),
		cp(-2.3, 2.95),
		[x + (-2.48 * L + v * .1) * R, y + 4.6 * R],
		[x + (-2.62 * L + v * .3) * R, y + 8 * R],
		[x + (2.52 * L + v * .7) * R, y + 8 * R],
		[x + (2.46 * L + v * .2) * R, y + 4.6 * R],
		cp(2.3, 2.95),
		cp(2.02, 2.3),
		cp(1.5, 1.98),
		cp(.75, 1.72),
		cp(.4, 1.42)
	];
	if (o.pele) ps.push({
		fs: o.pele,
		k: .86,
		mudo: true
	});
	ps.push({
		fs: [chapa(m.map(([p, q]) => [p, q - re * R * 3]), 2), ...o.pano ?? []],
		k: o.cheio ?? .42,
		dep: out,
		mudo: true
	});
	out.push({
		p: [
			cp(0, 2.2),
			cp(.03, 3.4),
			cp(0, 5)
		],
		c: true,
		apaga: true,
		e: .05 * R
	});
	for (const l of [-1, 1]) {
		out.push({
			p: [
				cp(l * 1.35, 2.5),
				cp(l * .95, 3.1),
				cp(l * .72, 3.9)
			],
			c: true,
			apaga: true,
			e: .06 * R
		});
		out.push({
			p: [
				cp(l * 1.78, 3),
				cp(l * 1.72, 4.2),
				[x + (l * 1.8 * L + v * .3) * R, y + 8 * R]
			],
			c: true,
			apaga: true,
			e: .08 * R
		});
		for (const [p, q] of [[.5, 4.4], [1.15, 4]]) out.push({
			p: [
				cp(l * p, q),
				[x + (l * p * 1.08 * L + v * .2) * R, y + (q + 1.6) * R],
				[x + (l * p * 1.2 * L + v * .5 + .1 * Math.sin(o.t * 3 + p * 4)) * R, y + 8 * R]
			],
			c: true,
			apaga: true,
			e: .06 * R
		});
	}
	const cv = (u, q) => cp(u * 1.92, q + .5 * u * u);
	const li = (q, k) => ({
		p: [
			-1,
			-.6,
			-.2,
			.2,
			.6,
			1
		].map((u) => cv(u, q)),
		c: true,
		apaga: true,
		e: k * R
	});
	out.push(li(2.35, .07), li(2.98, .07));
	out.push({
		p: Array.from({ length: 25 }, (_, k) => {
			const u = -.98 + k / 24 * 1.96;
			return cv(u, 2.66 + (k % 2 ? .16 : -.14));
		}),
		apaga: true,
		e: .09 * R
	});
	if (o.bordado > 1) for (let k = -5; k <= 5; k++) {
		const p = cv(k * .18, 3.2);
		out.push({
			f: roda(p[0], p[1], .075 * R, 7),
			k: 0
		});
	}
	const nu = at(0, .7);
	ps.push({
		fs: [tubo([
			[
				x,
				y + 1.75 * R,
				.5 * R
			],
			[
				mix(x, nu[0], .5),
				y + 1.25 * R,
				.4 * R
			],
			[
				nu[0],
				nu[1],
				.4 * R
			]
		])],
		k: .8,
		mudo: true,
		dep: out = []
	});
	out.push({
		f: [
			[nu[0] - .42 * R, nu[1]],
			[nu[0] + .42 * R, nu[1]],
			[nu[0] + .36 * R, nu[1] + .34 * R],
			[nu[0] - .36 * R, nu[1] + .34 * R]
		],
		k: .4,
		x: true
	});
	out.push({
		p: [
			cp(-.62, 1.66),
			cp(0, 1.86),
			cp(.62, 1.66)
		],
		c: true,
		apaga: true,
		e: .1 * R
	}, {
		p: [
			cp(-.66, 1.74),
			cp(0, 1.96),
			cp(.66, 1.74)
		],
		c: true,
		e: .07 * R
	});
	ps.push({
		fs: [-1, 1].map((l) => chapa([
			[.82, -.12],
			[1, -.14],
			[1.03, .1],
			[.93, .36],
			[.8, .3]
		].map(([p, q]) => at(l * p, q)), 1)),
		k: .78,
		mudo: true,
		dep: [-1, 1].map((l) => ({
			p: [
				at(l * .9, -.02),
				at(l * .94, .12),
				at(l * .87, .22)
			],
			c: true,
			apaga: true,
			fino: true
		}))
	});
	const cr = [
		[0, -1.12],
		[.48, -1.02],
		[.83, -.62],
		[.9, -.1],
		[.82, .34],
		[.62, .66],
		[.42, .86],
		[.2, .8],
		[0, .9],
		[-.2, .8],
		[-.42, .86],
		[-.62, .66],
		[-.82, .34],
		[-.9, -.1],
		[-.83, -.62],
		[-.48, -1.02]
	].map(([p, q]) => at(p, q));
	ps.push({
		fs: [chapa(cr, 1)],
		k: .17,
		t: 0,
		mudo: true,
		dep: out = []
	});
	const q = rnd(Math.round(R * 100) + 3);
	const alvo = o.cabelo === "coque" ? [0, -.72] : null;
	for (let k = 0; k < 74; k++) {
		const g = q() * TAU$2;
		const d = Math.sqrt(q());
		const px = Math.cos(g) * d * .78;
		const py = Math.sin(g) * d * .86 - .12;
		let ux = alvo ? alvo[0] - px : px - .12;
		let uy = alvo ? alvo[1] - py : py + .62;
		const n = Math.hypot(ux, uy) || 1;
		ux /= n;
		uy /= n;
		if (!alvo && o.cabelo === "tranca" && py > 0) ux -= px * 1.4;
		const l = .16 + .2 * q();
		const qx = px + ux * l;
		const qy = py + uy * l;
		if (Math.hypot(qx / .84, (qy + .1) / .96) > .98) continue;
		out.push({
			p: [
				at(px, py),
				at((px + qx) / 2 + uy * .03, (py + qy) / 2 - ux * .03),
				at(qx, qy)
			],
			c: true,
			fino: k % 4 !== 0,
			e: .045 * R,
			t: k % 3 ? 1 : 0
		});
	}
	if (o.faixa) {
		const bt = [
			[-.93, -.42],
			[-.5, -.36],
			[0, -.33],
			[.5, -.36],
			[.93, -.42],
			[.92, -.02],
			[.5, .05],
			[0, .08],
			[-.5, .05],
			[-.92, -.02]
		].map(([p, q]) => at(p, q));
		ps.push({
			fs: [chapa(bt, 0)],
			k: .95,
			dep: out = []
		});
		out.push({
			p: Array.from({ length: 15 }, (_, k) => {
				const u = -.86 + k / 14 * 1.72;
				return at(u, -.13 - .07 * u * u + (k % 2 ? .1 : -.1));
			}),
			apaga: true,
			e: .08 * R
		});
		const no = at(.04, -.12);
		const pt = (k) => {
			const b = .14 * Math.sin(o.t * 3.3 + k * 1.6);
			return [
				[
					no[0],
					no[1],
					.12 * R
				],
				[
					no[0] + ((k - .4) * .55 + v * .3 + b * .4) * R,
					no[1] + .6 * R,
					.13 * R
				],
				[
					no[0] + ((k - .4) * .85 + v * 1.1 + b) * R,
					no[1] + (1.35 + .25 * k) * R,
					.15 * R
				]
			];
		};
		const pp = [0, 1].map((k) => pt(k).map(([a, b, c]) => [
			a,
			b,
			c * .8
		]));
		ps.push({
			fs: [...pp.map((q) => tubo(q)), (d) => roda(no[0], no[1], .17 * R + d, 10)],
			k: .72,
			dep: pp.flatMap((q) => [{
				p: q.map(([a, b]) => [a, b]),
				c: true,
				apaga: true,
				e: .045 * R
			}, ...[.66, .84].map((u) => {
				const a = mix(q[1][0], q[2][0], u);
				const b = mix(q[1][1], q[2][1], u);
				return {
					p: [[a - .12 * R, b + .03 * R], [a + .12 * R, b - .03 * R]],
					apaga: true,
					e: .05 * R
				};
			})])
		});
	}
	if (o.cabelo === "coque") {
		const c = at(0, -.86);
		ps.push({
			fs: [(d) => roda(c[0], c[1], .42 * R + d, 16, .38 * R + d)],
			k: .2,
			t: 0,
			dep: out = []
		});
		out.push({
			p: roda(c[0], c[1], .4 * R, 18, .36 * R),
			fino: true,
			t: 1
		});
		for (const g of [
			.2,
			1.4,
			2.7,
			4.1,
			5.3
		]) out.push({
			p: [
				0,
				1,
				2,
				3
			].map((n) => [c[0] + Math.cos(g + n * .5) * (.34 - n * .075) * R, c[1] + Math.sin(g + n * .5) * (.3 - n * .07) * R]),
			c: true,
			fino: true
		});
	}
	if (o.cabelo === "tranca") {
		const p = [];
		for (let u = 0; u <= 1.001; u += .05) p.push([...at(0, .7).map((c, n) => c + (n ? 2.5 * u * R : (v * 1 * u * u + .08 * Math.sin(o.t * 4 - u * 4) * u) * R)), (.24 - .1 * u) * (1 + .16 * Math.sin(u * 10 * Math.PI)) * R]);
		ps.push({
			fs: [tubo(p)],
			k: .17,
			t: 0,
			mudo: true,
			dep: out = []
		});
		const bt = tubo(p)(0);
		out.push({
			p: [...bt, bt[0]],
			fino: true,
			t: 1
		});
		for (let k = 0; k < p.length - 2; k += 2) {
			const l = k % 4 ? 1 : -1;
			const r = p[k][2];
			out.push({
				p: [
					[p[k][0] - l * r * .9, p[k][1]],
					[p[k][0], p[k][1] + .16 * R],
					[p[k + 1][0] + l * r * .7, p[k + 1][1]]
				],
				c: true,
				fino: true,
				t: 1
			});
		}
		const f = p[p.length - 1];
		out.push({
			p: [[f[0] - .13 * R, f[1] - .06 * R], [f[0] + .13 * R, f[1] - .06 * R]],
			e: .1 * R
		}, ...[
			-1,
			0,
			1
		].map((n) => ({
			p: [[f[0], f[1]], [f[0] + (n * .12 + v * .15) * R, f[1] + .34 * R]],
			fino: n !== 0,
			e: .06 * R
		})));
	}
	return corpoSo(ps, .085 * R, .09 * R, false);
};
// src/ui/conto/vivo.ts
let GRAO = null;
let GRAOS = [];
let quantosGraos = 1;
const guardaGraos = (n) => {
	quantosGraos = n;
	if (n < 2) {
		GRAOS = [];
		GRAO = null;
	}
};
const grao = (W, H) => {
	if (GRAO && GRAO.W === W && GRAO.H === H) return GRAO;
	const ja = GRAOS.find((q) => q.W === W && q.H === H);
	if (ja) return GRAO = ja;
	const n = W * H;
	const G = {
		W,
		H,
		tr: new Int8Array(n),
		ch: new Int8Array(n),
		li: new Float32Array(n),
		ld: new Float32Array(n),
		po: new Uint8Array(n)
	};
	for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
		const h = hash(x * 7 + 3, y * 13 + 1);
		G.tr[i] = h < .14 ? -9 : h < .3 ? 0 : h < .55 ? 1 : h < .88 ? 2 : 3;
		const h1 = hash(x * 3 + 1, y * 5 + 2);
		G.ch[i] = h1 < .3 ? 0 : h1 < .7 ? 1 : 2;
		G.li[i] = bayer(x, y) * .6 + h1 * .4;
		G.ld[i] = bayer(x, y) * .8 + h1 * .2;
		const h2 = hash(x * 31, y * 17);
		G.po[i] = h2 < .0125 ? 1 : h2 < .05 ? 2 : 0;
	}
	if (quantosGraos > 1) GRAOS = [...GRAOS.slice(1 - quantosGraos), G];
	return GRAO = G;
};
const DEG = [
	[0, -2],
	[.24, 4],
	[.45, 5],
	[.7, 0],
	[.82, 1],
	[.92, 2],
	[1.02, 3],
	[1.14, 9]
];
const NADA$1 = -9;
let FOLHA = null;
const onda1 = (x, larg, s) => {
	const a = Math.floor(x / larg);
	const u = x / larg - a;
	const w = u * u * (3 - 2 * u);
	return hash(a * 13 + s, s * 7 + 1) * (1 - w) + hash((a + 1) * 13 + s, s * 7 + 1) * w;
};
const DESBOTA = [
	-2,
	4,
	5,
	0,
	1,
	2,
	3,
	9
];
function escorre(fundo, f, W, H, u) {
	const { ld } = grao(W, H);
	const e = H / 360;
	for (let x = 0; x < W; x++) {
		let topo = 0;
		while (topo < H && f[topo * W + x] === NADA$1) topo++;
		const X = x / e;
		const largo = onda1(X, 26, 3);
		const medio = onda1(X, 9, 11);
		const fio = onda1(X, 2.6, 29);
		const m = .5 * largo + .33 * medio + .17 * fio;
		const b = u - .55 * (1 - m) - .1 * (1 - medio);
		const est = b <= 0 ? 0 : (.04 * b + .2 * b * b) * (.62 + .7 * m * m);
		const some = topo + H * (-.3 + .07 * medio + .05 * fio + Math.max(0, u - .1 - .35 * (1 - m)) ** 1.35 * (.36 + .2 * m));
		const lado = Math.min(5, est * 3.2) * e;
		for (let y = 0; y < H; y++) {
			const q = y * W + x;
			const h = (y - topo) / H;
			const src = topo + h * H / (1 + est * (.35 + 1.1 * Math.max(0, h)));
			const sx = Math.round(x + lado * Math.sin(y / e * .045 + largo * 9) * (medio - .5));
			if (src < 0 || sx < 0 || sx >= W) continue;
			const v = f[Math.floor(src) * W + sx];
			if (v === NADA$1) continue;
			const d = (y - some) / (H * (.34 + .16 * fio));
			const p = Math.min(1, Math.max(0, d)) * (1 - .4 * Math.max(0, Math.min(1, (u - .3) / 1.8)));
			if (p >= .995) {
				fundo[q] = v;
				continue;
			}
			if (v === -2) {
				if (ld[q] < p * 1.05) fundo[q] = -2;
				continue;
			}
			const g = DESBOTA.indexOf(v);
			const n = (g < 0 ? 3 : g) * p + ld[q] - .5;
			const t = DESBOTA[Math.max(0, Math.min(7, Math.round(n)))];
			if (t === -2 ? ld[q] < p * .8 : true) fundo[q] = t;
		}
		if (b > .12 && b < 2.1 && fio > .8 && x % 3 === 0) {
			const y0 = topo + H * (.1 + .9 * ((b * (.34 + .5 * m) + medio * .6) % 1));
			for (let k = -9; k <= 1; k++) {
				const y = Math.round(y0 + k * e * 1.6);
				if (y < 0 || y >= H) continue;
				const q = y * W + x;
				if (f[q] !== NADA$1 || k > -4) fundo[q] = k > -2 ? 9 : k > -5 ? 2 : 5;
			}
		}
	}
}
function pintaVivo(tone, W, H, cena, q, passo, vazio = -2) {
	const { bx, by, sc } = q;
	tone.fill(vazio);
	const X0 = q.cheia ? 0 : Math.max(0, Math.round(bx + 3.8 * sc));
	const X1 = q.cheia ? W : Math.min(W, Math.round(bx + 116.2 * sc));
	const Y0 = q.cheia ? 0 : Math.max(0, Math.round(by + 3.3 * sc));
	const Y1 = q.cheia ? H : Math.min(H, Math.round(by + 46.7 * sc));
	const { tr, ch, li, ld, po } = grao(W, H);
	let gi = 0;
	const fundo = tone;
	for (const gr of cena.g) {
		gi++;
		const la = (gr.lava ?? 0) > 0;
		if (la) {
			if (!FOLHA || FOLHA.length !== W * H) FOLHA = new Int8Array(W * H);
			FOLHA.fill(NADA$1);
		}
		tone = la ? FOLHA : fundo;
		const fv = gr.ferve ?? 1;
		const r = rnd(gi * 7919 + (fv ? Math.floor(passo / fv) % 4 : 0) * 104729 + 17);
		const J = gr.treme ?? .16;
		const E = gr.esc;
		const px = (x, y, j) => {
			if (E) {
				x = E[1] + (x - E[1]) * E[0];
				y = E[2] + (y - E[2]) * E[0];
			}
			return [bx + (x + (gr.dx ?? 0) + (r() - .5) * j) * sc, by + (y + (gr.dy ?? 0) + (r() - .5) * j) * sc];
		};
		const tom = (k, t) => {
			const m = t ?? gr.t;
			return m === void 0 ? k : m > 3 || m === -1 ? m : Math.min(k, m);
		};
		const poe = (x, y, v) => {
			if (x < X0 || y < Y0 || x >= X1 || y >= Y1) return;
			tone[y * W + x] = v;
		};
		for (let ii = 0; ii < gr.i.length; ii++) {
			const it = gr.i[ii];
			if ("f" in it) {
				const nx = gr.i[ii + 1];
				if (it.k === 0 && nx && "f" in nx && nx.f === it.f && nx.k > 0 && !nx.v && !nx.x) continue;
				const pts = it.f.map(([x, y]) => px(x, y, 0));
				const TF = [
					tom(0, it.t),
					tom(1, it.t),
					tom(2, it.t)
				];
				let a = 1e9;
				let b = -1e9;
				let c = 1e9;
				let d = -1e9;
				for (const p of pts) {
					a = Math.min(a, p[1]);
					b = Math.max(b, p[1]);
					c = Math.min(c, p[0]);
					d = Math.max(d, p[0]);
				}
				if (d < X0 - 1 || c > X1 + 1) continue;
				for (let y = Math.max(Y0, Math.floor(a)); y <= Math.min(Y1 - 1, Math.ceil(b)); y++) {
					const xs = [];
					const yy = y + .5;
					for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
						const [xi, yi] = pts[i];
						const [xj, yj] = pts[j];
						if (yi > yy !== yj > yy) xs.push(xi + (yy - yi) / (yj - yi) * (xj - xi));
					}
					if (xs.length !== 2) xs.sort((m, n) => m - n);
					else if (xs[0] > xs[1]) [xs[0], xs[1]] = [xs[1], xs[0]];
					for (let i = 0; i + 1 < xs.length; i += 2) {
						const x0 = Math.max(X0, Math.round(xs[i]));
						const f = Math.min(X1, Math.round(xs[i + 1])) + y * W;
						const k = it.k;
						let j = y * W + x0;
						if (it.x) {
							for (; j < f; j++) if (li[j] < k) tone[j] = -2;
						} else if (it.v) {
							if (k > 0) {
								for (; j < f; j++) if (li[j] < k) tone[j] = TF[ch[j]];
							}
						} else if (k > 0) for (; j < f; j++) tone[j] = li[j] < k ? TF[ch[j]] : -2;
						else if (f > j) tone.fill(-2, j, f);
					}
				}
				continue;
			}
			if ("rel" in it) {
				const R = it.rel;
				const e = E ? E[0] : 1;
				const [ax, ay] = px(R.x, R.y, 0);
				const m = R.r / (sc * e);
				const TF = [
					tom(0, it.t),
					tom(1, it.t),
					tom(2, it.t)
				];
				for (let y = Math.max(Y0, Math.floor(ay)); y < Math.min(Y1, ay + R.H / m); y++) {
					const v = Math.floor((y + .5 - ay) * m);
					if (v < 0 || v >= R.H) continue;
					for (let x = Math.max(X0, Math.floor(ax)); x < Math.min(X1, ax + R.W / m); x++) {
						const u = Math.floor((x + .5 - ax) * m);
						if (u < 0 || u >= R.W) continue;
						const q = v * R.W + u;
						const k = R.k[q];
						if (k < 0) continue;
						const j = y * W + x;
						if (it.gr) {
							tone[j] = li[j] < k * .97 ? TF[ch[j]] : -2;
							continue;
						}
						const g = tr[j] === -9 && li[j] > .8 ? k - .22 : k;
						let a = 0;
						while (a < DEG.length - 2 && g > DEG[a + 1][0]) a++;
						const m2 = (g - DEG[a][0]) / (DEG[a + 1][0] - DEG[a][0]);
						const v2 = DEG[ld[j] < m2 ? a + 1 : a][1];
						tone[j] = v2 >= 0 && v2 < 4 && it.t !== void 0 ? TF[ch[j]] : v2;
					}
				}
				continue;
			}
			if ("dot" in it) {
				const [cx, cy] = px(it.dot[0], it.dot[1], 0);
				const R = Math.max(.7, it.dot[2] * (E ? E[0] : 1) * sc);
				for (let yy = Math.floor(cy - R); yy <= Math.ceil(cy + R); yy++) for (let xx = Math.floor(cx - R); xx <= Math.ceil(cx + R); xx++) if ((xx - cx) ** 2 + (yy - cy) ** 2 <= R * R + .35 && hash(xx * 5 + 1, yy * 9 + 2) > .06) poe(xx, yy, tom(2, it.t));
				continue;
			}
			const j = it.reto ? 0 : J;
			let pts = it.p.map(([x, y]) => px(x, y, j));
			if (it.c && pts.length > 2) pts = chaikin(pts);
			const size = it.fino ? 1 : it.e ? Math.max(1, Math.round(it.e * (E ? E[0] : 1) * sc)) : 2;
			const TT = it.apaga ? [
				-2,
				-2,
				-2,
				-2
			] : [
				tom(0, it.t),
				tom(1, it.t),
				tom(2, it.t),
				tom(3, it.t)
			];
			const TP = it.apaga ? -9 : tom(-1, it.t);
			let L = 0;
			for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
			let acc = 0;
			const st = size > 4 ? 1 : .5;
			let ax = -1e9;
			let ay = 0;
			let as = 0;
			for (let i = 1; i < pts.length; i++) {
				const [x0, y0] = pts[i - 1];
				const [x1, y1] = pts[i];
				const l = Math.hypot(x1 - x0, y1 - y0);
				let u0 = 0;
				let u1 = 1;
				for (const [a, b, lo, hi] of [[
					x0,
					x1,
					X0 - size - 1,
					X1 + size
				], [
					y0,
					y1,
					Y0 - size - 1,
					Y1 + size
				]]) {
					if (Math.abs(b - a) < 1e-9) {
						if (a < lo || a > hi) u1 = -1;
						continue;
					}
					const p = (lo - a) / (b - a);
					const q = (hi - a) / (b - a);
					u0 = Math.max(u0, Math.min(p, q));
					u1 = Math.min(u1, Math.max(p, q));
				}
				if (u1 < u0) {
					acc += l;
					continue;
				}
				for (let d = Math.ceil(u0 * l / st) * st; d <= u1 * l + 1e-6; d += st) {
					const u = d / (l || 1);
					const f = (acc + d) / (L || 1);
					const s = size > 1 && size < 4 && (f < .05 || f > .95) ? size - 1 : size;
					const xa = Math.round(x0 + (x1 - x0) * u - s / 2);
					const ya = Math.round(y0 + (y1 - y0) * u - s / 2);
					if (xa === ax && ya === ay && s === as) continue;
					ax = xa;
					ay = ya;
					as = s;
					for (let yy = Math.max(Y0, ya); yy < ya + s && yy < Y1; yy++) for (let xx = Math.max(X0, xa); xx < xa + s && xx < X1; xx++) {
						const j = yy * W + xx;
						const k = tr[j];
						if (k > -9) tone[j] = TT[k];
					}
					if (TP > -9 && xa >= X0 + 2 && ya >= Y0 + 1 && xa < X1 - s - 2 && ya < Y1 - s - 1 && po[ya * W + xa]) tone[(po[ya * W + xa] === 1 ? ya + s : ya - 1) * W + xa + s + 1] = TP;
				}
				acc += l;
			}
		}
		for (const it of gr.nev ?? []) {
			const P = 4;
			const nw = Math.ceil((X1 - X0) / P) + 1;
			const nh = Math.ceil((Y1 - Y0) / P) + 1;
			const A = new Float32Array(nw * nh);
			const B = new Float32Array(nw * nh);
			for (let b = 0; b < nh; b++) for (let a = 0; a < nw; a++) {
				const [m, n] = it.nev((X0 + a * P - bx) / sc - (gr.dx ?? 0), (Y0 + b * P - by) / sc - (gr.dy ?? 0));
				A[b * nw + a] = m;
				B[b * nw + a] = n;
			}
			const TF = [
				tom(0, it.t),
				tom(1, it.t),
				tom(2, it.t)
			];
			for (let y = Y0; y < Y1; y++) {
				const b = Math.floor((y - Y0) / P) * nw;
				const v = (y - Y0) % P / P;
				for (let a = 0; a < nw - 1; a++) {
					const q = b + a;
					const c0 = A[q] * (1 - v) + A[q + nw] * v;
					const c1 = A[q + 1] * (1 - v) + A[q + nw + 1] * v;
					if (c0 <= 0 && c1 <= 0) continue;
					const g0 = B[q] * (1 - v) + B[q + nw] * v;
					const g1 = B[q + 1] * (1 - v) + B[q + nw + 1] * v;
					for (let k = 0, j = y * W + X0 + a * P; k < P && X0 + a * P + k < X1; k++, j++) {
						const u = k / P;
						if (ld[j] < c0 + (c1 - c0) * u) tone[j] = ld[j] * .94 + .06 * li[j] < g0 + (g1 - g0) * u ? TF[ch[j]] : -2;
					}
				}
			}
		}
		if (gr.pix) {
			const Q = {
				bx,
				by,
				sc,
				W,
				H
			};
			const F = gr.pix.folha?.(Q);
			if (F) {
				for (let y = Y0; y < Y1; y++) for (let j = y * W + X0, f = y * W + X1; j < f; j++) if (F[j] !== NADA$1) tone[j] = F[j];
			} else for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) {
				const v = gr.pix(x, y, Q);
				if (v !== NADA$1) tone[y * W + x] = v;
			}
		}
		if (la) escorre(fundo, FOLHA, W, H, gr.lava);
	}
}
function riscando(c, u) {
	if (u >= 1) return c;
	const peso = (i) => "p" in i ? 1.5 + i.p.reduce((a, q, k) => a + (k ? Math.hypot(q[0] - i.p[k - 1][0], q[1] - i.p[k - 1][1]) : 0), 0) : "f" in i ? .6 : 1.2;
	let resta = c.g.reduce((a, g) => a + g.i.reduce((b, i) => b + Math.min(40, peso(i)), 0), 0) * Math.max(0, u);
	const g = [];
	for (const x of c.g) {
		const i = [];
		for (const it of x.i) {
			if (resta <= 0) break;
			const w = Math.min(40, peso(it));
			if (w > resta && "p" in it) {
				const n = Math.max(2, Math.ceil(it.p.length * resta / w));
				const a = it.p.slice(0, n);
				if (it.p.length === 2) a[1] = [mix(a[0][0], a[1][0], resta / w), mix(a[0][1], a[1][1], resta / w)];
				i.push({
					...it,
					p: a
				});
			} else i.push(it);
			resta -= w;
		}
		g.push({
			...x,
			i
		});
		if (resta <= 0) break;
	}
	return {
		...c,
		g
	};
}
const HORA = { t: 0 };
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mix = (a, b, u) => a + (b - a) * u;
const suave = (u) => (u = cl(u), u * u * (3 - 2 * u));
const de = (t, a, b) => suave((t - a) / (b - a));
const roda = (cx, cy, r, n = 14, ry = r) => Array.from({ length: n + 1 }, (_, i) => [cx + Math.sin(i / n * Math.PI * 2) * r, cy - Math.cos(i / n * Math.PI * 2) * ry]);
const mistura = (a, b, u) => {
	const d = (p, q) => [mix(p[0], q[0], u), mix(p[1], q[1], u)];
	return {
		le: d(a.le, b.le),
		ld: d(a.ld, b.ld),
		be: d(a.be, b.be),
		bd: d(a.bd, b.bd),
		inc: mix(a.inc ?? 0, b.inc ?? 0, u),
		cab: mix(a.cab ?? 0, b.cab ?? 0, u)
	};
};
const andando = (f, dir, corre = 0) => {
	const A = mix(24, 44, corre);
	const perna = (ph) => {
		const c = A * Math.sin(ph);
		return [dir * c, dir * (c - mix(34, 78, corre) * Math.max(0, Math.cos(ph)) - 4)];
	};
	const braco = (ph) => {
		const c = -A * .85 * Math.sin(ph);
		return [dir * c, dir * (c + mix(14, 70, corre))];
	};
	return {
		le: perna(f),
		ld: perna(f + Math.PI),
		be: braco(f),
		bd: braco(f + Math.PI),
		inc: dir * mix(3, 15, corre),
		cab: 0
	};
};
// src/ui/conto/pecasvivas.ts
const TAU$1 = Math.PI * 2;
const G$2 = Math.PI / 180;
const vez = (m, v) => [
	0,
	1,
	2
].map((r) => m[0][r] * v[0] + m[1][r] * v[1] + m[2][r] * v[2]);
const junta$1 = (a, b) => [
	vez(a, b[0]),
	vez(a, b[1]),
	vez(a, b[2])
];
const gx = (g) => [
	[
		1,
		0,
		0
	],
	[
		0,
		Math.cos(g * G$2),
		Math.sin(g * G$2)
	],
	[
		0,
		-Math.sin(g * G$2),
		Math.cos(g * G$2)
	]
];
const gy = (g) => [
	[
		Math.cos(g * G$2),
		0,
		-Math.sin(g * G$2)
	],
	[
		0,
		1,
		0
	],
	[
		Math.sin(g * G$2),
		0,
		Math.cos(g * G$2)
	]
];
const PINTAS = {
	1: [[0, 0]],
	2: [[-.46, .46], [.46, -.46]],
	3: [
		[-.5, .5],
		[0, 0],
		[.5, -.5]
	],
	4: [
		[-.48, .48],
		[.48, .48],
		[-.48, -.48],
		[.48, -.48]
	],
	5: [
		[-.5, .5],
		[.5, .5],
		[0, 0],
		[-.5, -.5],
		[.5, -.5]
	]
};
const LADOS = [
	{
		n: 1,
		o: [
			0,
			1,
			0
		],
		u: [
			1,
			0,
			0
		],
		v: [
			0,
			0,
			-1
		]
	},
	{
		n: 6,
		o: [
			0,
			-1,
			0
		],
		u: [
			1,
			0,
			0
		],
		v: [
			0,
			0,
			1
		]
	},
	{
		n: 2,
		o: [
			0,
			0,
			1
		],
		u: [
			1,
			0,
			0
		],
		v: [
			0,
			1,
			0
		]
	},
	{
		n: 5,
		o: [
			0,
			0,
			-1
		],
		u: [
			-1,
			0,
			0
		],
		v: [
			0,
			1,
			0
		]
	},
	{
		n: 3,
		o: [
			1,
			0,
			0
		],
		u: [
			0,
			0,
			-1
		],
		v: [
			0,
			1,
			0
		]
	},
	{
		n: 4,
		o: [
			-1,
			0,
			0
		],
		u: [
			0,
			0,
			1
		],
		v: [
			0,
			1,
			0
		]
	}
];
function dado(x, y, s, m, o = {}) {
	const out = [];
	const at = (p) => {
		const q = vez(m, p);
		const f = 1 / (1 - q[2] * .09);
		return [x + q[0] * s * f, y - q[1] * s * f];
	};
	const e = o.e ?? Math.max(.35, s * .085);
	for (const l of LADOS) {
		const n = vez(m, l.o);
		if (n[2] < .03) continue;
		const p = (a, b) => at([
			0,
			1,
			2
		].map((k) => l.o[k] + l.u[k] * a + l.v[k] * b));
		const r = .86;
		const face = [
			p(-.86, -1),
			p(r, -1),
			p(1, -.86),
			p(1, r),
			p(r, 1),
			p(-.86, 1),
			p(-1, r),
			p(-1, -.86)
		];
		const luz = Math.max(0, Math.min(1, .42 + .5 * n[1] - .28 * n[0]));
		out.push({
			f: face,
			k: 0
		}, {
			f: face,
			k: (o.fr ?? 1) * (.2 + .72 * luz)
		});
		out.push({
			p: [...face, face[0]],
			e
		});
		for (const [a, b] of PINTAS[l.n] ?? []) {
			const R = l.n === 1 ? .3 : .19;
			const c = [];
			for (let k = 0; k <= 14; k++) c.push(p(a + Math.cos(k / 14 * TAU$1) * R, b + Math.sin(k / 14 * TAU$1) * R));
			out.push({
				f: c,
				k: 0
			}, {
				p: c,
				fino: true,
				t: 0
			});
			if (s > 6) {
				const d = [];
				for (let k = 0; k <= 8; k++) d.push(p(a + Math.cos(Math.PI * (1.1 + k / 8 * .8)) * R * .72, b + Math.sin(Math.PI * (1.1 + k / 8 * .8)) * R * .72));
				out.push({
					p: d,
					fino: true,
					t: 4
				});
			}
		}
		if (s > 9) {
			const q = rnd(l.n * 91);
			for (let k = 0; k < 7; k++) {
				const a = (q() - .5) * 1.7;
				const b = (q() - .5) * 1.7;
				out.push({
					p: [p(a, b), p(a + (q() - .5) * .3, b + (q() - .5) * .3)],
					fino: true,
					t: 4
				});
			}
		}
	}
	return out;
}
// src/ui/conto/estrelaviva.ts
const TAU = Math.PI * 2;
(() => {
	const r = rnd(4211);
	return Array.from({ length: 110 }, (_, i) => ({
		x: r() * 124,
		y: -9 + Math.pow(r(), 1.15) * 45,
		r: .16 + r() * .2,
		g: i % 9 === 0,
		f: r() * TAU,
		v: .6 + r() * 1.4
	}));
})();
(() => {
	const b = [];
	const q = rnd(20771);
	for (const l of [-1, 1]) for (let z = -2; z < 33; z += 5.5) for (let n = 0; n < 3; n++) {
		if (l > 0 && z > 5 && z < 13 && n < 1) continue;
		const x = 9.8 + n * 4.4;
		const h = 3.6 + (q() - .5) * .7;
		b.push([
			l > 0 ? x : -x - 4.4,
			z,
			4.4,
			5.3,
			0,
			3.6 * n + h + (n === 2 ? q() * 1.6 : 0)
		]);
	}
	for (let z = 33; z < 74; z += 5.6) for (const l of [-1, 1]) for (let n = 0; n < 3; n++) {
		const x = (l > 0 ? 3.6 : 8.4) + n * 5;
		b.push([
			l > 0 ? x : -x - 5,
			z,
			5,
			5.4,
			0,
			3.5 + n * 2.6 + q() * 2.2
		]);
	}
	for (let k = 0; k < 64; k++) {
		const z = 78 + q() * 34;
		const x = -64 + q() * 128;
		if (x > -8 && x < 4) continue;
		b.push([
			x,
			z,
			4 + q() * 4,
			4,
			0,
			2.6 + q() * 3.4 + (z - 78) * .05
		]);
	}
	for (let k = 0; k < 40; k++) {
		const l = q() < .5 ? -1 : 1;
		b.push([
			l * (25 + q() * 26),
			-2 + q() * 76,
			5,
			5,
			0,
			4 + q() * 7
		]);
	}
	return b;
})();
const DADO = {
	x: 19,
	z: 142,
	s: 40,
	y: 1,
	a: 32
};
// src/ui/conto/diaviva.ts
const MENINO = {
	crianca: true,
	saia: .08,
	listras: 1,
	cabelo: "curto",
	faixa: true
};
const POVO = [
	{
		saia: .24,
		listras: 2,
		cabelo: "pano"
	},
	{
		saia: .1,
		listras: 1,
		cabelo: "curto"
	},
	{
		saia: .23,
		listras: 2,
		cabelo: "solto"
	},
	{
		saia: .12,
		listras: 2,
		cabelo: "curto"
	}
];
DADO.x, DADO.z;
// node_modules/react/cjs/react.production.js
/**
* @license React
* react.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element");
	var REACT_PORTAL_TYPE = Symbol.for("react.portal");
	var REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
	var REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode");
	var REACT_PROFILER_TYPE = Symbol.for("react.profiler");
	var REACT_CONSUMER_TYPE = Symbol.for("react.consumer");
	var REACT_CONTEXT_TYPE = Symbol.for("react.context");
	var REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref");
	var REACT_SUSPENSE_TYPE = Symbol.for("react.suspense");
	var REACT_MEMO_TYPE = Symbol.for("react.memo");
	var REACT_LAZY_TYPE = Symbol.for("react.lazy");
	var REACT_ACTIVITY_TYPE = Symbol.for("react.activity");
	var REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition");
	var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
	function getIteratorFn(maybeIterable) {
		if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
		maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
		return "function" === typeof maybeIterable ? maybeIterable : null;
	}
	var ReactNoopUpdateQueue = {
		isMounted: function() {
			return !1;
		},
		enqueueForceUpdate: function() {},
		enqueueReplaceState: function() {},
		enqueueSetState: function() {}
	};
	var assign = Object.assign;
	var emptyObject = {};
	function Component(props, context, updater) {
		this.props = props;
		this.context = context;
		this.refs = emptyObject;
		this.updater = updater || ReactNoopUpdateQueue;
	}
	Component.prototype.isReactComponent = {};
	Component.prototype.setState = function(partialState, callback) {
		if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
		this.updater.enqueueSetState(this, partialState, callback, "setState");
	};
	Component.prototype.forceUpdate = function(callback) {
		this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
	};
	function ComponentDummy() {}
	ComponentDummy.prototype = Component.prototype;
	function PureComponent(props, context, updater) {
		this.props = props;
		this.context = context;
		this.refs = emptyObject;
		this.updater = updater || ReactNoopUpdateQueue;
	}
	var pureComponentPrototype = PureComponent.prototype = new ComponentDummy();
	pureComponentPrototype.constructor = PureComponent;
	assign(pureComponentPrototype, Component.prototype);
	pureComponentPrototype.isPureReactComponent = !0;
	var isArrayImpl = Array.isArray;
	function noop() {}
	var ReactSharedInternals = {
		H: null,
		A: null,
		T: null,
		S: null
	};
	var hasOwnProperty = Object.prototype.hasOwnProperty;
	function ReactElement(type, key, props) {
		var refProp = props.ref;
		return {
			$$typeof: REACT_ELEMENT_TYPE,
			type,
			key,
			ref: void 0 !== refProp ? refProp : null,
			props
		};
	}
	function cloneAndReplaceKey(oldElement, newKey) {
		return ReactElement(oldElement.type, newKey, oldElement.props);
	}
	function isValidElement(object) {
		return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
	}
	function escape(key) {
		var escaperLookup = {
			"=": "=0",
			":": "=2"
		};
		return "$" + key.replace(/[=:]/g, function(match) {
			return escaperLookup[match];
		});
	}
	var userProvidedKeyEscapeRegex = /\/+/g;
	function getElementKey(element, index) {
		return "object" === typeof element && null !== element && null != element.key ? escape("" + element.key) : index.toString(36);
	}
	function resolveThenable(thenable) {
		switch (thenable.status) {
			case "fulfilled": return thenable.value;
			case "rejected": throw thenable.reason;
			default: switch ("string" === typeof thenable.status ? thenable.then(noop, noop) : (thenable.status = "pending", thenable.then(function(fulfilledValue) {
				"pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
			}, function(error) {
				"pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
			})), thenable.status) {
				case "fulfilled": return thenable.value;
				case "rejected": throw thenable.reason;
			}
		}
		throw thenable;
	}
	function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
		var type = typeof children;
		if ("undefined" === type || "boolean" === type) children = null;
		var invokeCallback = !1;
		if (null === children) invokeCallback = !0;
		else switch (type) {
			case "bigint":
			case "string":
			case "number":
				invokeCallback = !0;
				break;
			case "object": switch (children.$$typeof) {
				case REACT_ELEMENT_TYPE:
				case REACT_PORTAL_TYPE:
					invokeCallback = !0;
					break;
				case REACT_LAZY_TYPE: return invokeCallback = children._init, mapIntoArray(invokeCallback(children._payload), array, escapedPrefix, nameSoFar, callback);
			}
		}
		if (invokeCallback) return callback = callback(children), invokeCallback = "" === nameSoFar ? "." + getElementKey(children, 0) : nameSoFar, isArrayImpl(callback) ? (escapedPrefix = "", null != invokeCallback && (escapedPrefix = invokeCallback.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
			return c;
		})) : null != callback && (isValidElement(callback) && (callback = cloneAndReplaceKey(callback, escapedPrefix + (null == callback.key || children && children.key === callback.key ? "" : ("" + callback.key).replace(userProvidedKeyEscapeRegex, "$&/") + "/") + invokeCallback)), array.push(callback)), 1;
		invokeCallback = 0;
		var nextNamePrefix = "" === nameSoFar ? "." : nameSoFar + ":";
		if (isArrayImpl(children)) for (var i = 0; i < children.length; i++) nameSoFar = children[i], type = nextNamePrefix + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
		else if (i = getIteratorFn(children), "function" === typeof i) for (children = i.call(children), i = 0; !(nameSoFar = children.next()).done;) nameSoFar = nameSoFar.value, type = nextNamePrefix + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
		else if ("object" === type) {
			if ("function" === typeof children.then) return mapIntoArray(resolveThenable(children), array, escapedPrefix, nameSoFar, callback);
			array = String(children);
			throw Error("Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead.");
		}
		return invokeCallback;
	}
	function mapChildren(children, func, context) {
		if (null == children) return children;
		var result = [], count = 0;
		mapIntoArray(children, result, "", "", function(child) {
			return func.call(context, child, count++);
		});
		return result;
	}
	function lazyInitializer(payload) {
		if (-1 === payload._status) {
			var ctor = payload._result, thenable = ctor();
			thenable.then(function(moduleObject) {
				if (0 === payload._status || -1 === payload._status) payload._status = 1, payload._result = moduleObject, void 0 === thenable.status && (thenable.status = "fulfilled", thenable.value = moduleObject);
			}, function(error) {
				if (0 === payload._status || -1 === payload._status) payload._status = 2, payload._result = error, void 0 === thenable.status && (thenable.status = "rejected", thenable.reason = error);
			});
			-1 === payload._status && (payload._status = 0, payload._result = thenable);
		}
		if (1 === payload._status) return payload._result.default;
		throw payload._result;
	}
	var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
		if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
			var event = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
				error
			});
			if (!window.dispatchEvent(event)) return;
		} else if ("object" === typeof process && "function" === typeof process.emit) {
			process.emit("uncaughtException", error);
			return;
		}
		console.error(error);
	};
	function startTransition(scope) {
		var prevTransition = ReactSharedInternals.T, currentTransition = {};
		currentTransition.types = null !== prevTransition ? prevTransition.types : null;
		ReactSharedInternals.T = currentTransition;
		try {
			var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
			null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
			"object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && returnValue.then(noop, reportGlobalError);
		} catch (error) {
			reportGlobalError(error);
		} finally {
			null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
		}
	}
	function addTransitionType(type) {
		var transition = ReactSharedInternals.T;
		if (null !== transition) {
			var transitionTypes = transition.types;
			null === transitionTypes ? transition.types = [type] : -1 === transitionTypes.indexOf(type) && transitionTypes.push(type);
		} else startTransition(addTransitionType.bind(null, type));
	}
	var Children = {
		map: mapChildren,
		forEach: function(children, forEachFunc, forEachContext) {
			mapChildren(children, function() {
				forEachFunc.apply(this, arguments);
			}, forEachContext);
		},
		count: function(children) {
			var n = 0;
			mapChildren(children, function() {
				n++;
			});
			return n;
		},
		toArray: function(children) {
			return mapChildren(children, function(child) {
				return child;
			}) || [];
		},
		only: function(children) {
			if (!isValidElement(children)) throw Error("React.Children.only expected to receive a single React element child.");
			return children;
		}
	};
	exports.Activity = REACT_ACTIVITY_TYPE;
	exports.Children = Children;
	exports.Component = Component;
	exports.Fragment = REACT_FRAGMENT_TYPE;
	exports.Profiler = REACT_PROFILER_TYPE;
	exports.PureComponent = PureComponent;
	exports.StrictMode = REACT_STRICT_MODE_TYPE;
	exports.Suspense = REACT_SUSPENSE_TYPE;
	exports.ViewTransition = REACT_VIEW_TRANSITION_TYPE;
	exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
	exports.__COMPILER_RUNTIME = {
		__proto__: null,
		c: function(size) {
			return ReactSharedInternals.H.useMemoCache(size);
		}
	};
	exports.addTransitionType = addTransitionType;
	exports.cache = function(fn) {
		return function() {
			return fn.apply(null, arguments);
		};
	};
	exports.cacheSignal = function() {
		return null;
	};
	exports.cloneElement = function(element, config, children) {
		if (null === element || void 0 === element) throw Error("The argument must be a React element, but you passed " + element + ".");
		var props = assign({}, element.props), key = element.key;
		if (null != config) for (propName in void 0 !== config.key && (key = "" + config.key), config) !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
		var propName = arguments.length - 2;
		if (1 === propName) props.children = children;
		else if (1 < propName) {
			for (var childArray = Array(propName), i = 0; i < propName; i++) childArray[i] = arguments[i + 2];
			props.children = childArray;
		}
		return ReactElement(element.type, key, props);
	};
	exports.createContext = function(defaultValue) {
		defaultValue = {
			$$typeof: REACT_CONTEXT_TYPE,
			_currentValue: defaultValue,
			_currentValue2: defaultValue,
			_threadCount: 0,
			Provider: null,
			Consumer: null
		};
		defaultValue.Provider = defaultValue;
		defaultValue.Consumer = {
			$$typeof: REACT_CONSUMER_TYPE,
			_context: defaultValue
		};
		return defaultValue;
	};
	exports.createElement = function(type, config, children) {
		var propName, props = {}, key = null;
		if (null != config) for (propName in void 0 !== config.key && (key = "" + config.key), config) hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (props[propName] = config[propName]);
		var childrenLength = arguments.length - 2;
		if (1 === childrenLength) props.children = children;
		else if (1 < childrenLength) {
			for (var childArray = Array(childrenLength), i = 0; i < childrenLength; i++) childArray[i] = arguments[i + 2];
			props.children = childArray;
		}
		if (type && type.defaultProps) for (propName in childrenLength = type.defaultProps, childrenLength) void 0 === props[propName] && (props[propName] = childrenLength[propName]);
		return ReactElement(type, key, props);
	};
	exports.createRef = function() {
		return { current: null };
	};
	exports.forwardRef = function(render) {
		return {
			$$typeof: REACT_FORWARD_REF_TYPE,
			render
		};
	};
	exports.isValidElement = isValidElement;
	exports.lazy = function(ctor) {
		return {
			$$typeof: REACT_LAZY_TYPE,
			_payload: {
				_status: -1,
				_result: ctor
			},
			_init: lazyInitializer
		};
	};
	exports.memo = function(type, compare) {
		return {
			$$typeof: REACT_MEMO_TYPE,
			type,
			compare: void 0 === compare ? null : compare
		};
	};
	exports.startTransition = startTransition;
	exports.unstable_useCacheRefresh = function() {
		return ReactSharedInternals.H.useCacheRefresh();
	};
	exports.use = function(usable) {
		return ReactSharedInternals.H.use(usable);
	};
	exports.useActionState = function(action, initialState, permalink) {
		return ReactSharedInternals.H.useActionState(action, initialState, permalink);
	};
	exports.useCallback = function(callback, deps) {
		return ReactSharedInternals.H.useCallback(callback, deps);
	};
	exports.useContext = function(Context) {
		return ReactSharedInternals.H.useContext(Context);
	};
	exports.useDebugValue = function() {};
	exports.useDeferredValue = function(value, initialValue) {
		return ReactSharedInternals.H.useDeferredValue(value, initialValue);
	};
	exports.useEffect = function(create, deps) {
		return ReactSharedInternals.H.useEffect(create, deps);
	};
	exports.useEffectEvent = function(callback) {
		return ReactSharedInternals.H.useEffectEvent(callback);
	};
	exports.useId = function() {
		return ReactSharedInternals.H.useId();
	};
	exports.useImperativeHandle = function(ref, create, deps) {
		return ReactSharedInternals.H.useImperativeHandle(ref, create, deps);
	};
	exports.useInsertionEffect = function(create, deps) {
		return ReactSharedInternals.H.useInsertionEffect(create, deps);
	};
	exports.useLayoutEffect = function(create, deps) {
		return ReactSharedInternals.H.useLayoutEffect(create, deps);
	};
	exports.useMemo = function(create, deps) {
		return ReactSharedInternals.H.useMemo(create, deps);
	};
	exports.useOptimistic = function(passthrough, reducer) {
		return ReactSharedInternals.H.useOptimistic(passthrough, reducer);
	};
	exports.useReducer = function(reducer, initialArg, init) {
		return ReactSharedInternals.H.useReducer(reducer, initialArg, init);
	};
	exports.useRef = function(initialValue) {
		return ReactSharedInternals.H.useRef(initialValue);
	};
	exports.useState = function(initialState) {
		return ReactSharedInternals.H.useState(initialState);
	};
	exports.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
		return ReactSharedInternals.H.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
	};
	exports.useTransition = function() {
		return ReactSharedInternals.H.useTransition();
	};
	exports.version = "19.3.1";
}));
// node_modules/react/cjs/react.development.js
/**
* @license React
* react.development.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_development = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	"production" !== process.env.NODE_ENV && (function() {
		function defineDeprecationWarning(methodName, info) {
			Object.defineProperty(Component.prototype, methodName, { get: function() {
				console.warn("%s(...) is deprecated in plain JavaScript React classes. %s", info[0], info[1]);
			} });
		}
		function getIteratorFn(maybeIterable) {
			if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
			maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
			return "function" === typeof maybeIterable ? maybeIterable : null;
		}
		function warnNoop(publicInstance, callerName) {
			publicInstance = (publicInstance = publicInstance.constructor) && (publicInstance.displayName || publicInstance.name) || "ReactClass";
			var warningKey = publicInstance + "." + callerName;
			didWarnStateUpdateForUnmountedComponent[warningKey] || (console.error("Can't call %s on a component that is not yet mounted. This is a no-op, but it might indicate a bug in your application. Instead, assign to `this.state` directly or define a `state = {};` class property with the desired state in the %s component.", callerName, publicInstance), didWarnStateUpdateForUnmountedComponent[warningKey] = !0);
		}
		function Component(props, context, updater) {
			this.props = props;
			this.context = context;
			this.refs = emptyObject;
			this.updater = updater || ReactNoopUpdateQueue;
		}
		function ComponentDummy() {}
		function PureComponent(props, context, updater) {
			this.props = props;
			this.context = context;
			this.refs = emptyObject;
			this.updater = updater || ReactNoopUpdateQueue;
		}
		function noop() {}
		function testStringCoercion(value) {
			return "" + value;
		}
		function checkKeyStringCoercion(value) {
			try {
				testStringCoercion(value);
				var JSCompiler_inline_result = !1;
			} catch (e) {
				JSCompiler_inline_result = !0;
			}
			if (JSCompiler_inline_result) {
				JSCompiler_inline_result = console;
				var JSCompiler_temp_const = JSCompiler_inline_result.error;
				var JSCompiler_inline_result$jscomp$0 = "function" === typeof Symbol && Symbol.toStringTag && value[Symbol.toStringTag] || value.constructor.name || "Object";
				JSCompiler_temp_const.call(JSCompiler_inline_result, "The provided key is an unsupported type %s. This value must be coerced to a string before using it here.", JSCompiler_inline_result$jscomp$0);
				return testStringCoercion(value);
			}
		}
		function getComponentNameFromType(type) {
			if (null == type) return null;
			if ("function" === typeof type) return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
			if ("string" === typeof type) return type;
			switch (type) {
				case REACT_FRAGMENT_TYPE: return "Fragment";
				case REACT_PROFILER_TYPE: return "Profiler";
				case REACT_STRICT_MODE_TYPE: return "StrictMode";
				case REACT_SUSPENSE_TYPE: return "Suspense";
				case REACT_SUSPENSE_LIST_TYPE: return "SuspenseList";
				case REACT_ACTIVITY_TYPE: return "Activity";
				case REACT_VIEW_TRANSITION_TYPE: return "ViewTransition";
			}
			if ("object" === typeof type) switch ("number" === typeof type.tag && console.error("Received an unexpected object in getComponentNameFromType(). This is likely a bug in React. Please file an issue."), type.$$typeof) {
				case REACT_PORTAL_TYPE: return "Portal";
				case REACT_CONTEXT_TYPE: return type.displayName || "Context";
				case REACT_CONSUMER_TYPE: return (type._context.displayName || "Context") + ".Consumer";
				case REACT_FORWARD_REF_TYPE:
					var innerType = type.render;
					type = type.displayName;
					type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
					return type;
				case REACT_MEMO_TYPE: return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
				case REACT_LAZY_TYPE:
					innerType = type._payload;
					type = type._init;
					try {
						return getComponentNameFromType(type(innerType));
					} catch (x) {}
			}
			return null;
		}
		function getTaskName(type) {
			if (type === REACT_FRAGMENT_TYPE) return "<>";
			if ("object" === typeof type && null !== type && type.$$typeof === REACT_LAZY_TYPE) return "<...>";
			try {
				var name = getComponentNameFromType(type);
				return name ? "<" + name + ">" : "<...>";
			} catch (x) {
				return "<...>";
			}
		}
		function getOwner() {
			var dispatcher = ReactSharedInternals.A;
			return null === dispatcher ? null : dispatcher.getOwner();
		}
		function UnknownOwner() {
			return Error("react-stack-top-frame");
		}
		function hasValidKey(config) {
			if (hasOwnProperty.call(config, "key")) {
				var getter = Object.getOwnPropertyDescriptor(config, "key").get;
				if (getter && getter.isReactWarning) return !1;
			}
			return void 0 !== config.key;
		}
		function defineKeyPropWarningGetter(props, displayName) {
			function warnAboutAccessingKey() {
				specialPropKeyWarningShown || (specialPropKeyWarningShown = !0, console.error("%s: `key` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://react.dev/link/special-props)", displayName));
			}
			warnAboutAccessingKey.isReactWarning = !0;
			Object.defineProperty(props, "key", {
				get: warnAboutAccessingKey,
				configurable: !0
			});
		}
		function elementRefGetterWithDeprecationWarning() {
			var componentName = getComponentNameFromType(this.type);
			didWarnAboutElementRef[componentName] || (didWarnAboutElementRef[componentName] = !0, console.error("Accessing element.ref was removed in React 19. ref is now a regular prop. It will be removed from the JSX Element type in a future release."));
			componentName = this.props.ref;
			return void 0 !== componentName ? componentName : null;
		}
		function ReactElement(type, key, props, owner, debugStack, debugTask) {
			var refProp = props.ref;
			type = {
				$$typeof: REACT_ELEMENT_TYPE,
				type,
				key,
				props,
				_owner: owner
			};
			null !== (void 0 !== refProp ? refProp : null) ? Object.defineProperty(type, "ref", {
				enumerable: !1,
				get: elementRefGetterWithDeprecationWarning
			}) : Object.defineProperty(type, "ref", {
				enumerable: !1,
				value: null
			});
			type._store = {};
			Object.defineProperty(type._store, "validated", {
				configurable: !1,
				enumerable: !1,
				writable: !0,
				value: 0
			});
			Object.defineProperty(type, "_debugInfo", {
				configurable: !1,
				enumerable: !1,
				writable: !0,
				value: null
			});
			Object.defineProperty(type, "_debugStack", {
				configurable: !1,
				enumerable: !1,
				writable: !0,
				value: debugStack
			});
			Object.defineProperty(type, "_debugTask", {
				configurable: !1,
				enumerable: !1,
				writable: !0,
				value: debugTask
			});
			Object.freeze && (Object.freeze(type.props), Object.freeze(type));
			return type;
		}
		function cloneAndReplaceKey(oldElement, newKey) {
			newKey = ReactElement(oldElement.type, newKey, oldElement.props, oldElement._owner, oldElement._debugStack, oldElement._debugTask);
			oldElement._store && (newKey._store.validated = oldElement._store.validated);
			return newKey;
		}
		function validateChildKeys(node) {
			isValidElement(node) ? node._store && (node._store.validated = 1) : "object" === typeof node && null !== node && node.$$typeof === REACT_LAZY_TYPE && ("fulfilled" === node._payload.status ? isValidElement(node._payload.value) && node._payload.value._store && (node._payload.value._store.validated = 1) : node._store && (node._store.validated = 1));
		}
		function isValidElement(object) {
			return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
		}
		function escape(key) {
			var escaperLookup = {
				"=": "=0",
				":": "=2"
			};
			return "$" + key.replace(/[=:]/g, function(match) {
				return escaperLookup[match];
			});
		}
		function getElementKey(element, index) {
			return "object" === typeof element && null !== element && null != element.key ? (checkKeyStringCoercion(element.key), escape("" + element.key)) : index.toString(36);
		}
		function resolveThenable(thenable) {
			switch (thenable.status) {
				case "fulfilled": return thenable.value;
				case "rejected": throw thenable.reason;
				default: switch ("string" === typeof thenable.status ? thenable.then(noop, noop) : (thenable.status = "pending", thenable.then(function(fulfilledValue) {
					"pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
				}, function(error) {
					"pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
				})), thenable.status) {
					case "fulfilled": return thenable.value;
					case "rejected": throw thenable.reason;
				}
			}
			throw thenable;
		}
		function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
			var type = typeof children;
			if ("undefined" === type || "boolean" === type) children = null;
			var invokeCallback = !1;
			if (null === children) invokeCallback = !0;
			else switch (type) {
				case "bigint":
				case "string":
				case "number":
					invokeCallback = !0;
					break;
				case "object": switch (children.$$typeof) {
					case REACT_ELEMENT_TYPE:
					case REACT_PORTAL_TYPE:
						invokeCallback = !0;
						break;
					case REACT_LAZY_TYPE: return invokeCallback = children._init, mapIntoArray(invokeCallback(children._payload), array, escapedPrefix, nameSoFar, callback);
				}
			}
			if (invokeCallback) {
				invokeCallback = children;
				callback = callback(invokeCallback);
				var childKey = "" === nameSoFar ? "." + getElementKey(invokeCallback, 0) : nameSoFar;
				isArrayImpl(callback) ? (escapedPrefix = "", null != childKey && (escapedPrefix = childKey.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
					return c;
				})) : null != callback && (isValidElement(callback) && (null != callback.key && (invokeCallback && invokeCallback.key === callback.key || checkKeyStringCoercion(callback.key)), escapedPrefix = cloneAndReplaceKey(callback, escapedPrefix + (null == callback.key || invokeCallback && invokeCallback.key === callback.key ? "" : ("" + callback.key).replace(userProvidedKeyEscapeRegex, "$&/") + "/") + childKey), "" !== nameSoFar && null != invokeCallback && isValidElement(invokeCallback) && null == invokeCallback.key && invokeCallback._store && !invokeCallback._store.validated && (escapedPrefix._store.validated = 2), callback = escapedPrefix), array.push(callback));
				return 1;
			}
			invokeCallback = 0;
			childKey = "" === nameSoFar ? "." : nameSoFar + ":";
			if (isArrayImpl(children)) for (var i = 0; i < children.length; i++) nameSoFar = children[i], type = childKey + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
			else if (i = getIteratorFn(children), "function" === typeof i) for (i === children.entries && (didWarnAboutMaps || console.warn("Using Maps as children is not supported. Use an array of keyed ReactElements instead."), didWarnAboutMaps = !0), children = i.call(children), i = 0; !(nameSoFar = children.next()).done;) nameSoFar = nameSoFar.value, type = childKey + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
			else if ("object" === type) {
				if ("function" === typeof children.then) return mapIntoArray(resolveThenable(children), array, escapedPrefix, nameSoFar, callback);
				array = String(children);
				throw Error("Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead.");
			}
			return invokeCallback;
		}
		function mapChildren(children, func, context) {
			if (null == children) return children;
			var result = [], count = 0;
			mapIntoArray(children, result, "", "", function(child) {
				return func.call(context, child, count++);
			});
			return result;
		}
		function lazyInitializer(payload) {
			if (-1 === payload._status) {
				var resolveDebugValue = null, rejectDebugValue = null, ioInfo = payload._ioInfo;
				null != ioInfo && (ioInfo.start = ioInfo.end = performance.now(), ioInfo.value = new Promise(function(resolve, reject) {
					resolveDebugValue = resolve;
					rejectDebugValue = reject;
				}));
				ioInfo = payload._result;
				var thenable = ioInfo();
				thenable.then(function(moduleObject) {
					if (0 === payload._status || -1 === payload._status) {
						payload._status = 1;
						payload._result = moduleObject;
						var _ioInfo = payload._ioInfo;
						if (null != _ioInfo) {
							_ioInfo.end = performance.now();
							var debugValue = null == moduleObject ? void 0 : moduleObject.default;
							resolveDebugValue(debugValue);
							_ioInfo.value.status = "fulfilled";
							_ioInfo.value.value = debugValue;
						}
						void 0 === thenable.status && (thenable.status = "fulfilled", thenable.value = moduleObject);
					}
				}, function(error) {
					if (0 === payload._status || -1 === payload._status) {
						payload._status = 2;
						payload._result = error;
						var _ioInfo2 = payload._ioInfo;
						null != _ioInfo2 && (_ioInfo2.end = performance.now(), _ioInfo2.value.then(noop, noop), rejectDebugValue(error), _ioInfo2.value.status = "rejected", _ioInfo2.value.reason = error);
						void 0 === thenable.status && (thenable.status = "rejected", thenable.reason = error);
					}
				});
				ioInfo = payload._ioInfo;
				if (null != ioInfo) {
					var displayName = thenable.displayName;
					"string" === typeof displayName && (ioInfo.name = displayName);
				}
				-1 === payload._status && (payload._status = 0, payload._result = thenable);
			}
			if (1 === payload._status) return ioInfo = payload._result, void 0 === ioInfo && console.error("lazy: Expected the result of a dynamic import() call. Instead received: %s\n\nYour code should look like: \n  const MyComponent = lazy(() => import('./MyComponent'))\n\nDid you accidentally put curly braces around the import?", ioInfo), "default" in ioInfo || console.error("lazy: Expected the result of a dynamic import() call. Instead received: %s\n\nYour code should look like: \n  const MyComponent = lazy(() => import('./MyComponent'))", ioInfo), ioInfo.default;
			throw payload._result;
		}
		function resolveDispatcher() {
			var dispatcher = ReactSharedInternals.H;
			null === dispatcher && console.error("Invalid hook call. Hooks can only be called inside of the body of a function component. This could happen for one of the following reasons:\n1. You might have mismatching versions of React and the renderer (such as React DOM)\n2. You might be breaking the Rules of Hooks\n3. You might have more than one copy of React in the same app\nSee https://react.dev/link/invalid-hook-call for tips about how to debug and fix this problem.");
			return dispatcher;
		}
		function releaseAsyncTransition() {
			ReactSharedInternals.asyncTransitions--;
		}
		function startTransition(scope) {
			var prevTransition = ReactSharedInternals.T, currentTransition = {};
			currentTransition.types = null !== prevTransition ? prevTransition.types : null;
			currentTransition._updatedFibers = /* @__PURE__ */ new Set();
			ReactSharedInternals.T = currentTransition;
			try {
				var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
				null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
				"object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && (ReactSharedInternals.asyncTransitions++, returnValue.then(releaseAsyncTransition, releaseAsyncTransition), returnValue.then(noop, reportGlobalError));
			} catch (error) {
				reportGlobalError(error);
			} finally {
				null === prevTransition && currentTransition._updatedFibers && (scope = currentTransition._updatedFibers.size, currentTransition._updatedFibers.clear(), 10 < scope && console.warn("Detected a large number of updates inside startTransition. If this is due to a subscription please re-write it to use React provided hooks. Otherwise concurrent mode guarantees are off the table.")), null !== prevTransition && null !== currentTransition.types && (null !== prevTransition.types && prevTransition.types !== currentTransition.types && console.error("We expected inner Transitions to have transferred the outer types set and that you cannot add to the outer Transition while inside the inner.This is a bug in React."), prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
			}
		}
		function addTransitionType(type) {
			var transition = ReactSharedInternals.T;
			if (null !== transition) {
				var transitionTypes = transition.types;
				null === transitionTypes ? transition.types = [type] : -1 === transitionTypes.indexOf(type) && transitionTypes.push(type);
			} else 0 === ReactSharedInternals.asyncTransitions && console.error("addTransitionType can only be called inside a `startTransition()` callback. It must be associated with a specific Transition."), startTransition(addTransitionType.bind(null, type));
		}
		function enqueueTask(task) {
			if (null === enqueueTaskImpl) try {
				var requireString = ("require" + Math.random()).slice(0, 7);
				enqueueTaskImpl = (module && module[requireString]).call(module, "timers").setImmediate;
			} catch (_err) {
				enqueueTaskImpl = function(callback) {
					!1 === didWarnAboutMessageChannel && (didWarnAboutMessageChannel = !0, "undefined" === typeof MessageChannel && console.error("This browser does not have a MessageChannel implementation, so enqueuing tasks via await act(async () => ...) will fail. Please file an issue at https://github.com/facebook/react/issues if you encounter this warning."));
					var channel = new MessageChannel();
					channel.port1.onmessage = callback;
					channel.port2.postMessage(void 0);
				};
			}
			return enqueueTaskImpl(task);
		}
		function aggregateErrors(errors) {
			return 1 < errors.length && "function" === typeof AggregateError ? new AggregateError(errors) : errors[0];
		}
		function popActScope(prevActQueue, prevActScopeDepth) {
			prevActScopeDepth !== actScopeDepth - 1 && console.error("You seem to have overlapping act() calls, this is not supported. Be sure to await previous act() calls before making a new one. ");
			actScopeDepth = prevActScopeDepth;
		}
		function recursivelyFlushAsyncActWork(returnValue, resolve, reject) {
			var queue = ReactSharedInternals.actQueue;
			if (null !== queue) if (0 !== queue.length) try {
				flushActQueue(queue);
				enqueueTask(function() {
					return recursivelyFlushAsyncActWork(returnValue, resolve, reject);
				});
				return;
			} catch (error) {
				ReactSharedInternals.thrownErrors.push(error);
			}
			else ReactSharedInternals.actQueue = null;
			0 < ReactSharedInternals.thrownErrors.length ? (queue = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, reject(queue)) : resolve(returnValue);
		}
		function flushActQueue(queue) {
			if (!isFlushing) {
				isFlushing = !0;
				var i = 0;
				try {
					for (; i < queue.length; i++) {
						var callback = queue[i];
						do {
							ReactSharedInternals.didUsePromise = !1;
							var continuation = callback(!1);
							if (null !== continuation) {
								if (ReactSharedInternals.didUsePromise) {
									queue[i] = callback;
									queue.splice(0, i);
									return;
								}
								callback = continuation;
							} else break;
						} while (1);
					}
					queue.length = 0;
				} catch (error) {
					queue.splice(0, i + 1), ReactSharedInternals.thrownErrors.push(error);
				} finally {
					isFlushing = !1;
				}
			}
		}
		"undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ && "function" === typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart && __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart(Error());
		var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = Symbol.for("react.profiler"), REACT_CONSUMER_TYPE = Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = Symbol.for("react.suspense"), REACT_SUSPENSE_LIST_TYPE = Symbol.for("react.suspense_list"), REACT_MEMO_TYPE = Symbol.for("react.memo"), REACT_LAZY_TYPE = Symbol.for("react.lazy"), REACT_ACTIVITY_TYPE = Symbol.for("react.activity"), REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition"), MAYBE_ITERATOR_SYMBOL = Symbol.iterator, didWarnStateUpdateForUnmountedComponent = {}, ReactNoopUpdateQueue = {
			isMounted: function() {
				return !1;
			},
			enqueueForceUpdate: function(publicInstance) {
				warnNoop(publicInstance, "forceUpdate");
			},
			enqueueReplaceState: function(publicInstance) {
				warnNoop(publicInstance, "replaceState");
			},
			enqueueSetState: function(publicInstance) {
				warnNoop(publicInstance, "setState");
			}
		}, assign = Object.assign, emptyObject = {};
		Object.freeze(emptyObject);
		Component.prototype.isReactComponent = {};
		Component.prototype.setState = function(partialState, callback) {
			if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
			this.updater.enqueueSetState(this, partialState, callback, "setState");
		};
		Component.prototype.forceUpdate = function(callback) {
			this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
		};
		var deprecatedAPIs = {
			isMounted: ["isMounted", "Instead, make sure to clean up subscriptions and pending requests in componentWillUnmount to prevent memory leaks."],
			replaceState: ["replaceState", "Refactor your code to use setState instead (see https://github.com/facebook/react/issues/3236)."]
		};
		for (fnName in deprecatedAPIs) deprecatedAPIs.hasOwnProperty(fnName) && defineDeprecationWarning(fnName, deprecatedAPIs[fnName]);
		ComponentDummy.prototype = Component.prototype;
		deprecatedAPIs = PureComponent.prototype = new ComponentDummy();
		deprecatedAPIs.constructor = PureComponent;
		assign(deprecatedAPIs, Component.prototype);
		deprecatedAPIs.isPureReactComponent = !0;
		var isArrayImpl = Array.isArray, REACT_CLIENT_REFERENCE = Symbol.for("react.client.reference"), ReactSharedInternals = {
			H: null,
			A: null,
			T: null,
			S: null,
			actQueue: null,
			asyncTransitions: 0,
			isBatchingLegacy: !1,
			didScheduleLegacyUpdate: !1,
			didUsePromise: !1,
			thrownErrors: [],
			getCurrentStack: null,
			recentlyCreatedOwnerStacks: 0
		}, hasOwnProperty = Object.prototype.hasOwnProperty, createTask = console.createTask ? console.createTask : function() {
			return null;
		};
		deprecatedAPIs = { react_stack_bottom_frame: function(callStackForError) {
			return callStackForError();
		} };
		var specialPropKeyWarningShown, didWarnAboutOldJSXRuntime;
		var didWarnAboutElementRef = {};
		var unknownOwnerDebugStack = deprecatedAPIs.react_stack_bottom_frame.bind(deprecatedAPIs, UnknownOwner)();
		var unknownOwnerDebugTask = createTask(getTaskName(UnknownOwner));
		var didWarnAboutMaps = !1, userProvidedKeyEscapeRegex = /\/+/g, reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
			if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
				var event = new window.ErrorEvent("error", {
					bubbles: !0,
					cancelable: !0,
					message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
					error
				});
				if (!window.dispatchEvent(event)) return;
			} else if ("object" === typeof process && "function" === typeof process.emit) {
				process.emit("uncaughtException", error);
				return;
			}
			console.error(error);
		}, didWarnAboutMessageChannel = !1, enqueueTaskImpl = null, actScopeDepth = 0, didWarnNoAwaitAct = !1, isFlushing = !1, queueSeveralMicrotasks = "function" === typeof queueMicrotask ? function(callback) {
			queueMicrotask(function() {
				return queueMicrotask(callback);
			});
		} : enqueueTask;
		deprecatedAPIs = Object.freeze({
			__proto__: null,
			c: function(size) {
				return resolveDispatcher().useMemoCache(size);
			}
		});
		var fnName = {
			map: mapChildren,
			forEach: function(children, forEachFunc, forEachContext) {
				mapChildren(children, function() {
					forEachFunc.apply(this, arguments);
				}, forEachContext);
			},
			count: function(children) {
				var n = 0;
				mapChildren(children, function() {
					n++;
				});
				return n;
			},
			toArray: function(children) {
				return mapChildren(children, function(child) {
					return child;
				}) || [];
			},
			only: function(children) {
				if (!isValidElement(children)) throw Error("React.Children.only expected to receive a single React element child.");
				return children;
			}
		};
		exports.Activity = REACT_ACTIVITY_TYPE;
		exports.Children = fnName;
		exports.Component = Component;
		exports.Fragment = REACT_FRAGMENT_TYPE;
		exports.Profiler = REACT_PROFILER_TYPE;
		exports.PureComponent = PureComponent;
		exports.StrictMode = REACT_STRICT_MODE_TYPE;
		exports.Suspense = REACT_SUSPENSE_TYPE;
		exports.ViewTransition = REACT_VIEW_TRANSITION_TYPE;
		exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
		exports.__COMPILER_RUNTIME = deprecatedAPIs;
		exports.act = function(callback) {
			var prevActQueue = ReactSharedInternals.actQueue, prevActScopeDepth = actScopeDepth;
			actScopeDepth++;
			var queue = ReactSharedInternals.actQueue = null !== prevActQueue ? prevActQueue : [], didAwaitActCall = !1;
			try {
				var result = callback();
			} catch (error) {
				ReactSharedInternals.thrownErrors.push(error);
			}
			if (0 < ReactSharedInternals.thrownErrors.length) throw popActScope(prevActQueue, prevActScopeDepth), callback = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, callback;
			if (null !== result && "object" === typeof result && "function" === typeof result.then) {
				var thenable = result;
				queueSeveralMicrotasks(function() {
					didAwaitActCall || didWarnNoAwaitAct || (didWarnNoAwaitAct = !0, console.error("You called act(async () => ...) without await. This could lead to unexpected testing behaviour, interleaving multiple act calls and mixing their scopes. You should - await act(async () => ...);"));
				});
				return { then: function(resolve, reject) {
					didAwaitActCall = !0;
					thenable.then(function(returnValue) {
						popActScope(prevActQueue, prevActScopeDepth);
						if (0 === prevActScopeDepth) {
							try {
								flushActQueue(queue), enqueueTask(function() {
									return recursivelyFlushAsyncActWork(returnValue, resolve, reject);
								});
							} catch (error$0) {
								ReactSharedInternals.thrownErrors.push(error$0);
							}
							if (0 < ReactSharedInternals.thrownErrors.length) {
								var _thrownError = aggregateErrors(ReactSharedInternals.thrownErrors);
								ReactSharedInternals.thrownErrors.length = 0;
								reject(_thrownError);
							}
						} else resolve(returnValue);
					}, function(error) {
						popActScope(prevActQueue, prevActScopeDepth);
						0 < ReactSharedInternals.thrownErrors.length ? (error = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, reject(error)) : reject(error);
					});
				} };
			}
			var returnValue$jscomp$0 = result;
			popActScope(prevActQueue, prevActScopeDepth);
			0 === prevActScopeDepth && (flushActQueue(queue), 0 !== queue.length && queueSeveralMicrotasks(function() {
				didAwaitActCall || didWarnNoAwaitAct || (didWarnNoAwaitAct = !0, console.error("A component suspended inside an `act` scope, but the `act` call was not awaited. When testing React components that depend on asynchronous data, you must await the result:\n\nawait act(() => ...)"));
			}), ReactSharedInternals.actQueue = null);
			if (0 < ReactSharedInternals.thrownErrors.length) throw callback = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, callback;
			return { then: function(resolve, reject) {
				didAwaitActCall = !0;
				0 === prevActScopeDepth ? (ReactSharedInternals.actQueue = queue, enqueueTask(function() {
					return recursivelyFlushAsyncActWork(returnValue$jscomp$0, resolve, reject);
				})) : resolve(returnValue$jscomp$0);
			} };
		};
		exports.addTransitionType = addTransitionType;
		exports.cache = function(fn) {
			return function() {
				return fn.apply(null, arguments);
			};
		};
		exports.cacheSignal = function() {
			return null;
		};
		exports.captureOwnerStack = function() {
			var getCurrentStack = ReactSharedInternals.getCurrentStack;
			return null === getCurrentStack ? null : getCurrentStack();
		};
		exports.cloneElement = function(element, config, children) {
			if (null === element || void 0 === element) throw Error("The argument must be a React element, but you passed " + element + ".");
			var props = assign({}, element.props), key = element.key, owner = element._owner;
			if (null != config) {
				var JSCompiler_inline_result;
				a: {
					if (hasOwnProperty.call(config, "ref") && (JSCompiler_inline_result = Object.getOwnPropertyDescriptor(config, "ref").get) && JSCompiler_inline_result.isReactWarning) {
						JSCompiler_inline_result = !1;
						break a;
					}
					JSCompiler_inline_result = void 0 !== config.ref;
				}
				JSCompiler_inline_result && (owner = getOwner());
				hasValidKey(config) && (checkKeyStringCoercion(config.key), key = "" + config.key);
				for (propName in config) !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
			}
			var propName = arguments.length - 2;
			if (1 === propName) props.children = children;
			else if (1 < propName) {
				JSCompiler_inline_result = Array(propName);
				for (var i = 0; i < propName; i++) JSCompiler_inline_result[i] = arguments[i + 2];
				props.children = JSCompiler_inline_result;
			}
			props = ReactElement(element.type, key, props, owner, element._debugStack, element._debugTask);
			for (key = 2; key < arguments.length; key++) validateChildKeys(arguments[key]);
			return props;
		};
		exports.createContext = function(defaultValue) {
			defaultValue = {
				$$typeof: REACT_CONTEXT_TYPE,
				_currentValue: defaultValue,
				_currentValue2: defaultValue,
				_threadCount: 0,
				Provider: null,
				Consumer: null
			};
			defaultValue.Provider = defaultValue;
			defaultValue.Consumer = {
				$$typeof: REACT_CONSUMER_TYPE,
				_context: defaultValue
			};
			defaultValue._currentRenderer = null;
			defaultValue._currentRenderer2 = null;
			return defaultValue;
		};
		exports.createElement = function(type, config, children) {
			for (var i = 2; i < arguments.length; i++) validateChildKeys(arguments[i]);
			var propName;
			i = {};
			var key = null;
			if (null != config) for (propName in didWarnAboutOldJSXRuntime || !("__self" in config) || "key" in config || (didWarnAboutOldJSXRuntime = !0, console.warn("Your app (or one of its dependencies) is using an outdated JSX transform. Update to the modern JSX transform for faster performance: https://react.dev/link/new-jsx-transform")), hasValidKey(config) && (checkKeyStringCoercion(config.key), key = "" + config.key), config) hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (i[propName] = config[propName]);
			var childrenLength = arguments.length - 2;
			if (1 === childrenLength) i.children = children;
			else if (1 < childrenLength) {
				for (var childArray = Array(childrenLength), _i = 0; _i < childrenLength; _i++) childArray[_i] = arguments[_i + 2];
				Object.freeze && Object.freeze(childArray);
				i.children = childArray;
			}
			if (type && type.defaultProps) for (propName in childrenLength = type.defaultProps, childrenLength) void 0 === i[propName] && (i[propName] = childrenLength[propName]);
			key && defineKeyPropWarningGetter(i, "function" === typeof type ? type.displayName || type.name || "Unknown" : type);
			(propName = 1e4 > ReactSharedInternals.recentlyCreatedOwnerStacks++) ? (childArray = Error.stackTraceLimit, Error.stackTraceLimit = 10, childrenLength = Error("react-stack-top-frame"), Error.stackTraceLimit = childArray) : childrenLength = unknownOwnerDebugStack;
			return ReactElement(type, key, i, getOwner(), childrenLength, propName ? createTask(getTaskName(type)) : unknownOwnerDebugTask);
		};
		exports.createRef = function() {
			var refObject = { current: null };
			Object.seal(refObject);
			return refObject;
		};
		exports.forwardRef = function(render) {
			null != render && render.$$typeof === REACT_MEMO_TYPE ? console.error("forwardRef requires a render function but received a `memo` component. Instead of forwardRef(memo(...)), use memo(forwardRef(...)).") : "function" !== typeof render ? console.error("forwardRef requires a render function but was given %s.", null === render ? "null" : typeof render) : 0 !== render.length && 2 !== render.length && console.error("forwardRef render functions accept exactly two parameters: props and ref. %s", 1 === render.length ? "Did you forget to use the ref parameter?" : "Any additional parameter will be undefined.");
			null != render && null != render.defaultProps && console.error("forwardRef render functions do not support defaultProps. Did you accidentally pass a React component?");
			var elementType = {
				$$typeof: REACT_FORWARD_REF_TYPE,
				render
			}, ownName;
			Object.defineProperty(elementType, "displayName", {
				enumerable: !1,
				configurable: !0,
				get: function() {
					return ownName;
				},
				set: function(name) {
					ownName = name;
					render.name || render.displayName || (Object.defineProperty(render, "name", { value: name }), render.displayName = name);
				}
			});
			return elementType;
		};
		exports.isValidElement = isValidElement;
		exports.lazy = function(ctor) {
			ctor = {
				_status: -1,
				_result: ctor
			};
			var lazyType = {
				$$typeof: REACT_LAZY_TYPE,
				_payload: ctor,
				_init: lazyInitializer
			}, ioInfo = {
				name: "lazy",
				start: -1,
				end: -1,
				value: null,
				owner: null,
				debugStack: Error("react-stack-top-frame"),
				debugTask: console.createTask ? console.createTask("lazy()") : null
			};
			ctor._ioInfo = ioInfo;
			lazyType._debugInfo = [{ awaited: ioInfo }];
			return lazyType;
		};
		exports.memo = function(type, compare) {
			type ?? console.error("memo: The first argument must be a component. Instead received: %s", null === type ? "null" : typeof type);
			compare = {
				$$typeof: REACT_MEMO_TYPE,
				type,
				compare: void 0 === compare ? null : compare
			};
			var ownName;
			Object.defineProperty(compare, "displayName", {
				enumerable: !1,
				configurable: !0,
				get: function() {
					return ownName;
				},
				set: function(name) {
					ownName = name;
					type.name || type.displayName || (Object.defineProperty(type, "name", { value: name }), type.displayName = name);
				}
			});
			return compare;
		};
		exports.startTransition = startTransition;
		exports.unstable_useCacheRefresh = function() {
			return resolveDispatcher().useCacheRefresh();
		};
		exports.use = function(usable) {
			return resolveDispatcher().use(usable);
		};
		exports.useActionState = function(action, initialState, permalink) {
			return resolveDispatcher().useActionState(action, initialState, permalink);
		};
		exports.useCallback = function(callback, deps) {
			return resolveDispatcher().useCallback(callback, deps);
		};
		exports.useContext = function(Context) {
			var dispatcher = resolveDispatcher();
			Context.$$typeof === REACT_CONSUMER_TYPE && console.error("Calling useContext(Context.Consumer) is not supported and will cause bugs. Did you mean to call useContext(Context) instead?");
			return dispatcher.useContext(Context);
		};
		exports.useDebugValue = function(value, formatterFn) {
			return resolveDispatcher().useDebugValue(value, formatterFn);
		};
		exports.useDeferredValue = function(value, initialValue) {
			return resolveDispatcher().useDeferredValue(value, initialValue);
		};
		exports.useEffect = function(create, deps) {
			create ?? console.warn("React Hook useEffect requires an effect callback. Did you forget to pass a callback to the hook?");
			return resolveDispatcher().useEffect(create, deps);
		};
		exports.useEffectEvent = function(callback) {
			return resolveDispatcher().useEffectEvent(callback);
		};
		exports.useId = function() {
			return resolveDispatcher().useId();
		};
		exports.useImperativeHandle = function(ref, create, deps) {
			return resolveDispatcher().useImperativeHandle(ref, create, deps);
		};
		exports.useInsertionEffect = function(create, deps) {
			create ?? console.warn("React Hook useInsertionEffect requires an effect callback. Did you forget to pass a callback to the hook?");
			return resolveDispatcher().useInsertionEffect(create, deps);
		};
		exports.useLayoutEffect = function(create, deps) {
			create ?? console.warn("React Hook useLayoutEffect requires an effect callback. Did you forget to pass a callback to the hook?");
			return resolveDispatcher().useLayoutEffect(create, deps);
		};
		exports.useMemo = function(create, deps) {
			return resolveDispatcher().useMemo(create, deps);
		};
		exports.useOptimistic = function(passthrough, reducer) {
			return resolveDispatcher().useOptimistic(passthrough, reducer);
		};
		exports.useReducer = function(reducer, initialArg, init) {
			return resolveDispatcher().useReducer(reducer, initialArg, init);
		};
		exports.useRef = function(initialValue) {
			return resolveDispatcher().useRef(initialValue);
		};
		exports.useState = function(initialState) {
			return resolveDispatcher().useState(initialState);
		};
		exports.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
			return resolveDispatcher().useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
		};
		exports.useTransition = function() {
			return resolveDispatcher().useTransition();
		};
		exports.version = "19.3.1";
		"undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ && "function" === typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop && __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop(Error());
	})();
}));
(/* @__PURE__ */ __commonJSMin(((exports, module) => {
	if (process.env.NODE_ENV === "production") module.exports = require_react_production();
	else module.exports = require_react_development();
})))();
function createStore(initial) {
	let state = initial;
	const subs = /* @__PURE__ */ new Set();
	return {
		get: () => state,
		set(next) {
			const v = typeof next === "function" ? next(state) : next;
			if (Object.is(v, state)) return;
			state = v;
			subs.forEach((f) => f());
		},
		subscribe(fn) {
			subs.add(fn);
			return () => {
				subs.delete(fn);
			};
		}
	};
}
// src/story/bootguard.ts
const K = "mdd-bootguard";
const Q = typeof location !== "undefined" ? new URLSearchParams(location.search) : new URLSearchParams();
const TEST = [
	"lab",
	"vitrine",
	"bench",
	"admin",
	"ir"
].some((k) => Q.has(k)) || Q.get("seguro") === "0";
let fails = 0;
if (!TEST) try {
	const j = JSON.parse(localStorage.getItem(K) ?? "null");
	if (j && typeof j.t === "number" && Date.now() - j.t < 18e5) fails = (j.n ?? 0) + 1;
	localStorage.setItem(K, JSON.stringify({
		n: fails,
		t: Date.now()
	}));
} catch {}
let done = TEST;
const bootGuard = {
	safe: Q.get("seguro") === "1" || fails >= 1,
	fails,
	ok() {
		if (done) return;
		done = true;
		try {
			localStorage.removeItem(K);
		} catch {}
	}
};
function guessLang() {
	const l = (typeof navigator !== "undefined" ? navigator.language || "pt" : "pt").toLowerCase();
	if (l.startsWith("pt")) return "pt";
	if (l.startsWith("es")) return "es";
	return "en";
}
// src/story/config.ts
const KEY = "mdd-config-v1";
const DEFAULT_KEYS = {
	frente: "w",
	tras: "s",
	esquerda: "a",
	direita: "d",
	correr: "shift",
	agir: "e",
	posicionar: "g",
	diario: "j",
	reiniciar: "r"
};
const COARSE_DEV = typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;
const DEFAULT_CONFIG = {
	volMaster: 8,
	volMusic: 6,
	volSfx: 8,
	quality: COARSE_DEV ? "media" : "alta",
	shadows: COARSE_DEV ? "baixas" : "altas",
	pixel: "medio",
	brightness: 0,
	fov: 95,
	fpsCap: 0,
	fullscreen: true,
	mouseSens: 5,
	touchSens: 5,
	invertY: false,
	vibration: true,
	padSens: 5,
	padInvertY: false,
	padVibration: true,
	keys: { ...DEFAULT_KEYS },
	uiSize: 100,
	textSpeed: "normal",
	reduceFlash: false,
	reduceMotion: false,
	highContrast: false,
	crosshair: true,
	glyphNotes: false,
	lang: guessLang(),
	langChosen: false,
	errReports: true,
	imageAuto: 1
};
function load() {
	try {
		const raw = localStorage.getItem(KEY);
		if (raw) {
			const j = JSON.parse(raw);
			if (!j.shadows && j.quality === "baixa") j.shadows = "desligadas";
			if (!j.shadows && j.quality === "media") j.shadows = "medias";
			if (COARSE_DEV && j.imageAuto !== 1) {
				if ((j.quality ?? "alta") === "alta" && (j.shadows ?? "medias") === "medias") {
					j.quality = "media";
					j.shadows = "baixas";
				}
				j.imageAuto = 1;
				try {
					localStorage.setItem(KEY, JSON.stringify({ ...j }));
				} catch {}
			}
			return {
				...DEFAULT_CONFIG,
				...j,
				keys: {
					...DEFAULT_KEYS,
					...j.keys ?? {}
				}
			};
		}
		const a = Number(localStorage.getItem("mdd-audio"));
		if (a === 1) return {
			...DEFAULT_CONFIG,
			volMusic: 0
		};
		if (a === 2) return {
			...DEFAULT_CONFIG,
			volMaster: 0
		};
	} catch {}
	return {
		...DEFAULT_CONFIG,
		keys: { ...DEFAULT_KEYS }
	};
}
const firstConfig = (c) => bootGuard.safe ? {
	...c,
	quality: "baixa",
	shadows: "desligadas"
} : c;
const configStore = createStore(firstConfig(load()));
const BENCH = typeof location !== "undefined" && new URLSearchParams(location.search).has("bench");
configStore.subscribe(() => {
	if (BENCH || bootGuard.safe) return;
	try {
		localStorage.setItem(KEY, JSON.stringify(configStore.get()));
	} catch {}
});
({ ...MENINO });
// src/ui/conto/noitefeita2.ts
const G$1 = Math.PI / 180;
-Math.cos(DADO.a * G$1), -Math.sin(DADO.a * G$1);
Math.sin(DADO.a * G$1), -Math.cos(DADO.a * G$1);
POVO[2], POVO[1], POVO[0], POVO[3], { ...POVO[2] }, POVO[1], POVO[0], POVO[3];
// src/ui/conto/baldes.ts
const G = Math.PI / 180;
const DA_MANTA = {
	saia: .1,
	listras: 1,
	cabelo: "curto",
	manta: true,
	cheio: .4
};
const DA_TRANCA = {
	saia: .25,
	listras: 2,
	cabelo: "tranca",
	cheio: .56
};
const A_CRIANCA = {
	crianca: true,
	saia: .14,
	listras: 1,
	cabelo: "coque",
	coqueAlto: true,
	cheio: .66
};
const espelha = (i, x) => i.map((q) => "dot" in q ? {
	...q,
	dot: [
		2 * x - q.dot[0],
		q.dot[1],
		q.dot[2]
	]
} : "f" in q ? {
	...q,
	f: q.f.map(([a, b]) => [2 * x - a, b])
} : "p" in q ? {
	...q,
	p: q.p.map(([a, b]) => [2 * x - a, b])
} : q);
const passaro = (x, y, s, d, voa, b, t) => {
	const cb = 5 * Math.sin(t * 2.3) * (1 - voa);
	const inc = mix(-34, -6, voa) * G;
	const at = (p, q) => {
		const c = Math.cos(inc);
		const n = Math.sin(inc);
		return [x + d * (p * c - q * n) * s, y - .5 * s + (p * n + q * c) * s];
	};
	const corpo = [
		[.42, -.2],
		[.2, -.27],
		[-.2, -.17],
		[-.62, -.02],
		[-.98, .06],
		[-.96, .17],
		[-.5, .16],
		[-.05, .25],
		[.32, .17],
		[.47, 0]
	].map(([p, q]) => at(p, q));
	const cab = at(.5, -.2);
	const o = [];
	const f0 = chapa(corpo, 2);
	const asa = (l, k) => {
		const u = l ? b * .85 + .1 : b;
		const A = [
			at(.24, -.16),
			at(.02 + .1 * l, -.16 - .62 * u),
			at(-.22 + .15 * l, -.16 - 1.15 * u),
			at(-.42 + .15 * l, -.14 - .98 * u),
			at(-.46, -.12 - .66 * u),
			at(-.5, -.08 - .36 * u),
			at(-.34, 0)
		];
		const f = chapa(A, 1);
		return [
			{
				f: f(.35),
				k: 0
			},
			{
				f: f(0),
				k,
				t: l ? 1 : 3
			},
			{
				p: [...f(0), f(0)[0]],
				fino: true,
				t: 3
			},
			{
				p: [at(.1, -.2), at(-.3, -.14 - .7 * u)],
				apaga: true,
				fino: true
			}
		];
	};
	if (voa > .25) o.push(...asa(1, .5));
	if (voa < .75) for (const q of [-.02, .1]) o.push({
		p: [at(q, .18), [x + d * (q + .02) * s, y]],
		fino: s < 7,
		e: .06 * s
	});
	o.push({
		f: f0(.4),
		k: 0
	}, {
		f: f0(0),
		k: .95,
		t: 3
	});
	const c2 = [cab[0] + d * Math.sin(cb * G) * .1 * s, cab[1]];
	o.push({
		f: roda(c2[0], c2[1], .19 * s, 12),
		k: 1,
		t: 3
	}, {
		f: [
			[c2[0] + d * .14 * s, c2[1] - .08 * s],
			[c2[0] + d * .42 * s, c2[1] + .03 * s],
			[c2[0] + d * .13 * s, c2[1] + .08 * s]
		],
		k: 1,
		t: 1
	}, {
		f: roda(c2[0] + d * .07 * s, c2[1] - .04 * s, Math.max(.14, .04 * s), 6),
		k: 0
	});
	if (voa > .25) o.push(...asa(0, .95));
	else o.push({
		p: [
			at(.2, -.1),
			at(-.2, .08),
			at(-.72, .09)
		],
		c: true,
		apaga: true,
		e: .06 * s
	}, {
		p: [at(-.02, -.08), at(-.3, 0)],
		apaga: true,
		fino: true
	});
	return o;
};
POVO[2], POVO[1];
const CH9 = 41.5;
const TX9 = 63;
const CAM9 = (() => {
	const p = [
		[14.5, -26],
		[15.6, -19],
		[13.4, -12],
		[15.2, -5],
		[13.8, 2],
		[16, 9],
		[14.4, 16],
		[16.4, 23],
		[15, 30],
		[16.6, 35.6],
		[19, 38.4],
		[26, 39.4],
		[34, 39],
		[42, 39.9],
		[50, 39.5],
		[57, 40.4],
		[TX9, 41.2]
	];
	let x = TX9;
	for (let y = 44.5; y < 260; y += 3.1) {
		x += 2.6 * (hash(Math.round(y * 3), 5) - .5) + 1.1 * Math.sin(y * .085 + .6) - .03 * (x - 61);
		p.push([x, y]);
	}
	return p;
})();
CAM9.slice(0, 11).reduce((a, p, k) => a + (k ? Math.hypot(p[0] - CAM9[k - 1][0], p[1] - CAM9[k - 1][1]) : 0), 0);
CAM9.slice(0, 17).reduce((a, p, k) => a + (k ? Math.hypot(p[0] - CAM9[k - 1][0], p[1] - CAM9[k - 1][1]) : 0), 0);
(() => {
	const o = [];
	let y = CH9;
	const q = rnd(616);
	for (let k = 0; y < 232; k++) {
		o.push([
			y,
			k === 0 ? .3 : [
				.13,
				.26,
				.07,
				.2
			][k % 4],
			k < 6 ? 5 : 4,
			k
		]);
		y += k === 0 ? 7 : 8 + 9 * q();
	}
	return o;
})();
POVO[1], POVO[2], POVO[3], { ...POVO[1] };
const DT = 1 / 96;
const POR_QUADRO = 4;
const simula = (o) => {
	const F = [];
	const antes = o.antes ?? 1;
	const off = o.pecas.map((_, k) => o.pecas.slice(0, k).reduce((a, q) => a + q.n * 11, 0));
	const N = o.pecas.reduce((a, q) => a + q.n * 11, 0);
	const passos = Math.ceil((o.T + antes) / DT);
	const x = new Float32Array(N * 2);
	const v = new Float32Array(N * 2);
	let s = 0;
	let A0 = [];
	let A1 = [];
	let pf = [];
	let bx = /* @__PURE__ */ new Float32Array(0);
	const passo = () => {
		if (s === 0) {
			A1 = o.ancora(-antes);
			o.pecas.forEach((q, p) => {
				for (let i = 0; i < q.n; i++) for (let j = 0; j < 11; j++) {
					const k = (off[p] + i * 11 + j) * 2;
					const c = o.inicio ? o.inicio(p, i, j, A1[p][i]) : [A1[p][i][0], A1[p][i][1] + q.L[i] * j / 10];
					x[k] = v[k] = c[0];
					x[k + 1] = v[k + 1] = c[1];
				}
			});
		}
		const t = -antes + s * DT;
		if (s % POR_QUADRO === 0) {
			A0 = A1;
			A1 = o.ancora(t + POR_QUADRO * DT);
			pf = o.fora?.(t) ?? [];
			bx = new Float32Array(pf.length * 11);
		}
		const w = s % POR_QUADRO / POR_QUADRO;
		const A = A0.map((q, p) => q.map((c, i) => [mix(c[0], A1[p][i][0], w), mix(c[1], A1[p][i][1], w)]));
		const Y = o.chao(t);
		const tv = o.trava?.(t) ?? .982;
		const fm = o.forma?.(t) ?? 0;
		for (let k = 0; k < N * 2; k += 2) {
			const [a, b] = [x[k], x[k + 1]];
			x[k] += (a - v[k]) * tv + (o.sopra?.(t, a, b) ?? 0) * DT * DT;
			x[k + 1] += (b - v[k + 1]) * tv + 380 * DT * DT;
			v[k] = a;
			v[k + 1] = b;
		}
		if (fm > 0) o.pecas.forEach((q, p) => {
			const mx = A[p].reduce((a, b) => a + b[0], 0) / q.n;
			for (let i = 0; i < q.n; i++) for (let j = 1; j < 11; j++) {
				const k = (off[p] + i * 11 + j) * 2;
				const u = j / 10;
				x[k] += (mx + (A[p][i][0] - mx) * mix(1, q.roda ?? 1, u) - x[k]) * fm;
				x[k + 1] += (Math.min(Y, A[p][i][1] + q.L[i] * u) - x[k + 1]) * fm;
			}
		});
		pf.forEach((f, n) => {
			for (let j = 1; j < 11; j++) bx[n * 11 + j] = f.x(x[(off[f.p] + f.i * 11 + j) * 2 + 1]);
		});
		for (let it = 0; it < 9; it++) o.pecas.forEach((q, p) => {
			for (let i = 0; i < q.n; i++) {
				const k0 = (off[p] + i * 11) * 2;
				x[k0] = A[p][i][0];
				x[k0 + 1] = A[p][i][1];
				const l = q.L[i] / 10;
				for (let j = 1; j < 11; j++) {
					const k = k0 + j * 2;
					const dx = x[k] - x[k - 2];
					const dy = x[k + 1] - x[k - 1];
					const d = Math.hypot(dx, dy) || 1e-6;
					if (d > l || d < l * .55) {
						const c = (d - (d > l ? l : l * .55)) / d * (j === 1 ? 1 : .5);
						if (j > 1) {
							x[k - 2] += dx * c;
							x[k - 1] += dy * c;
						}
						x[k] -= dx * c;
						x[k + 1] -= dy * c;
					}
					if (i + 1 < q.n) {
						const m = k + 22;
						const u = j / 10;
						const dA = A[p][i + 1][0] - A[p][i][0];
						const r = q.roda ? dA * mix(1, q.roda, u) : mix(Math.abs(dA), q.barra, Math.pow(u, .7));
						const f = (x[m] - x[k] - r) * .09;
						x[k] += f;
						x[m] -= f;
						const g = (x[m + 1] - x[k + 1]) * .04;
						x[k + 1] += g;
						x[m + 1] -= g;
					}
					if (x[k + 1] > Y) {
						x[k + 1] = Y;
						x[k] = mix(x[k], v[k], .35);
					}
				}
			}
			for (let n = 0; n < pf.length; n++) if (pf[n].p === p) for (let j = 1; j < 11; j++) {
				const k = (off[p] + pf[n].i * 11 + j) * 2;
				const b = bx[n * 11 + j];
				if ((x[k] - b) * pf[n].lado < 0) x[k] = b;
			}
		});
		if (s % POR_QUADRO === 0) F.push(x.slice());
		s++;
	};
	const f = (t) => {
		const q = cl((t + antes) / (DT * POR_QUADRO), 0, Math.floor(passos / POR_QUADRO) - .001);
		while (F.length < Math.floor(q) + 2) passo();
		const a = F[Math.floor(q)];
		const b = F[Math.floor(q) + 1];
		const u = q % 1;
		return o.pecas.map((c, p) => Array.from({ length: c.n }, (_, i) => Array.from({ length: 11 }, (_, j) => {
			const k = (off[p] + i * 11 + j) * 2;
			return [mix(a[k], b[k], u), mix(a[k + 1], b[k + 1], u)];
		})));
	};
	return Object.assign(f, { adianta: (ms) => {
		const t0 = performance.now();
		while (s <= passos && performance.now() - t0 < ms) passo();
		return s > passos;
	} });
};
const CARVAO = {
	k: .13,
	t: 4
};
const em$1 = (T, i, j) => {
	const a = cl(Math.floor(i), 0, T.length - 1);
	const b = Math.min(T.length - 1, a + 1);
	const c = cl(Math.floor(j), 0, 10);
	const d = Math.min(10, c + 1);
	const [u, v] = [cl(i - a), cl(j - c)];
	return [mix(mix(T[a][c][0], T[b][c][0], u), mix(T[a][d][0], T[b][d][0], u), v), mix(mix(T[a][c][1], T[b][c][1], u), mix(T[a][d][1], T[b][d][1], u), v)];
};
const beira$1 = (T) => {
	const n = T.length;
	const o = T.map((s) => s[0]);
	for (let j = 1; j < 11; j++) o.push(T[n - 1][j]);
	for (let i = n - 2; i >= 0; i--) {
		const a = T[i + 1][10];
		const b = T[i][10];
		const f = Math.min(.9, Math.hypot(a[0] - b[0], a[1] - b[1]) * .22);
		o.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (i % 2 ? f : -f)], b);
	}
	for (let j = 9; j > 0; j--) o.push(T[0][j]);
	return o;
};
const parteDoPano = (T, o = {}) => {
	const n = T.length;
	const E = o.e ?? .34;
	const d = [];
	const faixa = (i, a, b, k, t) => {
		const p = [];
		for (let j = a; j <= b; j++) p.push(em$1(T, i + .12, j));
		for (let j = b; j >= a; j--) p.push(em$1(T, i + .9, j));
		d.push({
			f: p,
			k,
			t
		});
	};
	if (!o.longe) {
		for (let i = 0; i < n - 1; i++) if (i % 2 === 0) faixa(i, 1, 9.98, .42, 4);
	}
	for (let i = 1; i < n - 1; i++) {
		const a = i % 2 ? 1.2 : 3.4;
		d.push({
			p: Array.from({ length: 9 }, (_, k) => em$1(T, i, mix(a, 9.5, k / 8))),
			c: true,
			fino: true,
			t: i % 2 ? 5 : 4
		});
	}
	if (!o.longe) {
		const y = 9.25;
		d.push({
			p: Array.from({ length: n * 3 - 2 }, (_, k) => em$1(T, k / 3, y)),
			c: true,
			fino: true,
			t: 0
		});
		for (let k = 0; k < (n - 1) * 2; k++) d.push({
			p: [em$1(T, k / 2 + .12, 9.67), em$1(T, k / 2 + .36, 9.67)],
			fino: true,
			t: 1
		});
		if (o.remendo) {
			const [i, j] = o.remendo;
			const q = [
				em$1(T, i, j),
				em$1(T, i + 1.35, j - .1),
				em$1(T, i + 1.45, j + 1.5),
				em$1(T, i + .05, j + 1.6)
			];
			d.push({
				f: q,
				k: .5,
				t: 5
			}, {
				p: [...q, q[0]],
				apaga: true,
				fino: true
			});
			for (let k = 0; k < 4; k++) for (const u of [
				.2,
				.5,
				.8
			]) {
				const a = q[k];
				const b = q[(k + 1) % 4];
				const c = [mix(a[0], b[0], u), mix(a[1], b[1], u)];
				const m = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2];
				d.push({
					p: [[mix(c[0], m[0], .22), mix(c[1], m[1], .22)], [mix(c[0], m[0], -.2), mix(c[1], m[1], -.2)]],
					fino: true,
					t: 2
				});
			}
		}
	}
	if (o.borda) {
		const i = o.borda > 0 ? n - 1 : 0;
		d.push({
			p: T[i].slice(1).map((p) => [p[0] - o.borda * E * .6, p[1]]),
			c: true,
			e: E,
			t: 1
		});
	}
	return {
		fs: [chapa(beira$1(T), 1)],
		k: CARVAO.k,
		t: CARVAO.t,
		dep: d,
		mudo: true
	};
};
const gola = (g) => {
	const Y = g.yaw * Math.PI / 180;
	const I = (g.inc ?? 0) * Math.PI / 180;
	const d = g.falta ?? .22;
	const so = g.solto ?? 0;
	const p = [];
	const z = [];
	for (let i = 0; i < 19; i++) {
		const s = i / 18 * 2 - 1;
		const f = Math.PI + s * (Math.PI - d);
		const ax = g.rx * Math.sin(f) * Math.cos(Y) + g.rz * Math.cos(f) * Math.sin(Y);
		const az = g.rz * Math.cos(f) * Math.cos(Y) - g.rx * Math.sin(f) * Math.sin(Y);
		const ay = -(g.nuca ?? .2) * g.rx * (1 - Math.abs(Math.sin(f)));
		const bx = -s * (g.larg ?? g.rx);
		const by = .16 * (g.larg ?? 0) * (1 - s * s);
		p.push([mix(g.x + ax * Math.cos(I) - ay * Math.sin(I), (g.sx ?? g.x) + bx, so), mix(g.y + ax * Math.sin(I) + ay * Math.cos(I), (g.sy ?? g.y) + by, so)]);
		z.push(az);
	}
	return {
		p,
		z
	};
};
const abasDoManto = (T, z, o = {}) => {
	if (o.tudo) return {
		tras: [],
		frente: [parteDoPano(T, { remendo: o.remendo ? [13, 5.4] : void 0 })]
	};
	const r = {
		tras: [],
		frente: []
	};
	let a = 0;
	while (a < T.length) {
		let b = a;
		while (b + 1 < T.length && z[b + 1] >= 0 === z[a] >= 0) b++;
		const cima = z[a] >= 0;
		const i0 = Math.max(0, a - (cima ? 1 : 0));
		const i1 = Math.min(T.length - 1, b + (cima ? 1 : 0));
		if (i1 > i0) {
			const L = T.slice(i0, i1 + 1);
			const m = 13 - i0;
			const pt = parteDoPano(L, {
				remendo: cima && o.remendo && m >= 0 && m < L.length - 2 ? [m, 5.4] : void 0,
				longe: !cima
			});
			if (cima) r.frente.push(pt);
			else r.tras.push({
				...pt,
				k: .05
			});
		}
		a = b + 1;
	}
	return r;
};
const cabecao = (g, R) => {
	const Y = g.yaw * Math.PI / 180;
	const I = (g.inc ?? 0) * Math.PI / 180;
	const w = Math.hypot(g.rx * Math.cos(Y), g.rz * Math.sin(Y));
	const at = (a, b) => [g.x + a * Math.cos(I) - b * Math.sin(I), g.y + a * Math.sin(I) + b * Math.cos(I)];
	return {
		fs: [chapa([
			at(-.3 * w, -.62 * R),
			at(-.78 * w, -.22 * R),
			at(-1.03 * w, .35 * R),
			at(-1.04 * w, 1.1 * R),
			at(0, mix(.35, 1.5, Math.abs(Math.sin(Y))) * R),
			at(1.04 * w, 1.1 * R),
			at(1.03 * w, .35 * R),
			at(.78 * w, -.22 * R),
			at(.3 * w, -.62 * R)
		], 2)],
		k: CARVAO.k,
		t: CARVAO.t,
		mudo: true
	};
};
const capuz = (x, y, R, o) => {
	const s = Math.sin(o.yaw * Math.PI / 180);
	const c = Math.cos(o.yaw * Math.PI / 180);
	const a = o.ang ?? 0;
	const W = o.largo ?? 1;
	const at = (p, q) => {
		const m = p * R * W;
		const n = q * R;
		const g = a * Math.PI / 180;
		return [x + m * Math.cos(g) - n * Math.sin(g), y + m * Math.sin(g) + n * Math.cos(g)];
	};
	const b = -s * .24;
	const fora = [
		[.1 + b, -1.42],
		[.72 + b * .8, -1.2],
		[1.08 + b * .7, -.62],
		[1.14 + b * .5, .1],
		[1.06 + b * .3, .82],
		[1.32, 1.42],
		[1.62, 1.86],
		[0, 2.3],
		[-1.62, 1.86],
		[-1.32, 1.42],
		[-1.06 + b * .3, .82],
		[-1.14 + b * .5, .1],
		[-1.08 + b * .7, -.62],
		[-.72 + b * .8, -1.2],
		[-.1 + b, -1.42]
	].map(([p, q]) => at(p, q));
	const d = [];
	const ps = [{
		fs: [chapa(fora, 2)],
		k: CARVAO.k,
		t: CARVAO.t,
		dep: d,
		mudo: true
	}];
	for (const [p, q, r] of [
		[
			-.9,
			-.5,
			.35
		],
		[
			-.5,
			-1,
			.7
		],
		[
			.5,
			-1,
			.7
		],
		[
			.9,
			-.5,
			.35
		]
	]) d.push({
		p: [
			at(p + b, q),
			at(p * .92 + b * 1.4, q + .55),
			at(p * 1.02 + b, q + 1.1 + r)
		],
		c: true,
		fino: true,
		t: 5
	});
	for (const m of [-1, 1]) d.push({
		p: [
			at(m * .95, 1.05),
			at(m * .5, 1.6),
			at(0, 1.82)
		],
		c: true,
		fino: true,
		t: 5
	});
	if (c > -.45) {
		const mx = s * .74;
		const lw = .72 * Math.max(.2, .28 + .72 * c);
		const oval = Array.from({ length: 21 }, (_, k) => {
			const g = k / 20 * Math.PI * 2;
			const f = Math.cos(g);
			return [mx + Math.sin(g) * lw * (f < 0 ? .86 : 1) + s * .1 * f, .06 - f * (f > 0 ? 1.12 : 1.02)];
		});
		const dentro = oval.map(([p, q]) => at(p, q));
		d.push({
			f: oval.map(([p, q]) => at(mx + (p - mx) * 1.24, q * 1.12 + .02)),
			k: .62,
			t: 5
		}, {
			p: oval.map(([p, q]) => at(mx + (p - mx) * 1.24, q * 1.12 + .02)),
			c: true,
			fino: true,
			t: 1
		}, {
			f: dentro,
			k: 0
		}, {
			p: dentro,
			c: true,
			e: .09 * R,
			t: 2
		});
	}
	return ps;
};
const capuzCaido = (x, y, R, l, bal = 0, ang = 0) => {
	const f = Math.abs(l);
	const [ca, sa] = [Math.cos(ang * Math.PI / 180), Math.sin(ang * Math.PI / 180)];
	const at = (p, q) => {
		const a = p * R * (l < 0 ? -1 : 1);
		const b = q * R;
		return [x + a * ca - b * sa, y + a * sa + b * ca];
	};
	const saco = [
		[-.9 + .1 * f, -.75],
		[.7 - .5 * f, -.75],
		[1.25 - .7 * f, -.2],
		[1.3 - .8 * f, .6],
		[0, .9],
		[-1.35 - .35 * f, .95 + .5 * f + bal],
		[-1.45 - .5 * f, .1 + bal * .6]
	].map(([p, q]) => at(p, q));
	const gola = [
		[-1.25 - .1 * f, -.1],
		[-.85, -.32],
		[-.62 - .1 * f, .1],
		[.05 + .25 * f, .5],
		[.62 + .12 * f, .12],
		[.88, -.22],
		[1.25 - .1 * f, .05],
		[1.05, .72],
		[.3 + .2 * f, 1.12],
		[-.75, .95]
	].map(([p, q]) => at(p, q));
	return {
		tras: {
			fs: [chapa(saco, 2)],
			k: .3,
			t: 4,
			mudo: true,
			dep: [{
				p: [
					at(-1.2 - .3 * f, .1),
					at(-.95 - .3 * f, .55 + bal),
					at(-.5, .75)
				],
				c: true,
				fino: true,
				t: 5
			}]
		},
		frente: {
			fs: [chapa(gola, 2)],
			k: .3,
			t: 4,
			mudo: true,
			dep: [{
				p: [
					at(-1.02, .18),
					at(-.4, .66),
					at(.15 + .2 * f, .84),
					at(.7, .55),
					at(1, .2)
				],
				c: true,
				fino: true,
				t: 0
			}, {
				p: [
					at(-.85, .5),
					at(-.2, .92),
					at(.4, .95)
				],
				c: true,
				fino: true,
				t: 5
			}]
		}
	};
};
const pedacos = (x, y, h, p, r) => {
	let c = null;
	figura(x, y, h, p, {
		...r,
		coleta: (q) => c = q
	});
	return c;
};
const estica = (c, x0, k) => {
	const fx = (p) => [x0 + (p[0] - x0) * k, ...p.slice(1)];
	const P = (p) => fx(p);
	const it = (i) => "f" in i ? {
		...i,
		f: i.f.map(fx)
	} : "p" in i ? {
		...i,
		p: i.p.map(fx)
	} : i;
	return {
		...c,
		ps: c.ps.map((q) => ({
			...q,
			fs: q.fs.map((f) => (d) => f(d).map(fx)),
			dep: q.dep?.map(it),
			nos: q.nos?.map(fx)
		})),
		cab: P(c.cab),
		pesc: P(c.pesc),
		oE: P(c.oE),
		oD: P(c.oD),
		bE: c.bE.map(P),
		bD: c.bD.map(P),
		pE: c.pE.map(P),
		pD: c.pD.map(P),
		quad: P(c.quad)
	};
};
const guarda = (f) => {
	let a = NaN;
	let b = NaN;
	let c = null;
	return (t) => {
		if (!c || t !== a || HORA.t !== b) {
			a = t;
			b = HORA.t;
			c = f(t);
		}
		return c;
	};
};
const maoDe = (c, la) => c.ps.filter((q) => q.la === la).slice(0, 1).map((q) => ({
	...q,
	fs: q.fs.slice(1),
	k: .86
}));
const semBracos = (c) => ({
	baixo: c.ps.slice(0, c.iPesc).filter((q) => !q.br),
	tronco: c.ps.slice(c.iPesc, c.iCab),
	cabeca: c.ps.slice(c.iCab, c.iFim)
});
const bloco = (ps, h, e = .0105, fio = .0045) => corpoSo(ps, e * h, e * h * .9, true, fio * h);
const ancas = (c) => ({
	fs: [...[c.pE, c.pD].map((p) => tubo([
		[...p[0], .054 * c.h],
		[...p[1], .044 * c.h],
		[
			mix(p[1][0], p[2][0], .3),
			mix(p[1][1], p[2][1], .3),
			.036 * c.h
		]
	])), tubo([[
		(c.oE[0] + c.oD[0]) / 2,
		(c.oE[1] + c.oD[1]) / 2 + .05 * c.h,
		.08 * c.h
	], [...c.quad, .084 * c.h]])],
	k: CARVAO.k,
	t: CARVAO.t,
	mudo: true
});
const lados$2 = (c, y, folga = 1) => {
	const h = c.h;
	let a = 1e9;
	let b = -1e9;
	const poe = (x, r) => {
		a = Math.min(a, x - r);
		b = Math.max(b, x + r);
	};
	const ln = (p, rs) => {
		for (let k = 0; k + 1 < p.length; k++) {
			const [m, n] = [p[k], p[k + 1]];
			if (m[1] <= y && y <= n[1] || n[1] <= y && y <= m[1]) {
				const u = Math.abs(n[1] - m[1]) < .001 ? .5 : (y - m[1]) / (n[1] - m[1]);
				poe(mix(m[0], n[0], u), mix(rs[k], rs[k + 1], u) * h);
				if (Math.abs(n[1] - m[1]) < .09 * h) {
					poe(m[0], rs[k] * h);
					poe(n[0], rs[k + 1] * h);
				}
			}
		}
	};
	const dob = cl((.42 * h - Math.abs(c.pE[2][1] - c.pE[0][1])) / (.2 * h));
	const q = .062 * folga * (1 + .65 * dob);
	ln(c.pE, [
		q,
		.05,
		.045
	]);
	ln(c.pD, [
		q,
		.05,
		.045
	]);
	const o = [(c.oE[0] + c.oD[0]) / 2, (c.oE[1] + c.oD[1]) / 2];
	ln([o, c.quad], [.1, .088]);
	if (a > b) {
		if (y < o[1]) poe(o[0], .1 * h);
		else for (const q of [c.pE[2], c.pD[2]]) poe(q[0], .05 * h);
	}
	return [a, b];
};
const porFora = (g, c) => {
	if ((g.solto ?? 0) > .35) return [];
	const Y = g.yaw * Math.PI / 180;
	const w = Math.hypot(g.rx * Math.cos(Y), g.rz * Math.sin(Y));
	const macio = (y) => {
		let [a, b, n] = [
			0,
			0,
			0
		];
		for (let k = -3; k <= 3; k++) {
			const p = 4 - Math.abs(k);
			const l = lados$2(c, y + k * .06 * c.h);
			a += l[0] * p;
			b += l[1] * p;
			n += p;
		}
		const l = lados$2(c, y);
		return [Math.min(a / n, l[0]), Math.max(b / n, l[1])];
	};
	const r = [];
	gola({
		...g,
		inc: 0,
		solto: 0
	}).p.forEach((q, i) => {
		const f = (q[0] - g.x) / w;
		if (Math.abs(f) > .3) r.push({
			p: 0,
			i,
			lado: Math.sign(f),
			x: (y) => {
				const [a, b] = macio(y);
				const m = (a + b) / 2;
				return m + (f > 0 ? b - m : a - m) * Math.min(1, Math.abs(f) * 1.03);
			}
		});
	});
	return r;
};
const manga = (cam, L, r, mao, o = {}) => {
	let q = [cam[0], ...cam.slice(1).flatMap((p, i) => [.36, .68].map((u) => [mix(cam[i][0], p[0], u), mix(cam[i][1], p[1], u)]).concat([[p[0], p[1]]]))];
	for (let k = 0; k < 3; k++) q = [
		q[0],
		...q.slice(0, -1).flatMap((p, i) => [[mix(p[0], q[i + 1][0], .25), mix(p[1], q[i + 1][1], .25)], [mix(p[0], q[i + 1][0], .75), mix(p[1], q[i + 1][1], .75)]]),
		q[q.length - 1]
	];
	const ac = [0];
	for (let i = 1; i < q.length; i++) ac.push(ac[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
	const S = Math.min(L, ac[ac.length - 1] * .97);
	const em = (d) => {
		let i = 1;
		while (i < ac.length - 1 && ac[i] < d) i++;
		const u = (d - ac[i - 1]) / (ac[i] - ac[i - 1] || 1);
		return [mix(q[i - 1][0], q[i][0], u), mix(q[i - 1][1], q[i][1], u)];
	};
	const n = 18;
	const A = [];
	const B = [];
	let u = [0, 1];
	for (let k = 0; k <= n; k++) {
		const f = k / n;
		const p = em(f * S);
		const e = .06 * S;
		const [a, b] = [em(Math.max(0, f * S - e)), em(Math.min(S, f * S + e))];
		const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
		u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
		const N = [-u[1], u[0]];
		const R = r * mix(o.r0 ?? 1.2, 1, suave(f * 2.2)) * (1 + .12 * suave((f - .7) / .3));
		const g = (o.peso ?? 0) * suave(f * 1.25);
		const bl = (o.bal ?? 0) * f * f;
		A.push([p[0] + N[0] * (R + g * Math.max(0, N[1])) + bl * Math.max(0, N[1]), p[1] + N[1] * (R + g * Math.max(0, N[1]))]);
		B.push([p[0] - N[0] * (R + g * Math.max(0, -N[1])) + bl * Math.max(0, -N[1]), p[1] - N[1] * (R + g * Math.max(0, -N[1]))]);
	}
	const [a, b] = [A[n], B[n]];
	const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
	const h = [(a[0] - b[0]) / 2, (a[1] - b[1]) / 2];
	const H = Math.hypot(h[0], h[1]);
	const f = .4 * H;
	const oval = (e, a0, a1, m = 18) => Array.from({ length: m + 1 }, (_, k) => {
		const g = mix(a0, a1, k / m);
		return [c[0] + h[0] * e * Math.cos(g) + u[0] * f * e * Math.sin(g), c[1] + h[1] * e * Math.cos(g) + u[1] * f * e * Math.sin(g)];
	});
	const T = Math.PI * 2;
	const E = r * .13;
	const d = o.longe ? [] : [{
		p: A.slice(5),
		c: true,
		e: E,
		t: 1
	}, {
		p: B.slice(5),
		c: true,
		e: E,
		t: 1
	}];
	for (const [k, m] of [[7, .5], [10, .62]]) d.push({
		p: [
			A[k],
			[mix(A[k][0], B[k][0], m * .6), mix(A[k][1], B[k][1], m * .6)],
			[mix(A[k + 2][0], B[k + 2][0], m), mix(A[k + 2][1], B[k + 2][1], m)]
		],
		c: true,
		fino: true,
		t: 5
	});
	const pano = {
		fs: [chapa([...A, ...B.reverse()], 0)],
		k: CARVAO.k,
		t: CARVAO.t,
		dep: d,
		mudo: true
	};
	const boca = {
		fs: [chapa(oval(1, 0, T).slice(0, -1), 0)],
		k: 0,
		mudo: true,
		dep: [{
			p: oval(.97, 0, T),
			c: true,
			e: E * 1.25,
			t: 1
		}]
	};
	if (!mao.length) return [pano, boca];
	const F = ac[ac.length - 1];
	const rp = o.pulso ?? r * .38;
	const ante = tubo([
		0,
		.35,
		.7,
		1
	].map((g) => [...em(mix(S * .98, F, g)), rp * mix(1.5, 1, g)]));
	const pele = [{
		...mao[0],
		fs: [ante, ...mao[0].fs]
	}, ...mao.slice(1)];
	const fundo = [...oval(.86, Math.PI, T, 12), ...oval(.86, 0, Math.PI, 12).map(([x, y]) => {
		const s = (x - c[0]) * u[0] + (y - c[1]) * u[1];
		return [x - u[0] * s * .72, y - u[1] * s * .72];
	})];
	const Hs = Math.min(H, (F - S * .98) * .62);
	const sb = Array.from({ length: 9 }, (_, k) => [
		k * .13,
		(k + 1) * .13,
		.86 * (1 - k / 9) ** 1.3
	]).map(([g0, g1, k]) => {
		const [p, q] = [em(Math.min(F, S * .98 + g0 * Hs)), em(Math.min(F, S * .98 + g1 * Hs))];
		const w = rp * 1.42;
		const N = [-u[1] * w, u[0] * w];
		return {
			f: [
				[p[0] + N[0], p[1] + N[1]],
				[q[0] + N[0], q[1] + N[1]],
				[q[0] - N[0], q[1] - N[1]],
				[p[0] - N[0], p[1] - N[1]]
			],
			k,
			x: true
		};
	});
	const w = o.contorno ?? 0;
	return [
		pano,
		boca,
		...w > 0 ? [{
			fs: pele[0].fs.map((g) => (e) => e > 0 ? [] : g(w)),
			k: 0,
			mudo: true
		}] : [],
		...pele,
		{
			fs: [(e) => e > 0 ? [] : fundo],
			k: 0,
			mudo: true,
			dep: [...sb, {
				p: oval(.97, Math.PI, T, 12),
				c: true,
				e: E * 1.25,
				t: 1
			}]
		}
	];
};
const daGola = (pesc, b) => [[mix(pesc[0], b[0][0], .5), mix(pesc[1], b[0][1], .72)], ...b];
// src/story/c6contador.ts
const HISTORIA4_PAREDE = {
	livro: [
		"ele",
		"pegar",
		"livro",
		"boato"
	],
	casa: [
		"alguem",
		"acender",
		"casa",
		"boato"
	],
	pergunta: [
		"alguem",
		"acender",
		"casa",
		"perg"
	],
	voce: [
		"voce",
		"acender",
		"casa",
		"boato"
	],
	fim: [
		"voce",
		"acender",
		"casa",
		"conf"
	]
};
const PAREDE5 = [
	[
		[
			"voce",
			"ver",
			"grande",
			"sala"
		],
		[
			"voce",
			"ler",
			"agora"
		],
		[
			"voce",
			"esperar",
			"alguem"
		],
		[
			"voce",
			"ver",
			"ninguem"
		]
	],
	[
		[
			"voce",
			"colocar",
			"mesa"
		],
		[
			"voce",
			"ver",
			"todos",
			"vir"
		],
		[
			"voce",
			"esperar",
			"sino"
		],
		[
			"voce",
			"fazer",
			"grande",
			"mesa"
		]
	],
	[
		[
			"voce",
			"ler",
			"livro"
		],
		[
			"voce",
			"abrir",
			"pequeno",
			"porta"
		],
		[
			"voce",
			"contar",
			"sala"
		]
	],
	[
		[
			"voce",
			"ver",
			"dentro"
		],
		[
			"voce",
			"dizer",
			"medo"
		],
		[
			"voce",
			"ver",
			"grande",
			"porta"
		]
	],
	[
		[
			"voce",
			"abrir",
			"porta"
		],
		[
			"voce",
			"colocar",
			"livro",
			"dentro"
		],
		[
			"voce",
			"ver",
			"todos",
			"ir"
		],
		[
			"voce",
			"esperar",
			"agora"
		]
	]
];
const LEX = Object.fromEntries([
	{
		"id": "n0",
		"pt": "zero",
		"en": "zero",
		"fam": "numero",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [],
			"ring": [4],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "n1",
		"pt": "um",
		"en": "one",
		"fam": "numero",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [4],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "n2",
		"pt": "dois",
		"en": "two",
		"fam": "numero",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [0, 8],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "n3",
		"pt": "três",
		"en": "three",
		"fam": "numero",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				4,
				8
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "n4",
		"pt": "quatro",
		"en": "four",
		"fam": "numero",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "n5",
		"pt": "cinco",
		"en": "five",
		"fam": "numero",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				2,
				4,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "todos",
		"pt": "todos",
		"en": "all",
		"fam": "numero",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				1,
				2,
				3,
				4,
				5,
				6,
				7,
				8
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "mais",
		"pt": "mais",
		"en": "more",
		"fam": "numero",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				3,
				4,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "menos",
		"pt": "menos",
		"en": "less",
		"fam": "numero",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				3,
				4,
				5
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "conf",
		"pt": "confirmado",
		"en": "confirmed",
		"fam": "marca",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				3,
				4,
				5
			],
			"ring": [],
			"big": [4],
			"l": [[3, 5]]
		},
		"uso": "puzzle"
	},
	{
		"id": "boato",
		"pt": "boato",
		"en": "rumor",
		"fam": "marca",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				3,
				5
			],
			"ring": [],
			"big": [1],
			"l": [[3, 5]]
		},
		"uso": "puzzle"
	},
	{
		"id": "mem",
		"pt": "memória (marca)",
		"en": "was true, no longer",
		"fam": "marca",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				3,
				5,
				7
			],
			"ring": [],
			"big": [7],
			"l": [[3, 5]]
		},
		"uso": "puzzle"
	},
	{
		"id": "perg",
		"pt": "pergunta",
		"en": "question",
		"fam": "marca",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				2,
				3,
				5
			],
			"ring": [],
			"big": [0, 2],
			"l": [[3, 5]]
		},
		"uso": "puzzle"
	},
	{
		"id": "agente",
		"pt": "-dor (quem faz)",
		"en": "doer",
		"fam": "mod",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "",
			"s": 1,
			"p": [1],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "resultado",
		"pt": "-do (o que foi feito)",
		"en": "done to",
		"fam": "mod",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "",
			"s": 1,
			"p": [6, 8],
			"ring": [],
			"big": [],
			"l": [[6, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "oposto",
		"pt": "o contrário",
		"en": "opposite",
		"fam": "mod",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "",
			"s": 1,
			"p": [0, 3],
			"ring": [],
			"big": [],
			"l": [[0, 3]]
		},
		"uso": "puzzle"
	},
	{
		"id": "muitos",
		"pt": "muitos",
		"en": "many",
		"fam": "mod",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 1,
			"p": [2, 5],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "lugar",
		"pt": "lugar de",
		"en": "place of",
		"fam": "mod",
		"cap": 4,
		"lote": 1,
		"g": {
			"F": "",
			"s": 1,
			"p": [
				5,
				7,
				8
			],
			"ring": [],
			"big": [],
			"l": [[5, 8], [7, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "acender",
		"pt": "acender",
		"en": "ignite",
		"fam": "verbo",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 6],
				[1, 8],
				[6, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "igual",
		"pt": "igual / pesar",
		"en": "equal / weigh",
		"fam": "verbo",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [[0, 2], [6, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "denovo",
		"pt": "de novo",
		"en": "again",
		"fam": "verbo",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[0, 2],
				[2, 6],
				[6, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "trocar",
		"pt": "em vez de",
		"en": "instead of",
		"fam": "verbo",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [[0, 8], [2, 6]]
		},
		"uso": "puzzle"
	},
	{
		"id": "seguir",
		"pt": "então / seguir",
		"en": "then / follow",
		"fam": "verbo",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 5],
				[3, 5],
				[5, 7]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "atravessar",
		"pt": "atravessar / não",
		"en": "cross / not",
		"fam": "verbo",
		"cap": 6,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				2,
				6,
				7
			],
			"ring": [],
			"big": [],
			"l": [[1, 7], [2, 6]]
		},
		"uso": "puzzle"
	},
	{
		"id": "ver",
		"pt": "ver",
		"en": "see",
		"fam": "verbo",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				3,
				4,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 3],
				[1, 5],
				[3, 7],
				[5, 7]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "dizer",
		"pt": "dizer",
		"en": "say",
		"fam": "verbo",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				2,
				4,
				5,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[2, 4],
				[4, 5],
				[4, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "escrever",
		"pt": "escrever",
		"en": "write",
		"fam": "verbo",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				2,
				3,
				6
			],
			"ring": [],
			"big": [],
			"l": [[2, 6]]
		},
		"uso": "puzzle"
	},
	{
		"id": "ir",
		"pt": "ir",
		"en": "go",
		"fam": "verbo",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 3],
				[1, 5],
				[1, 7]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "vir",
		"pt": "vir",
		"en": "come",
		"fam": "verbo",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 7],
				[3, 7],
				[5, 7]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "pegar",
		"pt": "pegar",
		"en": "take",
		"fam": "verbo",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				2,
				7
			],
			"ring": [],
			"big": [],
			"l": [[0, 7], [2, 7]]
		},
		"uso": "puzzle"
	},
	{
		"id": "colocar",
		"pt": "colocar",
		"en": "place",
		"fam": "verbo",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				3,
				4,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [[3, 5], [4, 7]]
		},
		"uso": "puzzle"
	},
	{
		"id": "abrir",
		"pt": "abrir",
		"en": "open",
		"fam": "verbo",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [[0, 6], [2, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "fechar",
		"pt": "fechar",
		"en": "close",
		"fam": "verbo",
		"cap": 6,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				2,
				7,
				8
			],
			"ring": [],
			"big": [],
			"l": [[1, 7], [2, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "quebrar",
		"pt": "quebrar",
		"en": "break",
		"fam": "verbo",
		"cap": 6,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				4,
				5,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 4],
				[4, 5],
				[5, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "prender",
		"pt": "prender",
		"en": "bind",
		"fam": "verbo",
		"cap": 7,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				6,
				7
			],
			"ring": [],
			"big": [],
			"l": [[1, 7], [6, 7]]
		},
		"uso": "historia"
	},
	{
		"id": "dar",
		"pt": "dar",
		"en": "give",
		"fam": "verbo",
		"cap": 4,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				3,
				5,
				8
			],
			"ring": [],
			"big": [],
			"l": [[3, 5], [5, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "contar",
		"pt": "contar",
		"en": "count",
		"fam": "verbo",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				1,
				5,
				6,
				7
			],
			"ring": [],
			"big": [],
			"l": [[0, 6], [1, 7]]
		},
		"uso": "puzzle"
	},
	{
		"id": "julgar",
		"pt": "julgar",
		"en": "judge",
		"fam": "verbo",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [[1, 7], [3, 5]]
		},
		"uso": "historia"
	},
	{
		"id": "querer",
		"pt": "querer",
		"en": "want",
		"fam": "verbo",
		"cap": 7,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				4,
				5,
				6
			],
			"ring": [],
			"big": [],
			"l": [[4, 5], [4, 6]]
		},
		"uso": "historia"
	},
	{
		"id": "ler",
		"pt": "ler",
		"en": "read",
		"fam": "verbo",
		"cap": 1,
		"lote": 1,
		"c": ["escrever", "oposto"],
		"uso": "puzzle"
	},
	{
		"id": "saber",
		"pt": "saber",
		"en": "know",
		"fam": "verbo",
		"cap": 3,
		"lote": 1,
		"c": ["ver", "conf"],
		"uso": "historia"
	},
	{
		"id": "lembrar",
		"pt": "lembrar",
		"en": "remember",
		"fam": "verbo",
		"cap": 5,
		"lote": 1,
		"c": ["ver", "mem"],
		"uso": "historia"
	},
	{
		"id": "esquecer",
		"pt": "esquecer",
		"en": "forget",
		"fam": "verbo",
		"cap": 5,
		"lote": 1,
		"c": ["lembrar", "oposto"],
		"uso": "historia"
	},
	{
		"id": "mentir",
		"pt": "mentir",
		"en": "lie",
		"fam": "verbo",
		"cap": 1,
		"lote": 1,
		"c": ["dizer", "boato"],
		"uso": "historia"
	},
	{
		"id": "escolher",
		"pt": "escolher",
		"en": "choose",
		"fam": "verbo",
		"cap": 4,
		"lote": 1,
		"c": ["pegar", "trocar"],
		"uso": "puzzle"
	},
	{
		"id": "libertar",
		"pt": "libertar",
		"en": "free",
		"fam": "verbo",
		"cap": 7,
		"lote": 1,
		"c": ["prender", "oposto"],
		"uso": "historia"
	},
	{
		"id": "absolver",
		"pt": "absolver",
		"en": "absolve",
		"fam": "verbo",
		"cap": 7,
		"lote": 1,
		"c": ["julgar", "oposto"],
		"uso": "historia"
	},
	{
		"id": "condenar",
		"pt": "condenar",
		"en": "condemn",
		"fam": "verbo",
		"cap": 7,
		"lote": 1,
		"c": ["julgar", "prender"],
		"uso": "historia"
	},
	{
		"id": "brasa",
		"pt": "braseiro",
		"en": "brazier",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [[3, 7], [5, 7]]
		},
		"uso": "puzzle"
	},
	{
		"id": "porta",
		"pt": "porta",
		"en": "door",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				1,
				3,
				5,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 3],
				[1, 5],
				[3, 6],
				[5, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "chao",
		"pt": "chão",
		"en": "floor",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [6, 8],
			"ring": [],
			"big": [],
			"l": [[6, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "placa",
		"pt": "placa",
		"en": "plate",
		"fam": "coisa",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				4,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [[6, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "dado",
		"pt": "dado",
		"en": "die",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				0,
				2,
				4,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "giz",
		"pt": "giz",
		"en": "chalk",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [2, 6],
			"ring": [],
			"big": [],
			"l": [[2, 6]]
		},
		"uso": "puzzle"
	},
	{
		"id": "parede",
		"pt": "parede",
		"en": "wall",
		"fam": "coisa",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [1, 7],
			"ring": [],
			"big": [],
			"l": [[1, 7]]
		},
		"uso": "puzzle"
	},
	{
		"id": "pedra",
		"pt": "pedra",
		"en": "stone",
		"fam": "coisa",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "fogo",
		"pt": "fogo",
		"en": "fire",
		"fam": "coisa",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				1,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 6],
				[1, 8],
				[6, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "luz",
		"pt": "luz",
		"en": "light",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [4],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "livro",
		"pt": "livro",
		"en": "book",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				0,
				1,
				2,
				6,
				7,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[0, 6],
				[1, 7],
				[2, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "mesa",
		"pt": "mesa",
		"en": "table",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[0, 2],
				[0, 6],
				[2, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "espelho",
		"pt": "espelho",
		"en": "mirror",
		"fam": "coisa",
		"cap": 4,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				1,
				2,
				7
			],
			"ring": [],
			"big": [],
			"l": [[1, 7]]
		},
		"uso": "puzzle"
	},
	{
		"id": "chave",
		"pt": "chave",
		"en": "key",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				4,
				7,
				8
			],
			"ring": [1],
			"big": [],
			"l": [
				[1, 4],
				[4, 7],
				[7, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "altar",
		"pt": "altar",
		"en": "altar",
		"fam": "coisa",
		"cap": 4,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				3,
				4,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [[3, 5], [4, 7]]
		},
		"uso": "puzzle"
	},
	{
		"id": "agua",
		"pt": "água",
		"en": "water",
		"fam": "coisa",
		"cap": 6,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				0,
				2,
				3,
				4,
				5
			],
			"ring": [],
			"big": [],
			"l": [
				[0, 3],
				[0, 4],
				[2, 4],
				[2, 5]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "poco",
		"pt": "poço",
		"en": "well",
		"fam": "coisa",
		"cap": 6,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [4],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "caminho",
		"pt": "caminho",
		"en": "path",
		"fam": "coisa",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				1,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [[1, 6], [1, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "trilho",
		"pt": "trilho",
		"en": "rail",
		"fam": "coisa",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				0,
				2,
				3,
				5,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[0, 6],
				[2, 8],
				[3, 5]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "ponte",
		"pt": "ponte",
		"en": "bridge",
		"fam": "coisa",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				3,
				5,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[3, 5],
				[3, 6],
				[5, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "sala",
		"pt": "sala",
		"en": "room",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[0, 2],
				[0, 6],
				[2, 8],
				[6, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "sino",
		"pt": "sino",
		"en": "bell",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				1,
				4,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 4],
				[4, 6],
				[4, 8],
				[6, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "voce",
		"pt": "você",
		"en": "you",
		"fam": "ser",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "U",
			"s": 0,
			"p": [4],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "alguem",
		"pt": "alguém",
		"en": "someone",
		"fam": "ser",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "U",
			"s": 0,
			"p": [1],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "historia"
	},
	{
		"id": "contaveis",
		"pt": "os Contáveis",
		"en": "the Countables",
		"fam": "ser",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "U",
			"s": 0,
			"p": [
				3,
				4,
				5
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "historia"
	},
	{
		"id": "eco",
		"pt": "eco",
		"en": "echo",
		"fam": "ser",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "U",
			"s": 0,
			"p": [],
			"ring": [4],
			"big": [],
			"l": []
		},
		"uso": "historia"
	},
	{
		"id": "escrivao",
		"pt": "o Escrivão",
		"en": "the Scribe",
		"fam": "ser",
		"cap": 1,
		"lote": 1,
		"c": ["escrever", "agente"],
		"uso": "historia"
	},
	{
		"id": "juiz",
		"pt": "juiz",
		"en": "judge",
		"fam": "ser",
		"cap": 7,
		"lote": 1,
		"c": ["julgar", "agente"],
		"uso": "historia"
	},
	{
		"id": "condenado",
		"pt": "condenado",
		"en": "condemned",
		"fam": "ser",
		"cap": 6,
		"lote": 1,
		"c": ["condenar", "resultado"],
		"uso": "historia"
	},
	{
		"id": "boatodado",
		"pt": "o Boato (o dado)",
		"en": "the Rumor (the die)",
		"fam": "ser",
		"cap": 1,
		"lote": 1,
		"c": ["dado", "boato"],
		"uso": "puzzle"
	},
	{
		"id": "ninguem",
		"pt": "ninguém",
		"en": "no one",
		"fam": "ser",
		"cap": 3,
		"lote": 1,
		"c": ["alguem", "n0"],
		"uso": "historia"
	},
	{
		"id": "verdade",
		"pt": "verdade",
		"en": "truth",
		"fam": "conceito",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				3,
				4,
				5
			],
			"ring": [],
			"big": [4],
			"l": [[3, 5]]
		},
		"uso": "historia"
	},
	{
		"id": "mentira",
		"pt": "mentira",
		"en": "falsehood",
		"fam": "conceito",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				1,
				3,
				5
			],
			"ring": [],
			"big": [1],
			"l": [[3, 5]]
		},
		"uso": "historia"
	},
	{
		"id": "duvida",
		"pt": "dúvida",
		"en": "doubt",
		"fam": "conceito",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				0,
				2,
				3,
				5
			],
			"ring": [],
			"big": [0, 2],
			"l": [[3, 5]]
		},
		"uso": "historia"
	},
	{
		"id": "memoria",
		"pt": "memória",
		"en": "memory",
		"fam": "conceito",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				3,
				5,
				7
			],
			"ring": [],
			"big": [7],
			"l": [[3, 5]]
		},
		"uso": "historia"
	},
	{
		"id": "acaso",
		"pt": "acaso",
		"en": "chance",
		"fam": "conceito",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				0,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "historia"
	},
	{
		"id": "ordem",
		"pt": "ordem",
		"en": "order",
		"fam": "conceito",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				0,
				1,
				2
			],
			"ring": [],
			"big": [],
			"l": [[0, 2]]
		},
		"uso": "puzzle"
	},
	{
		"id": "escolha",
		"pt": "escolha",
		"en": "choice",
		"fam": "conceito",
		"cap": 4,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				0,
				2,
				7
			],
			"ring": [],
			"big": [],
			"l": [[0, 7], [2, 7]]
		},
		"uso": "puzzle"
	},
	{
		"id": "tempo",
		"pt": "tempo",
		"en": "time",
		"fam": "conceito",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[0, 2],
				[0, 8],
				[2, 6],
				[6, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "nome",
		"pt": "nome",
		"en": "name",
		"fam": "conceito",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				3,
				4,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "historia"
	},
	{
		"id": "crime",
		"pt": "crime",
		"en": "crime",
		"fam": "conceito",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				0,
				4,
				8
			],
			"ring": [],
			"big": [],
			"l": [[0, 4], [4, 8]]
		},
		"uso": "historia"
	},
	{
		"id": "sentenca",
		"pt": "sentença",
		"en": "sentence",
		"fam": "conceito",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				0,
				2,
				3,
				5,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[0, 2],
				[3, 5],
				[6, 8]
			]
		},
		"uso": "historia"
	},
	{
		"id": "pena",
		"pt": "pena",
		"en": "penalty",
		"fam": "conceito",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				0,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [[0, 6], [6, 8]]
		},
		"uso": "historia"
	},
	{
		"id": "medo",
		"pt": "medo",
		"en": "fear",
		"fam": "conceito",
		"cap": 4,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "historia"
	},
	{
		"id": "liberdade",
		"pt": "liberdade",
		"en": "freedom",
		"fam": "conceito",
		"cap": 7,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				1,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [[1, 6], [1, 8]]
		},
		"uso": "historia"
	},
	{
		"id": "vida",
		"pt": "vida",
		"en": "life",
		"fam": "conceito",
		"cap": 6,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				3,
				4,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [
				[3, 4],
				[4, 5],
				[4, 7]
			]
		},
		"uso": "historia"
	},
	{
		"id": "morte",
		"pt": "morte",
		"en": "death",
		"fam": "conceito",
		"cap": 6,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [[1, 7], [3, 5]]
		},
		"uso": "historia"
	},
	{
		"id": "lei",
		"pt": "lei",
		"en": "law",
		"fam": "conceito",
		"cap": 7,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				0,
				2,
				3,
				5,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [[0, 6], [2, 8]]
		},
		"uso": "historia"
	},
	{
		"id": "culpa",
		"pt": "culpa",
		"en": "guilt",
		"fam": "conceito",
		"cap": 7,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				4,
				6,
				7,
				8
			],
			"ring": [],
			"big": [],
			"l": [[4, 7], [6, 8]]
		},
		"uso": "historia"
	},
	{
		"id": "se",
		"pt": "se",
		"en": "if",
		"fam": "ligacao",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "R",
			"s": 0,
			"p": [4],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "e",
		"pt": "e",
		"en": "and",
		"fam": "ligacao",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "R",
			"s": 0,
			"p": [3, 5],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "com",
		"pt": "com",
		"en": "with",
		"fam": "ligacao",
		"cap": 4,
		"lote": 1,
		"g": {
			"F": "R",
			"s": 0,
			"p": [3, 5],
			"ring": [],
			"big": [],
			"l": [[3, 5]]
		},
		"uso": "puzzle"
	},
	{
		"id": "ou",
		"pt": "ou",
		"en": "or",
		"fam": "ligacao",
		"cap": 4,
		"lote": 1,
		"g": {
			"F": "R",
			"s": 0,
			"p": [1, 7],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "porque",
		"pt": "porque",
		"en": "because",
		"fam": "ligacao",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "R",
			"s": 0,
			"p": [
				3,
				4,
				5
			],
			"ring": [],
			"big": [],
			"l": [[3, 4]]
		},
		"uso": "historia"
	},
	{
		"id": "para",
		"pt": "para",
		"en": "toward",
		"fam": "ligacao",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "R",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 5],
				[3, 5],
				[5, 7]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "sem",
		"pt": "sem",
		"en": "without",
		"fam": "ligacao",
		"cap": 6,
		"lote": 1,
		"c": ["atravessar", "com"],
		"uso": "puzzle"
	},
	{
		"id": "agora",
		"pt": "agora",
		"en": "now",
		"fam": "posicao",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "L",
			"s": 0,
			"p": [4],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "antes",
		"pt": "antes",
		"en": "before",
		"fam": "posicao",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "L",
			"s": 0,
			"p": [3],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "depois",
		"pt": "depois",
		"en": "after",
		"fam": "posicao",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "L",
			"s": 0,
			"p": [5],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "sempre",
		"pt": "sempre",
		"en": "always",
		"fam": "posicao",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "L",
			"s": 0,
			"p": [3, 5],
			"ring": [],
			"big": [],
			"l": [[3, 5]]
		},
		"uso": "puzzle"
	},
	{
		"id": "acima",
		"pt": "acima",
		"en": "above",
		"fam": "posicao",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "L",
			"s": 0,
			"p": [1],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "abaixo",
		"pt": "abaixo",
		"en": "below",
		"fam": "posicao",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "L",
			"s": 0,
			"p": [7],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "dentro",
		"pt": "dentro",
		"en": "inside",
		"fam": "posicao",
		"cap": 6,
		"lote": 1,
		"g": {
			"F": "L",
			"s": 0,
			"p": [],
			"ring": [4],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "perto",
		"pt": "perto",
		"en": "near",
		"fam": "posicao",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "L",
			"s": 0,
			"p": [3, 4],
			"ring": [],
			"big": [],
			"l": [[3, 4]]
		},
		"uso": "puzzle"
	},
	{
		"id": "longe",
		"pt": "longe",
		"en": "far",
		"fam": "posicao",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "L",
			"s": 0,
			"p": [3, 5],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "nunca",
		"pt": "nunca",
		"en": "never",
		"fam": "posicao",
		"cap": 3,
		"lote": 1,
		"c": ["atravessar", "sempre"],
		"uso": "puzzle"
	},
	{
		"id": "fora",
		"pt": "fora",
		"en": "outside",
		"fam": "posicao",
		"cap": 6,
		"lote": 1,
		"c": ["atravessar", "dentro"],
		"uso": "puzzle"
	},
	{
		"id": "eu",
		"pt": "eu",
		"en": "I",
		"fam": "ser",
		"cap": 2,
		"lote": 2,
		"g": {
			"F": "U",
			"s": 0,
			"p": [7],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "historia"
	},
	{
		"id": "ele",
		"pt": "ele / ela",
		"en": "he / she",
		"fam": "ser",
		"cap": 3,
		"lote": 2,
		"g": {
			"F": "U",
			"s": 0,
			"p": [5],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "historia"
	},
	{
		"id": "nos",
		"pt": "nós",
		"en": "we",
		"fam": "ser",
		"cap": 3,
		"lote": 2,
		"g": {
			"F": "U",
			"s": 0,
			"p": [4, 7],
			"ring": [],
			"big": [],
			"l": [[4, 7]]
		},
		"uso": "historia"
	},
	{
		"id": "amigo",
		"pt": "amigo",
		"en": "friend",
		"fam": "ser",
		"cap": 4,
		"lote": 2,
		"g": {
			"F": "U",
			"s": 0,
			"p": [3, 5],
			"ring": [],
			"big": [],
			"l": [[3, 5]]
		},
		"uso": "historia"
	},
	{
		"id": "coisa",
		"pt": "coisa",
		"en": "thing",
		"fam": "coisa",
		"cap": 2,
		"lote": 2,
		"g": {
			"F": "full",
			"s": 0,
			"p": [4],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "mundo",
		"pt": "mundo",
		"en": "world",
		"fam": "coisa",
		"cap": 5,
		"lote": 2,
		"c": ["todos", "coisa"],
		"uso": "historia"
	},
	{
		"id": "casa",
		"pt": "casa",
		"en": "house",
		"fam": "coisa",
		"cap": 1,
		"lote": 2,
		"c": ["sala", "muitos"],
		"uso": "historia"
	},
	{
		"id": "palavra",
		"pt": "palavra",
		"en": "word",
		"fam": "coisa",
		"cap": 3,
		"lote": 2,
		"c": ["dizer", "resultado"],
		"uso": "historia"
	},
	{
		"id": "quem",
		"pt": "quem",
		"en": "who",
		"fam": "ser",
		"cap": 3,
		"lote": 2,
		"c": ["alguem", "perg"],
		"uso": "historia"
	},
	{
		"id": "oque",
		"pt": "o quê",
		"en": "what",
		"fam": "coisa",
		"cap": 3,
		"lote": 2,
		"c": ["coisa", "perg"],
		"uso": "historia"
	},
	{
		"id": "onde",
		"pt": "onde",
		"en": "where",
		"fam": "posicao",
		"cap": 3,
		"lote": 2,
		"c": ["lugar", "perg"],
		"uso": "historia"
	},
	{
		"id": "porquep",
		"pt": "por quê",
		"en": "why",
		"fam": "ligacao",
		"cap": 3,
		"lote": 2,
		"c": ["porque", "perg"],
		"uso": "historia"
	},
	{
		"id": "quando",
		"pt": "quando",
		"en": "when",
		"fam": "posicao",
		"cap": 3,
		"lote": 2,
		"c": ["tempo", "perg"],
		"uso": "historia"
	},
	{
		"id": "primeiro",
		"pt": "primeiro",
		"en": "first",
		"fam": "qualidade",
		"cap": 2,
		"lote": 2,
		"g": {
			"F": "V",
			"s": 0,
			"p": [1],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "ultimo",
		"pt": "último",
		"en": "last",
		"fam": "qualidade",
		"cap": 7,
		"lote": 2,
		"g": {
			"F": "V",
			"s": 0,
			"p": [7],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "grande",
		"pt": "grande",
		"en": "big",
		"fam": "qualidade",
		"cap": 1,
		"lote": 2,
		"g": {
			"F": "V",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "pequeno",
		"pt": "pequeno",
		"en": "small",
		"fam": "qualidade",
		"cap": 1,
		"lote": 2,
		"g": {
			"F": "V",
			"s": 0,
			"p": [4],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "novo",
		"pt": "novo",
		"en": "new",
		"fam": "qualidade",
		"cap": 3,
		"lote": 2,
		"g": {
			"F": "V",
			"s": 0,
			"p": [1, 4],
			"ring": [],
			"big": [],
			"l": [[1, 4]]
		},
		"uso": "historia"
	},
	{
		"id": "velho",
		"pt": "velho",
		"en": "old",
		"fam": "qualidade",
		"cap": 3,
		"lote": 2,
		"g": {
			"F": "V",
			"s": 0,
			"p": [4, 7],
			"ring": [],
			"big": [],
			"l": [[4, 7]]
		},
		"uso": "historia"
	},
	{
		"id": "bom",
		"pt": "bom",
		"en": "good",
		"fam": "qualidade",
		"cap": 4,
		"lote": 2,
		"g": {
			"F": "V",
			"s": 0,
			"p": [
				2,
				3,
				7
			],
			"ring": [],
			"big": [],
			"l": [[2, 7], [3, 7]]
		},
		"uso": "historia"
	},
	{
		"id": "mau",
		"pt": "mau",
		"en": "bad",
		"fam": "qualidade",
		"cap": 4,
		"lote": 2,
		"c": ["bom", "oposto"],
		"uso": "historia"
	},
	{
		"id": "outro",
		"pt": "outro",
		"en": "other",
		"fam": "qualidade",
		"cap": 4,
		"lote": 2,
		"g": {
			"F": "V",
			"s": 0,
			"p": [3, 5],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "vazio",
		"pt": "vazio",
		"en": "empty",
		"fam": "qualidade",
		"cap": 2,
		"lote": 2,
		"g": {
			"F": "V",
			"s": 0,
			"p": [],
			"ring": [4],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "fazer",
		"pt": "fazer",
		"en": "do / make",
		"fam": "verbo",
		"cap": 2,
		"lote": 2,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				2,
				4,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[0, 4],
				[2, 4],
				[4, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "ter",
		"pt": "ter",
		"en": "have",
		"fam": "verbo",
		"cap": 4,
		"lote": 2,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				4,
				6
			],
			"ring": [],
			"big": [],
			"l": [[0, 4], [4, 6]]
		},
		"uso": "historia"
	},
	{
		"id": "poder",
		"pt": "poder",
		"en": "can",
		"fam": "verbo",
		"cap": 4,
		"lote": 2,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				2,
				4,
				8
			],
			"ring": [],
			"big": [],
			"l": [[2, 4], [4, 8]]
		},
		"uso": "historia"
	},
	{
		"id": "cair",
		"pt": "cair",
		"en": "fall",
		"fam": "verbo",
		"cap": 5,
		"lote": 2,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				2,
				5,
				7,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[2, 5],
				[5, 8],
				[7, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "voltar",
		"pt": "voltar",
		"en": "return",
		"fam": "verbo",
		"cap": 5,
		"lote": 2,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 3],
				[3, 5],
				[3, 7]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "ficar",
		"pt": "ficar",
		"en": "stay",
		"fam": "verbo",
		"cap": 3,
		"lote": 2,
		"g": {
			"F": "",
			"s": 0,
			"p": [3, 5],
			"ring": [4],
			"big": [],
			"l": [[3, 4], [4, 5]]
		},
		"uso": "puzzle"
	},
	{
		"id": "dever",
		"pt": "dever",
		"en": "must",
		"fam": "verbo",
		"cap": 7,
		"lote": 2,
		"c": ["seguir", "lei"],
		"uso": "historia"
	},
	{
		"id": "ajudar",
		"pt": "ajudar",
		"en": "help",
		"fam": "verbo",
		"cap": 4,
		"lote": 2,
		"c": ["dar", "com"],
		"uso": "historia"
	},
	{
		"id": "esperar",
		"pt": "esperar",
		"en": "wait",
		"fam": "verbo",
		"cap": 2,
		"lote": 2,
		"c": ["ficar", "depois"],
		"uso": "historia"
	},
	{
		"id": "viver",
		"pt": "viver",
		"en": "live",
		"fam": "verbo",
		"cap": 6,
		"lote": 2,
		"c": ["igual", "vida"],
		"uso": "historia"
	},
	{
		"id": "morrer",
		"pt": "morrer",
		"en": "die",
		"fam": "verbo",
		"cap": 6,
		"lote": 2,
		"c": ["igual", "morte"],
		"uso": "historia"
	},
	{
		"id": "pensar",
		"pt": "pensar",
		"en": "think",
		"fam": "verbo",
		"cap": 3,
		"lote": 2,
		"c": ["dizer", "dentro"],
		"uso": "historia"
	},
	{
		"id": "sentir",
		"pt": "sentir",
		"en": "feel",
		"fam": "verbo",
		"cap": 4,
		"lote": 2,
		"c": ["pegar", "dentro"],
		"uso": "historia"
	},
	{
		"id": "lancar",
		"pt": "lançar",
		"en": "throw / cast",
		"fam": "verbo",
		"cap": 3,
		"lote": 2,
		"c": ["ir", "dado"],
		"uso": "historia"
	},
	{
		"id": "pousar",
		"pt": "pousar",
		"en": "land",
		"fam": "verbo",
		"cap": 2,
		"lote": 2,
		"c": ["vir", "chao"],
		"uso": "historia"
	},
	{
		"id": "esperanca",
		"pt": "esperança",
		"en": "hope",
		"fam": "conceito",
		"cap": 6,
		"lote": 2,
		"c": ["querer", "depois"],
		"uso": "historia"
	},
	{
		"id": "tristeza",
		"pt": "tristeza",
		"en": "sadness",
		"fam": "conceito",
		"cap": 6,
		"lote": 2,
		"c": ["vida", "menos"],
		"uso": "historia"
	},
	{
		"id": "alegria",
		"pt": "alegria",
		"en": "joy",
		"fam": "conceito",
		"cap": 6,
		"lote": 2,
		"c": ["vida", "mais"],
		"uso": "historia"
	},
	{
		"id": "saudade",
		"pt": "saudade",
		"en": "longing",
		"fam": "conceito",
		"cap": 6,
		"lote": 2,
		"c": ["memoria", "querer"],
		"uso": "historia"
	},
	{
		"id": "raiva",
		"pt": "raiva",
		"en": "anger",
		"fam": "conceito",
		"cap": 6,
		"lote": 2,
		"c": ["fogo", "medo"],
		"uso": "historia"
	},
	{
		"id": "quente",
		"pt": "quente",
		"en": "hot",
		"fam": "qualidade",
		"cap": 2,
		"lote": 3,
		"g": {
			"F": "V",
			"s": 0,
			"p": [
				1,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [[1, 6], [1, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "frio",
		"pt": "frio",
		"en": "cold",
		"fam": "qualidade",
		"cap": 2,
		"lote": 3,
		"c": ["quente", "oposto"],
		"uso": "puzzle"
	},
	{
		"id": "forte",
		"pt": "forte",
		"en": "strong",
		"fam": "qualidade",
		"cap": 5,
		"lote": 3,
		"g": {
			"F": "V",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [[1, 7], [3, 5]]
		},
		"uso": "historia"
	},
	{
		"id": "fraco",
		"pt": "fraco",
		"en": "weak",
		"fam": "qualidade",
		"cap": 5,
		"lote": 3,
		"c": ["forte", "oposto"],
		"uso": "historia"
	},
	{
		"id": "escuro",
		"pt": "escuro",
		"en": "dark",
		"fam": "qualidade",
		"cap": 1,
		"lote": 3,
		"c": ["luz", "oposto"],
		"uso": "puzzle"
	},
	{
		"id": "som",
		"pt": "som",
		"en": "sound",
		"fam": "conceito",
		"cap": 3,
		"lote": 3,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				2,
				4,
				5,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[2, 4],
				[4, 5],
				[4, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "silencio",
		"pt": "silêncio",
		"en": "silence",
		"fam": "conceito",
		"cap": 3,
		"lote": 3,
		"c": ["som", "oposto"],
		"uso": "historia"
	},
	{
		"id": "dia",
		"pt": "dia",
		"en": "day",
		"fam": "conceito",
		"cap": 3,
		"lote": 3,
		"c": ["luz", "tempo"],
		"uso": "historia"
	},
	{
		"id": "noite",
		"pt": "noite",
		"en": "night",
		"fam": "conceito",
		"cap": 3,
		"lote": 3,
		"c": ["escuro", "tempo"],
		"uso": "historia"
	},
	{
		"id": "segredo",
		"pt": "segredo",
		"en": "secret",
		"fam": "conceito",
		"cap": 4,
		"lote": 3,
		"c": ["palavra", "dentro"],
		"uso": "historia"
	},
	{
		"id": "mestre",
		"pt": "mestre",
		"en": "master",
		"fam": "ser",
		"cap": 4,
		"lote": 3,
		"c": ["saber", "agente"],
		"uso": "historia"
	},
	{
		"id": "pai",
		"pt": "pai",
		"en": "father",
		"fam": "ser",
		"cap": 4,
		"lote": 3,
		"c": ["alguem", "velho"],
		"uso": "historia"
	},
	{
		"id": "filho",
		"pt": "filho",
		"en": "child",
		"fam": "ser",
		"cap": 4,
		"lote": 3,
		"c": ["alguem", "novo"],
		"uso": "historia"
	},
	{
		"id": "achar",
		"pt": "achar",
		"en": "find",
		"fam": "verbo",
		"cap": 3,
		"lote": 3,
		"c": ["ver", "pegar"],
		"uso": "historia"
	},
	{
		"id": "perder",
		"pt": "perder",
		"en": "lose",
		"fam": "verbo",
		"cap": 3,
		"lote": 3,
		"c": ["achar", "oposto"],
		"uso": "historia"
	},
	{
		"id": "ouvir",
		"pt": "ouvir",
		"en": "hear",
		"fam": "verbo",
		"cap": 3,
		"lote": 3,
		"c": ["pegar", "som"],
		"uso": "historia"
	}
].map((w) => [w.id, w]));
function glyphsOf(id) {
	const w = LEX[id];
	if (!w) return [];
	if (w.g) return [w.g];
	return (w.c ?? []).flatMap(glyphsOf);
}
// src/ui/conto/perguntar.ts
const meioTraco = (u) => Math.max(1, Math.round(u * .055));
const raioDe = (g, u, i) => Math.max(1, Math.round(u * (g.big.includes(i) ? .38 : g.s ? .2 : .27)));
const lados$1 = (g, u) => {
	let a = 1e9;
	let b = -1e9;
	const j = (x, r) => {
		a = Math.min(a, x - r);
		b = Math.max(b, x + r);
	};
	if (g.F) for (const l of [-1, 1]) j(l * Math.round(u * 1.65), meioTraco(u));
	for (const i of g.p) j((i % 3 - 1) * u, raioDe(g, u, i));
	for (const l of g.l) for (const i of l) j((i % 3 - 1) * u, meioTraco(u));
	return [a, b];
};
const defs = (ws) => ws.flatMap((w) => glyphsOf(w).map((g, j) => ({
	g,
	j
})));
const onde = (ws, u) => {
	const x = [];
	let w = 0;
	defs(ws).forEach(({ g, j }, i, t) => {
		if (i) w += u * (j ? .75 : 1.7);
		const [a, b] = i === t.length - 1 ? [-1.27 * u, 1.27 * u] : lados$1(g, 1e3).map((v) => v / 1e3 * u);
		x.push(w - a);
		w += b - a;
	});
	return {
		x,
		w
	};
};
const P9 = onde(HISTORIA4_PAREDE.voce, 7.3);
47 - P9.x[0], 74 - P9.x[P9.x.length - 1];
// src/ui/conto/parede5.ts
const LETRAS = [
	{
		u: .0235,
		ax: 1,
		ay: 1,
		inc: 0,
		sobe: 0,
		torta: 0,
		e: .18,
		letra: .8,
		pal: 1.7,
		frase: 6
	},
	{
		u: .0235,
		ax: .94,
		ay: 1,
		inc: 0,
		sobe: .055,
		torta: 0,
		e: .18,
		letra: .55,
		pal: 1.25,
		frase: 5.4
	},
	{
		u: .0235,
		ax: .78,
		ay: 1.22,
		inc: .3,
		sobe: 0,
		torta: 0,
		e: .17,
		letra: 1.2,
		pal: 2.5,
		frase: 7.5
	},
	{
		u: .0165,
		ax: .95,
		ay: 1,
		inc: 0,
		sobe: 0,
		torta: .34,
		e: .17,
		letra: .5,
		pal: 1.1,
		frase: 5
	},
	{
		u: .0245,
		ax: 1.2,
		ay: 1,
		inc: 0,
		sobe: 0,
		torta: 0,
		e: .24,
		letra: .85,
		pal: 1.65,
		frase: 6
	}
];
const FORMA = 1.65;
const CANTO = {
	full: [
		[-1, -1],
		[-1, 1],
		[1, 1],
		[1, -1],
		[-1, -1]
	],
	U: [
		[-1, -1],
		[-1, 1],
		[1, 1],
		[1, -1]
	],
	N: [
		[-1, 1],
		[-1, -1],
		[1, -1],
		[1, 1]
	],
	R: [
		[1, -1],
		[-1, -1],
		[-1, 1],
		[1, 1]
	],
	L: [
		[-1, -1],
		[1, -1],
		[1, 1],
		[-1, 1]
	]
};
const cel = (i) => [i % 3 - 1, Math.floor(i / 3) - 1];
const riscos = (g) => {
	const m = (q) => q.map(([a, b]) => [a * FORMA, b * FORMA]);
	const o = [];
	if (g.F === "V") o.push({ p: m([[-1, -1], [-1, 1]]) }, { p: m([[1, -1], [1, 1]]) });
	else if (g.F) o.push({ p: m(CANTO[g.F]) });
	for (const [a, b] of g.l) o.push({ p: [cel(a), cel(b)] });
	for (const i of g.ring) o.push({ p: Array.from({ length: 13 }, (_, k) => {
		const a = k / 12 * Math.PI * 2;
		return [cel(i)[0] + .42 * Math.sin(a), cel(i)[1] - .42 * Math.cos(a)];
	}) });
	for (const i of g.p) o.push({
		p: [cel(i)],
		r: g.big.includes(i) ? .38 : g.s ? .2 : .27
	});
	return o;
};
const compr = (p) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
const lados = (g) => {
	let a = 9;
	let b = -9;
	for (const r of riscos(g)) for (const [x] of r.p) {
		a = Math.min(a, x - (r.r ?? 0));
		b = Math.max(b, x + (r.r ?? 0));
	}
	return [a, b];
};
const NUNCA = -1e9;
const umaFrase = (ws, x, y, h, L, grande = 1) => {
	const gs = [];
	let w = x;
	ws.forEach((id, n) => glyphsOf(id).forEach((g, j) => {
		const k = n === 0 ? grande : 1;
		const u = L.u * h * k;
		if (gs.length) w += (j ? L.letra : L.pal) * L.u * h * L.ax * (n === 1 && j === 0 ? Math.min(2, grande ** .5) : 1);
		const [a, b] = lados(g);
		const cx = w - a * u * L.ax;
		const cy = y - (w - x) * L.sobe + (L.torta ? L.torta * u * Math.sin(w * 1.7 + y) : 0);
		w = cx + b * u * L.ax;
		gs.push({
			x: cx,
			y: cy,
			u,
			L,
			tr: riscos(g).map((r) => ({
				...r,
				t0: NUNCA,
				t1: NUNCA
			})),
			a: cx + a * u * L.ax,
			b: w,
			id
		});
	}));
	return {
		gs,
		x0: x,
		x1: w,
		frases: [{
			ws,
			x0: x,
			x1: w,
			y
		}]
	};
};
const junta = (ts) => ({
	gs: ts.flatMap((t) => t.gs),
	x0: Math.min(...ts.map((t) => t.x0)),
	x1: Math.max(...ts.map((t) => t.x1)),
	frases: ts.flatMap((t) => t.frases)
});
const larg = (ws, h, L) => umaFrase(ws, 0, 0, h, L).x1;
const pagina = (n, x0, fim, ys, h, o = {}) => {
	const F = PAREDE5[n];
	const L = LETRAS[n];
	let k = o.ult ?? F.length - 1;
	const ts = [];
	for (let r = ys.length - 1; r >= 0; r--) {
		let x = fim[r];
		for (let c = 0; o.quantas ? c < o.quantas[r] : x > x0;) {
			const ws = F[(k % F.length + F.length) % F.length];
			const w = larg(ws, h, L);
			const p = (o.pula ?? []).find((q) => q[0] === r && x > q[1] && x - w < q[2]);
			if (p) {
				x = p[1];
				continue;
			}
			ts.unshift(umaFrase(ws, x - w, ys[r], h, L));
			x -= w + L.frase * L.u * h * L.ax;
			k--;
			c++;
		}
	}
	return junta(ts);
};
const pedaco = junta;
const grande5 = (n, x, y, u) => {
	const L = LETRAS[n];
	const h = u / L.u;
	return aoLongo(umaFrase(["voce"], x - FORMA * u * L.ax, y, h, L), 0, 1);
};
const aoLongo = (T, t0, t1) => {
	const R = T.gs.flatMap((g) => g.tr.map((r) => ({
		g,
		r
	})));
	const quanto = (r) => r.r ? .9 : .5 + compr(r.p);
	const voo = R.map((q, i) => {
		if (!i) return 0;
		const a = R[i - 1];
		const [x0, y0] = noMuro(a.g, a.r.p[a.r.p.length - 1]);
		const [x1, y1] = noMuro(q.g, q.r.p[0]);
		return .5 + .55 * Math.hypot(x1 - x0, y1 - y0) / q.g.u;
	});
	const tot = R.reduce((s, q, i) => s + quanto(q.r) + voo[i], 0);
	let t = 0;
	const hora = /* @__PURE__ */ new Map();
	R.forEach((q, i) => {
		t += voo[i];
		const a = t;
		t += quanto(q.r);
		hora.set(q.r, [mix(t0, t1, a / tot), mix(t0, t1, t / tot)]);
	});
	return {
		...T,
		gs: T.gs.map((g) => ({
			...g,
			tr: g.tr.map((r) => {
				const [a, b] = hora.get(r);
				return {
					...r,
					t0: a,
					t1: b
				};
			})
		}))
	};
};
const noMuro = (g, [a, b]) => [g.x + (a * g.L.ax - b * g.L.ay * g.L.inc) * g.u, g.y + b * g.L.ay * g.u];
// src/ui/conto/tamanho.ts
const pedra = (x0, x1, y0, y1, H, sd, luz, junta = (_a, _b, x) => x) => {
	const i = [];
	const n = Math.ceil((y1 - y0) / H);
	for (let r = 0; r < n; r++) {
		const ya = y1 - (r + 1) * H;
		const yb = ya + H;
		let x = x0 - H * 2.4 * hash(r, sd);
		for (let k = 0; x < x1; k++) {
			const w = Math.max(3, junta(ya, yb, x + H * (1.5 + 1.3 * hash(k * 3 + r * 17, sd + 1))) - x);
			const j = .14;
			const P = [
				[x + j, ya + j],
				[x + w - j, ya + j],
				[x + w - j, yb - j],
				[x + j, yb - j]
			];
			const cor = .8 + .36 * hash(k + r * 31, sd + 2);
			const m = Math.max(2, Math.round(w / 2.6));
			const q = Math.max(2, Math.round(H / 2.6));
			for (let a = 0; a < m; a++) for (let b = 0; b < q; b++) {
				const u0 = mix(x + j, x + w - j, a / m);
				const u1 = mix(x + j, x + w - j, (a + 1) / m);
				const v0 = mix(ya + j, yb - j, b / q);
				const v1 = mix(ya + j, yb - j, (b + 1) / q);
				const L = luz((u0 + u1) / 2, (v0 + v1) / 2) * cor;
				const f = [
					[u0, v0],
					[u1, v0],
					[u1, v1],
					[u0, v1]
				];
				i.push({
					f,
					k: Math.min(.96, L * 1.5),
					t: 4
				});
				if (L > .42) i.push({
					f,
					k: Math.min(.92, (L - .42) * 1.6),
					t: 5,
					v: true
				});
			}
			const L = luz(x + w / 2, ya + H * .4);
			if (L > .05) i.push({
				p: [
					[x + .5, ya + .35],
					[x + w * .5, ya + .25],
					[x + w - .5, ya + .35]
				],
				fino: true,
				t: L > .5 ? 0 : L > .22 ? 5 : 4
			}, {
				p: [[x + .35, ya + .5], [x + .35, yb - .6]],
				fino: true,
				t: L > .3 ? 5 : 4
			});
			i.push({
				p: [P[3], P[2]],
				apaga: true,
				e: .3
			}, {
				p: [P[1], P[2]],
				apaga: true,
				e: .26
			});
			const h = hash(k * 7 + r, sd + 5);
			if (h < .24) i.push({
				f: [
					[x, ya],
					[x + 1.6 + h * 4, ya],
					[x + .9, ya + .8],
					[x, ya + 1.5]
				],
				k: 0
			});
			else if (h > .84) {
				let [a, b] = [x + w * (.3 + .4 * hash(k, sd + 8)), ya];
				const p = [[a, b]];
				for (let c = 0; c < 4; c++) {
					a += (hash(c + k * 5, sd) - .5) * 2.2;
					b += H * .17;
					p.push([a, b]);
				}
				i.push({
					p,
					apaga: true,
					fino: true
				});
			}
			if (L > .1) for (let c = 0; c < 5; c++) {
				const a = x + w * (.1 + .8 * hash(c * 3 + k, r + sd));
				const b = ya + H * (.15 + .7 * hash(c * 5 + k, r + sd + 1));
				i.push({
					p: [[a, b], [a + .5, b + .45]],
					fino: true,
					t: L > .45 ? 0 : 4
				});
			}
			x += w;
		}
	}
	return i;
};
const lajes = (x0, x1, y0, y1, fx, luz) => {
	const i = [{
		f: [
			[x0, y0],
			[x1, y0],
			[x1, y1],
			[x0, y1]
		],
		k: 0
	}];
	const F = [
		0,
		.13,
		.32,
		.6,
		1
	];
	const S = 5;
	const X = (n, u) => fx + n * 10 * (1 + 1.25 * u);
	for (let r = 0; r < 4; r++) for (let n = -14; n < 14; n++) {
		const s = r % 2 ? .5 : 0;
		const [a, b] = [mix(y0, y1, F[r]), mix(y0, y1, F[r + 1])];
		const p = [
			[X(n + s, F[r]) + .12, a + .1],
			[X(n + 1 + s, F[r]) - .12, a + .1],
			[X(n + 1 + s, F[r + 1]) - .2, b - .16],
			[X(n + s, F[r + 1]) + .2, b - .16]
		];
		if (p[3][0] > x1 || p[2][0] < x0) continue;
		const m = 6;
		const em = (u, v) => [mix(mix(p[0][0], p[1][0], u), mix(p[3][0], p[2][0], u), v), mix(p[0][1], p[2][1], v)];
		for (let c = 0; c < m; c++) for (let e = 0; e < S; e++) {
			const f = [
				em(c / m, e / S),
				em((c + 1) / m, e / S),
				em((c + 1) / m, (e + 1) / S),
				em(c / m, (e + 1) / S)
			];
			const L = luz((f[0][0] + f[2][0]) / 2, (f[0][1] + f[2][1]) / 2) * (.85 + .3 * hash(n * 5 + r, 3));
			i.push({
				f,
				k: Math.min(.95, L * 1.4),
				t: 4
			});
			if (L > .4) i.push({
				f,
				k: Math.min(.9, (L - .4) * 1.8),
				t: L > .85 ? 0 : 5,
				v: true
			});
		}
		const L = luz((p[0][0] + p[1][0]) / 2, a);
		if (L > .08) i.push({
			p: [p[0], p[1]],
			fino: true,
			t: L > .5 ? 0 : 4
		});
	}
	return i;
};
const MEIO = 1.65;
const caneta = (x, y, u, k) => {
	const m = MEIO * u;
	if (k < .3) return [x - m, mix(y - m, y + m, k / .3)];
	if (k < .6) return [mix(x - m, x + m, (k - .3) / .3), y + m];
	if (k < .88) return [x + m, mix(y + m, y - m, (k - .6) / .28)];
	return [mix(x + m, x, suave((k - .88) / .07)), mix(y - m, y, suave((k - .88) / .07))];
};
const T4 = {
	ergue: .62,
	roda: .9,
	cai: 1.42,
	veste: 1.8,
	larga: 2.3,
	giz: 2.95,
	sobe: 3.42,
	foge: 3.6,
	parede: 3.92,
	agarra: 4.72,
	ponto: 6.2
};
const H4 = 46;
const GY4 = 55;
const BANCO4 = [67, 41.5];
const G4 = {
	x: 76.5,
	y: 13.6,
	u: 3.9
};
const GIZ4 = [59.5, 54.2];
const MANTO = .735 * H4;
const k4 = (t) => {
	const a = [
		[T4.parede, 0],
		[4.55, .3],
		[5.45, .6],
		[6.02, .88],
		[T4.ponto, .95],
		[6.6, 1]
	];
	for (let i = 1; i < a.length; i++) if (t < a[i][0]) return mix(a[i - 1][1], a[i][1], cl((t - a[i - 1][0]) / (a[i][0] - a[i - 1][0])));
	return 1;
};
const ROUPA4 = {
	...DA_MANTA,
	manta: false,
	listras: 0,
	cheio: .62
};
const VOLTA4 = 1.6;
const quem4 = (t) => {
	const ag = de(t, 2.3, 2.85) * (1 - de(t, 2.98, 3.4));
	const pux = de(t, T4.agarra, 5.1);
	const k = k4(t);
	const m = caneta(G4.x, G4.y, G4.u, k);
	const safa = pux * (.5 - .5 * Math.cos((t - T4.agarra) * 8.4));
	const x = 50 - 3 * de(t, .1, .8) + 7 * de(t, 3, 3.6) + 4.5 * de(t, T4.foge, 4);
	const yaw = 92 * de(t, 2.05, 2.55);
	const passo = Math.sin(Math.PI * de(t, 3, 3.6));
	let p = {
		le: [-7, -4],
		ld: [7, 4],
		be: [-12, -5],
		bd: [12, 5],
		inc: 0,
		cab: 0
	};
	const c0 = 1 - de(t, .02, .55);
	p = mistura(p, {
		le: [2, -16],
		ld: [20, -2],
		be: [40, 60],
		bd: [40, 60],
		inc: 30,
		cab: 10
	}, c0);
	p.inc = (p.inc ?? 0) - 7 * Math.sin(Math.PI * de(t, .8, 1.15)) + 5 * Math.sin(Math.PI * de(t, 1.12, 1.6));
	p.cab = (p.cab ?? 0) + 9 * de(t, 1.75, 2.05) * (1 - de(t, 2.15, 2.45));
	p = mistura(p, {
		le: [60, -44],
		ld: [52, -34],
		be: [22, 40],
		bd: [30, 20],
		inc: 58,
		cab: 2
	}, ag);
	p = mistura(p, {
		le: [-30 * passo, -34 * passo],
		ld: [26 * passo, 6 * passo],
		be: p.be,
		bd: p.bd,
		inc: 5,
		cab: 0
	}, passo * .85);
	const est = de(t, T4.foge, T4.parede) * (1 - pux);
	p = mistura(p, {
		le: [-3, -4],
		ld: [5, 3],
		be: [-16, 6],
		bd: [0, 0],
		inc: 7,
		cab: -6
	}, est);
	p = mistura(p, {
		le: [30, 6],
		ld: [50, 14],
		be: [0, 0],
		bd: [0, 0],
		inc: -13 - 11 * safa,
		cab: 9 + 5 * safa
	}, pux);
	const ica = de(k, .6, .86) * (1 - .75 * de(k, .89, .95)) * pux;
	p = mistura(p, {
		le: [2, -3],
		ld: [16, 6],
		be: [0, 0],
		bd: [0, 0],
		inc: -5 - 4 * safa,
		cab: 2
	}, ica);
	const abre = de(t, .08, T4.ergue);
	const troca = de(t, T4.roda, T4.cai);
	const cx = x + .4;
	const arco = Math.sin(Math.PI * troca) ** .8;
	const hy = mix(mix(BANCO4[1] - 3, 19.75, abre), 18.85, troca) - 13 * arco - 2.2 * Math.sin(Math.PI * de(t, .66, 1));
	const hx = mix(BANCO4[0] - 3, cx, abre) - 3 * Math.sin(Math.PI * de(t, .7, 1.1));
	const lg = mix(2.4, 10.4, abre) - 2.2 * de(t, 1.3, 1.6);
	const fecha = de(t, 1.52, 1.88);
	const solta = de(t, 2.15, 2.5);
	const peito = [cx, 26.950000000000003];
	const ja = de(t, .1, .4);
	let mE = [mix(mix(x + 1, hx - lg, ja), peito[0] - 1.3, fecha), mix(mix(31, hy, ja), peito[1], fecha)];
	let mD = [mix(hx + lg, peito[0] + 1.6, fecha), mix(hy, peito[1] + 1.4, fecha)];
	const vai = (a, b, u, alto = 0) => [mix(a[0], b[0], u), mix(a[1], b[1], u) - alto * Math.sin(Math.PI * u)];
	mD = vai(mD, [GIZ4[0] - .6, GIZ4[1] - 1.8], de(t, 2.3, T4.giz - .06));
	mD = vai(mD, [BANCO4[0] - 1, BANCO4[1] - 4.6], de(t, 3.02, T4.sobe), 3);
	mD = vai(mD, [m[0] - 1.9, m[1] + 1.1], cl((t - T4.foge) / (T4.parede - T4.foge)) ** 2 * (t > T4.foge ? 1 : 0), -1.5);
	if (t > T4.foge && t < T4.parede) {
		const o = [x + 1.2, 19.950000000000003];
		const d = [mD[0] - o[0], mD[1] - o[1]];
		const l = Math.hypot(d[0], d[1]);
		const f = mix(1, Math.max(1, 16.5 / l), Math.sin(Math.PI * cl((t - T4.foge) / (T4.parede - T4.foge))) ** .5);
		mD = [o[0] + d[0] * f, o[1] + d[1] * f];
	}
	mE = vai(mE, [x + 3.6 + 4.5 * ag, mix(32.85, 45.6, ag)], solta);
	const olha = de(t, 3.72, 4);
	p.cab = (p.cab ?? 0) - 16 * olha * (1 - .4 * pux);
	return {
		x,
		p,
		m: [
			hx,
			hy,
			lg
		],
		r: {
			...ROUPA4,
			rosto: yaw > 45 ? 1 : 0,
			yaw,
			ombros: mix(1, .62, cl(yaw / 90)),
			sobe: 0,
			chora: de(t, 1.72, 1.95) * (1 - de(t, 2.12, 2.3)),
			pontas: de(t, T4.foge + .1, T4.parede) * (1 - pux + ica),
			pegaE: [...mE, yaw > 45 || t > VOLTA4 || t < .2 ? -1 : 1],
			pegaD: [...mD, t > 2.25 ? t > T4.foge ? -1 : 1 : t > VOLTA4 || t < .2 ? 1 : -1],
			pasmo: de(t, 3.75, 3.95) * (1 - .35 * pux),
			semPiscar: t > 3.5 || t > 1.7 && t < 2.3
		}
	};
};
const corpo4 = guarda((t) => {
	const q = quem4(t);
	let x = q.x;
	let c = pedacos(x, GY4, H4, q.p, q.r);
	const leva = de(t, 3.95, 4.5);
	if (leva > 0) {
		const pux = de(t, T4.agarra, 5.1);
		const R = .314 * H4 * (.8 - .05 * pux + .13 * pux * (.5 - .5 * Math.cos((t - T4.agarra) * 8.4)));
		const m = q.r.pegaD;
		const dy = m[1] - c.oD[1];
		const falta = m[0] - Math.sqrt(Math.max((.64 * R) ** 2, R * R - dy * dy)) - c.oD[0];
		x += falta * leva;
		c = pedacos(x, GY4, H4, q.p, q.r);
	}
	return c;
});
const gola4 = (t, c) => {
	const q = quem4(t);
	const yaw = q.r.yaw;
	const cai = .022 * H4 * de(t, 1.8, 2.15) * (1 - de(t, 2.3, 2.6));
	return {
		x: (c.oE[0] + c.oD[0]) / 2,
		y: (c.oE[1] + c.oD[1]) / 2 - .4 + cai,
		rx: .135 * H4,
		rz: .112 * H4,
		yaw,
		inc: q.p.inc,
		solto: 1 - de(t, 1.36, 1.72),
		larg: q.m[2],
		sx: q.m[0],
		sy: q.m[1],
		falta: .2
	};
};
const em = (t, f) => {
	const a = HORA.t;
	HORA.t = t;
	const r = f();
	HORA.t = a;
	return r;
};
simula({
	pecas: [{
		n: 19,
		L: Array(19).fill(MANTO),
		barra: 2,
		roda: 1.42
	}],
	T: 6.6,
	antes: 1 / 96,
	ancora: (t) => em(t, () => [gola(gola4(Math.max(0, t), corpo4(Math.max(0, t)))).p]),
	chao: () => 55.3,
	fora: (t) => em(t, () => {
		const u = Math.max(0, t);
		const c = corpo4(u);
		const g = gola4(u, c);
		return porFora(g, c);
	}),
	trava: (t) => t > 1.02 && t < 1.9 ? .93 : .978,
	forma: (t) => .05 * de(t, 1.42, 1.6) * (1 - de(t, 2, 2.5)),
	inicio: (_, i, j, a) => [a[0] + .9 * Math.sin(i * 1.7 + j * 2.1), a[1] + .35 * j + .4 * Math.sin(j * 2.6 + i)],
	sopra: (t, x, y) => 46 * Math.sin(t * 2.1 + x * .16 + y * .05)
});
pagina(0, -14, [
	48,
	46.5,
	47.5,
	48.6
], [
	9.2,
	14.1,
	19.6,
	24.5
], H4);
const COMPR = 33.81;
const RC2 = .082 * 46;
const MANGA2 = 11.04;
const RM = .041 * 46;
const OS_CINCO = [
	{
		h: 46,
		largo: 1,
		roupa: {},
		rx: 1,
		falta: .22
	},
	{
		h: 46,
		largo: 1,
		roupa: {
			...DA_MANTA,
			manta: false,
			listras: 0,
			cheio: .62
		},
		rx: 1,
		falta: .22
	},
	{
		h: 63.6,
		largo: .86,
		roupa: {
			saia: .1,
			cabelo: "curto",
			barba: true,
			cheio: .36,
			cabeca: .9
		},
		rx: 1.04,
		falta: .22,
		bota: true
	},
	{
		h: 32.5,
		largo: 1,
		roupa: {
			saia: .27,
			listras: 2,
			cabelo: "pano",
			cheio: .52,
			cabeca: 1.12
		},
		rx: .86,
		falta: .2,
		tamanco: true
	},
	{
		h: 47.5,
		largo: 1.36,
		roupa: {
			saia: .16,
			listras: 1,
			cabelo: "curto",
			barba: true,
			cheio: .7,
			cabeca: .92
		},
		rx: 1.42,
		falta: .62
	}
];
const DE_LADO = {
	rosto: 1,
	yaw: 90,
	ombros: .66
};
const calcado = (q, c) => {
	const h = q.h;
	if (q.bota) return [c.pD, c.pE].map(([, j, b]) => {
		const r = .043 * h * q.largo;
		const at = (u, l) => {
			const d = [b[0] - j[0], b[1] - j[1]];
			const L = Math.hypot(d[0], d[1]);
			return [j[0] + d[0] * u - d[1] / L * l, j[1] + d[1] * u + d[0] / L * l];
		};
		return {
			fs: [tubo([
				[...at(.1, 0), r * 1.12],
				[...at(.4, 0), r],
				[...b, r * .8]
			])],
			k: .2,
			t: 0,
			dep: [{
				p: [
					at(.17, r * 1.1),
					at(.2, 0),
					at(.17, -r * 1.1)
				],
				c: true,
				e: .42,
				t: 2
			}, {
				p: [
					at(.3, r * .5),
					at(.5, r * .35),
					at(.8, r * .4)
				],
				fino: true,
				c: true,
				t: 1
			}]
		};
	});
	if (q.tamanco) return [c.pD, c.pE].map(([, , b]) => {
		const l = c.pE[2][0] === b[0] ? 1 : 1;
		const at = (a, d) => [b[0] + l * a * h, b[1] + d * h];
		return {
			fs: [chapa([
				at(-.05, .005),
				at(.03, -.012),
				at(.115, .012),
				at(.13, .036),
				at(.105, .052),
				at(.05, .052),
				at(.045, .066),
				at(.012, .066),
				at(.005, .052),
				at(-.022, .052),
				at(-.026, .066),
				at(-.056, .066),
				at(-.062, .03)
			], 1)],
			k: .2,
			t: 1,
			dep: [{
				p: [
					at(.045, -.006),
					at(.03, .026),
					at(.045, .05)
				],
				c: true,
				fino: true,
				t: 2
			}, {
				p: [at(-.05, .05), at(.11, .05)],
				fino: true,
				t: 2
			}]
		};
	});
	return [];
};
const corpoDe = (q, x, y, p, r) => {
	const fx = (m) => m ? [x + (m[0] - x) / q.largo, ...m.slice(1)] : void 0;
	const c = pedacos(x, y, q.h, p, {
		...q.roupa,
		...r,
		pegaE: fx(r.pegaE),
		pegaD: fx(r.pegaD)
	});
	return q.largo === 1 ? c : estica(c, x, q.largo);
};
const golaEm = (q, c, yaw, inc) => ({
	x: (c.oE[0] + c.oD[0]) / 2,
	y: (c.oE[1] + c.oD[1]) / 2 - .4,
	rx: .135 * 46 * q.rx,
	rz: 5.152 * q.rx,
	yaw,
	inc,
	falta: q.falta,
	nuca: q.rx > 1.2 && yaw !== 180 ? .02 : void 0
});
const comNosBracos = (c, h, coisa, perto = 1) => [
	...bloco(c.ps.filter((q) => q.la !== perto), h),
	...coisa,
	...bloco(c.ps.filter((q) => q.la === perto), h)
];
const despido = (q, c) => bloco(q.bota || q.tamanco ? [
	...c.ps.slice(0, c.iPesc),
	...calcado(q, c),
	...c.ps.slice(c.iPesc)
] : c.ps, q.h);
const vestido = (q, c, T, G, o) => {
	const { z } = gola(G);
	const ab = abasDoManto(T, z, { remendo: true });
	const s = semBracos(c);
	const cp = o.cap ?? 1;
	const bal = .5 * Math.sin((o.t ?? 0) * 5.5);
	const cd = cabecao(G, c.HR);
	const mg = (la) => manga(daGola(c.pesc, la > 0 ? c.bE : c.bD), MANGA2, RM * (q.rx > 1.2 ? 1.12 : 1), maoDe(c, la), {
		peso: 1.84,
		bal: bal * la,
		pulso: .0155 * q.h * Math.sqrt(q.largo)
	});
	const lado = o.yaw > 0 ? 1 : -1;
	const cz = capuz(c.cab[0] - (o.yaw === 180 ? 0 : lado * 5.4 * (1 - cp)), c.cab[1] + 6.7 * (1 - cp) - 2.2 * Math.sin(Math.PI * cp), RC2 * mix(.85, 1.04, cp), {
		yaw: o.capYaw ?? o.yaw,
		ang: c.ang - (o.yaw === 180 ? 0 : lado * 55 * (1 - cp)),
		largo: o.yaw === 180 ? 1.05 : 1
	});
	const cab = [...s.tronco.slice(0, 1), ...s.cabeca];
	const alto = cp < .5 ? [...cz, ...cab] : [...cab, ...cz];
	const E = .0095 * Math.sqrt(46 / q.h);
	if (o.yaw === 180) return bloco([
		...calcadoAtras(q, c),
		...s.baixo,
		...calcado(q, c),
		...mg(1),
		...mg(-1),
		...ab.tras,
		...ab.frente,
		cd,
		...cp > .02 ? cz : [...cab, capuzCaido(c.pesc[0], c.pesc[1], c.HR, 0).tras]
	], q.h, E, .0048);
	return bloco([
		...ab.tras,
		...mg(-lado),
		...o.semPes ? [] : s.baixo,
		ancas(c),
		...o.semPes ? [] : calcado(q, c),
		...ab.frente,
		cd,
		...alto,
		...mg(lado)
	], q.h, E, .0048);
};
const calcadoAtras = (_q, _c) => [];
const POSES = [
	() => ({
		p: {
			le: [0, 0],
			ld: [0, 0],
			be: [0, 0],
			bd: [0, 0]
		},
		pontas: 0,
		y: 0
	}),
	(t) => ({
		p: {
			le: [-4 - 1.4 * Math.sin(t * 2.3), -3],
			ld: [7, 4 + 1.4 * Math.sin(t * 2.3)],
			be: [0, 0],
			bd: [0, 0],
			inc: 5 + 1.2 * Math.sin(t * 2.3),
			cab: -7
		},
		pontas: .75 + .25 * Math.sin(t * 2.3),
		y: 0
	}),
	(t) => ({
		p: {
			le: [16, -20],
			ld: [30, -10],
			be: [0, 0],
			bd: [0, 0],
			inc: 33 + 1.2 * Math.sin(t * 1.7),
			cab: -15
		},
		pontas: 0,
		y: 0
	}),
	(t) => ({
		p: {
			le: [-4, -3],
			ld: [6, 3],
			be: [0, 0],
			bd: [0, 0],
			inc: 3 + 1.4 * Math.sin(t * 3.1),
			cab: -9
		},
		pontas: 0,
		y: 0
	}),
	(t) => ({
		p: {
			le: [-9, -6],
			ld: [9, 5],
			be: [0, 0],
			bd: [0, 0],
			inc: 1 + .9 * Math.sin(t * 1.9),
			cab: -2
		},
		pontas: 0,
		y: 0
	})
];
const escrevente = (n, T = 8, chao = .3) => {
	const q = OS_CINCO[n];
	const sy = -.775 * q.h;
	const corpo = (t, mao, livre, troca = false) => {
		const s = POSES[n](t);
		const c0 = corpo0(t);
		const o = c0.oE;
		const l = Math.hypot(mao[0] - o[0], mao[1] - o[1]);
		const R = .31 * q.h;
		const m = l > R ? [o[0] + (mao[0] - o[0]) * R / l, o[1] + (mao[1] - o[1]) * R / l] : mao;
		if (troca) return corpoDe(q, 0, 0, s.p, {
			...DE_LADO,
			pontas: s.pontas,
			pegaD: [...m, -1],
			pegaE: livre ? [...livre, -1] : [
				c0.oE[0] + .03 * q.h,
				c0.oE[1] + .27 * q.h,
				-1
			]
		});
		return corpoDe(q, 0, 0, s.p, {
			...DE_LADO,
			pontas: s.pontas,
			pegaE: [...m, -1],
			pegaD: livre ? [...livre, 1] : [
				c0.oD[0] + .03 * q.h,
				c0.oD[1] + .27 * q.h,
				1
			]
		});
	};
	const corpo0 = guarda((t) => {
		const s = POSES[n](t);
		return corpoDe(q, 0, 0, s.p, {
			...DE_LADO,
			pontas: s.pontas,
			pegaE: [
				10,
				sy,
				-1
			],
			pegaD: [
				0,
				sy + .25 * q.h,
				1
			]
		});
	});
	const g = (t) => em(t, () => golaEm(q, corpo0(t), 90, POSES[n](t).p.inc ?? 0));
	const pano = simula({
		pecas: [{
			n: 19,
			L: Array(19).fill(COMPR),
			barra: 2,
			roda: 1.42
		}],
		T,
		antes: 1.4,
		ancora: (t) => [gola(g(Math.max(0, t))).p],
		chao: () => chao,
		fora: (t) => {
			const u = Math.max(0, t);
			return em(u, () => porFora(g(u), corpo0(u)));
		},
		sopra: (t, x, y) => 40 * Math.sin(t * 2.1 + x * .16 + y * .05)
	});
	return {
		corpo,
		gola: g,
		pano,
		desenha: (t, mao, o = {}) => vestido(q, corpo(t, mao, o.livre, o.troca), pano(t)[0], g(t), {
			yaw: 90,
			cap: o.cap ?? 1,
			t
		})
	};
};
const braseiro = (x, y, h, r) => {
	const o = [{
		f: Array.from({ length: 19 }, (_, i) => {
			const a = i / 18 * Math.PI * 2;
			return [x + Math.sin(a) * r * 1.25, y + h - Math.cos(a) * r * .2];
		}),
		k: .6,
		x: true
	}];
	for (const l of [
		-1,
		.12,
		1
	]) {
		const f = [
			[x + l * r * .5 - .45, y + r * .62],
			[x + l * r * .5 + .45, y + r * .62],
			[x + l * r * .92 + .36, y + h],
			[x + l * r * .92 - .36, y + h]
		];
		o.push({
			f,
			k: 0
		}, {
			f,
			k: .45,
			t: 0
		}, {
			p: [...f, f[0]],
			fino: true,
			t: 1
		});
	}
	const boca = Array.from({ length: 23 }, (_, i) => {
		const a = i / 22 * Math.PI * 2;
		return [x + Math.sin(a) * r, y - Math.cos(a) * r * .24];
	});
	const cuia = [...Array.from({ length: 12 }, (_, i) => {
		const a = Math.PI * (.5 + i / 11);
		return [x + Math.sin(a) * r, y + Math.max(0, -Math.cos(a)) * r * .72];
	})];
	o.push({
		f: cuia,
		k: 0
	}, {
		f: cuia,
		k: .42,
		t: 0
	}, {
		p: cuia,
		e: .42,
		t: 1
	}, {
		p: cuia.map(([a, b]) => [x + (a - x) * .8, y + (b - y) * .8]).slice(6, 11),
		c: true,
		fino: true,
		t: 1
	}, {
		f: boca,
		k: 0
	}, {
		p: boca,
		e: .5,
		t: 2
	});
	for (let k = 0; k < 9; k++) {
		const a = hash(k, 5) * 6.28;
		const d = .78 * Math.sqrt(hash(k, 6));
		const px = x + Math.cos(a) * d * r;
		const py = y + Math.sin(a) * d * r * .2 - .25;
		const w = .7 + .6 * hash(k, 7);
		const f = [
			[px - w, py + .3],
			[px - w * .4, py - w * .55],
			[px + w * .6, py - w * .45],
			[px + w, py + .35],
			[px, py + .6]
		];
		o.push({
			f,
			k: 0
		}, {
			f,
			k: .3,
			t: k % 3 ? 4 : 5
		}, {
			p: f.slice(0, 4),
			fino: true,
			t: 5
		});
	}
	return o;
};
OS_CINCO[1];
const passada = (dist, h, dir, f = 0) => {
	const p = andando(Math.abs(dist) / (.36 * h) * (Math.PI / 2) + f, 1);
	return dir > 0 ? p : espelhada(p);
};
const espelhada = (p) => {
	const n = ([a, b]) => [-a, -b];
	return {
		le: n(p.ld),
		ld: n(p.le),
		be: n(p.bd),
		bd: n(p.be),
		inc: -(p.inc ?? 0),
		cab: -(p.cab ?? 0)
	};
};
const G2 = {
	x: 8,
	y: 27.4,
	u: 7.6
};
const YS2 = [
	14.1,
	19.6,
	24.5
];
grande5(0, G2.x, G2.y, G2.u);
const F1 = PAREDE5[0];
const linha2 = (x, y, ws) => {
	let a = x;
	return pedaco(ws.map((w) => {
		const f = umaFrase(w, a, y, 46, LETRAS[0]);
		a = f.x1 + LETRAS[0].frase * LETRAS[0].u * 46;
		return f;
	}));
};
pedaco([
	linha2(27, YS2[0], [
		F1[0].slice(1),
		F1[1],
		F1[2],
		F1[3],
		F1[0],
		F1[1]
	]),
	linha2(27, YS2[1], [
		F1[2],
		F1[3],
		F1[0],
		F1[1],
		F1[2],
		F1[3]
	]),
	linha2(27, YS2[2], [
		F1[0],
		F1[1],
		F1[2],
		F1[3],
		F1[0],
		F1[1]
	])
]);
pagina(0, -14, [
	48,
	46.5,
	47.5,
	48.6
], [
	9.2,
	14.1,
	19.6,
	24.5
], 46);
escrevente(1, 8);
grande5(1, 76.5, 13.6, 3.9);
const JA5 = umaFrase(PAREDE5[1][0].slice(1), 85.4, 14.6, 46, LETRAS[1]);
aoLongo(umaFrase(PAREDE5[1][1], JA5.x1 + 5.4, 14.6, 46, LETRAS[1]), -.4, 9);
// src/ui/final/murais.ts
const sombra = (x, y, h, k = .55) => ({
	f: roda(x, y + .3, .2 * h, 14, .032 * h),
	k,
	x: true
});
const passo = (t, por = 12, fase = 0) => Math.floor(t * por + fase);
const senta = (x, gy, tampo, h, r, t, u, ma, f, fala = 0) => {
	const p = {
		le: [mix(-4, 94, u), mix(-3, 5, u)],
		ld: [mix(5, 86, u), mix(3, -2, u)],
		be: [0, 0],
		bd: [0, 0],
		inc: mix(4, 9, u) + 16 * Math.sin(Math.PI * u) + 1.2 * Math.sin(t * 1.3 + f),
		cab: mix(4, -2, u) + 3 * Math.sin(t * .7 + f) + 5 * fala * Math.sin(t * 4.3 + f)
	};
	const R = {
		...r,
		rosto: 1,
		yaw: 90,
		ombros: .7,
		serio: false
	};
	const c0 = pedacos(x, 0, h, p, {
		...R,
		pegaE: [
			x + 6,
			-20,
			-1
		],
		pegaD: [
			x + 7,
			-20,
			-1
		]
	});
	const y = mix(gy, tampo - .05 * h - c0.pE[0][1], u);
	const o = [c0.oE[0], c0.oE[1] + y];
	const v = Math.hypot(ma[0] - o[0], ma[1] - o[1]) || 1;
	const l = Math.min(1, .285 * h / v);
	const e = .012 * h * Math.sin(t * 1.8 + f);
	const m = [o[0] + (ma[0] - o[0]) * l, o[1] + (ma[1] - o[1]) * l + e];
	return pedacos(x, y, h, p, {
		...R,
		ri: fala,
		pegaE: [
			m[0],
			m[1],
			-1
		],
		pegaD: [
			m[0] + .03 * h,
			m[1] - .03 * h - 1.6 * e,
			-1
		]
	});
};
const assento = (x, gy, w, h, s) => {
	const f = [
		[x - w, gy],
		[x - w * 1.04, gy - h * .6],
		[x - w * .86, gy - h],
		[x + w * .8, gy - h * 1.03],
		[x + w * 1.05, gy - h * .66],
		[x + w, gy]
	];
	const T = [
		f[1],
		f[2],
		f[3],
		f[4],
		[x + w * .7, gy - h * .72],
		[x - w * .7, gy - h * .68]
	];
	return [
		{
			f: roda(x, gy + .2, w * 1.3, 14, w * .22),
			k: .55,
			x: true
		},
		{
			f,
			k: 0
		},
		{
			f,
			k: .3,
			t: 5
		},
		{
			f: T,
			k: .4,
			t: 0
		},
		{
			p: [...f, f[0]],
			e: .34,
			t: 1
		},
		{
			p: [
				f[1],
				[x - w * .7, gy - h * .68],
				[x + w * .7, gy - h * .72],
				f[4]
			],
			fino: true,
			t: 1
		},
		...[
			0,
			1,
			2
		].map((k) => ({
			p: [[x + w * (hash(k, s) - .5), gy - h * .5], [x + w * (hash(k, s) - .35), gy - h * .2]],
			apaga: true,
			fino: true
		}))
	];
};
const FOGO = {
	x: 88,
	y: 34.5
};
const labaredas = (t, a) => {
	const o = [];
	const { x, y } = FOGO;
	const lingua = (cx, w, h, f, k, tom) => {
		const b = Math.sin(t * 5.1 + f) * .5 + Math.sin(t * 8.7 + f * 2.3) * .3;
		const H = h * a * (.82 + .18 * Math.sin(t * 6.3 + f * 1.7) + .08 * Math.sin(t * 13 + f));
		const E = [];
		const Dd = [];
		for (let i = 0; i <= 7; i++) {
			const u = i / 7;
			const r = w * Math.sin(Math.PI * Math.min(1, u * .86 + .2)) ** .8 * (1 - u ** 2.6);
			const c = cx + b * w * u * u * 1.3 + .3 * w * Math.sin(u * 5 - t * 7 + f) * u;
			E.push([c - r, y - H * u]);
			Dd.unshift([c + r, y - H * u]);
		}
		return {
			f: [...E, ...Dd],
			k,
			t: tom
		};
	};
	const L = [
		[
			-3.9,
			1.7,
			8,
			1
		],
		[
			3.7,
			1.8,
			9,
			4
		],
		[
			-1.6,
			2.4,
			13.5,
			2.2
		],
		[
			1.7,
			2.3,
			12,
			3.1
		],
		[
			.1,
			2.6,
			16,
			.4
		]
	];
	for (const [dx, w, h, f] of L) o.push({
		...lingua(x + dx, w * 1.16, h * 1.06, f, 0, 8),
		k: 0
	}, lingua(x + dx, w * 1.12, h * 1.04, f, .9, 8));
	for (const [dx, w, h, f] of L) o.push(lingua(x + dx * .92, w * .74, h * .74, f, .95, 6));
	for (const [dx, w, h, f] of L.slice(2)) o.push(lingua(x + dx * .8, w * .4, h * .42, f, 1, 3));
	for (let k = 0; k < 11; k++) {
		const v = (hash(k, 3) + t * (.24 + .2 * hash(k, 4))) % 1;
		if (v < a) o.push({
			dot: [
				x + 7 * (hash(k, 5) - .5) + 3 * Math.sin(v * 7 + k) * v,
				y - 8 - 27 * v,
				.24 * (1.25 - v)
			],
			t: v < .5 ? 6 : 8
		});
	}
	return o;
};
const VEM = [
	{
		k: .38,
		x: 66.5,
		gy: 39.5,
		h: 26,
		d: 1,
		r: {
			saia: .25,
			listras: 2,
			cabelo: "solto",
			cheio: .5
		},
		de: 42
	},
	{
		k: .47,
		x: 108.5,
		gy: 38.6,
		h: 27,
		d: -1,
		r: {
			saia: .11,
			listras: 3,
			cabelo: "curto",
			barba: true,
			cheio: .4
		},
		de: 128,
		leva: "trouxa"
	},
	{
		k: .56,
		x: 75.5,
		gy: 35.6,
		h: 24.5,
		d: 1,
		r: {
			saia: .1,
			listras: 1,
			cabelo: "curto",
			cheio: .62
		},
		de: 42
	},
	{
		k: .65,
		x: 100.4,
		gy: 35.6,
		h: 24,
		d: -1,
		r: {
			saia: .26,
			listras: 1,
			cabelo: "pano",
			cheio: .42
		},
		de: 128
	},
	{
		k: .74,
		x: 113.5,
		gy: 47.5,
		h: 27,
		d: -1,
		r: {
			saia: .22,
			listras: 2,
			cabelo: "coque",
			cheio: .55
		},
		de: 128,
		leva: "pao"
	}
];
const VAI = 12;
const levam = (v) => Math.abs(v.x - v.de) / VAI;
const chega = (v, t, q) => {
	const ka = cl(q / levam(v));
	const u = suave((q - levam(v)) / .9);
	const f = v.k * 40;
	const dist = Math.abs(v.x - v.de);
	const s = dist * ka;
	const x = v.x - v.d * (dist - s);
	const g = [];
	const fala = u >= 1 ? Math.max(0, Math.sin(t * .31 + f)) ** 6 : 0;
	let i;
	if (u <= 0) {
		const ps = passada(s, v.h, 1);
		const R = {
			...v.r,
			rosto: 1,
			yaw: 90
		};
		const m = [v.x + .15 * v.h, v.gy - .44 * v.h];
		i = v.leva ? comNosBracos(pedacos(v.x, v.gy, v.h, ps, {
			...R,
			cotovelo: true,
			pegaE: [
				m[0],
				m[1],
				-1
			],
			pegaD: [
				m[0] + .05 * v.h,
				m[1] - .02 * v.h,
				-1
			]
		}), v.h, coisa(v.leva, m[0] + .02 * v.h, m[1] - .01 * v.h, v.h)) : figura(v.x, v.gy, v.h, ps, R);
		g.push(sombra(v.x, v.gy, v.h));
	} else {
		const c = senta(v.x, v.gy, v.gy - .25 * v.h, v.h, v.r, t, u, v.leva === "pao" ? [v.x + .16 * v.h, v.gy - .42 * v.h] : [v.x + .6 * v.h, v.gy - .5 * v.h - .03 * v.h * Math.sin(t * .9 + f)], f, fala);
		i = v.leva === "pao" ? comNosBracos(c, v.h, coisa("pao", c.bE[2][0] + .03 * v.h, c.bE[2][1] - .02 * v.h, v.h)) : bloco(c.ps, v.h);
		if (v.leva === "trouxa") g.push(...coisa("trouxa", v.x - .2 * v.h, v.gy - .02 * v.h, v.h));
	}
	return [{
		i: [...g, ...v.d < 0 ? espelha(i, v.x) : i],
		dx: x - v.x,
		ferve: 0,
		treme: .1
	}];
};
const coisa = (q, x, y, h) => {
	const s = .09 * h;
	if (q === "pao") {
		const f = chapa([
			[x - s, y + .1 * s],
			[x - .6 * s, y - .55 * s],
			[x + .6 * s, y - .6 * s],
			[x + 1.05 * s, y + .05 * s],
			[x + .6 * s, y + .5 * s],
			[x - .6 * s, y + .5 * s]
		], 2);
		return [
			{
				f: f(.32),
				k: 0
			},
			{
				f: f(0),
				k: .9,
				t: 1
			},
			...[
				-.4,
				.05,
				.5
			].map((k) => ({
				p: [[x + (k - .12) * s, y - .42 * s], [x + (k + .12) * s, y + .1 * s]],
				apaga: true,
				e: .14 * s
			}))
		];
	}
	const f = chapa([
		[x - 1.1 * s, y],
		[x - .95 * s, y - .85 * s],
		[x - .1 * s, y - 1.3 * s],
		[x + .9 * s, y - .9 * s],
		[x + 1.1 * s, y]
	], 2);
	return [
		{
			f: f(.32),
			k: 0
		},
		{
			f: f(0),
			k: .5,
			t: 0
		},
		{
			p: [...f(0), f(0)[0]],
			e: .3,
			t: 2
		},
		{
			p: [
				[x - .1 * s, y - 1.25 * s],
				[x - .5 * s, y - 1.75 * s],
				[x - .05 * s, y - 1.5 * s],
				[x + .4 * s, y - 1.8 * s],
				[x + .05 * s, y - 1.25 * s]
			],
			e: .3,
			t: 2
		}
	];
};
const deCostas = (ela, t) => {
	const x = ela ? 101.5 : 74.5;
	const y = 42.6 + .12 * Math.sin(t * 1.4 + (ela ? 2 : 0));
	const R = 3.05;
	const vira = 4 * Math.sin(t * .37 + (ela ? 1.2 : 0)) * (ela ? -1 : 1);
	const c = costas(x, y, R, {
		cab: vira,
		cabelo: ela ? "coque" : "curto",
		bordado: 1,
		vento: 0,
		t: 0,
		cheio: ela ? .26 : .56
	});
	if (!ela) return c;
	const cp = capuzCaido(x, y + 1.72 * R, 1.28 * R, 0);
	const saco = chapa([
		[x - 1.25 * R, y + 1.55 * R],
		[x, y + 2 * R],
		[x + 1.25 * R, y + 1.55 * R],
		[x + 1.3 * R, y + 2.5 * R],
		[x + .75 * R, y + 3.6 * R],
		[x, y + 4.15 * R],
		[x - .75 * R, y + 3.6 * R],
		[x - 1.3 * R, y + 2.5 * R]
	], 2);
	return [
		...c,
		{
			f: saco(.4),
			k: 0
		},
		{
			f: saco(.1),
			k: .97
		},
		{
			f: saco(-.3),
			k: .2,
			t: 4
		},
		{
			p: [
				[x - .9 * R, y + 1.95 * R],
				[x - .35 * R, y + 2.5 * R],
				[x + .35 * R, y + 2.5 * R],
				[x + .9 * R, y + 1.95 * R]
			],
			c: true,
			e: .09 * R,
			t: 0
		},
		{
			p: [
				[x - .8 * R, y + 2.7 * R],
				[x - .1 * R, y + 3.35 * R],
				[x + .6 * R, y + 2.85 * R]
			],
			c: true,
			fino: true,
			t: 5
		},
		...cp.frente.fs.map((f) => ({
			p: [...f(0), f(0)[0]],
			fino: true,
			t: 1
		}))
	];
};
const relogio = () => {
	const q = /* @__PURE__ */ new Map();
	return (de, t, k) => {
		if (k < de) return -1;
		let a = q.get(de);
		if (a === void 0) q.set(de, a = t - (k - de) * 45);
		return t - a;
	};
};
const cumprir = () => {
	const desde = relogio();
	const luzP = (x, y) => cl(.1 + .6 * Math.exp(-((x - FOGO.x) ** 2) / 900 - (y - 20) ** 2 / 420) - .004 * Math.abs(x - 88));
	const luzC = (x, y) => cl(.1 + .56 * Math.exp(-((x - FOGO.x) ** 2) / 800 - (y - 40) ** 2 / 190));
	const pecas = [
		{
			de: 0,
			ate: .09,
			area: true,
			g: () => [{
				i: pedra(36, 128, -12, 30, 7, 23, luzP),
				ferve: 0
			}]
		},
		{
			de: .05,
			ate: .13,
			area: true,
			g: () => [{
				i: lajes(36, 128, 30, 64, 88, luzC),
				ferve: 0
			}]
		},
		{
			de: .12,
			ate: .165,
			g: () => [{
				i: braseiro(FOGO.x, FOGO.y, 12, 6.6),
				ferve: 0
			}]
		},
		...VEM.map((v) => ({
			de: v.k - .03,
			ate: v.k,
			g: () => [{
				i: assento(v.x - .02 * v.h * v.d, v.gy + .2, .15 * v.h, .25 * v.h, v.k * 100),
				ferve: 0
			}]
		}))
	];
	const acende = (k) => de(k, .165, .2);
	return {
		cor: {
			papel: [
				0,
				0,
				0
			],
			ceu: [[
				7,
				8,
				17
			], [
				24,
				24,
				46
			]],
			somem: [44, 60],
			tons: {
				[-1]: [
					138,
					138,
					158
				],
				0: [
					150,
					148,
					172
				],
				1: [
					176,
					174,
					192
				],
				2: [
					204,
					201,
					208
				],
				3: [
					236,
					233,
					228
				],
				4: [
					52,
					56,
					88
				],
				5: [
					88,
					92,
					130
				],
				6: [
					255,
					186,
					92
				],
				7: [
					140,
					220,
					232
				],
				8: [
					226,
					92,
					34
				],
				9: [
					255,
					255,
					255
				]
			},
			quente: {
				[-1]: [
					176,
					140,
					118
				],
				0: [
					204,
					164,
					128
				],
				1: [
					230,
					190,
					146
				],
				2: [
					248,
					214,
					168
				],
				3: [
					255,
					238,
					202
				],
				4: [
					92,
					62,
					62
				],
				5: [
					146,
					104,
					88
				],
				6: [
					255,
					192,
					96
				],
				7: [
					255,
					220,
					160
				],
				8: [
					236,
					96,
					32
				],
				9: [
					255,
					255,
					255
				]
			}
		},
		fogo: {
			x: FOGO.x,
			y: 34,
			r: 35,
			forca: (t, k) => acende(k) * (1.12 + .03 * Math.sin(t * 7.1) + .03 * Math.sin(t * 11.7 + 1))
		},
		pecas,
		quadro: (t, k) => {
			const m = [];
			const poe = (v) => {
				if (k < v.k) return;
				const q = desde(v.k, t, k);
				const anda = q < levam(v) + .95;
				const ka = cl(q / levam(v));
				const dist = Math.abs(v.x - v.de);
				const x = -v.d * dist * (1 - ka);
				m.push({
					id: `v${v.k}`,
					n: anda ? passo(t) : 1e6 + passo(t, 4, v.k * 7),
					c: [
						v.x - 17,
						v.gy - 31,
						v.x + 17,
						v.gy + 3
					],
					dx: x,
					g: () => chega(v, t, q).map((g) => ({
						...g,
						dx: 0
					}))
				});
			};
			VEM.filter((v) => v.gy < 41).forEach(poe);
			if (k > .165) m.push({
				id: "fogo",
				n: passo(t),
				c: [
					FOGO.x - 12,
					-4,
					FOGO.x + 12,
					FOGO.y + .6
				],
				g: () => [{
					i: labaredas(t, acende(k)),
					ferve: 0
				}]
			});
			VEM.filter((v) => v.gy >= 41).forEach(poe);
			for (const ela of [false, true]) m.push({
				id: ela ? "ela" : "ele",
				n: passo(t, 3, ela ? .5 : 0),
				u: cl((k - (ela ? .3 : .2)) / .09),
				c: ela ? [
					90,
					37,
					114,
					60
				] : [
					63,
					37,
					87,
					60
				],
				g: () => [{
					i: deCostas(ela, t),
					ferve: 0,
					treme: .08
				}]
			});
			return m;
		}
	};
};
const ESTRADA = 52.6;
const PASSO = 17;
const CASAS = Array.from({ length: 24 }, (_, n) => ({
	x: 84 + n * 37 + 9 * hash(n, 2),
	w: 15 + 5 * hash(n, 3),
	h: 9 + 3.4 * hash(n, 4),
	y: 30.4 + 1.9 * hash(n, 5),
	gente: n % 5,
	s: n
}));
const casaL = (c, t) => {
	const { w, h, s } = c;
	const o = [];
	const P = [
		[0, 0],
		[0, -h],
		[w, -h],
		[w, 0]
	];
	const tel = [
		[-1.2, -h + .3],
		[w * .2, -h - h * .62],
		[w * .8, -h - h * .62],
		[w + 1.2, -h + .3]
	];
	const cx = w * (.3 + .35 * hash(s, 6));
	if (s % 3 !== 1) {
		for (let k = 0; k < 7; k++) {
			const v = (k / 7 + t * .09) % 1;
			o.push({
				f: roda(cx + 5.5 * v * v + .8 * Math.sin(v * 6 + s), -h * 1.72 - 9.5 * v, .7 + 1.5 * v, 10, .6 + 1.1 * v),
				k: .5 * (1 - v),
				t: 2,
				v: true
			});
		}
		o.push({
			f: [
				[cx - .8, -h * 1.4],
				[cx - .8, -h * 1.75],
				[cx + .8, -h * 1.75],
				[cx + .8, -h * 1.4]
			],
			k: .6,
			t: 5
		}, {
			p: [
				[cx - .8, -h * 1.4],
				[cx - .8, -h * 1.75],
				[cx + .8, -h * 1.75],
				[cx + .8, -h * 1.4]
			],
			fino: true,
			t: 2
		});
	}
	o.push({
		f: P,
		k: 0
	}, {
		f: P,
		k: .62,
		t: 5
	}, {
		p: [
			P[0],
			P[1],
			P[2],
			P[3]
		],
		e: .24,
		t: 2
	}, {
		f: tel,
		k: 0
	}, {
		f: tel,
		k: .72,
		t: 4
	}, {
		p: [...tel, tel[0]],
		e: .26,
		t: 2
	});
	for (let r = 1; r < 4; r++) {
		const v = r / 4;
		const a = mix(tel[1][0], tel[0][0], v);
		const b = mix(tel[2][0], tel[3][0], v);
		const y = mix(tel[1][1], tel[0][1], v);
		o.push({
			p: Array.from({ length: 9 }, (_, i) => [mix(a, b, i / 8), y + (i % 2 ? .3 : -.1)]),
			fino: true,
			t: 0
		});
	}
	for (let k = 0; k < 9; k++) {
		const a = 1 + (w - 4) * hash(k, s + 9);
		const b = -.8 - (h - 2) * hash(k, s + 19);
		o.push({
			p: [[a, b], [a + 1.5, b]],
			fino: true,
			t: 4
		});
	}
	const px = w * .24;
	const jx = w * .7;
	o.push({
		f: [
			[px - 1.6, 0],
			[px - 1.6, -5.4],
			[px + 1.6, -5.4],
			[px + 1.6, 0]
		],
		k: 0
	}, {
		p: [
			[px - 1.6, 0],
			[px - 1.6, -5.4],
			[px + 1.6, -5.4],
			[px + 1.6, 0]
		],
		e: .24,
		t: 2
	}, {
		f: [
			[jx - 1.8, -3.2],
			[jx - 1.8, -6.6],
			[jx + 1.8, -6.6],
			[jx + 1.8, -3.2]
		],
		k: 0
	}, {
		p: [...[
			[jx - 1.8, -3.2],
			[jx - 1.8, -6.6],
			[jx + 1.8, -6.6],
			[jx + 1.8, -3.2],
			[jx - 1.8, -3.2]
		]],
		e: .24,
		t: 2
	});
	const Q = [
		{
			saia: .24,
			listras: 1,
			cabelo: "coque"
		},
		{
			saia: .1,
			cabelo: "curto"
		},
		{
			saia: .25,
			cabelo: "pano"
		}
	][s % 3];
	const ac = Math.sin(t * 5 + s);
	if (c.gente === 0) o.push(...figura(px + 3.4, .6, 7.6, {
		le: [-5, -3],
		ld: [6, 3],
		be: [-14, -8],
		bd: [148 + 16 * ac, 164 + 24 * ac]
	}, Q));
	else if (c.gente === 1) {
		const [a, b] = [w + 1.4, w + 13];
		o.push({
			p: [[a, 0], [a, -6.8]],
			e: .26,
			t: 1
		}, {
			p: [[b, 0], [b, -6.8]],
			e: .26,
			t: 1
		}, {
			p: [
				[a, -6.6],
				[(a + b) / 2, -5.9],
				[b, -6.6]
			],
			c: true,
			fino: true,
			t: 2
		});
		for (let k = 0; k < 3; k++) {
			const q = a + 1.6 + k * 2.5;
			const v = .35 * Math.sin(t * 2.4 + k);
			const f = [
				[q, -6.1],
				[q + 1.9, -6],
				[q + 2 + v, -3],
				[q + .1 + v, -3.1]
			];
			o.push({
				f,
				k: 0
			}, {
				f,
				k: .9,
				t: 2
			});
		}
		o.push(...figura(b - 2.2, .8, 7.6, {
			le: [-5, -3],
			ld: [6, 3],
			be: [-152, -168],
			bd: [-120 + 8 * ac, -160],
			inc: -4
		}, Q));
	} else if (c.gente === 2) for (let k = 0; k < 2; k++) {
		const v = t * .55 + k * .42;
		const a = v % 2 < 1 ? v % 1 : 1 - v % 1;
		const d = v % 2 < 1 ? 1 : -1;
		const f = figura(0, 0, 5.4, passada(a * 15 + 40, 5.4, 1, k), {
			crianca: true,
			saia: .1,
			cabelo: "curto"
		});
		o.push(...(d < 0 ? espelha(f, 0) : f).map((i) => anda(i, w * .1 + a * 15, 1.4 + k * .7)));
	}
	else if (c.gente === 3) {
		o.push({
			f: roda(jx + .25 * ac * .4, -5.1, .74, 10, .86),
			k: 1,
			t: 2
		}, {
			f: [
				[jx - 1.1, -3.2],
				[jx - .8, -4.2],
				[jx + .8, -4.2],
				[jx + 1.1, -3.2]
			],
			k: .9,
			t: 0
		});
		o.push(...figura(px + 2.8, .5, 7.8, {
			le: [-5, -3],
			ld: [6, 3],
			be: [-20, 30],
			bd: [20, -30],
			cab: 6 * Math.sin(t * .9 + s)
		}, Q));
	} else if (c.gente === 4) {
		const sobe = Math.max(0, Math.sin(t * 3.4 + s));
		o.push({
			p: [[w + .5, .4], [w * .84, -h - 1.4]],
			e: .24,
			t: 1
		}, {
			p: [[w + 1.8, .4], [w * .92, -h - 1.4]],
			e: .24,
			t: 1
		}, ...[
			.15,
			.35,
			.55,
			.75
		].map((v) => ({
			p: [[mix(w + .5, w * .84, v), mix(.4, -h - 1.4, v)], [mix(w + 1.8, w * .92, v), mix(.4, -h - 1.4, v)]],
			fino: true,
			t: 1
		})));
		o.push(...figura(w * .62, -h * 1.34, 7.4, {
			le: [-30, 34],
			ld: [30, -34],
			be: [40 + 60 * sobe, 60 + 70 * sobe],
			bd: [30, 60],
			inc: 22,
			cab: 8
		}, Q));
	}
	return o;
};
const anda = (i, dx, dy) => "dot" in i ? {
	...i,
	dot: [
		i.dot[0] + dx,
		i.dot[1] + dy,
		i.dot[2]
	]
} : "f" in i ? {
	...i,
	f: i.f.map(([a, b]) => [a + dx, b + dy])
} : "p" in i ? {
	...i,
	p: i.p.map(([a, b]) => [a + dx, b + dy])
} : i;
const beira = (n, t) => {
	const q = n % 5;
	const s = n * 7 + 1;
	if (q === 0 || q === 3) {
		const h = q ? 15 : 19;
		const o = [{
			f: roda(1, .3, h * .36, 16, 1),
			k: .4,
			x: true
		}];
		const tr = [
			[-.8, 0],
			[-.55, -h * .4],
			[.55, -h * .4],
			[.9, 0]
		];
		o.push({
			f: tr,
			k: 0
		}, {
			f: tr,
			k: .6,
			t: 5
		}, {
			p: [tr[0], tr[1]],
			e: .26,
			t: 1
		}, {
			p: [tr[3], tr[2]],
			e: .26,
			t: 1
		});
		for (let k = 0; k < 7; k++) {
			const a = hash(k, s) * 6.28;
			const d = h * .2 * hash(k, s + 1) ** .5;
			const v = .25 * Math.sin(t * 1.5 + k);
			const [x, y, r] = [
				d * Math.cos(a) * 1.3 + v,
				-h * .66 + d * Math.sin(a),
				h * (.17 + .08 * hash(k, s + 2))
			];
			o.push({
				f: roda(x, y, r + .35, 14, r * .86 + .35),
				k: .9,
				t: 1
			}, {
				f: roda(x, y, r, 14, r * .86),
				k: 0
			}, {
				f: roda(x, y, r, 14, r * .86),
				k: .52,
				t: 5
			});
		}
		for (let k = 0; k < 26; k++) {
			const a = hash(k, s + 5) * 6.28;
			const d = h * .32 * hash(k, s + 6) ** .5;
			const [x, y] = [d * Math.cos(a) * 1.2, -h * .66 + d * Math.sin(a) * .9];
			o.push({
				p: [
					[x - .5, y + .2],
					[x, y - .35],
					[x + .5, y + .2]
				],
				fino: true,
				t: k % 3 ? 1 : 2
			});
		}
		return o;
	}
	if (q === 1) return Array.from({ length: 5 }, (_, k) => k * 5.4).flatMap((x, k) => [{
		p: [[x, .2], [x + .2, -4.6 - .6 * hash(k, s)]],
		e: .5,
		t: 1
	}, ...k < 4 ? [-3.7, -1.9].map((y, r) => ({
		p: [
			[x, y],
			[x + 2.7, y + .3],
			[x + 5.4, y + (hash(k + r, s) - .5)]
		],
		e: .36,
		t: 0
	})) : []]);
	if (q === 2) {
		const f = chapa([
			[-5, 0],
			[-4.6, -3.4],
			[-2.4, -6.6],
			[0, -7.6],
			[2.6, -6.4],
			[4.6, -3.2],
			[5, 0]
		], 2);
		return [
			{
				f: roda(.6, .3, 6.4, 16, .9),
				k: .4,
				x: true
			},
			{
				f: f(0),
				k: 0
			},
			{
				f: f(0),
				k: .78,
				t: 0
			},
			{
				p: f(0),
				e: .3,
				t: 2
			},
			...Array.from({ length: 26 }, (_, k) => {
				const x = 8.4 * (hash(k, s) - .5);
				const y = -.6 - (6.4 - .32 * x * x) * hash(k, s + 1);
				return {
					p: [[x, y], [x + .35 * Math.sign(x), y + 1.2]],
					apaga: k % 2 === 0,
					fino: true,
					t: 3
				};
			}),
			{
				p: [[3.4, .2], [6.2, -8.4]],
				e: .3,
				t: 1
			}
		];
	}
	return [...Array.from({ length: 11 }, (_, k) => {
		const r = k < 5 ? 0 : k < 9 ? 1 : 2;
		const x = [
			k,
			k - 4.4,
			k - 8
		][r] * 2.9 - 5;
		const y = -r * 1.7;
		const w = 2.5 + .4 * hash(k, s);
		const f = [
			[x, y],
			[x + .1, y - 1.5],
			[x + w, y - 1.55],
			[x + w + .1, y]
		];
		return [
			{
				f,
				k: 0
			},
			{
				f,
				k: .7,
				t: k % 3 ? 5 : 0
			},
			{
				p: [...f, f[0]],
				fino: true,
				t: 2
			}
		];
	}).flat(), ...passaro(1.6, -5.2, 2.2, 1, 0, 0, t)];
};
const caderno = (x, y, h) => {
	const at = (p, q) => [x + (p - .12 * q) * h, y + (q + .12 * p) * h];
	const R = (a, b, c, e) => [
		at(a, b),
		at(c, b),
		at(c, e),
		at(a, e)
	];
	const C = R(-.15, -.075, .15, .075);
	return [
		{
			f: R(-.163, -.088, .163, .1),
			k: 0
		},
		{
			f: R(-.145, .06, .145, .09),
			k: 1,
			t: 3
		},
		{
			f: C,
			k: 0
		},
		{
			f: C,
			k: .95,
			t: 8
		},
		{
			p: [...C, C[0]],
			e: .36,
			t: 3
		},
		{
			p: [at(-.1, -.07), at(-.1, .07)],
			e: .3,
			t: 3
		},
		{
			p: [at(-.145, .075), at(.145, .075)],
			apaga: true,
			fino: true
		}
	];
};
const caminhante = (t, dist, u) => {
	const h = 30;
	const x = 0;
	const p = passada(dist, h, 1);
	const ps = u > 0 ? p : {
		le: [-5, -3],
		ld: [6, 3],
		be: [0, 0],
		bd: [0, 0],
		inc: 1,
		cab: 0
	};
	const f = dist / (.36 * h) * (Math.PI / 2);
	const m = [2.5500000000000003, -.455 * h + .004 * h * Math.sin(2 * f)];
	const c = pedacos(x, 0, h, {
		...ps,
		cab: -5 + 2.5 * Math.sin(t * .5)
	}, {
		saia: .12,
		listras: 1,
		cabelo: "curto",
		cheio: .7,
		rosto: 1,
		yaw: 90,
		ombros: .75,
		cotovelo: true,
		vento: -.25 + .12 * Math.sin(t * 2.2),
		pegaE: [
			m[0],
			m[1],
			-1
		],
		pegaD: [
			x + .19 * h * Math.sin(f) + .03 * h,
			-.4 * h - .03 * h * Math.abs(Math.sin(f)),
			-1
		]
	});
	return [sombra(-1.4, 0, h, .6), ...comNosBracos(c, h, caderno(x - .02 * h, -.545 * h, h), 1)];
};
const absolver = () => {
	const desde = relogio();
	const morro = (x, a, s) => a - 5 * Math.sin(x * .045 + s) - 2.4 * Math.sin(x * .11 + s * 2.1);
	const crista = (a, s) => Array.from({ length: 24 }, (_, k) => [34 + k * 4, morro(34 + k * 4, a, s)]);
	const C1 = crista(21, .7);
	const C2 = crista(27, 3.1);
	const campo = (P, k, t) => {
		const f = [
			...P,
			[130, 62],
			[34, 62]
		];
		return [{
			f,
			k: 0
		}, {
			f,
			k,
			t
		}];
	};
	const pecas = [
		{
			de: 0,
			ate: .05,
			g: () => [{
				i: [{
					p: Array.from({ length: 24 }, (_, k) => [38 + k * 4, 45.8 + .4 * Math.sin(k * 1.7)]),
					e: .42,
					t: 2
				}, {
					p: Array.from({ length: 24 }, (_, k) => [38 + k * 4, 57.2 + .5 * Math.sin(k * 1.3 + 1)]),
					e: .55,
					t: 2
				}],
				ferve: 0
			}]
		},
		{
			de: .04,
			ate: .1,
			g: () => [{
				i: [
					{
						f: roda(101, 3, 4.6, 26),
						k: 0
					},
					{
						f: roda(101, 3, 4.6, 26),
						k: 1,
						t: 3
					},
					...Array.from({ length: 12 }, (_, k) => {
						const a = k / 12 * 6.283;
						const r = k % 2 ? 9 : 7.8;
						return {
							p: [[101 + Math.sin(a) * 6.2, 3 - Math.cos(a) * 6.2], [101 + Math.sin(a) * r, 3 - Math.cos(a) * r]],
							e: .4,
							t: 2
						};
					}),
					...[
						[
							70,
							4,
							1
						],
						[
							84,
							9.6,
							.7
						],
						[
							115,
							11,
							.85
						]
					].flatMap(([x, y, s]) => [
						[
							-3.4,
							.3,
							2
						],
						[
							0,
							-.7,
							2.9
						],
						[
							3.7,
							.2,
							2.1
						],
						[
							6.4,
							.6,
							1.3
						]
					].map(([a, b, r]) => ({
						f: roda(x + a * s, y + b * s, r * s, 14, r * .62 * s),
						k: .42,
						t: 0,
						v: true
					})))
				],
				ferve: 0
			}]
		},
		{
			de: .07,
			ate: .13,
			area: true,
			g: () => [{
				i: [
					...campo(C1, .34, 4),
					{
						p: C1,
						e: .3,
						t: 0
					},
					...campo(C2, .5, 4),
					{
						p: C2,
						e: .34,
						t: 1
					},
					...Array.from({ length: 60 }, (_, k) => {
						const x = 36 + 86 * hash(k, 1);
						const y = mix(morro(x, 27, 3.1) + 1.4, 45, hash(k, 2));
						const l = 1 + 2 * hash(k, 3);
						return {
							p: [[x, y], [x + l, y - .1]],
							fino: true,
							t: k % 4 ? 5 : 0
						};
					})
				],
				ferve: 0
			}]
		},
		{
			de: .09,
			ate: .14,
			area: true,
			g: () => [{
				i: [
					{
						f: [
							[34, 45.8],
							[130, 45.8],
							[130, 57.2],
							[34, 57.2]
						],
						k: 0
					},
					{
						f: [
							[34, 45.8],
							[130, 45.8],
							[130, 57.2],
							[34, 57.2]
						],
						k: .5,
						t: 5
					},
					{
						f: [
							[34, 48.6],
							[130, 48.6],
							[130, 49.7],
							[34, 49.7]
						],
						k: .4,
						t: 4
					},
					{
						f: [
							[34, 53.6],
							[130, 53.6],
							[130, 55],
							[34, 55]
						],
						k: .4,
						t: 4
					},
					{
						p: [[34, 45.8], [130, 45.8]],
						e: .42,
						t: 2
					},
					{
						p: [[34, 57.2], [130, 57.2]],
						e: .55,
						t: 2
					}
				],
				ferve: 0
			}]
		}
	];
	const K0 = .15;
	return {
		cor: {
			papel: [
				0,
				0,
				0
			],
			ceu: [[
				58,
				84,
				116
			], [
				112,
				116,
				116
			]],
			somem: [44, 60],
			tons: {
				[-1]: [
					172,
					168,
					164
				],
				0: [
					196,
					190,
					180
				],
				1: [
					220,
					214,
					202
				],
				2: [
					240,
					234,
					220
				],
				3: [
					255,
					251,
					240
				],
				4: [
					70,
					90,
					74
				],
				5: [
					146,
					134,
					104
				],
				6: [
					255,
					200,
					110
				],
				7: [
					190,
					230,
					240
				],
				8: [
					150,
					66,
					44
				],
				9: [
					255,
					255,
					255
				]
			}
		},
		pecas,
		quadro: (t, k) => {
			const D = PASSO * Math.max(0, desde(K0, t, k));
			const m = [];
			if (k > .12) m.push({
				id: "aves",
				n: passo(t, 8),
				c: [
					-8,
					-5,
					10,
					6
				],
				dx: 76 + 24 * Math.sin(t * .07),
				dy: 12 + 3 * Math.sin(t * .11),
				g: () => [{
					i: [
						0,
						1,
						2
					].map((j) => {
						const b = Math.sin(t * 6 + j * 1.4);
						const [x, y] = [j * 3.4 - 3, j % 2 * 2.4];
						return {
							p: [
								[x - 1.5, y - .9 * b],
								[x - .6, y - .5 * Math.abs(b)],
								[x, y],
								[x + .6, y - .5 * Math.abs(b)],
								[x + 1.5, y - .9 * b]
							],
							c: true,
							e: .26,
							t: 3
						};
					}),
					ferve: 0
				}]
			});
			for (const c of CASAS) {
				const x = c.x - .24 * D;
				if (x > 122 || x < 18) continue;
				const u = Math.max(cl((118 - x) / 16), c.x < 118 ? cl((k - .12) / .05) : 0) * (k > .12 ? 1 : 0);
				m.push({
					id: `c${c.s}`,
					n: passo(t, 6, c.s * .37),
					u,
					c: [
						-3,
						-29,
						31,
						3
					],
					dx: x,
					dy: c.y,
					g: () => [{
						i: casaL(c, t),
						ferve: 0,
						treme: .1
					}]
				});
			}
			for (let n = Math.floor((.52 * D - 40) / 31); n * 31 - .52 * D < 90; n++) {
				const x = 44 + n * 31 + 9 * hash(n, 8) - .52 * D;
				if (n < 0 || x < 14 || x > 134) continue;
				m.push({
					id: `b${n}`,
					n: passo(t, 3, n * .4),
					u: Math.max(cl((126 - x) / 12), 0) * cl((k - .12 - (D ? 0 : .02 * hash(n, 3))) / .03),
					c: [
						-11,
						-21,
						25,
						2
					],
					dx: x,
					dy: 44.6 + .9 * hash(n, 9),
					g: () => [{
						i: beira(n + 1, t),
						ferve: 0,
						treme: .1
					}]
				});
			}
			for (let n = Math.floor((D - 40) / 20); n * 20 - D < 90; n++) {
				const x = 40 + n * 20 - D;
				m.push({
					id: `e${(n % 12 + 12) % 12}`,
					n: 0,
					u: k > .13 ? 1 : 0,
					c: [
						0,
						45,
						22,
						61
					],
					dx: x,
					g: () => [{
						i: Array.from({ length: 9 }, (_, j) => {
							const s = (n % 12 + 12) % 12;
							const [a, b] = [1 + 18 * hash(j, s + 40), j < 6 ? 46.6 + 10 * hash(j, s + 50) : 58 + 1.6 * hash(j, s)];
							const r = .3 + .5 * hash(j, s + 60);
							return j < 6 ? [{
								f: roda(a, b, r * 1.3, 9, r * .7),
								k: .9,
								t: j % 2 ? 0 : 1
							}, {
								p: [[a - r, b + r * .8], [a + r * 1.4, b + r * .8]],
								fino: true,
								t: 4
							}] : [
								-.9,
								-.2,
								.6
							].map((l) => ({
								p: [[a, b + 1], [a + l, b - 1.4]],
								fino: true,
								t: 2
							}));
						}).flat(),
						ferve: 0
					}]
				});
			}
			m.push({
				id: "anda",
				n: D > 0 ? passo(t) : passo(t, 3),
				u: cl((k - .05) / .09),
				c: [
					-15,
					-33,
					15,
					2
				],
				dx: 86,
				dy: ESTRADA,
				g: () => [{
					i: caminhante(t, D, cl((k - K0) * 200)),
					ferve: 0,
					treme: .1
				}]
			});
			return m;
		}
	};
};
// src/ui/final/murais2.ts
const caixa = (P, k, t, e = .36) => [
	{
		f: P,
		k: 0
	},
	{
		f: P,
		k,
		t
	},
	{
		p: [...P, P[0]],
		e,
		t: 2
	}
];
const CHAO = 51;
const PASSADA = 27;
const RITMO = 1.75;
const PONTA = 95;
const ALTOS = [
	9,
	12.4,
	6.4,
	15,
	10.6,
	18.5,
	4.6
];
const VOLTA = ALTOS.length;
const alto = (n) => ALTOS[(n % VOLTA + VOLTA) % VOLTA];
const coisaN = (q) => {
	if (q === 0) {
		const o = [
			...caixa([
				[-6, 0],
				[-6, -9],
				[5, -9],
				[5, 0]
			], .46, 5),
			...caixa([
				[-6, -9],
				[-4, -10.6],
				[7, -10.6],
				[5, -9]
			], .7, 0),
			...caixa([
				[5, 0],
				[5, -9],
				[7, -10.6],
				[7, -1.4]
			], .24, 5)
		];
		for (let k = 0; k < 9; k++) {
			const [a, b] = [-5 + 8.6 * hash(k, 3), -1 - 7 * hash(k, 4)];
			o.push({
				p: [[a, b], [a + 1.1, b - .5]],
				apaga: k % 2 > 0,
				fino: true,
				t: 1
			});
		}
		return o;
	}
	if (q === 1) return braseiro(0, -11.4, 11.4, 5.4);
	if (q === 2) return [
		0,
		1,
		2
	].flatMap((k) => {
		const y = -k * 2.1;
		const [a, b] = [-5.4 + .9 * k * (k % 2 ? 1 : -.3), 5.2 - .8 * k];
		return [
			...caixa([
				[a, y],
				[a, y - 2.1],
				[b, y - 2.1],
				[b, y]
			], [
				.75,
				.4,
				.9
			][k], k === 1 ? 5 : 1, .3),
			{
				f: [
					[b - .4, y - .4],
					[b - .4, y - 1.7],
					[a + 2, y - 1.7],
					[a + 2, y - .4]
				],
				k: .9,
				t: 3
			},
			{
				p: [[a + 2.2, y - 1.05], [b - .5, y - 1.05]],
				apaga: true,
				fino: true
			}
		];
	});
	if (q === 3) {
		const A = Array.from({ length: 13 }, (_, k) => {
			const a = Math.PI * (1 - k / 12);
			return [5.6 * Math.cos(a), -8.6 - 6.2 * Math.sin(a)];
		});
		const F = [
			[-5.6, 0],
			...A,
			[5.6, 0]
		];
		const D = F.map(([x, y]) => [x * .74, Math.min(0, y * .88)]);
		return [
			...caixa(F, .4, 5, .4),
			{
				f: D,
				k: 0
			},
			{
				f: D,
				k: .3,
				t: 4
			},
			{
				p: D,
				e: .3,
				t: 1
			},
			...[-1.5, 1.5].map((x) => ({
				p: [[x, 0], [x, -12]],
				fino: true,
				t: 1
			})),
			...[-3, -8.4].map((y) => ({
				p: [[-4, y], [4, y]],
				e: .4,
				t: 0
			})),
			{
				dot: [
					2.7,
					-5.6,
					.5
				],
				t: 3
			},
			...A.slice(1, -1).map(([x, y]) => ({
				p: [[x * .78, (y + 8.6) * .78 - 8.2], [x, y]],
				fino: true,
				t: 1
			}))
		];
	}
	if (q === 4) return [
		...[-6.4, 4.9].flatMap((x) => caixa([
			[x, 0],
			[x + .2, -9],
			[x + 1.6, -9],
			[x + 1.6, 0]
		], .5, 5, .28)),
		...caixa([
			[-8, -9],
			[-8, -10.5],
			[8, -10.5],
			[8, -9]
		], .8, 0),
		...Array.from({ length: 5 }, (_, k) => ({
			p: [[-7 + k * 3, -9.7], [-5.4 + k * 3, -9.8]],
			apaga: true,
			fino: true
		}))
	];
	if (q === 5) return [
		2,
		1,
		0
	].flatMap((k) => {
		const [a, h] = [-15 + k * 6, 6.2 * (k + 1)];
		return caixa([
			[a, 0],
			[a, -h],
			[a + 6.1, -h],
			[a + 6.1, 0]
		], .32 + .12 * k, 5).concat(...caixa([
			[a - .4, -h],
			[a - .4, -h + 1.1],
			[a + 6.3, -h + 1.1],
			[a + 6.3, -h]
		], .8, 0, .26));
	});
	const f = chapa([
		[-5, 0],
		[-4.4, -2.6],
		[-1.6, -4.2],
		[2.4, -4.5],
		[4.8, -2.4],
		[5.2, 0]
	], 2);
	return [
		{
			f: f(0),
			k: 0
		},
		{
			f: f(0),
			k: .7,
			t: 1
		},
		...Array.from({ length: 34 }, (_, k) => {
			const x = 14 * (hash(k, 3) - .5);
			return {
				dot: [
					x,
					.7 - Math.max(0, 4.2 - .17 * x * x) * hash(k, 4),
					.2 + .24 * hash(k, 5)
				],
				t: k % 3 ? 2 : 3
			};
		})
	];
};
const doRisco = (s) => {
	const n = Math.floor(s);
	const u = s - n;
	const [a, b] = [alto(n), alto(n + 1)];
	const sobe = 17 + 6 * hash((n % VOLTA + VOLTA) % VOLTA, 5) + .35 * Math.abs(a - b);
	return [s * PASSADA, CHAO - mix(a, b, u) - sobe * 4 * u * (1 - u) - .5];
};
const repetir = () => {
	let t0 = -1;
	const colunas = (k) => {
		const o = [];
		const A = (r, y0) => Array.from({ length: 15 }, (_, i) => {
			const a = Math.PI * (1 - i / 14);
			return [16 + r * Math.cos(a), y0 - r * .95 * Math.sin(a)];
		});
		const P = [
			[-.1, 52],
			[-.1, -11],
			[32.1, -11],
			[32.1, 52],
			[28, 52],
			...A(12, 14).reverse(),
			[4, 52]
		];
		o.push({
			f: P,
			k: .42,
			t: 4
		}, {
			p: [
				[4, 52],
				...A(12, 14),
				[28, 52]
			],
			e: .36,
			t: 5
		});
		for (const x of [-.6, 27.4]) o.push({
			p: [[x, 14.4], [x + 5.2, 14.4]],
			e: .5,
			t: 5
		}, {
			p: [[x, 48.6], [x + 5.2, 48.6]],
			e: .5,
			t: 5
		});
		for (let i = 0; i < 15; i++) {
			const a = Math.PI * (i / 14);
			o.push({
				p: [[16 + 12 * Math.cos(a), 14 - 11.4 * Math.sin(a)], [16 + 15 * Math.cos(a), 14 - 14.3 * Math.sin(a)]],
				fino: true,
				t: 5
			});
		}
		for (let i = 0; i < 16; i++) {
			const [a, b] = [hash(i, k + 3) * 3, 16 + 32 * hash(i, k + 4)];
			for (const x of [.4, 28.6]) o.push({
				p: [[x + a * .6, b], [x + a * .6 + 1.4, b]],
				fino: true,
				t: 5
			});
		}
		return o;
	};
	return {
		cor: {
			papel: [
				0,
				0,
				0
			],
			ceu: [[
				5,
				6,
				14
			], [
				16,
				20,
				38
			]],
			somem: [44, 60],
			tons: {
				[-1]: [
					150,
					158,
					178
				],
				0: [
					146,
					156,
					180
				],
				1: [
					174,
					182,
					202
				],
				2: [
					206,
					212,
					222
				],
				3: [
					240,
					242,
					244
				],
				4: [
					36,
					42,
					70
				],
				5: [
					80,
					90,
					124
				],
				6: [
					255,
					200,
					110
				],
				7: [
					170,
					214,
					236
				],
				8: [
					220,
					120,
					70
				],
				9: [
					255,
					255,
					255
				]
			}
		},
		pecas: [],
		quadro: (t, k) => {
			if (t0 < 0) t0 = t - k * 100;
			const s = (t - t0) / RITMO - 1.6;
			const X0 = PONTA - Math.max(0, s) * PASSADA;
			const m = [];
			const ar = cl((s - VOLTA + 1.5) / 3);
			const D = Math.max(0, s) * PASSADA * .22;
			if (ar > 0) for (let n = Math.floor((D + 10) / 32); n * 32 - D < 92; n++) m.push({
				id: `a${n % 4}`,
				n: 0,
				u: ar,
				c: [
					0,
					-12,
					32.2,
					53
				],
				dx: 36 + n * 32 - D,
				g: () => [{
					i: colunas(n % 4),
					ferve: 0
				}]
			});
			for (let n = Math.max(0, Math.floor(s) - 3); n <= s + 1.4; n++) {
				const x = X0 + n * PASSADA;
				const u = n < VOLTA ? cl((s - n + .42) / .5) : 1;
				const d = s - n;
				const q = n % VOLTA;
				m.push({
					id: `n${n % 6}`,
					n: q,
					u,
					c: [
						-16,
						-20,
						10.5,
						3
					],
					dx: x,
					dy: CHAO,
					g: () => [{
						i: coisaN(q),
						ferve: 0
					}]
				});
				if (d >= 0 && d < .55) m.push({
					id: `p${n % 6}`,
					n: passo(t),
					c: [
						-11,
						-9,
						11,
						5
					],
					dx: x,
					dy: CHAO - alto(n),
					g: () => [{
						i: Array.from({ length: 16 }, (_, j) => {
							const v = d / .55;
							const l = hash(j, n % VOLTA) - .5;
							const r = 1 - (1 - v) ** 2;
							return j < 7 ? {
								f: roda(l * 15 * r, -.4 - 1.6 * r * hash(j, 6), .7 + 1.5 * v, 9, .5 + .9 * v),
								k: .75 * (1 - v),
								t: 2,
								v: true
							} : {
								dot: [
									l * 17 * r,
									-13 * r * hash(j, 7) * (1 - .7 * v),
									.3 * (1.2 - v)
								],
								t: 3
							};
						}),
						ferve: 0
					}]
				});
			}
			m.push({
				id: "chao",
				n: passo(t),
				c: [
					40,
					49,
					122,
					60
				],
				g: () => [{
					i: [{
						p: Array.from({ length: 28 }, (_, i) => [40 + i * 3, 51.4 + .25 * Math.sin(i * 2.1)]),
						e: .4,
						t: 1
					}, ...Array.from({ length: 24 }, (_, i) => {
						const w = 96;
						const a = 34 + ((i * 4 + 3 * hash(i, 2) - Math.max(0, s) * PASSADA) % w + w) % w;
						const b = 52.6 + 6 * hash(i, 3);
						return {
							p: [[a, b], [a + 1 + 2.4 * hash(i, 4), b]],
							fino: true,
							t: i % 3 ? 5 : 1
						};
					})],
					ferve: 0
				}],
				u: cl((s + .2) / 1.2)
			});
			m.push({
				id: "risco",
				n: passo(t),
				c: [
					40,
					-13,
					104,
					53
				],
				g: () => {
					const i = [];
					const passoS = .035;
					const N = 74;
					for (let j = N; j > 0; j--) {
						const [a, b] = [s - j * passoS, s - (j - 1) * passoS];
						if (b <= -1) continue;
						const v = j / N;
						const P = [doRisco(Math.max(-1, a)), doRisco(b)].map(([x, y]) => [X0 + x, y]);
						if (hash(Math.round(a / passoS), 5) < (v - .35) * 1.5) continue;
						i.push({
							p: P,
							e: mix(.95, .34, v),
							t: v < .12 ? 3 : v < .55 ? 2 : 1
						});
					}
					const [x, y] = doRisco(Math.max(-1, s));
					i.push({
						f: roda(X0 + x, y, .95, 12, .95),
						k: 1,
						t: 9
					});
					return [{
						i,
						ferve: 0,
						treme: .05
					}];
				}
			});
			return m;
		}
	};
};
const MX = 88;
const MY = 40;
const MP = 51;
const Q3 = {
	...OS_CINCO[2],
	h: 36
};
const Q4 = {
	...OS_CINCO[3],
	h: 18.5
};
const Q5 = {
	...OS_CINCO[4],
	h: 27.5
};
const mesaS = () => {
	const o = [{
		f: roda(MX, 51.3, 17, 20, 1.7),
		k: .5,
		x: true
	}];
	for (const [x, y] of [
		[-11.5, 48.4],
		[9.6, 48.4],
		[-13, MP],
		[11, MP]
	]) o.push(...caixa([
		[MX + x, 41],
		[MX + x + 2, 41],
		[MX + x + 1.8, y],
		[MX + x + .2, y]
	], .5, 5, .3));
	o.push(...caixa([
		[73.4, MY],
		[102.6, MY],
		[102.6, 41.9],
		[73.4, 41.9]
	], .55, 5), ...caixa([
		[75.8, 35.8],
		[100.2, 35.8],
		[102.6, MY],
		[73.4, MY]
	], .42, 0));
	for (const y of [1.3, 2.7]) o.push({
		p: [[72.4 + y * .6, MY - y], [103.6 - y * .6, MY - y]],
		apaga: true,
		fino: true
	});
	for (const [x, y, r] of [[
		-8,
		-2.1,
		1.7
	], [
		9.2,
		-2.6,
		1.6
	]]) o.push({
		f: roda(MX + x + .4, MY + y + .7, r * 1.2, 14, r * .4),
		k: .5,
		x: true
	}, ...caixa([
		[MX + x - r, MY + y - .5],
		[MX + x + r, MY + y - .5],
		[MX + x + r * .55, MY + y + .9],
		[MX + x - r * .55, MY + y + .9]
	], .85, 1, .24), {
		f: roda(MX + x, MY + y - .5, r, 14, r * .34),
		k: 0
	}, {
		p: roda(MX + x, MY + y - .5, r, 14, r * .34),
		c: true,
		fino: true,
		t: 3
	});
	const j = chapa([
		[-1, 0],
		[-1.7, -1.6],
		[-.75, -3.5],
		[-.95, -4.4],
		[.95, -4.4],
		[.75, -3.5],
		[1.7, -1.6],
		[1, 0]
	], 2)(0).map(([a, b]) => [93.2 + a, 38.1 + b]);
	o.push({
		f: j,
		k: 0
	}, {
		f: j,
		k: .75,
		t: 2
	}, {
		p: [...j, j[0]],
		e: .24,
		t: 3
	}, {
		p: [
			[94.5, 34.3],
			[95.9, 35],
			[94.7, 36.3]
		],
		c: true,
		e: .3,
		t: 3
	});
	o.push({
		f: roda(87.6, 39.4, 3.6, 16, .8),
		k: .85,
		x: true
	}, {
		f: roda(86.4, 37.3, 3, 14),
		k: 0
	}, ...dado(86.4, 37.4, 1.95, junta$1(gx(26), gy(-32)), { e: .3 }).filter((q) => !("p" in q && q.fino)).map((q) => "f" in q && q.k ? {
		...q,
		k: 1,
		t: q.k > .7 ? 3 : q.k > .45 ? 1 : 0
	} : q));
	return o;
};
const LADO = {
	rosto: 1,
	yaw: 90,
	ombros: .7
};
const GENTE = [
	{
		id: "tranca",
		x: 79,
		y: 41.5,
		h: 26,
		k: .3,
		larg: 11,
		f: (t) => {
			const r = Math.max(0, Math.sin(t * .5)) ** 3;
			return figura(79, 41.5, 26, {
				le: [-5, -3],
				ld: [6, 3],
				be: [0, 0],
				bd: [0, 0],
				inc: 3 + 1.4 * Math.sin(t * 1.1),
				cab: 2 - 6 * r + 2 * Math.sin(t * .8)
			}, {
				...DA_TRANCA,
				...LADO,
				ri: r,
				vento: .12 * Math.sin(t * 1.9),
				pegaE: [
					86.4,
					27.9 + .9 * Math.sin(t * 2.1),
					-1
				],
				pegaD: [
					85.6,
					29.5 - .7 * Math.sin(t * 2.1 + 1),
					-1
				]
			});
		}
	},
	{
		id: "manta",
		x: 99,
		y: 41.5,
		h: 27,
		k: .44,
		larg: 12,
		d: -1,
		f: (t) => {
			const r = Math.max(0, Math.sin(t * .5 - .7)) ** 3;
			return figura(99, 41.5, 27, {
				le: [-5, -3],
				ld: [6, 3],
				be: [0, 0],
				bd: [0, 0],
				inc: 2 - 5 * r + Math.sin(t * 1.3),
				cab: 3 - 9 * r
			}, {
				...DA_MANTA,
				...LADO,
				ri: r,
				vento: .1 * Math.sin(t * 1.7),
				pegaE: [
					104.4,
					28.9 - .5 * r,
					-1
				],
				pegaD: [
					106,
					28.3 - 2.2 * Math.max(0, Math.sin(t * 1.1)),
					-1
				]
			});
		}
	},
	{
		id: "alto",
		x: 105,
		y: 52,
		h: 36,
		k: .56,
		larg: 15,
		f: (t) => despido(Q3, corpoDe(Q3, 105, 52, {
			le: [-6, -3],
			ld: [7, 3],
			be: [0, 0],
			bd: [0, 0],
			inc: 19 + 1.4 * Math.sin(t * .9),
			cab: 17 + 4 * Math.max(0, Math.sin(t * 1.6))
		}, {
			...LADO,
			pegaE: [
				110.2,
				37.4,
				-1
			],
			pegaD: [
				111.4,
				36.6,
				-1
			]
		}))
	},
	{
		id: "pequena",
		x: 116.8,
		y: 53.5,
		h: 18.5,
		k: .66,
		larg: 9,
		d: -1,
		f: (t) => {
			const a = .5 + .5 * Math.sin(t * 1.7);
			return despido(Q4, corpoDe(Q4, 116.8, 53.5, {
				le: [-5, -3],
				ld: [6, 3],
				be: [0, 0],
				bd: [0, 0],
				inc: -3,
				cab: -17 + 3 * Math.sin(t * 2.3)
			}, {
				...LADO,
				ri: .5,
				pegaE: [
					116.8 + 4.6,
					43.9 + 1.2 * a,
					-1
				],
				pegaD: [
					116.8 + 4.6,
					41.1 - 2 * a,
					-1
				]
			}));
		}
	},
	{
		id: "crianca",
		x: 91.5,
		y: 57.2,
		h: 15.4,
		k: .38,
		larg: 9,
		d: -1,
		por: 6,
		f: (t) => {
			const s = Math.max(0, Math.sin(t * 2.6)) * de(Math.sin(t * .33), 0, .4);
			return figura(91.5, 57.2 - 1.3 * s, 15.4, {
				le: [-6 - 12 * s, -3 - 20 * s],
				ld: [7 + 8 * s, 3 - 14 * s],
				be: [0, 0],
				bd: [0, 0],
				inc: 2,
				cab: -8
			}, {
				...A_CRIANCA,
				cabeca: 1.12,
				...LADO,
				ri: .8 * s,
				vento: .2 * Math.sin(t * 2.4),
				pegaE: [
					96.5,
					57.2 - 8.4 - 1.4 * s,
					-1
				],
				pegaD: [
					96.1,
					57.2 - 7.4 - 1.8 * s,
					-1
				]
			});
		}
	},
	{
		id: "largo",
		x: 67.5,
		y: 53,
		h: 27.5,
		k: .78,
		larg: 13,
		f: (t) => {
			const m = [72.1, 40.6 + .15 * Math.sin(t * 1.6)];
			const c = corpoDe(Q5, 67.5, 53, {
				le: [-7, -4],
				ld: [7, 4],
				be: [0, 0],
				bd: [0, 0],
				inc: -4 + Math.sin(t * 1.5),
				cab: 5 + 4 * Math.sin(t * .6)
			}, {
				...LADO,
				cotovelo: true,
				pegaE: [
					m[0],
					m[1],
					-1
				],
				pegaD: [
					m[0] + 1.6,
					m[1] + .6,
					-1
				]
			});
			const b = c.bE[2];
			return comNosBracos(c, 27.5, [
				...coisa("pao", b[0] + .7, b[1] - 3.8, 24),
				...coisa("pao", b[0] - .9, b[1] - 1.7, 26),
				...coisa("pao", b[0] + 2.2, b[1] - 1.5, 26)
			]);
		}
	}
];
const PASSAM = [
	{
		r: {
			saia: .24,
			listras: 2,
			cabelo: "pano"
		},
		h: 12.6,
		y: 35.6,
		v: 2.1,
		f: 10
	},
	{
		r: {
			saia: .1,
			listras: 1,
			cabelo: "curto"
		},
		h: 13.4,
		y: 36.2,
		v: -1.8,
		f: 44
	},
	{
		r: {
			saia: .23,
			listras: 1,
			cabelo: "solto",
			jarro: true
		},
		h: 12.8,
		y: 35.2,
		v: -2.4,
		f: 70
	}
];
const secreto = () => {
	const luz = (x, y) => cl(.5 + .12 * Math.sin(x * .07) + (y - 34) * .008);
	const casa = (x, y, w, h, s, g) => () => [{
		i: casaL({
			x: 0,
			w,
			h,
			y: 0,
			gente: g,
			s
		}, 0).filter((q) => !("v" in q && q.v)),
		esc: [
			1.62,
			0,
			0
		],
		dx: x,
		dy: y,
		ferve: 0
	}];
	const pecas = [
		{
			de: 0,
			ate: .07,
			area: true,
			g: () => [{
				i: lajes(36, 128, 34, 66, 88, luz),
				ferve: 0
			}]
		},
		{
			de: .05,
			ate: .12,
			g: () => [{
				i: [
					{
						f: roda(71, 3, 4.2, 26),
						k: 1,
						t: 6
					},
					...Array.from({ length: 12 }, (_, k) => {
						const a = k / 12 * 6.283;
						const r = k % 2 ? 8.6 : 7.2;
						return {
							p: [[71 + Math.sin(a) * 5.7, 3 - Math.cos(a) * 5.7], [71 + Math.sin(a) * r, 3 - Math.cos(a) * r]],
							e: .4,
							t: 3
						};
					}),
					...[[
						90,
						1,
						1
					], [
						112,
						6,
						.8
					]].flatMap(([x, y, s]) => [
						[
							-3.4,
							.3,
							2
						],
						[
							0,
							-.7,
							2.9
						],
						[
							3.7,
							.2,
							2.1
						],
						[
							6.4,
							.6,
							1.3
						]
					].map(([a, b, r]) => ({
						f: roda(x + a * s, y + b * s, r * s, 14, r * .62 * s),
						k: .5,
						t: 2,
						v: true
					})))
				],
				ferve: 0
			}]
		},
		{
			de: .08,
			ate: .14,
			g: casa(98, 34.6, 15, 10.5, 4, 9)
		},
		{
			de: .11,
			ate: .17,
			g: casa(48, 34.4, 14, 10.2, 1, 9)
		},
		{
			de: .14,
			ate: .2,
			g: casa(73.5, 34.2, 13.5, 11.4, 7, 9)
		},
		{
			de: .19,
			ate: .24,
			g: () => [{
				i: [[
					58,
					17,
					82,
					15.4
				], [
					82,
					15.4,
					112,
					16.6
				]].flatMap(([a, b, c, d]) => {
					const at = (u) => [mix(a, c, u), mix(b, d, u) + 20 * u * (1 - u) * .8];
					return [{
						p: Array.from({ length: 13 }, (_, k) => at(k / 12)),
						e: .26,
						t: 3
					}, ...Array.from({ length: 8 }, (_, k) => {
						const [x, y] = at((k + .6) / 8.2);
						const f = [
							[x - 1, y],
							[x + 1, y + .1],
							[x + .1, y + 2.5]
						];
						return [{
							f,
							k: 0
						}, {
							f,
							k: 1,
							t: [
								3,
								6,
								7,
								8
							][k % 4]
						}];
					}).flat()];
				}),
				ferve: 0
			}]
		},
		{
			de: .22,
			ate: .29,
			g: () => [{
				i: [],
				ferve: 0
			}]
		}
	];
	return {
		cor: {
			papel: [
				244,
				242,
				255
			],
			ceu: [[
				84,
				126,
				158
			], [
				112,
				82,
				72
			]],
			somem: [47, 62],
			tons: {
				[-1]: [
					214,
					196,
					178
				],
				0: [
					206,
					178,
					146
				],
				1: [
					230,
					208,
					178
				],
				2: [
					246,
					232,
					208
				],
				3: [
					255,
					250,
					238
				],
				4: [
					126,
					112,
					116
				],
				5: [
					172,
					140,
					116
				],
				6: [
					255,
					196,
					96
				],
				7: [
					150,
					206,
					214
				],
				8: [
					214,
					104,
					70
				],
				9: [
					255,
					255,
					255
				]
			}
		},
		pecas,
		quadro: (t, k) => {
			const m = [];
			if (k > .3) for (const [n, p] of PASSAM.entries()) {
				const x = 36 + ((p.f + p.v * t) % 96 + 96) % 96;
				m.push({
					id: `f${n}`,
					n: passo(t, 8, n * .3),
					u: cl((k - .3 - .05 * n) / .03),
					c: [
						-6,
						-18,
						6,
						1.5
					],
					dx: x,
					dy: p.y,
					g: () => {
						const f = [sombra(0, 0, p.h, .4), ...figura(0, 0, p.h, passada(t * Math.abs(p.v), p.h, 1), p.r).map((q) => "p" in q && q.apaga || q.t !== void 0 && (q.t > 3 || q.t < 0) ? q : {
							...q,
							t: 0
						})];
						return [{
							i: p.v < 0 ? espelha(f, 0) : f,
							ferve: 0
						}];
					}
				});
			}
			const G = GENTE.map((q) => ({
				id: q.id,
				n: passo(t, q.por ?? 4, q.x * .37),
				u: cl((k - q.k) / .07),
				c: [
					q.x - q.larg,
					q.y - q.h - 6,
					q.x + q.larg,
					q.y + 3
				],
				g: () => {
					const i = [sombra(q.x, q.y, q.h, .5), ...q.f(t)];
					return [{
						i: q.d === -1 ? espelha(i, q.x) : i,
						ferve: 0,
						treme: .06
					}];
				}
			}));
			m.push(...G.slice(0, 2), {
				id: "mesa",
				n: 0,
				u: cl((k - .22) / .07),
				c: [
					70,
					31,
					106,
					54
				],
				g: () => [{
					i: mesaS(),
					ferve: 0
				}]
			}, ...G.slice(2));
			const b = Math.max(0, Math.sin(t * 3.1)) * de(Math.sin(t * .7), .1, .3);
			m.push({
				id: "passaro",
				n: passo(t, 6),
				u: cl((k - .47) / .02),
				c: [
					-4,
					-5,
					4,
					2
				],
				dx: 82.6,
				dy: 57.6,
				g: () => [{
					i: passaroNoChao(b),
					ferve: 0
				}]
			});
			return m;
		}
	};
};
const passaroNoChao = (b) => {
	const c = chapa([
		[-3, -1.9],
		[-1, -2.5],
		[.7, -2.6 + .5 * b],
		[1.5, -1.9 + .5 * b],
		[.8, -.9],
		[-.8, -.8]
	], 2)(0);
	const h = [1.5 + .4 * b, -2.8 + 2 * b];
	return [
		{
			f: roda(0, 0, 2, 10, .4),
			k: .5,
			x: true
		},
		{
			p: [[-.1, -.9], [-.1, 0]],
			fino: true,
			t: 3
		},
		{
			p: [[.5, -.9], [.6, 0]],
			fino: true,
			t: 3
		},
		{
			f: c,
			k: 0
		},
		{
			f: c,
			k: .9,
			t: 2
		},
		{
			f: roda(h[0], h[1], .85, 10, .8),
			k: 1,
			t: 2
		},
		{
			p: [[h[0] + .7, h[1]], [h[0] + 1.7, h[1] + .3 + .4 * b]],
			e: .3,
			t: 6
		}
	];
};
// src/ui/final/mural.ts
const DESENHOS = {
	conf: cumprir,
	nao: absolver,
	denovo: repetir,
	lancar: secreto
};
const NADA = -9;
function criaMural(tela, id) {
	const g = tela.getContext("2d");
	const D = DESENHOS[id]();
	guardaGraos(5);
	let W = 0;
	let H = 0;
	let q = {
		bx: 0,
		by: 0,
		sc: 1,
		cheia: true
	};
	let img = null;
	let d32 = /* @__PURE__ */ new Uint32Array(0);
	let base = /* @__PURE__ */ new Int8Array(0);
	let folha = /* @__PURE__ */ new Int8Array(0);
	let fundo = [/* @__PURE__ */ new Uint32Array(0), /* @__PURE__ */ new Uint32Array(0)];
	let fora = /* @__PURE__ */ new Uint8Array(0);
	let calor = /* @__PURE__ */ new Float32Array(0);
	let ordem = /* @__PURE__ */ new Float32Array(0);
	let feitas = 0;
	let passo = -1;
	let ultimo = -1;
	const areas = /* @__PURE__ */ new Map();
	const folhas = /* @__PURE__ */ new Map();
	const cor32 = (c) => (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0;
	const lut = (T) => Uint32Array.from({ length: 11 }, (_, i) => cor32(T[i - 1] ?? [
		255,
		255,
		255
	]));
	const LUTS = [lut(D.cor.tons), lut(D.cor.quente ?? D.cor.tons)];
	const mede = () => {
		const linhas = innerHeight >= 600 ? 360 : 210;
		const s = Math.max(1, Math.round(innerHeight / linhas));
		const w = Math.ceil(innerWidth / s);
		const h = Math.ceil(innerHeight / s);
		if (w === W && h === H) return;
		W = tela.width = w;
		H = tela.height = h;
		const sc = H / 67.5;
		q = {
			bx: Math.round(W - 120 * sc),
			by: Math.round(H / 2 - 25 * sc),
			sc,
			cheia: true
		};
		img = g.createImageData(W, H);
		d32 = new Uint32Array(img.data.buffer);
		base = new Int8Array(W * H).fill(NADA);
		folha = new Int8Array(W * H);
		fora = new Uint8Array(W * H);
		calor = new Float32Array(D.fogo ? W * H : 0);
		ordem = new Float32Array(W * H);
		fundo = [new Uint32Array(W * H), new Uint32Array(W * H)];
		feitas = 0;
		areas.clear();
		folhas.clear();
		const [a, b] = D.cor.somem;
		for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
			const X = (x - q.bx) / sc;
			const Y = (y - q.by) / sc;
			const p = bayer(x, y);
			const som = cl((X - a + 5 * Math.sin(Y * .21 + 1) + 2.6 * Math.sin(Y * .63)) / (b - a));
			ordem[i] = .62 * cl((X - 40) / 84) + .24 * hash(Math.floor((X * .5 + Y) / 2.3), 7) + .14 * hash(x * 3 + 1, y * 5 + 2);
			fora[i] = som <= p * .96 + .02 ? 1 : 0;
			const v = cl((Y + 9) / 68 + (p - .5) * .24 + (hash(x >> 1, y >> 1) - .5) * .08);
			const n = Math.floor(v * 5) / 4;
			const c = (k) => [
				0,
				1,
				2
			].map((j) => Math.round(D.cor.ceu[0][j] + (D.cor.ceu[1][j] - D.cor.ceu[0][j]) * Math.min(1, n)) + k * [
				26,
				11,
				-4
			][j]);
			fundo[0][i] = cor32(c(0));
			fundo[1][i] = cor32(c(1));
			if (D.fogo) calor[i] = Math.hypot(X - D.fogo.x, (Y - D.fogo.y) * 1.15) / D.fogo.r + (p - .5) * .55 + (hash(x, y) - .5) * .1;
		}
	};
	const aparece = (F, u, T) => {
		for (let i = 0; i < F.length; i++) if (F[i] !== NADA && ordem[i] < u * 1.02) T[i] = F[i];
	};
	const pinta = (t, k) => {
		HORA.t = t;
		while (feitas < D.pecas.length && k >= D.pecas[feitas].ate) {
			const p = D.pecas[feitas];
			const a = areas.get(feitas);
			if (a && p.area) {
				for (let i = 0; i < a.length; i++) if (a[i] !== NADA) base[i] = a[i];
			} else {
				pintaVivo(folha, W, H, { g: p.g() }, q, 0, NADA);
				for (let i = 0; i < folha.length; i++) if (folha[i] !== NADA) base[i] = folha[i];
			}
			areas.delete(feitas++);
		}
		const T = folha;
		const meio = [];
		for (let n = feitas; n < D.pecas.length && k > D.pecas[n].de; n++) {
			const p = D.pecas[n];
			const u = cl((k - p.de) / (p.ate - p.de));
			let a = areas.get(n);
			if (!a || !p.area) {
				a ??= new Int8Array(W * H);
				pintaVivo(a, W, H, p.area ? { g: p.g() } : riscando({ g: p.g() }, u), q, 0, NADA);
				areas.set(n, a);
			}
			meio.push([a, p.area ? u : 1]);
		}
		T.set(base);
		for (const [a, u] of meio) aparece(a, u >= 1 ? 2 : u, T);
		const usadas = /* @__PURE__ */ new Set();
		for (const m of D.quadro(t, k)) {
			if (m.u !== void 0 && m.u <= 0) continue;
			usadas.add(m.id);
			const sc = q.sc;
			const X = Math.round(q.bx + (m.c[0] + (m.dx ?? 0)) * sc);
			const Y = Math.round(q.by + (m.c[1] + (m.dy ?? 0)) * sc);
			const w = Math.ceil((m.c[2] - m.c[0]) * sc / 32) * 32;
			const h = Math.ceil((m.c[3] - m.c[1]) * sc / 32) * 32;
			if (X >= W || Y >= H || X + w <= 0 || Y + h <= 0) continue;
			let f = folhas.get(m.id);
			const n = m.u === void 0 || m.u >= 1 ? m.n : -1 - Math.round(m.u * 1e4);
			if (!f || f.n !== n || f.w !== w || f.h !== h) {
				if (!f || f.w !== w || f.h !== h) folhas.set(m.id, f = {
					n,
					w,
					h,
					ox: 0,
					oy: 0,
					D: new Int8Array(w * h)
				});
				f.n = n;
				const c = { g: m.g() };
				pintaVivo(f.D, w, h, m.u === void 0 || m.u >= 1 ? c : riscando(c, m.u), {
					bx: -m.c[0] * sc,
					by: -m.c[1] * sc,
					sc,
					cheia: true
				}, m.n, NADA);
			}
			const F = f.D;
			const xa = Math.max(0, -X);
			const xb = Math.min(w, W - X);
			for (let y = Math.max(0, -Y); y < h && Y + y < H; y++) for (let x = xa, i = y * w + xa, j = (Y + y) * W + X + xa; x < xb; x++, i++, j++) if (F[i] !== NADA) T[j] = F[i];
		}
		for (const c of folhas.keys()) if (!usadas.has(c)) folhas.delete(c);
		const papel = cor32(D.cor.papel);
		const [L0, L1] = LUTS;
		const [F0, F1] = fundo;
		const abre = k / .035 * 1.02;
		const fo = D.fogo ? D.fogo.forca(t, k) : 0;
		for (let i = 0, n = W * H; i < n; i++) if (fora[i]) d32[i] = papel;
		else {
			const v = T[i];
			const quente = fo > 0 && calor[i] < fo;
			d32[i] = v > -2 ? (quente ? L1 : L0)[v + 1] : ordem[i] > abre ? papel : (quente ? F1 : F0)[i];
		}
		g.putImageData(img, 0, 0);
	};
	return {
		quadro(t, k) {
			const p = Math.floor(t * 12);
			if (p === passo) return;
			passo = p;
			mede();
			performance.now();
			pinta(p / 12, Math.max(ultimo, k));
			ultimo = Math.max(ultimo, k);
		},
		solta() {
			areas.clear();
			folhas.clear();
			guardaGraos(1);
			base = folha = /* @__PURE__ */ new Int8Array(0);
			fora = /* @__PURE__ */ new Uint8Array(0);
			calor = ordem = /* @__PURE__ */ new Float32Array(0);
			fundo = [/* @__PURE__ */ new Uint32Array(0), /* @__PURE__ */ new Uint32Array(0)];
			d32 = /* @__PURE__ */ new Uint32Array(0);
			img = null;
			W = H = 0;
			tela.width = tela.height = 1;
		}
	};
}
export { criaMural };
