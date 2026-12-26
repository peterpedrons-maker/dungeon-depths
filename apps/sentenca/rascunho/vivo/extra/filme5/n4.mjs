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
// src/ui/conto/gente.ts
const G$1 = Math.PI / 180;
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
const di = (a, l) => [Math.sin(a * G$1) * l, Math.cos(a * G$1) * l];
const so = (a, b) => [a[0] + b[0], a[1] + b[1]];
const gira = (q, a) => [q[0] * Math.cos(a * G$1) - q[1] * Math.sin(a * G$1), q[0] * Math.sin(a * G$1) + q[1] * Math.cos(a * G$1)];
const alcanca = (o, alvo, l1, l2, lado) => {
	const dx = alvo[0] - o[0];
	const dy = alvo[1] - o[1];
	const D = cl(Math.hypot(dx, dy), Math.abs(l1 - l2) + .001, l1 + l2 - .001);
	const a = Math.atan2(dx, dy);
	const a1 = a + lado * Math.acos(cl((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1));
	const j = [o[0] + Math.sin(a1) * l1, o[1] + Math.cos(a1) * l1];
	return [a1 / G$1, Math.atan2(o[0] + Math.sin(a) * D - j[0], o[1] + Math.cos(a) * D - j[1]) / G$1];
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
		const g = d * 90 * G$1 - (d > 0 ? 1 : -1) * ar * .5 + f * .5 * ar;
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
		], [Math.atan2(c[0] - a[0], c[1] - a[1]) / G$1, Math.atan2(m[0] - c[0], m[1] - c[1]) / G$1]];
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
		const u = [Math.sin(ang * G$1), Math.cos(ang * G$1)];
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
		const pt = (b, a) => [b[0] + Math.sin(a * G$1) * .036 * h, b[1] + Math.cos(a * G$1) * .036 * h];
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
	const th = yw === 0 ? o.yaw * G$1 : 0;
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
// src/ui/conto/vivo.ts
let GRAO = null;
const grao = (W, H) => {
	if (GRAO && GRAO.W === W && GRAO.H === H) return GRAO;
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
				for (const p of pts) {
					a = Math.min(a, p[1]);
					b = Math.max(b, p[1]);
				}
				for (let y = Math.max(Y0, Math.floor(a)); y <= Math.min(Y1 - 1, Math.ceil(b)); y++) {
					const xs = [];
					const yy = y + .5;
					for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
						const [xi, yi] = pts[i];
						const [xj, yj] = pts[j];
						if (yi > yy !== yj > yy) xs.push(xi + (yy - yi) / (yj - yi) * (xj - xi));
					}
					xs.sort((m, n) => m - n);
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
			for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) {
				const v = gr.pix(x, y, Q);
				if (v !== NADA$1) tone[y * W + x] = v;
			}
		}
		if (la) escorre(fundo, FOLHA, W, H, gr.lava);
	}
}
const CAMADAS$1 = /* @__PURE__ */ new Map();
const camada = (chave, n, g) => {
	let D = null;
	return (X, Y, Q) => {
		if (!D) {
			let f = CAMADAS$1.get(chave);
			if (!f || f.n !== n || f.W !== Q.W || f.H !== Q.H) {
				f = {
					n,
					W: Q.W,
					H: Q.H,
					D: f && f.W === Q.W && f.H === Q.H ? f.D : new Int8Array(Q.W * Q.H)
				};
				pintaVivo(f.D, Q.W, Q.H, { g: g() }, {
					bx: Q.bx,
					by: Q.by,
					sc: Q.sc,
					cheia: true
				}, n, NADA$1);
				CAMADAS$1.set(chave, f);
			}
			D = f.D;
		}
		return D[Y * Q.W + X];
	};
};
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
// src/ui/conto/telaviva.ts
const COR = {
	[-1]: [
		138,
		138,
		158
	],
	0: [
		186,
		184,
		198
	],
	1: [
		212,
		209,
		214
	],
	2: [
		234,
		230,
		224
	],
	3: [
		252,
		249,
		242
	],
	4: [
		66,
		70,
		104
	],
	5: [
		112,
		115,
		154
	],
	6: [
		255,
		180,
		88
	],
	7: [
		150,
		236,
		216
	],
	8: [
		226,
		110,
		52
	],
	9: [
		255,
		253,
		248
	],
	10: [
		158,
		154,
		158
	]
};
const NOITE = [
	[
		8,
		9,
		20
	],
	[
		12,
		14,
		30
	],
	[
		18,
		20,
		42
	],
	[
		26,
		28,
		56
	],
	[
		36,
		36,
		66
	]
];
const DIA = [
	[
		45,
		44,
		58
	],
	[
		51,
		48,
		61
	],
	[
		58,
		53,
		63
	],
	[
		65,
		58,
		64
	],
	[
		71,
		63,
		66
	]
];
const COR_DIA = {
	[-1]: [
		160,
		150,
		148
	],
	4: [
		113,
		104,
		110
	],
	5: [
		160,
		149,
		146
	],
	0: [
		201,
		194,
		190
	],
	1: [
		219,
		213,
		207
	]
};
const meio = (a, b, u) => [
	Math.round(a[0] + (b[0] - a[0]) * u),
	Math.round(a[1] + (b[1] - a[1]) * u),
	Math.round(a[2] + (b[2] - a[2]) * u)
];
const RAMPA = [
	...NOITE,
	[
		60,
		62,
		100
	],
	[
		112,
		114,
		152
	],
	[
		176,
		178,
		202
	],
	[
		232,
		230,
		236
	]
];
const raio = (g, u, i) => Math.max(1, Math.round(u * (g.big.includes(i) ? .38 : g.s ? .2 : .27)));
const traco = (u) => u >= 7 ? 1 : 0;
function tintaDe(g, u) {
	const t = {
		x0: 99,
		y0: 99,
		x1: -99,
		y1: -99
	};
	const junta = (x, y, r) => {
		t.x0 = Math.min(t.x0, x - r);
		t.y0 = Math.min(t.y0, y - r);
		t.x1 = Math.max(t.x1, x + r);
		t.y1 = Math.max(t.y1, y + r);
	};
	const h = Math.round(u * 1.65);
	if (g.F) junta(-h, -h, traco(u)), junta(h, h, traco(u));
	for (const i of [...g.p, ...g.ring]) junta((i % 3 - 1) * u, (Math.floor(i / 3) - 1) * u, g.ring.includes(i) ? Math.round(u * .42) : raio(g, u, i));
	for (const [a, b] of g.l) for (const i of [a, b]) junta((i % 3 - 1) * u, (Math.floor(i / 3) - 1) * u, traco(u));
	return t;
}
function glifoPx(put, g, cx, cy, u) {
	const t = tintaDe(g, u);
	const ox = Math.round(cx - (t.x0 + t.x1) / 2);
	const oy = Math.round(cy - (t.y0 + t.y1) / 2);
	const lw = traco(u);
	const cel = (i) => [ox + (i % 3 - 1) * u, oy + (Math.floor(i / 3) - 1) * u];
	const quad = (x, y, r) => {
		for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) put(x + a, y + b);
	};
	const linha = (x0, y0, x1, y1) => {
		const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
		for (let k = 0; k <= n; k++) quad(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), lw);
	};
	const h = Math.round(u * 1.65);
	const [L, R, T, B] = [
		ox - h,
		ox + h,
		oy - h,
		oy + h
	];
	const F = g.F ?? "";
	if (F === "full" || F === "N" || F === "R" || F === "L") linha(L, T, R, T);
	if (F === "full" || F === "U" || F === "R" || F === "L") linha(L, B, R, B);
	if (F === "full" || F === "U" || F === "N" || F === "R" || F === "V") linha(L, T, L, B);
	if (F === "full" || F === "U" || F === "N" || F === "L" || F === "V") linha(R, T, R, B);
	for (const [a, b] of g.l) linha(...cel(a), ...cel(b));
	const disco = (x, y, r, dentro = -1) => {
		for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
			const d = a * a + b * b;
			if (d <= r * r + r * .8 && d > (dentro < 0 ? -1 : dentro * dentro)) put(x + a, y + b);
		}
	};
	for (const i of g.p) disco(...cel(i), raio(g, u, i));
	for (const i of g.ring) disco(...cel(i), Math.round(u * .42), Math.round(u * .42) - 2);
}
function makeTela() {
	const canvas = document.createElement("canvas");
	const g = canvas.getContext("2d");
	let W = 0;
	let H = 0;
	let img = null;
	let tone = /* @__PURE__ */ new Int8Array(0);
	let fundo = /* @__PURE__ */ new Float32Array(0);
	let q = {
		bx: 0,
		by: 0,
		sc: 1,
		cheia: true
	};
	const resize = (w, h) => {
		if (w === W && h === H) return;
		W = canvas.width = w;
		H = canvas.height = h;
		img = g.createImageData(W, H);
		tone = new Int8Array(W * H);
		const larga = W / H > 1.85;
		const sc = Math.max(W / (larga ? 127 : 120), H / 67.5);
		q = {
			bx: W / 2 - 60 * sc,
			by: H / 2 - (larga ? 27 : 25) * sc,
			sc,
			cheia: true
		};
		fundo = new Float32Array(W * H);
		for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
			const dx = (x / W - .5) * 2;
			const dy = (y / H - .5) * 2;
			fundo[y * W + x] = y / H * 3.9 + bayer(x, y) * .95 - .4 + (hash(x >> 1, y >> 1) - .5) * .22 - .8 * Math.max(0, dx * dx + dy * dy - .9);
		}
	};
	const balao = (b, put) => {
		const k = b.k ?? 1;
		if (k <= 0) return;
		const u = Math.max(4, 2 * Math.round(H / 92 * (H < 260 ? 1.3 : 1) * (b.s ?? 1)));
		const X = (x) => q.bx + x * q.sc;
		const Y = (y) => q.by + y * q.sc;
		const vao = Math.round(u * .75);
		const entre = Math.round(u * 1.7);
		const gl = [];
		let w = 0;
		b.w.forEach((id, i) => glyphsOf(id).forEach((d, j) => {
			if (i || j) w += j ? vao : entre;
			const t = tintaDe(d, u);
			gl.push({
				d,
				t,
				x: w
			});
			w += t.x1 - t.x0 + 1;
		}));
		const alt = Math.round(u * 1.65) * 2 + 1 + 2 * traco(u);
		const pad = Math.round(u * .95);
		const pop = k < 1 ? .55 + .55 * k : 1;
		const bw = Math.round((w + pad * 2) * pop);
		const bh = Math.round((alt + pad * 2) * pop);
		const cx = Math.round(b.livre ? X(b.x) : Math.max(bw / 2 + 5, Math.min(W - bw / 2 - 5, X(b.x))));
		const cy = Math.round(b.livre ? Y(b.y) : Math.max(bh / 2 + 5, Math.min(H - bh / 2 - 5, Y(b.y))));
		const L = cx - (bw >> 1);
		const T = cy - (bh >> 1);
		const tx = X(b.tx);
		const ty = Y(b.ty);
		const baixo = ty > cy;
		const canto = Math.max(2, Math.round(u * .5));
		const papel = b.frio ? [
			206,
			208,
			222
		] : [
			232,
			218,
			184
		];
		const sombra = b.frio ? [
			178,
			180,
			200
		] : [
			208,
			188,
			146
		];
		const borda = [
			22,
			14,
			14
		];
		const caixa = (o, c) => {
			for (let y = T - o; y < T + bh + o; y++) for (let x = L - o; x < L + bw + o; x++) {
				const ex = Math.max(L + canto - x, x - (L + bw - 1 - canto), 0);
				const ey = Math.max(T + canto - y, y - (T + bh - 1 - canto), 0);
				if (ex * ex + ey * ey <= (canto + o) * (canto + o) + .5) put(x, y, c(x, y));
			}
		};
		const rx = Math.max(L + canto + u, Math.min(L + bw - canto - u, cx + (tx - cx) * .55));
		const ry = baixo ? T + bh - 1 : T;
		const comp = Math.min(Math.abs(ty - ry), u * 3.4) * pop;
		const rabo = (o, c) => {
			const n = Math.round(comp) + o;
			const dir = Math.max(-.9, Math.min(.9, (tx - rx) / Math.max(6, Math.abs(ty - ry))));
			for (let i = o ? 0 : -2; i <= n; i++) {
				const f = Math.max(0, i / Math.max(1, comp));
				const m = Math.max(0, u * .8 * (1 - f)) + o;
				const yy = baixo ? ry + i : ry - i;
				for (let x = Math.round(rx + dir * i - m); x <= Math.round(rx + dir * i + m); x++) put(x, yy, c);
			}
		};
		const O = Math.max(1, Math.round(H / 200));
		if (b.some) {
			const p0 = put;
			const so = b.some;
			put = (x, y, c) => {
				if (bayer(x, y) >= so((x - q.bx) / q.sc, (y - q.by) / q.sc)) p0(x, y, c);
			};
		}
		if (b.fio) {
			const ps = b.fio.map(([x, y]) => [X(x), Y(y)]);
			const l = ps.slice(1).map((p, i) => Math.hypot(p[0] - ps[i][0], p[1] - ps[i][1]));
			const tot = l.reduce((a, v) => a + v, 0) || 1;
			const tira = (o, c) => {
				let ac = 0;
				l.forEach((d, i) => {
					for (let s = 0; s <= d; s += .7) {
						const f = (ac + s) / tot;
						const m = Math.max(.5, u * .62 * (1 - f) ** .8) + o;
						const x0 = ps[i][0] + (ps[i + 1][0] - ps[i][0]) * s / (d || 1);
						const y0 = ps[i][1] + (ps[i + 1][1] - ps[i][1]) * s / (d || 1);
						for (let y = Math.round(y0 - m); y <= Math.round(y0 + m); y++) {
							const w = Math.sqrt(Math.max(0, m * m - (y - y0) ** 2));
							for (let x = Math.round(x0 - w); x <= Math.round(x0 + w); x++) put(x, y, c);
						}
					}
					ac += d;
				});
			};
			caixa(O, () => borda);
			tira(O, borda);
			tira(0, papel);
		} else {
			caixa(O, () => borda);
			rabo(O, borda);
		}
		caixa(0, (x, y) => y > T + bh - 1 - Math.round(u * .35) || hash(x, y) < .05 ? sombra : papel);
		if (!b.fio) rabo(0, papel);
		if (k < .7) return;
		const x0 = cx - Math.floor(w / 2);
		const n = b.n ?? 99;
		gl.forEach((m, i) => i < n && glifoPx((x, y) => put(x, y, [
			44,
			27,
			20
		]), m.d, x0 + m.x + (m.t.x1 - m.t.x0) / 2, cy, u));
	};
	return {
		canvas,
		resize,
		escala: () => q,
		pinta(cena, passo, veu = 0) {
			if (!img) return;
			const d = img.data;
			pintaVivo(tone, W, H, cena, q, passo);
			const luz = Math.max(0, Math.min(1, cena.luz ?? 0));
			const neg = luz > .86;
			const esc = cena.escuro ?? 0;
			const dia = cena.dia ?? 0;
			const RA = dia > 0 ? RAMPA.map((c, k) => k < 5 ? meio(c, DIA[k], dia) : c) : RAMPA;
			const CO = dia > 0 ? {
				...COR,
				...Object.fromEntries(Object.entries(COR_DIA).map(([k, c]) => [k, meio(COR[+k], c, dia)]))
			} : COR;
			const d32 = new Uint32Array(d.buffer);
			const p32 = (c) => 255 << 24 | c[2] << 16 | c[1] << 8 | c[0];
			const RA32 = RA.map(p32);
			const CO32 = [];
			for (let t = -1; t <= 10; t++) CO32[t + 1] = p32(neg && t !== 7 && t !== 9 ? NOITE[t === 4 || t === 5 ? 4 : 1] : CO[t]);
			const VEU = p32([
				5,
				4,
				10
			]);
			const VELA = p32([
				92,
				56,
				48
			]);
			const FRIA = p32([
				44,
				88,
				96
			]);
			let halo = false;
			for (let i = 0, n = W * H; i < n && !halo; i++) halo = tone[i] === 6 || tone[i] === 7;
			const mais = -esc * 4 + luz * 8;
			for (let i = 0, y = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
				const t = tone[i];
				if (veu > 0 && bayer(x, y) < veu) d32[i] = VEU;
				else if (t > -2) d32[i] = CO32[t + 1];
				else {
					const f = fundo[i];
					let c = RA32[Math.max(0, Math.min(8, Math.floor((f < 0 ? 0 : f > 4.9 ? 4.9 : f) + mais)))];
					if (halo && x > 4 && y > 4 && x < W - 4 && y < H - 4) {
						let v = 0;
						let e = 0;
						for (const j of [
							i + 2,
							i - 2,
							i + 2 * W,
							i - 2 * W,
							i + 4 + W,
							i - 4 - W,
							i + 1 + 4 * W,
							i - 1 - 4 * W
						]) {
							const s = tone[j];
							if (s === 6) v++;
							else if (s === 7) e++;
						}
						if (v && bayer(x, y) < v * .15) c = VELA;
						else if (e && bayer(x, y) < e * .17) c = FRIA;
					}
					d32[i] = c;
				}
			}
			const put = (x, y, c) => {
				if (x < 0 || y < 0 || x >= W || y >= H || veu > 0 && bayer(x, y) < veu) return;
				const o = (y * W + x) * 4;
				d[o] = c[0];
				d[o + 1] = c[1];
				d[o + 2] = c[2];
			};
			for (const b of cena.b ?? []) balao(b, put);
			g.putImageData(img, 0, 0);
		}
	};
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
const G = Math.PI / 180;
-Math.cos(DADO.a * G), -Math.sin(DADO.a * G);
Math.sin(DADO.a * G), -Math.cos(DADO.a * G);
POVO[2], POVO[1], POVO[0], POVO[3], { ...POVO[2] }, POVO[1], POVO[0], POVO[3];
// src/ui/conto/baldes.ts
const DA_MANTA = {
	saia: .1,
	listras: 1,
	cabelo: "curto",
	manta: true,
	cheio: .4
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
// src/ui/conto/perguntar.ts
const NADA = -9;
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
const disco = (put, x, y, r) => {
	for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * .8) put(x + a, y + b);
};
const glifoG = (put, g, ox, oy, u, m = 0) => {
	const w = meioTraco(u) + m;
	const linha = (x0, y0, x1, y1) => {
		const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
		for (let k = 0; k <= n; k++) {
			const x = Math.round(x0 + (x1 - x0) * k / n);
			const y = Math.round(y0 + (y1 - y0) * k / n);
			for (let b = -w; b <= w; b++) for (let a = -w; a <= w; a++) put(x + a, y + b);
		}
	};
	const cel = (i) => [ox + (i % 3 - 1) * u, oy + (Math.floor(i / 3) - 1) * u];
	const h = Math.round(u * 1.65);
	const [L, R, T, B] = [
		ox - h,
		ox + h,
		oy - h,
		oy + h
	];
	const F = g.F ?? "";
	if ("full N R L".split(" ").includes(F)) linha(L, T, R, T);
	if ("full U R L".split(" ").includes(F)) linha(L, B, R, B);
	if ("full U N R V".split(" ").includes(F)) linha(L, T, L, B);
	if ("full U N L V".split(" ").includes(F)) linha(R, T, R, B);
	for (const [a, b] of g.l) linha(...cel(a), ...cel(b));
	for (const i of g.p) disco(put, ...cel(i), raioDe(g, u, i) + m);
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
const frase = (f) => {
	let D = null;
	return (X, Y, Q) => {
		if (!D) {
			const { bx, by, sc, W, H } = Q;
			D = new Int8Array(W * H).fill(NADA);
			const M = D;
			const u = 2 * Math.round(f.u * sc / 2);
			const ox = onde(f.ws, f.u).x.map((v) => Math.round(bx + (f.x + v) * sc) + Math.round((f.dx ?? 0) * sc));
			const oy = Math.round(by + f.y * sc);
			const d0 = Math.round((f.dx ?? 0) * sc);
			const gs = defs(f.ws).map(({ g }, n) => {
				const s = f.sem?.[n];
				return s ? {
					...g,
					p: g.p.filter((i) => !s.includes(i)),
					big: g.big.filter((i) => !s.includes(i))
				} : g;
			});
			const vale = (n) => !f.so || n >= f.so[0] && n <= f.so[1];
			const em = (c) => (x, y) => {
				if (x >= 0 && y >= 0 && x < W && y < H) {
					const v = c(x, y);
					if (v !== NADA) M[y * W + x] = v;
				}
			};
			const esc = em(() => -2);
			const giz = em((x, y) => {
				const h = hash((x - d0) * 7 + 5, y * 13 + 3);
				return h < .03 ? 5 : h < .24 ? 1 : h < .5 ? 2 : 3;
			});
			const m = Math.max(1, Math.round(u * .045));
			gs.forEach((g, n) => vale(n) && glifoG(esc, g, ox[n], oy, u, m));
			gs.forEach((g, n) => vale(n) && glifoG(giz, g, ox[n], oy, u));
			for (const [k, ps] of Object.entries(f.soltos ?? {})) for (const p of ps) {
				const r = Math.max(1, Math.round(u * (p.grande ? .38 : .27)));
				const cx = ox[+k];
				const px = Math.round(cx + p.a * u);
				const py = Math.round(oy + p.b * u);
				if (p.rasto && p.rasto[2] > 0) {
					const [ra, rb, rk] = p.rasto;
					const n = Math.max(1, Math.round(Math.hypot(p.a - ra, p.b - rb) * u));
					const po = em((x, y) => hash((x - d0) * 3 + 1, y * 5 + 7) < .4 * rk ? 1 : NADA);
					const v = /* @__PURE__ */ new Set();
					for (let q = 0; q <= n; q++) disco((x, y) => {
						const c = y * W + x;
						if (!v.has(c)) {
							v.add(c);
							po(x, y);
						}
					}, Math.round(mix(cx + ra * u, px, q / n)), Math.round(mix(oy + rb * u, py, q / n)), Math.round(r * mix(.9, .6, q / n)));
				}
				disco(esc, px, py, r + m);
				disco(giz, px, py, r);
			}
		}
		return D[Y * Q.W + X];
	};
};
const poDeGiz = (x, y, t, o) => {
	const i = [];
	if (t < 0) return i;
	for (let k = 0; k < o.n; k++) {
		const s = t - .5 * hash(k, o.sd) ** 2;
		if (s < 0) continue;
		const px = x + (hash(k, o.sd + 1) - .5) * 2 * o.w + (hash(k, o.sd + 2) - .5) * 3.2 * Math.min(1, s) + .35 * Math.sin(s * 5 + k);
		const py = y + (hash(k, o.sd + 3) - .3) * o.w + 2 * s + .5 * (o.g ?? 26) * (.5 + .7 * hash(k, o.sd + 4)) * s * s;
		const fim = o.ate(px);
		const r = .15 + .24 * hash(k, o.sd + 5) ** 2;
		if (py < fim) i.push(k % 4 === 0 ? {
			p: [[px, py - .9 - .5 * s], [px, py]],
			fino: true,
			t: 3
		} : {
			dot: [
				px,
				py,
				r
			],
			t: k % 3 ? 3 : 1
		});
		else if (hash(k, o.sd + 6) < .55) i.push({
			dot: [
				px,
				fim - .12,
				r * .9
			],
			t: k % 3 ? 3 : 1
		});
	}
	return i;
};
const P9 = onde(HISTORIA4_PAREDE.voce, 7.3);
47 - P9.x[0], 74 - P9.x[P9.x.length - 1];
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
const beira = (T) => {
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
		fs: [chapa(beira(T), 1)],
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
		const ay = -.2 * g.rx * (1 - Math.abs(Math.sin(f)));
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
const capuzCaido = (x, y, R, l, bal = 0) => {
	const f = Math.abs(l);
	const at = (p, q) => [x + p * R * (l < 0 ? -1 : 1), y + q * R];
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
const bracoDe = (c, la, manga = false) => c.ps.filter((q) => q.la === la).slice(0, manga ? 9 : 1);
const semBracos = (c) => ({
	baixo: c.ps.slice(0, c.iPesc).filter((q) => !q.br),
	tronco: c.ps.slice(c.iPesc, c.iCab),
	cabeca: c.ps.slice(c.iCab, c.iFim)
});
const bloco = (ps, h, e = .0105, fio = .0045) => corpoSo(ps, e * h, e * h * .9, true, fio * h);
const lados = (c, y, folga = 1) => {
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
			const l = lados(c, y + k * .06 * c.h);
			a += l[0] * p;
			b += l[1] * p;
			n += p;
		}
		const l = lados(c, y);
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
const cotovelo = (o, m, l1, l2, lado) => {
	const [dx, dy] = [m[0] - o[0], m[1] - o[1]];
	const D = cl(Math.hypot(dx, dy), Math.abs(l1 - l2) + .001, l1 + l2 - .001);
	const a = Math.atan2(dx, dy) + lado * Math.acos(cl((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1));
	return [o[0] + Math.sin(a) * l1, o[1] + Math.cos(a) * l1];
};
const manga = (cam, L, r, mao, o = {}) => {
	let q = cam;
	for (let k = 0; k < 4; k++) q = [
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
	const f = .4 * Math.hypot(h[0], h[1]);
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
		t: 5
	}, {
		p: B.slice(5),
		c: true,
		e: E,
		t: 5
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
	return [
		pano,
		boca,
		...pele,
		{
			fs: [(e) => e > 0 ? [] : fundo],
			k: 0,
			mudo: true,
			dep: [{
				p: oval(.97, Math.PI, T, 12),
				c: true,
				e: E * 1.25,
				t: 1
			}]
		}
	];
};
const agarra = (p, u, h, aperta = 1) => {
	const N = u[0] >= 0 ? [u[1], -u[0]] : [-u[1], u[0]];
	const at = (a, b) => [p[0] + (u[0] * a + N[0] * b) * h, p[1] + (u[1] * a + N[1] * b) * h];
	const pulso = at(-.012, -.056);
	const fs = [tubo([
		[...pulso, .017 * h],
		[...at(-.004, -.036), .023 * h],
		[...at(0, -.02), .0265 * h]
	])];
	const dep = [];
	const I = [
		-1.5,
		-.5,
		.5,
		1.5
	];
	const L = [
		.024,
		.029,
		.028,
		.022
	];
	I.forEach((i, k) => fs.push(tubo([
		[...at(i * .0145, -.02), .0072 * h],
		[...at(i * .0145, mix(0, L[k] * .6, aperta)), .0076 * h],
		[...at(i * .0145 + .002, mix(.012, L[k], aperta)), .0066 * h]
	])));
	fs.push(tubo([
		[...at(-.02, -.03), .0085 * h],
		[...at(-.034, -.016), .0075 * h],
		[...at(-.037, .001), .0062 * h]
	]));
	for (const i of [
		-1,
		0,
		1
	]) dep.push({
		p: [at(i * .0145, -.014), at(i * .0145 + .001, .03)],
		apaga: true,
		e: .0042 * h
	});
	dep.push({
		p: [at(-.0265, -.02), at(-.0285, -.004)],
		apaga: true,
		e: .0042 * h
	});
	return {
		pele: {
			fs,
			k: .86,
			dep
		},
		pulso
	};
};
const daGola = (pesc, b) => [[mix(pesc[0], b[0][0], .5), mix(pesc[1], b[0][1], .72)], ...b];
const mangasVazias = (T, L, r) => [1, 17].flatMap((i) => {
	const s = T[i][0][0] < T[9][0][0] ? -1 : 1;
	const q = [
		T[i][0],
		T[i][2],
		T[i][4],
		T[i][6]
	].map((p, k) => [p[0] + s * r * [
		0,
		.35,
		.5,
		.45
	][k], p[1] + r * .7]);
	return manga(q, L, r * .86, [], { r0: 1 });
});
const escrita = (x, y, larg, L, ritmo = 6.2, t0 = 0) => {
	const o = [];
	let a = 0;
	let k = 0;
	let resta = 3 + Math.floor(hash(L.sd, 1) * 4);
	let t = t0;
	while (a < larg) {
		const h = hash(k * 7 + L.sd, L.sd * 3 + 5);
		const g = hash(k * 11 + 2, L.sd + 9);
		const H = L.alt * (.55 + .6 * h);
		const yb = y - a * L.sobe + (g - .5) * L.alt * .16;
		const pt = (u, v) => [x + a + u * L.vao + v * H * L.inc, yb - v * H];
		const p = g < .34 ? [pt(.1, 1), pt(.02, .05)] : g < .56 ? [
			pt(-.05, .75),
			pt(.2, .05),
			pt(.62, .55)
		] : g < .74 ? [
			pt(.45, .95),
			pt(0, .5),
			pt(.1, 0),
			pt(.5, .12)
		] : g < .88 ? [pt(-.1, .42), pt(.6, .5)] : [
			pt(0, 1.12),
			pt(.12, 0),
			pt(.42, -.24)
		];
		const d = (.55 + .5 * h) / ritmo;
		o.push({
			p,
			t0: t,
			t1: t + d
		});
		t += d * 1.35;
		a += L.vao * (.72 + .5 * h);
		k++;
		if (--resta <= 0) {
			a += L.vao * 1.05;
			t += .5 / ritmo;
			resta = 2 + Math.floor(hash(k, L.sd + 3) * 5);
		}
	}
	return o;
};
const ao = (p, u) => {
	const l = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1]));
	let d = l.reduce((a, b) => a + b, 0) * u;
	for (let i = 0; i < l.length; i++) {
		if (d <= l[i]) return [mix(p[i][0], p[i + 1][0], d / l[i]), mix(p[i][1], p[i + 1][1], d / l[i])];
		d -= l[i];
	}
	return p[p.length - 1];
};
const escrito = (rs, t, e = .32, tom = 2) => rs.filter((r) => t > r.t0).map((r) => {
	const u = cl((t - r.t0) / (r.t1 - r.t0));
	return {
		p: u >= 1 ? r.p : [
			r.p[0],
			...r.p.slice(1, -1).filter((_, i) => (i + 1) / (r.p.length - 1) < u),
			ao(r.p, u)
		],
		c: r.p.length > 2,
		e,
		t: tom
	};
});
const giz = (a, b, e) => [{
	p: [a, b],
	apaga: true,
	e: e * 1.9,
	reto: true
}, {
	p: [a, b],
	e,
	t: 3,
	reto: true
}];
// src/ui/conto/tamanho.ts
const cam = (c, g) => ({
	...g,
	esc: [
		c.z,
		c.x,
		c.y
	],
	dx: 60 - c.x,
	dy: 25 - c.y
});
const leva = (c, p) => [60 + (p[0] - c.x) * c.z, 25 + (p[1] - c.y) * c.z];
const pedra = (x0, x1, y0, y1, H, sd, luz) => {
	const i = [];
	const n = Math.ceil((y1 - y0) / H);
	for (let r = 0; r < n; r++) {
		const ya = y1 - (r + 1) * H;
		const yb = ya + H;
		let x = x0 - H * 2.4 * hash(r, sd);
		for (let k = 0; x < x1; k++) {
			const w = H * (1.5 + 1.3 * hash(k * 3 + r * 17, sd + 1));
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
const banco = (x, y, h, r) => {
	const pe = (a, b, e) => {
		const p = [
			[x + a - e, y],
			[x + a + e, y],
			[x + b + e * .7, y + h],
			[x + b - e * .7, y + h]
		];
		return [
			{
				f: p,
				k: 0
			},
			{
				f: p,
				k: .62,
				t: 0
			},
			{
				p: [...p, p[0]],
				fino: true,
				t: 1
			}
		];
	};
	const T = roda(x, y, r, 18, r * .26);
	const B = [...T.slice(4, 15).map(([a, b]) => [a, b + r * .24]), ...T.slice(4, 15).reverse()];
	return [
		...pe(.1 * r, .12 * r, r * .1),
		{
			p: [[x - r * .78, y + h * .62], [x + r * .78, y + h * .62]],
			e: .5,
			t: 0
		},
		...pe(-.62 * r, -.95 * r, r * .12),
		...pe(.62 * r, .95 * r, r * .12),
		{
			f: B,
			k: 0
		},
		{
			f: B,
			k: .5,
			t: 0
		},
		{
			p: [...B, B[0]],
			fino: true,
			t: 2
		},
		{
			f: T,
			k: 0
		},
		{
			f: T,
			k: .86,
			t: 2
		},
		{
			p: T,
			fino: true,
			t: 3
		},
		{
			p: [
				[x - r * .6, y - .03 * r],
				[x + r * .1, y + .05 * r],
				[x + r * .62, y]
			],
			apaga: true,
			fino: true,
			c: true
		}
	];
};
const VOCE = ["voce"];
const MEIO = 1.65;
const caneta = (x, y, u, k) => {
	const m = MEIO * u;
	if (k < .3) return [x - m, mix(y - m, y + m, k / .3)];
	if (k < .6) return [mix(x - m, x + m, (k - .3) / .3), y + m];
	if (k < .88) return [x + m, mix(y + m, y - m, (k - .6) / .28)];
	return [mix(x + m, x, suave((k - .88) / .07)), mix(y - m, y, suave((k - .88) / .07))];
};
const voce = (x, y, u, k = 1) => {
	if (k <= 0) return void 0;
	const F = frase({
		ws: VOCE,
		x: x - onde(VOCE, u).x[0],
		y,
		u
	});
	if (k >= 1) return F;
	const p = caneta(x, y, u, k);
	const m = MEIO * u;
	return (X, Y, Q) => {
		const a = (X - Q.bx) / Q.sc - x;
		const b = (Y - Q.by) / Q.sc - y;
		if (Math.abs(a) > m + u || Math.abs(b) > m + u) return -9;
		const e = .16 * u;
		let ok = false;
		if (a < -m + e) ok = k >= .3 || b < p[1] - y;
		else if (a > m - e) ok = k > .6 && (b > p[1] - y || k >= .88);
		else if (b > m - e) ok = k >= .6 || k > .3 && a < p[0] - x;
		else ok = k >= .95;
		return ok ? F(X, Y, Q) : -9;
	};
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
const MANGA = .24;
const MANTO = .735 * H4;
const letra1 = {
	alt: 1.9,
	vao: 1.15,
	inc: 0,
	sobe: 0,
	sd: 3
};
const luz4 = (x, y) => {
	const d = Math.hypot((x - 22) / 62, (y - 34) / 46);
	return cl(.86 - .62 * d) * (y < 6 ? .8 : 1);
};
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
	const lg = mix(2.4, 10.4, abre) - 3 * de(t, 1.3, 1.6);
	const fecha = de(t, 1.44, 1.85);
	const solta = de(t, 2.15, 2.5);
	const peito = [cx, 26.950000000000003];
	const ja = de(t, .1, .4);
	let mE = [mix(mix(x + 1, hx - lg, ja), peito[0] - 1.3, fecha), mix(mix(31, hy, ja), peito[1], fecha)];
	let mD = [mix(hx + lg, peito[0] + 1.6, fecha), mix(hy, peito[1] + 1.4, fecha)];
	const vai = (a, b, u, alto = 0) => [mix(a[0], b[0], u), mix(a[1], b[1], u) - alto * Math.sin(Math.PI * u)];
	mD = vai(mD, [GIZ4[0] - .6, GIZ4[1] - 1.8], de(t, 2.3, T4.giz - .06));
	mD = vai(mD, [BANCO4[0] - 1, BANCO4[1] - 4.6], de(t, 3.02, T4.sobe), 3);
	mD = vai(mD, [m[0] - 1.9, m[1] + 1.1], cl((t - T4.foge) / (T4.parede - T4.foge)) ** 2 * (t > T4.foge ? 1 : 0), -1.5);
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
			pegaE: [...mE, yaw > 45 || t > 1.14 || t < .2 ? -1 : 1],
			pegaD: [...mD, t > 2.25 ? t > T4.foge ? -1 : 1 : t > 1.14 || t < .2 ? 1 : -1],
			pasmo: de(t, 3.75, 3.95) * (1 - .35 * pux),
			semPiscar: t > 3.5 || t > 1.7 && t < 2.3
		}
	};
};
const PEGA4 = 4.62;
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
		const falta = m[0] - Math.sqrt(Math.max((.42 * R) ** 2, R * R - dy * dy)) - c.oD[0];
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
const pano4 = simula({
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
const cam4 = (t) => {
	const u = de(t, 2.95, 4.1);
	return {
		z: mix(1.02, 1.62, u),
		x: mix(57, 68, u) + 1.5 * de(t, 4.6, 6.4),
		y: mix(24.5, 19.4, u)
	};
};
const linhas1 = [
	0,
	1,
	2,
	3,
	4
].map((k) => escrita(-14, 4.2 + k * 4.1, k === 4 ? 60 : 74 + 3 * hash(k, 9), {
	...letra1,
	sd: 3 + k
}));
const fundo4 = () => [
	...pedra(-12, 134, -14, 48, 10.4, 5, luz4),
	...lajes(-12, 134, 48, 62, 40, (x, y) => cl(1.2 - .95 * Math.hypot((x - 14) / 26, (y - 54) / 7)) + .12 * luz4(x, 40)),
	...linhas1.flatMap((l) => escrito(l, 1e9, .3, 1))
];
const vesteOManto = (t, passo) => {
	const C = cam4(t);
	const c = corpo4(t);
	const q = quem4(t);
	const G = gola4(t, c);
	const T = pano4(t)[0];
	const { z } = gola(G);
	const { baixo, tronco, cabeca } = semBracos(c);
	const segura = t < 1.16;
	const atras = t >= 1.16 && G.solto > .5;
	const ab = abasDoManto(T, z, {
		remendo: true,
		tudo: segura || atras
	});
	const hood = capuzCaido(c.pesc[0], c.pesc[1] + .3, c.HR, mix(0, .9, cl(q.r.yaw / 90)), .12 * Math.sin(t * 6));
	const mD = [q.r.pegaD[0], q.r.pegaD[1]];
	const mg = T[Math.floor(19 / 2)];
	const bolsa = {
		fs: [chapa([
			[mg[0][0] - 4, mg[0][1] - .6],
			[mg[0][0] + 4, mg[0][1] - .6],
			[mg[2][0] + 3.6, mg[1][1] + 2],
			[mg[2][0], mg[2][1] + 1.6],
			[mg[2][0] - 3.6, mg[1][1] + 2]
		], 2)],
		k: .34,
		t: 4,
		mudo: true
	};
	const cd = cabecao(G, c.HR);
	const vestido = G.solto < .5;
	const E = bracoDe(c, 1, !vestido);
	const D = bracoDe(c, -1, !vestido);
	const r = .041 * H4;
	const L = MANGA * H4;
	const bal = .5 * Math.sin(t * 6.5);
	const mD4 = manga(daGola(c.pesc, c.bD), L - 1.3 * de(t, T4.foge, T4.parede), r, maoDe(c, -1), {
		peso: .04 * H4,
		bal,
		pulso: .0155 * H4
	});
	let bE = c.bE;
	let pE = maoDe(c, 1);
	const vai = de(t, 4.3, PEGA4);
	if (vai > 0) {
		const [, a, b] = c.bD;
		const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
		const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
		const p = [b[0] - u[0] * 1.5, b[1] - u[1] * 1.5];
		const alvo = agarra(p, u, H4).pulso;
		const m = [mix(c.bE[2][0], alvo[0], vai), mix(c.bE[2][1], alvo[1], vai) + 1.6 * Math.sin(Math.PI * vai)];
		const k = cotovelo(c.oE, m, .168 * H4, .15 * H4, -1);
		bE = [
			c.oE,
			k,
			m
		];
		const ap = de(t, 4.5, 4.68);
		const q0 = [p[0] + m[0] - alvo[0], p[1] + m[1] - alvo[1]];
		pE = [agarra(q0, u, H4, mix(.55, 1, ap)).pele];
	}
	const mE4 = manga(daGola(c.pesc, bE), L, r, pE, {
		peso: .04 * H4,
		bal: -bal,
		pulso: .016 * H4
	});
	const vazias = mangasVazias(T, L, r);
	const gente = segura ? [...bloco([
		...baixo,
		...tronco,
		...cabeca,
		...vazias,
		...ab.frente,
		bolsa,
		...E,
		...D
	], H4)] : atras ? [...bloco([
		bolsa,
		...vazias,
		...ab.frente
	], H4), ...bloco([
		...baixo,
		...tronco,
		...cabeca,
		...E,
		...D
	], H4)] : [...bloco([
		...ab.tras,
		hood.tras,
		...q.r.yaw > 45 ? mD4 : [],
		...baixo,
		...tronco,
		...ab.frente,
		cd,
		...tronco.slice(0, 1),
		hood.frente,
		...cabeca,
		...q.r.yaw > 45 ? [] : mD4,
		...mE4
	], H4, .0105, .0052)];
	const naMao = t >= T4.giz;
	const k = k4(t);
	const pt = caneta(G4.x, G4.y, G4.u, k);
	const pg = t >= T4.parede ? pt : [mD[0] + 1.9, mD[1] - 1.1];
	const gz = naMao ? giz([mD[0] + .3, mD[1] - .2], pg, .72) : giz([GIZ4[0] - .9, GIZ4[1]], [GIZ4[0] + .9, GIZ4[1] - .15], .72);
	const [gx, gy] = leva(C, [G4.x, G4.y]);
	const anda = t > 2.9 && t < 4.15 ? passo : t >= 4.6 ? 1e3 + passo : t < 2.9 ? -1 : -2;
	const sx = (c.pE[2][0] + c.pD[2][0]) / 2;
	const po = t > T4.parede ? [
		0,
		1,
		2,
		3,
		4
	].flatMap((n) => {
		const t0 = T4.parede + .15 + n * .5;
		return t > t0 ? poDeGiz(caneta(G4.x, G4.y, G4.u, k4(t0))[0], caneta(G4.x, G4.y, G4.u, k4(t0))[1], t - t0, {
			n: 9,
			w: .7,
			ate: () => GY4,
			sd: n * 7 + 3
		}) : [];
	}) : [];
	return { g: [
		{
			i: [],
			pix: camada("t5-4", anda, () => [cam(C, {
				i: fundo4(),
				ferve: 0
			})])
		},
		cam(C, {
			i: [
				{
					f: roda(sx + 5, 55.4, 11, 18, 1.5),
					k: .8,
					x: true
				},
				{
					f: roda(BANCO4[0] + 2, 53.4, 7.5, 16, 1.1),
					k: .8,
					x: true
				},
				...banco(...BANCO4, 12.4, 5.2)
			],
			ferve: 0
		}),
		{
			i: [],
			pix: voce(gx, gy, G4.u * C.z, k)
		},
		cam(C, {
			i: [...po, ...naMao ? [] : gz],
			ferve: 0
		}),
		cam(C, {
			i: gente,
			treme: .1
		}),
		...naMao ? [cam(C, {
			i: gz,
			ferve: 0
		})] : []
	] };
};
// ../../../../../tmp/claude-0/s/744101831698/scratchpad/filme5/e4.ts
const F5 = [{
	nr: 4,
	d: 6.5,
	f: vesteOManto
}];
export { F5, makeTela };
