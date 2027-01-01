import { writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
//#region src/world/biomes.ts
/** Biomas do jogo (lista de docs/03-mundo-geologia.md). O número é o que fica guardado por célula. */
const Biome = {
	DeepOcean: 0,
	ShallowOcean: 1,
	Beach: 2,
	Ice: 3,
	Tundra: 4,
	Taiga: 5,
	TemperateForest: 6,
	Grassland: 7,
	Steppe: 8,
	HotDesert: 9,
	ColdDesert: 10,
	Savanna: 11,
	TropicalForest: 12,
	Swamp: 13,
	Mountain: 14,
	SnowyPeak: 15
};
//#endregion
//#region src/data/visual.ts
/**
* Números do desenho que o usuário pode calibrar (ordem final, "Calibragem"; guia em `docs/calibrar.md`).
* Só aparência: nada aqui muda a simulação.
*/
/** Cratera de impacto na vista de perto (`src/pixel/crater.ts`). Cores tiradas do vídeo de guerra da trincheira. */
const CRATER_ART = {
	/** Meia largura (pixels de arte) por tamanho do meteoro: 0, pequeno, médio, grande, gigante. O médio dá ~54 × 32. Faixa segura: 8 a 80. */
	halfWidth: [
		0,
		16,
		27,
		38,
		52
	],
	/** Altura ÷ largura (o oval visto de cima e de lado). Faixa segura: 0,45 a 0,8. */
	aspect: .6,
	/** Largura da borda clara (pixels de arte). Faixa segura: 2 a 4. */
	rimWidth: 3,
	/** Quanto o fundo mais escuro sobe em relação ao centro (fração da altura). Faixa segura: 0 a 0,3. */
	centerLift: .14,
	/** Até onde a água da chuva enche o fundo (fração do raio). Faixa segura: 0,3 a 0,8. */
	waterReach: .3,
	/** Anos depois do impacto para o fundo juntar água (onde chove ≥ 400 mm). Faixa segura: 1 a 20. */
	wetYears: 3,
	/** Largura da faixa contínua de terra revirada fora da borda (pixels de arte, mínima e a mais que varia). */
	turnedBand: [4, 4],
	/** Anéis de dentro, da borda para o centro. */
	rings: [
		"#6b5b3d",
		"#453d28",
		"#333020"
	],
	/** Terra revirada em volta. */
	turned: ["#76694d", "#605338"],
	rimSnow: "#dfd5b9",
	rim: "#93876c",
	splatter: "#3a3324",
	water: ["#25302e", "#3c4a46"]
};
/**
* Relevo pintado na vista de perto (ordem final, item 8): serra e dunas. Luz do noroeste, 3 tons em blocos de 2 px.
* Mexe em `src/pixel/relief.ts`. Faixas seguras entre colchetes.
*/
const RELIEF = {
	/** Altura (m) em que a serra começa a aparecer e em que ela está inteira. [400–1500] e [1200–2600] */
	ridgeFrom: 900,
	ridgeFull: 2e3,
	/** Tamanho das cristas, em células finas por onda: a maior liga a serra, as outras dão os contrafortes. [18–60], [8–24], [4–10] */
	ridgeWaves: [
		34,
		13,
		6
	],
	/** Quanto cada crista pesa. Somar ~1,75 mantém o contraste. */
	ridgeWeights: [
		1,
		.5,
		.25
	],
	/** Altura (m) da linha da neve na serra (a crista passa dela antes do vale). [2200–3600] */
	snowLine: 2700,
	/** Força da sombra: quanto a encosta escura escurece e a clara clareia (fração da cor). [0,1–0,35] */
	shadeDark: .22,
	shadeLight: .12,
	/** Quanto a inclinação da serra vira sombra (maior: mais encosta escura e clara). [1–5] */
	ridgeGain: 3,
	/** Dunas no deserto quente: onda em células finas e quanto do deserto tem campo de dunas (0 a 1). [7–20], [0,3–0,9] */
	/** Costa com terra acima disso (metros) vira penhasco em vez de praia. Medido na célula de terra da costa. Faixa segura 100–500. */
	cliffFrom: 160,
	duneWave: 10,
	duneCover: .75
};
new Float64Array([
	1,
	1,
	0,
	-1,
	1,
	0,
	1,
	-1,
	0,
	-1,
	-1,
	0,
	1,
	0,
	1,
	-1,
	0,
	1,
	1,
	0,
	-1,
	-1,
	0,
	-1,
	0,
	1,
	1,
	0,
	-1,
	1,
	0,
	1,
	-1,
	0,
	-1,
	-1,
	1,
	1,
	0,
	0,
	-1,
	1,
	-1,
	1,
	0,
	0,
	-1,
	-1
]);
[
	0,
	20,
	-20,
	40,
	-40,
	60,
	-60,
	80,
	-80
].map((d) => d * Math.PI / 180);
//#endregion
//#region src/world/tectonics.ts
const DEG = Math.PI / 180;
30 * DEG;
45 * DEG;
60 * DEG;
23 * DEG;
50 * DEG;
65 * DEG;
20 * DEG;
40 * DEG;
35 * DEG;
30 * DEG;
25 * DEG;
//#endregion
//#region src/world/resources.ts
/**
* Recursos minerais e petróleo (T6). Jazidas geradas pela geologia, não espalhadas ao acaso: cada
* tipo nasce no ambiente em que se forma no mundo real (`docs/03-mundo-geologia.md`), em províncias
* (regiões ricas num tipo, poucas jazidas e importantes). Também se formam durante a deriva (arco de
* subducção, colisão, rifte). Uma jazida é um grupinho de células com o mesmo código; o código fica na
* crosta da tectônica, então anda com a placa e some quando a crosta afunda.
*
* Só geração e visualização; o uso é dos Marcos 4 e 7.
*/
const Resource = {
	None: 0,
	Iron: 1,
	Copper: 2,
	Gold: 3,
	Silver: 4,
	Tin: 5,
	Bauxite: 6,
	Manganese: 7,
	Chromium: 8,
	Niobium: 9,
	RareEarths: 10,
	Lithium: 11,
	Oil: 12,
	Coal: 13,
	Uranium: 14,
	Potash: 15,
	Nitrates: 16,
	Salt: 17,
	Sulfur: 18,
	Limestone: 19
};
/** Índice = código do tipo (o 0 é "nenhum"). */
const RESOURCE_INFO = [
	{
		id: Resource.None,
		name: "—",
		group: "metais",
		color: [
			0,
			0,
			0
		],
		depth: 0
	},
	{
		id: Resource.Iron,
		name: "Ferro",
		group: "metais",
		color: [
			172,
			74,
			46
		],
		depth: 200
	},
	{
		id: Resource.Copper,
		name: "Cobre",
		group: "metais",
		color: [
			62,
			168,
			132
		],
		depth: 600
	},
	{
		id: Resource.Gold,
		name: "Ouro",
		group: "metais",
		color: [
			222,
			170,
			36
		],
		depth: 800
	},
	{
		id: Resource.Silver,
		name: "Prata",
		group: "metais",
		color: [
			205,
			210,
			222
		],
		depth: 600
	},
	{
		id: Resource.Tin,
		name: "Estanho",
		group: "metais",
		color: [
			128,
			140,
			168
		],
		depth: 400
	},
	{
		id: Resource.Bauxite,
		name: "Alumínio (bauxita)",
		group: "metais",
		color: [
			222,
			118,
			52
		],
		depth: 10
	},
	{
		id: Resource.Manganese,
		name: "Manganês",
		group: "metais",
		color: [
			104,
			66,
			110
		],
		depth: 150
	},
	{
		id: Resource.Chromium,
		name: "Cromo",
		group: "metais",
		color: [
			46,
			82,
			108
		],
		depth: 500
	},
	{
		id: Resource.Niobium,
		name: "Nióbio",
		group: "metais",
		color: [
			126,
			92,
			214
		],
		depth: 100
	},
	{
		id: Resource.RareEarths,
		name: "Terras raras",
		group: "metais",
		color: [
			226,
			92,
			176
		],
		depth: 200
	},
	{
		id: Resource.Lithium,
		name: "Lítio",
		group: "metais",
		color: [
			140,
			222,
			236
		],
		depth: 50
	},
	{
		id: Resource.Oil,
		name: "Petróleo",
		group: "energia",
		color: [
			26,
			22,
			30
		],
		depth: 3e3
	},
	{
		id: Resource.Coal,
		name: "Carvão",
		group: "energia",
		color: [
			62,
			62,
			62
		],
		depth: 300
	},
	{
		id: Resource.Uranium,
		name: "Urânio",
		group: "energia",
		color: [
			150,
			228,
			62
		],
		depth: 400
	},
	{
		id: Resource.Potash,
		name: "Potássio",
		group: "agricultura",
		color: [
			232,
			140,
			140
		],
		depth: 900
	},
	{
		id: Resource.Nitrates,
		name: "Nitratos",
		group: "agricultura",
		color: [
			244,
			232,
			158
		],
		depth: 5
	},
	{
		id: Resource.Salt,
		name: "Sal",
		group: "industria",
		color: [
			246,
			246,
			248
		],
		depth: 500
	},
	{
		id: Resource.Sulfur,
		name: "Enxofre",
		group: "industria",
		color: [
			236,
			222,
			32
		],
		depth: 300
	},
	{
		id: Resource.Limestone,
		name: "Calcário",
		group: "industria",
		color: [
			200,
			194,
			172
		],
		depth: 20
	}
];
const RESOURCE_TYPES = RESOURCE_INFO.length - 1;
function depositType(code) {
	return code & 31;
}
function depositSize(code) {
	return code >> 5 & 3;
}
function isRevealed(code) {
	return (code & 128) !== 0;
}
/** Petróleo ainda não cavado (escondido no subsolo). */
function isHiddenOil(code) {
	return depositType(code) === Resource.Oil && !isRevealed(code);
}
2 ** (RESOURCE_TYPES + 1) - 2 >>> 0;
Resource.Iron, Resource.Copper, Resource.Gold, Resource.Silver, Resource.Tin, Resource.Bauxite, Resource.Manganese, Resource.Chromium, Resource.Niobium, Resource.RareEarths, Resource.Lithium, Resource.Oil, Resource.Coal, Resource.Uranium, Resource.Potash, Resource.Nitrates, Resource.Salt, Resource.Sulfur, Resource.Limestone;
//#endregion
//#region src/world/disasters/ground.ts
/**
* Chão de cada célula depois dos desastres (Bloco Desastres v2, R2): a vegetação em porcentagem e um
* estado temporário (em chamas, queimada, lava...). O bioma por baixo continua o mesmo; quem pinta é
* `src/render/colors.ts` (cor do bioma misturada com o solo nu pela cobertura, e a cor do estado por
* cima). Lógica pura e determinística. As células ficam no lugar nas recomposições (o que dura séculos,
* como o basalto, passa a andar com a placa na R7).
*/
const CellState = {
	None: 0,
	Burning: 1,
	Burned: 2,
	Lava: 3,
	Basalt: 4,
	Flooded: 5,
	Mud: 6,
	Crack: 7,
	Fertile: 8,
	Heat: 9,
	Ash: 10,
	/** Lago que a enchente deixa numa bacia fechada (R4). */
	Lake: 11,
	/** Deslizamento do terremoto (R5): cicatriz clara em cima, entulho escuro embaixo (nível = posição). */
	Slide: 12,
	/** Tsunami (R6): fundo do mar exposto antes da onda, faixa de espuma, água do mar sobre a terra. */
	Seabed: 13,
	Wave: 14,
	Surge: 15,
	/** Vulcão sob gelo (C10): água do degelo descendo de uma vez e o sedimento que ela deixa. */
	Meltwater: 16,
	Outwash: 17,
	/** Meteoro (C12): rocha escura no fundo da cratera e entulho claro na borda. */
	Impact: 18,
	Ejecta: 19,
	/** Areia que a tempestade de areia deixa por cima da vegetação (C12). */
	Sand: 20,
	/** Míticos (fase 2): ruína ciclópica das Coisas Antigas (para sempre), descampado cinza da Cor, rastros da cria de Yog-Sothoth. */
	Ruin: 21,
	Blight: 22,
	Tracks: 23,
	/** Povos (M4): campo lavrado, trilha de terra entre aldeias e chão batido da aldeia. Somem anos depois de abandonados. */
	Field: 24,
	Road: 25,
	Village: 26,
	/** Guerra (M6): a terra revirada da trincheira (sem mato nem bicho enquanto é usada; depois o mato volta). */
	Trench: 27
};
CellState.Burning, CellState.Burned, CellState.Lava, CellState.Basalt, CellState.Flooded, CellState.Mud, CellState.Crack, CellState.Fertile, CellState.Heat, CellState.Ash, CellState.Lake, CellState.Slide, CellState.Seabed, CellState.Wave, CellState.Surge, CellState.Meltwater, CellState.Outwash, CellState.Impact, CellState.Ejecta, CellState.Sand, CellState.Ruin, CellState.Blight, CellState.Tracks, CellState.Field, CellState.Road, CellState.Village, CellState.Trench;
/**
* Anos para a vegetação voltar de 0 a 100% (especificação, base comum 1). Biomas fora da tabela
* (desertos, gelo, montanha, picos, praia e mar) não têm vegetação para perder.
*/
const REGROW_YEARS = {
	[Biome.Grassland]: 4,
	[Biome.Steppe]: 4,
	[Biome.Savanna]: 4,
	[Biome.Swamp]: 10,
	[Biome.Tundra]: 20,
	[Biome.TropicalForest]: 30,
	[Biome.TemperateForest]: 40,
	[Biome.Taiga]: 60
};
/** As mesmas tabelas em arrays (o laço anual passa por milhares de células). */
const REGROW_TABLE = /* @__PURE__ */ new Float32Array(32);
for (const [b, y] of Object.entries(REGROW_YEARS)) REGROW_TABLE[Number(b)] = y;
/** Estados em que a vegetação não volta (o chão ainda queima, é rocha, está salgado ou na seca). */
const NO_REGROW = /* @__PURE__ */ new Set([
	CellState.Burning,
	CellState.Lava,
	CellState.Basalt,
	CellState.Mud,
	CellState.Heat,
	CellState.Lake,
	CellState.Surge,
	CellState.Meltwater,
	CellState.Outwash,
	CellState.Impact,
	CellState.Ejecta,
	CellState.Ruin,
	CellState.Blight,
	CellState.Field,
	CellState.Road,
	CellState.Village,
	CellState.Trench
]);
const NO_REGROW_TABLE = /* @__PURE__ */ new Uint8Array(32);
/** Estados que não mudam de cor enquanto duram (M4). */
const STEADY_TABLE = /* @__PURE__ */ new Uint8Array(32);
STEADY_TABLE[CellState.Field] = 1;
STEADY_TABLE[CellState.Road] = 1;
STEADY_TABLE[CellState.Village] = 1;
STEADY_TABLE[CellState.Trench] = 1;
for (const s of NO_REGROW) NO_REGROW_TABLE[s] = 1;
CellState.Lava, CellState.Basalt, CellState.Burning, CellState.Burned, CellState.Flooded, CellState.Fertile, CellState.Lake, CellState.Fertile, CellState.Surge, CellState.Mud, CellState.Meltwater, CellState.Outwash;
/**
* Estados de terra firme: saem se a célula virar mar (o mar subiu, a costa foi raspada). E os que saem
* se a célula ficar coberta de gelo (achados da revisão E13, 2026-10-19: ficavam escondidos lá).
*/
const LAND_ONLY_TABLE = /* @__PURE__ */ new Uint8Array(32);
for (const s of [
	CellState.Burning,
	CellState.Burned,
	CellState.Heat,
	CellState.Sand,
	CellState.Fertile,
	CellState.Mud,
	CellState.Ash,
	CellState.Slide,
	CellState.Crack,
	CellState.Outwash,
	CellState.Flooded,
	CellState.Lake,
	CellState.Ruin,
	CellState.Blight,
	CellState.Tracks,
	CellState.Field,
	CellState.Road,
	CellState.Village,
	CellState.Trench
]) LAND_ONLY_TABLE[s] = 1;
const NOT_ON_ICE_TABLE = /* @__PURE__ */ new Uint8Array(32);
for (const s of [
	CellState.Burning,
	CellState.Burned,
	CellState.Heat,
	CellState.Sand,
	CellState.Ash
]) NOT_ON_ICE_TABLE[s] = 1;
CellState.Lava, CellState.Basalt;
//#endregion
//#region src/world/cubesphere.ts
/** As 6 faces. O shader do globo é gerado a partir desta tabela (não duplicar à mão). */
const FACES = [
	{
		n: [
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
		n: [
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
	},
	{
		n: [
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
		n: [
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
		n: [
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
		n: [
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
	}
];
//#endregion
//#region src/pixel/chart.ts
/** Direções na grade da face: +x, -x, +y, -y. */
const DIR = [
	[1, 0],
	[-1, 0],
	[0, 1],
	[0, -1]
];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function computeLinks() {
	return FACES.map((f) => DIR.map(([dx, dy]) => {
		const e = dx !== 0 ? [
			f.u[0] * dx,
			f.u[1] * dx,
			f.u[2] * dx
		] : [
			f.v[0] * dy,
			f.v[1] * dy,
			f.v[2] * dy
		];
		const t = dx !== 0 ? f.v : f.u;
		const to = FACES.findIndex((g) => g.n[0] === e[0] && g.n[1] === e[1] && g.n[2] === e[2]);
		const g = FACES[to];
		const open = (w) => {
			const a = dot(w, t), b = -dot(w, f.n);
			return dx !== 0 ? [b * dx, a] : [a, b * dy];
		};
		const [ux, uy] = open(g.u), [vx, vy] = open(g.v);
		return {
			to,
			ux,
			uy,
			vx,
			vy
		};
	}));
}
const FACE_LINKS = computeLinks();
function resolveFine(face, x, y, size) {
	let fan = false;
	const overX = x < 0 ? -x : x > size ? x - size : 0, overY = y < 0 ? -y : y > size ? y - size : 0;
	if (overX > 0 && overY > 0) {
		const r = Math.hypot(overX, overY);
		x = x < 0 ? -r : size + r;
		y = y < 0 ? 0 : size;
		fan = true;
	}
	let dir = -1;
	if (x < 0) dir = 1;
	else if (x > size) dir = 0;
	else if (y < 0) dir = 3;
	else if (y > size) dir = 2;
	if (dir < 0) return {
		face,
		x,
		y,
		fan
	};
	const l = FACE_LINKS[face][dir], d = DIR[dir];
	const cx = x - size / 2 - d[0] * size, cy = y - size / 2 - d[1] * size;
	return {
		face: l.to,
		x: cx * l.ux + cy * l.uy + size / 2,
		y: cx * l.vx + cy * l.vy + size / 2,
		fan
	};
}
/** Índice da célula grande, mesmo fora da face (vizinha, ou leque no canto). */
function coarseIndex(n, face, cx, cy) {
	if (cx >= 0 && cy >= 0 && cx < n && cy < n) return face * n * n + cy * n + cx;
	const p = resolveFine(face, cx + .5, cy + .5, n);
	const x = Math.max(0, Math.min(n - 1, Math.floor(p.x))), y = Math.max(0, Math.min(n - 1, Math.floor(p.y)));
	return p.face * n * n + y * n + x;
}
Biome.HotDesert, Biome.ColdDesert, Biome.Steppe, Biome.Savanna, Biome.Tundra, Biome.Taiga, Biome.Grassland, Biome.TemperateForest, Biome.TropicalForest, Biome.Swamp, Biome.Mountain, Biome.SnowyPeak, Biome.Beach;
//#endregion
//#region src/pixel/raster.ts
/**
* Imagem de pixel de arte em memória (RGBA), com o pé do objeto marcado: (`ax`, `ay`) é o ponto que encosta no chão.
* Tudo aqui é lógica pura: roda no ajudante e na página, e os testes conferem os tamanhos.
*/
var Img = class Img {
	w;
	h;
	d;
	ax = 0;
	ay = 0;
	constructor(w, h) {
		this.w = w;
		this.h = h;
		this.d = new Uint8ClampedArray(w * h * 4);
	}
	set(x, y, c, a = 255) {
		x = Math.round(x);
		y = Math.round(y);
		if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
		const o = (y * this.w + x) * 4;
		this.d[o] = c[0];
		this.d[o + 1] = c[1];
		this.d[o + 2] = c[2];
		this.d[o + 3] = a;
	}
	/** Só pinta onde já há cor. */
	tint(x, y, c) {
		if (this.filled(x, y)) this.set(x, y, c);
	}
	filled(x, y) {
		if (x < 0 || y < 0 || x >= this.w || y >= this.h) return false;
		return this.d[(y * this.w + x) * 4 + 3] > 0;
	}
	get(x, y) {
		const o = (y * this.w + x) * 4;
		return [
			this.d[o],
			this.d[o + 1],
			this.d[o + 2]
		];
	}
	clear(x, y) {
		if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
		this.d[(y * this.w + x) * 4 + 3] = 0;
	}
	rect(x0, y0, w, h, c) {
		for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) this.set(x, y, c);
	}
	/** Linha de 1 pixel (Bresenham). */
	line(x0, y0, x1, y1, c) {
		x0 = Math.round(x0);
		y0 = Math.round(y0);
		x1 = Math.round(x1);
		y1 = Math.round(y1);
		const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
		let e = dx + dy;
		for (;;) {
			this.set(x0, y0, c);
			if (x0 === x1 && y0 === y1) break;
			const e2 = 2 * e;
			if (e2 >= dy) {
				e += dy;
				x0 += sx;
			}
			if (e2 <= dx) {
				e += dx;
				y0 += sy;
			}
		}
	}
	/** Espelha na horizontal (o bicho virado para a esquerda). */
	flipped() {
		const o = new Img(this.w, this.h);
		for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
			const a = (y * this.w + x) * 4, b = (y * this.w + (this.w - 1 - x)) * 4;
			for (let k = 0; k < 4; k++) o.d[b + k] = this.d[a + k];
		}
		o.ax = this.w - 1 - this.ax;
		o.ay = this.ay;
		return o;
	}
	/** Cópia reduzida pelo vizinho mais perto (filhote, muda). */
	scaled(k) {
		const w = Math.max(1, Math.round(this.w * k)), h = Math.max(1, Math.round(this.h * k));
		const o = new Img(w, h);
		for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
			const sx = Math.min(this.w - 1, Math.floor((x + .5) / k));
			const a = (Math.min(this.h - 1, Math.floor((y + .5) / k)) * this.w + sx) * 4, b = (y * w + x) * 4;
			for (let c = 0; c < 4; c++) o.d[b + c] = this.d[a + c];
		}
		o.ax = Math.round(this.ax * k);
		o.ay = h - 1 - Math.round((this.h - 1 - this.ay) * k);
		return o;
	}
	/** Quantos pixels têm cor. */
	count() {
		let n = 0;
		for (let i = 3; i < this.d.length; i += 4) if (this.d[i] > 0) n++;
		return n;
	}
	/** Cor média dos pixels pintados (para o mapa de longe). */
	average() {
		let r = 0, g = 0, b = 0, n = 0;
		for (let i = 0; i < this.d.length; i += 4) {
			if (this.d[i + 3] === 0) continue;
			r += this.d[i];
			g += this.d[i + 1];
			b += this.d[i + 2];
			n++;
		}
		return n ? [
			r / n,
			g / n,
			b / n
		] : [
			0,
			0,
			0
		];
	}
	/** Caixa dos pixels pintados: largura e altura de verdade do desenho. */
	bounds() {
		let x0 = this.w, y0 = this.h, x1 = -1, y1 = -1;
		for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.filled(x, y)) {
			x0 = Math.min(x0, x);
			y0 = Math.min(y0, y);
			x1 = Math.max(x1, x);
			y1 = Math.max(y1, y);
		}
		return {
			x0,
			y0,
			x1,
			y1
		};
	}
};
/** Sorteio determinístico para os desenhos (mesmo desenho sempre). */
function rng(seed) {
	let s = (seed | 0) ^ 1540483477;
	return () => {
		s = s + 1831565813 | 0;
		let t = Math.imul(s ^ s >>> 15, 1 | s);
		t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
/** Número em [0, 1) por posição (mesmo da maquete: `src/maquete/hash.ts`). */
function h3(x, y, z) {
	let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) | 0;
	h = Math.imul(h ^ h >>> 13, 1103515245);
	h = Math.imul(h ^ h >>> 16, 2654435761);
	return ((h ^ h >>> 15) >>> 0) / 4294967296;
}
//#endregion
//#region src/pixel/fields.ts
/** Ruído de valor em 2D, suave, em [-1, 1]. */
function vnoise(x, z, seed) {
	const ix = Math.floor(x), iz = Math.floor(z), u = x - ix, v = z - iz;
	const su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
	const a = h3(ix, iz, seed), b = h3(ix + 1, iz, seed), c = h3(ix, iz + 1, seed), d = h3(ix + 1, iz + 1, seed);
	return 2 * ((a + (b - a) * su) * (1 - sv) + (c + (d - c) * su) * sv) - 1;
}
/**
* Janela de células grandes em volta de um pedaço (ou de uma face inteira, para o mapa do globo).
* Coordenadas: `X`, `Z` finos da face (Z = N − y). Célula grande (i, j) ocupa [4i, 4i + 4) × [4j, 4j + 4).
*/
var CellWindow = class {
	w;
	hydro;
	face;
	x0;
	z0;
	size;
	cell;
	h;
	biome;
	cover;
	state;
	ice;
	temp;
	lake;
	/** 1 nas células rachadas pelo terremoto: o bilinear disso dá a linha do meio da faixa rachada, onde a fenda passa. */
	crack;
	/** 1 nas células de deslizamento. */
	slide;
	/** Trilha e chão batido dos povos (M4): 1 na célula, a curva lisa dá o caminho. */
	road;
	fine;
	rivers = [];
	constructor(w, hydro, face, x0, z0, size, withRivers = true) {
		this.w = w;
		this.hydro = hydro;
		this.face = face;
		this.x0 = x0;
		this.z0 = z0;
		this.size = size;
		const n = w.n, k = size * size;
		this.fine = n * 4;
		this.cell = new Int32Array(k);
		this.h = new Float32Array(k);
		this.biome = new Uint8Array(k);
		this.cover = new Float32Array(k);
		this.state = new Uint8Array(k);
		this.ice = new Uint8Array(k);
		this.temp = new Int8Array(k);
		this.lake = new Float32Array(k);
		this.crack = new Float32Array(k);
		this.slide = new Float32Array(k);
		this.road = new Float32Array(k);
		for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
			const c = coarseIndex(n, face, x0 + i, n - 1 - (z0 + j)), q = j * size + i;
			this.cell[q] = c;
			this.h[q] = w.height[c];
			this.biome[q] = w.rgba[c * 4 + 3] & 15;
			this.cover[q] = w.cover[c] / 255;
			this.state[q] = w.state[c];
			this.ice[q] = w.ice[c];
			this.temp[q] = w.temp[c];
			this.lake[q] = hydro && hydro.lake[c] && !w.ice[c] ? 1 : 0;
			this.crack[q] = w.state[c] === CellState.Crack ? 1 : 0;
			this.slide[q] = w.state[c] === CellState.Slide ? 1 : 0;
			this.road[q] = w.state[c] === CellState.Road || w.state[c] === CellState.Village ? 1 : 0;
		}
		if (withRivers) this.rivers = riverSegments(this);
	}
	/** Índice na janela da célula grande sob (X, Z), presa à borda. */
	at(X, Z) {
		const i = Math.max(0, Math.min(this.size - 1, Math.floor(X / 4) - this.x0));
		return Math.max(0, Math.min(this.size - 1, Math.floor(Z / 4) - this.z0)) * this.size + i;
	}
	/**
	* Campo das células por spline cúbica (B-spline uniforma, 4 × 4 células): lisa até a curvatura, sem as quinas do bilinear nos centros
	* das células (o sombreado do relevo desenhava a grade grossa com elas). Aproxima: os picos ficam um pouco mais baixos.
	*/
	bspline(a, X, Z) {
		const u = X / 4 - .5 - this.x0, v = Z / 4 - .5 - this.z0, s = this.size;
		const iu = Math.floor(u), iv = Math.floor(v), tu = u - iu, tv = v - iv;
		const B = (t, k) => k === 0 ? (1 - t) ** 3 / 6 : k === 1 ? (3 * t ** 3 - 6 * t * t + 4) / 6 : k === 2 ? (-3 * t ** 3 + 3 * t * t + 3 * t + 1) / 6 : t ** 3 / 6;
		let sum = 0;
		for (let j = 0; j < 4; j++) {
			const y = Math.max(0, Math.min(s - 1, iv - 1 + j)), bv = B(tv, j);
			for (let i = 0; i < 4; i++) sum += a[y * s + Math.max(0, Math.min(s - 1, iu - 1 + i))] * B(tu, i) * bv;
		}
		return sum;
	}
	/** Campo das células, bilinear entre os centros. */
	cracks = null;
	/**
	* Distância (células finas) até a linha da fenda e a largura dela ali. A linha liga o centro de cada célula rachada às vizinhas
	* rachadas (diagonal só sem o caminho reto), com um cotovelo torto no meio de cada trecho; célula rachada sozinha não tem fenda, e
	* na ponta (célula com uma vizinha só) a largura afina até zero.
	*/
	crackLine(X, Z, out) {
		const S = this.size;
		if (!this.cracks) {
			const m = /* @__PURE__ */ new Map(), deg = new Uint8Array(S * S);
			const is = (i, j) => i >= 0 && j >= 0 && i < S && j < S && this.crack[j * S + i] === 1;
			const segs = [], root = new Int32Array(S * S).map((_, i) => i);
			const find = (x) => {
				while (root[x] !== x) {
					root[x] = root[root[x]];
					x = root[x];
				}
				return x;
			};
			for (const diag of [true, false]) for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
				if (!is(i, j)) continue;
				for (const [di, dj] of diag ? [[1, 1], [-1, 1]] : [[1, 0], [0, 1]]) {
					const a = j * S + i, b = (j + dj) * S + i + di;
					if (!is(i + di, j + dj)) continue;
					const ra = find(a), rb = find(b);
					if (ra === rb) continue;
					root[ra] = rb;
					segs.push([a, b]);
				}
			}
			for (const [a, b] of segs) {
				deg[a] = deg[a] + 1;
				deg[b] = deg[b] + 1;
			}
			const cx = (q) => (this.x0 + q % S + .5) * 4, cz = (q) => (this.z0 + Math.floor(q / S) + .5) * 4;
			for (const [a, b] of segs) {
				const ax = cx(a), az = cz(a), bx = cx(b), bz = cz(b), ca = this.cell[a], cb = this.cell[b];
				const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz), k = (h3(ca + cb, 3, 41) - .5) * .6 * l;
				const mx = (ax + bx) / 2 - dz / l * k, mz = (az + bz) / 2 + dx / l * k;
				const rec = [
					ax,
					az,
					mx,
					mz,
					deg[a] === 1 ? 0 : 1,
					1,
					mx,
					mz,
					bx,
					bz,
					1,
					deg[b] === 1 ? 0 : 1
				];
				for (const q of [a, b]) {
					let L = m.get(q);
					if (!L) m.set(q, L = []);
					L.push(...rec);
				}
			}
			this.cracks = m;
		}
		let best = 1e9, wid = 0;
		const q0 = this.at(X, Z), i0 = q0 % S, j0 = Math.floor(q0 / S);
		for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
			const i = i0 + di, j = j0 + dj;
			if (i < 0 || j < 0 || i >= S || j >= S) continue;
			const L = this.cracks.get(j * S + i);
			if (!L) continue;
			for (let o = 0; o < L.length; o += 6) {
				const x1 = L[o], z1 = L[o + 1], ex = L[o + 2] - x1, ez = L[o + 3] - z1;
				const t = Math.max(0, Math.min(1, ((X - x1) * ex + (Z - z1) * ez) / (ex * ex + ez * ez || 1)));
				const d = Math.hypot(X - x1 - ex * t, Z - z1 - ez * t);
				if (d < best) {
					best = d;
					wid = L[o + 4] * (1 - t) + L[o + 5] * t;
				}
			}
		}
		out[0] = best;
		out[1] = wid;
	}
	bilinear(a, X, Z) {
		const u = X / 4 - .5 - this.x0, v = Z / 4 - .5 - this.z0, s = this.size;
		const iu = Math.max(0, Math.min(s - 2, Math.floor(u))), iv = Math.max(0, Math.min(s - 2, Math.floor(v)));
		const tu = Math.max(0, Math.min(1, u - iu)), tv = Math.max(0, Math.min(1, v - iv)), q = iv * s + iu;
		return (a[q] * (1 - tu) + a[q + 1] * tu) * (1 - tv) + (a[q + s] * (1 - tu) + a[q + s + 1] * tu) * tv;
	}
	/**
	* Quanto a costa e os limites ondulam no ponto, em células finas. Perto das arestas da face a ondulação some: dos dois lados da aresta o desenho é o mesmo.
	*/
	warp(X, Z, out) {
		const edge = Math.min(X, Z, this.fine - X, this.fine - Z), fade = Math.max(0, Math.min(1, edge / 3));
		const f = this.face * 7;
		out[0] = (vnoise(X * .085, Z * .085, 11 + f) * 3.4 + vnoise(X * .29, Z * .29, 13 + f) * .9) * fade;
		out[1] = (vnoise(X * .085, Z * .085, 17 + f) * 3.4 + vnoise(X * .29, Z * .29, 19 + f) * .9) * fade;
	}
	/**
	* Ondulação extra só para ler o bioma (ordem final, item 7): ±1,5 célula grande em ondas largas, para a divisa não seguir a grade das células.
	* Some perto da aresta da face como a outra.
	*/
	biomeWarp(X, Z, out) {
		const edge = Math.min(X, Z, this.fine - X, this.fine - Z), fade = Math.max(0, Math.min(1, edge / 3)), f = this.face * 7;
		out[0] = (vnoise(X * .016, Z * .016, 41 + f) * 16 + vnoise(X * .045, Z * .045, 23 + f) * 6 + vnoise(X * .16, Z * .16, 29 + f) * 1.6) * fade;
		out[1] = (vnoise(X * .016, Z * .016, 43 + f) * 16 + vnoise(X * .045, Z * .045, 31 + f) * 6 + vnoise(X * .16, Z * .16, 37 + f) * 1.6) * fade;
	}
	/** Distância (em células finas) até o rio mais perto menos a meia-largura: negativa dentro do rio. */
	river(X0, Z0) {
		const X = X0 + vnoise(X0 * .16, Z0 * .16, 617) * 1.1 + vnoise(X0 * .4, Z0 * .4, 623) * .35, Z = Z0 + vnoise(X0 * .16, Z0 * .16, 619) * 1.1 + vnoise(X0 * .4, Z0 * .4, 627) * .35;
		let best = 99;
		for (const s of this.rivers) {
			const dx = s.bx - s.ax, dz = s.bz - s.az, l2 = dx * dx + dz * dz || 1;
			if (X < Math.min(s.ax, s.bx) - 3 || X > Math.max(s.ax, s.bx) + 3 || Z < Math.min(s.az, s.bz) - 3 || Z > Math.max(s.az, s.bz) + 3) continue;
			const t = Math.max(0, Math.min(1, ((X - s.ax) * dx + (Z - s.az) * dz) / l2));
			const d = Math.hypot(X - (s.ax + dx * t), Z - (s.az + dz * t)) - s.half * (1 + .55 * vnoise(X * .13, Z * .13, 611));
			if (d < best) best = d;
		}
		return best;
	}
};
/** Largura do rio na tela de perto: fino como no vídeo, mais largo onde junta mais água. */
function riverHalf(flow) {
	return Math.max(.28, Math.min(1.1, .12 + Math.sqrt(flow) * .03));
}
/** Trechos de rio da janela, em curva: cada nó anda para o meio do caminho entre o de cima e o de baixo (como na maquete, `src/maquete/world-fields.ts`). */
function riverSegments(win) {
	const out = [], hydro = win.hydro;
	if (!hydro) return out;
	const n = win.w.n, S = win.size, K = S * S;
	const nodeX = new Float32Array(K), nodeZ = new Float32Array(K);
	for (let q = 0; q < K; q++) {
		const c = win.cell[q], rest = c % (n * n), x = rest % n, y = Math.floor(rest / n);
		const edge = x === 0 || y === 0 || x === n - 1 || y === n - 1;
		nodeX[q] = (win.x0 + q % S + .5) * 4 + (edge ? 0 : (h3(c, 5, 7) - .5) * 2.6);
		nodeZ[q] = (win.z0 + Math.floor(q / S) + .5) * 4 + (edge ? 0 : (h3(c, 6, 9) - .5) * 2.6);
	}
	const flowOf = (q) => hydro.flow[win.cell[q]];
	const down = new Int32Array(K).fill(-1), up = new Int32Array(K).fill(-1);
	for (let q = 0; q < K; q++) {
		const p = hydro.parent[win.cell[q]], i = q % S;
		if (p < 0) continue;
		if (i + 1 < S && win.cell[q + 1] === p) down[q] = q + 1;
		else if (i > 0 && win.cell[q - 1] === p) down[q] = q - 1;
		else if (q + S < K && win.cell[q + S] === p) down[q] = q + S;
		else if (q - S >= 0 && win.cell[q - S] === p) down[q] = q - S;
	}
	for (let q = 0; q < K; q++) {
		const d = down[q];
		if (d >= 0 && flowOf(q) >= 75 && (up[d] < 0 || flowOf(q) > flowOf(up[d]))) up[d] = q;
	}
	for (let pass = 0; pass < 2; pass++) {
		const ox = nodeX.slice(), oz = nodeZ.slice();
		for (let q = 0; q < K; q++) {
			const a = up[q], b = down[q];
			if (a < 0 || b < 0 || flowOf(q) < 75) continue;
			const rest = win.cell[q] % (n * n), x = rest % n, y = Math.floor(rest / n);
			if (x === 0 || y === 0 || x === n - 1 || y === n - 1) continue;
			nodeX[q] = (ox[a] + 2 * ox[q] + ox[b]) / 4;
			nodeZ[q] = (oz[a] + 2 * oz[q] + oz[b]) / 4;
		}
	}
	for (let q = 0; q < K; q++) {
		const c = win.cell[q], flow = hydro.flow[c];
		if (flow < 75 || win.w.height[c] <= 0 || win.w.ice[c] || hydro.lake[c]) continue;
		const p = down[q];
		if (p < 0) continue;
		const half = riverHalf(flow);
		const cx = nodeX[q], cz = nodeZ[q], px = nodeX[p], pz = nodeZ[p];
		const m0x = (cx + px) / 2, m0z = (cz + pz) / 2;
		if (up[q] < 0) for (let k = 0; k < 3; k++) out.push({
			ax: cx + (m0x - cx) * k / 3,
			az: cz + (m0z - cz) * k / 3,
			bx: cx + (m0x - cx) * (k + 1) / 3,
			bz: cz + (m0z - cz) * (k + 1) / 3,
			half: half * (.25 + .25 * k)
		});
		else out.push({
			ax: cx,
			az: cz,
			bx: m0x,
			bz: m0z,
			half
		});
		const pp = down[p], mouth = win.w.height[win.cell[p]] <= 0;
		if (pp < 0 || mouth) {
			out.push({
				ax: m0x,
				az: m0z,
				bx: px,
				bz: pz,
				half: mouth ? half * 1.3 : half
			});
			continue;
		}
		const m1x = (px + nodeX[pp]) / 2, m1z = (pz + nodeZ[pp]) / 2;
		let qx = m0x, qz = m0z;
		for (let t = 1; t <= 5; t++) {
			const u = t / 5, v = 1 - u;
			const rx = v * v * m0x + 2 * v * u * px + u * u * m1x, rz = v * v * m0z + 2 * v * u * pz + u * u * m1z;
			out.push({
				ax: qx,
				az: qz,
				bx: rx,
				bz: rz,
				half
			});
			qx = rx;
			qz = rz;
		}
	}
	return out;
}
const PLANT_STEP = .5;
const e = (kind, chance, cluster = 0) => ({
	kind,
	chance,
	cluster
});
/** Por bioma: chance por ponto candidato; `cluster` junta em matas (0 = espalhado). */
const FLORA = {
	[Biome.Savanna]: [
		e("acacia", .016, .5),
		e("baobab", .0014),
		e("shrub", .012, .3),
		e("berryShrub", .004, .3),
		e("savannaGrass", .045),
		e("rock", .002)
	],
	[Biome.Grassland]: [
		e("midTree", .008, .6),
		e("oak", .004, .6),
		e("shrub", .03, .3),
		e("berryShrub", .006, .3),
		e("tallGrass", .05),
		e("flowers", .025),
		e("rock", .006)
	],
	[Biome.TemperateForest]: [
		e("oak", .09, .45),
		e("midTree", .11, .45),
		e("shrub", .04),
		e("berryShrub", .012),
		e("tallGrass", .02),
		e("flowers", .01),
		e("rock", .006)
	],
	[Biome.TropicalForest]: [
		e("tropical", .2, .3),
		e("midTree", .06, .3),
		e("palm", .012),
		e("shrub", .08),
		e("berryShrub", .01)
	],
	[Biome.Taiga]: [
		e("pine", .24, .45),
		e("shrub", .02),
		e("moss", .03),
		e("rock", .012),
		e("boulder", .003)
	],
	[Biome.Tundra]: [
		e("tundraShrub", .04, .3),
		e("moss", .06),
		e("rock", .012),
		e("boulder", .003)
	],
	[Biome.Steppe]: [
		e("desertShrub", .02, .3),
		e("savannaGrass", .05),
		e("rock", .008)
	],
	[Biome.HotDesert]: [
		e("cactusTall", .003),
		e("cactusLow", .004),
		e("desertShrub", .006),
		e("sandRock", .008)
	],
	[Biome.ColdDesert]: [
		e("sandRock", .008),
		e("desertShrub", .01),
		e("rock", .004)
	],
	[Biome.Swamp]: [
		e("mangrove", .05, .4),
		e("reedClump", .08),
		e("shrub", .03)
	],
	[Biome.Mountain]: [
		e("pine", .04, .5),
		e("rock", .03),
		e("boulder", .01),
		e("shrub", .02)
	],
	[Biome.Beach]: [e("palm", .003)],
	[Biome.SnowyPeak]: [e("boulder", .012, .4), e("rock", .02, .4)]
};
const ROCKS = /* @__PURE__ */ new Set([
	"rock",
	"sandRock",
	"boulder",
	"pillar",
	"butte",
	"mesa",
	"doline"
]);
/** Formas do relevo (M8): grandes, ficam longe da água e não deixam árvore em cima. */
const FORMATIONS = /* @__PURE__ */ new Set([
	"pillar",
	"butte",
	"mesa",
	"doline"
]);
/**
* Formas do relevo de perto (M8, item 6): nos desertos, cerrados e estepes, pilares de arenito, morros testemunho e mesas aparecem em
* campos (manchas de ruído largo: um lugar tem várias, a maior parte não tem nenhuma); no calcário, dolinas. Chance por ponto candidato.
*/
const FORMATION = {
	/** Biomas secos com pedra à mostra. */
	biomes: [
		Biome.HotDesert,
		Biome.ColdDesert,
		Biome.Steppe,
		Biome.Savanna
	],
	/** Ruído largo (escala em células finas) e o limiar dele para ser campo de formas. */
	scale: .018,
	threshold: .3,
	pillar: .006,
	butte: .0025,
	mesa: 9e-4,
	/** Grade dos morros e mesas (pontos de planta, x e z): a mesa mais larga tem ~16 × 7 pontos; o ponto anda dentro da casa. */
	lattice: [26, 14],
	/** Dolinas no calcário (qualquer bioma de terra sem gelo). */
	doline: .005
};
const TREES = /* @__PURE__ */ new Set([
	"acacia",
	"baobab",
	"pine",
	"snowPine",
	"oak",
	"midTree",
	"tropical",
	"palm",
	"mangrove",
	"cactusTall"
]);
/** Estado da planta pelo estado da célula (o fogo deixa queimada) e um sorteio. Null: não há planta (lava, cratera, água). */
function plantStateOf(cell, cover, r) {
	if (cell === CellState.Burning || cell === CellState.Burned || cell === CellState.Ash) return "burned";
	if (cell === CellState.Impact || cell === CellState.Ejecta) return r < .4 ? "fallen" : r < .7 ? "stump" : "burned";
	if (cell === CellState.Lava || cell === CellState.Basalt || cell === CellState.Surge || cell === CellState.Flooded || cell === CellState.Lake || cell === CellState.Wave || cell === CellState.Meltwater) return null;
	if (cell === CellState.Heat) return r < .6 ? "dry" : null;
	if (cover < .55) return r < cover ? "young" : null;
	return r < .12 ? "young" : r < .14 ? "dry" : "adult";
}
/**
* O que nasce no ponto candidato (gx, gz) da face (posição em células finas, com sorteio dentro da meia célula), ou null.
* `biomeAt`, `coverAt`, `stateAt`, `tempAt` e `clusterAt` vêm de quem chama (o pedaço ou o mapa do globo), com a mesma ondulação da costa.
*/
function pickPlant(face, gx, gz, biome, cover, state, temp, cluster, limestone = false) {
	const list = FLORA[biome];
	if (!list) return null;
	if (state === CellState.Field || state === CellState.Road || state === CellState.Village || state === CellState.Trench) return null;
	const r = h3(gx, gz, 401 + face);
	const form = formationAt(face, gx, gz, biome, limestone, r);
	if (form) return form;
	let edge = 0;
	for (const it of list) {
		const rock = ROCKS.has(it.kind);
		const inside = it.cluster > 0 ? Math.max(.15, Math.min(1.9, 1 + cluster * it.cluster * 2.4)) : 1;
		edge += it.chance * inside * (rock ? 1 : Math.max(.55, cover));
		if (r >= edge) continue;
		const rs = h3(gx, gz, 409 + face);
		const st = rock ? "adult" : plantStateOf(state, cover, rs);
		if (!st) return null;
		const kind = it.kind === "pine" && temp < -7 ? "snowPine" : it.kind;
		if ((st === "fallen" || st === "stump") && !TREES.has(kind)) return null;
		const x = (gx + .15 + h3(gx, gz, 413 + face) * .7) * PLANT_STEP, z = (gz + .15 + h3(gx, gz, 419 + face) * .7) * PLANT_STEP;
		return {
			kind,
			state: rock && st !== "adult" ? "adult" : st,
			variant: Math.floor(h3(gx, gz, 421 + face) * 3),
			x,
			z
		};
	}
	return null;
}
/** A forma do relevo no ponto candidato, se houver (o mesmo sorteio `r` das plantas: onde há forma não há planta). */
function formationAt(face, gx, gz, biome, limestone, r) {
	let kind = null;
	if (limestone && r < FORMATION.doline) kind = "doline";
	else if (FORMATION.biomes.includes(biome)) {
		const zone = vnoise(gx * PLANT_STEP * FORMATION.scale, gz * PLANT_STEP * FORMATION.scale, 1601 + face);
		if (zone > FORMATION.threshold) {
			const k = Math.min(1, (zone - FORMATION.threshold) / .3);
			const [lx, lz] = FORMATION.lattice, area = lx * lz;
			const ix = Math.floor(gx / lx), iz = Math.floor(gz / lz);
			const node = gx - ix * lx === Math.floor(lx * (.15 + .7 * h3(ix, iz, 1611 + face))) && gz - iz * lz === Math.floor(lz * (.15 + .7 * h3(ix, iz, 1613 + face)));
			if (node && r < FORMATION.mesa * area * k) kind = "mesa";
			else if (node && r < (FORMATION.mesa + FORMATION.butte) * area * k) kind = "butte";
			else if (!node && r < FORMATION.pillar * k) kind = "pillar";
		}
	}
	if (!kind) return null;
	const x = (gx + .15 + h3(gx, gz, 413 + face) * .7) * PLANT_STEP, z = (gz + .15 + h3(gx, gz, 419 + face) * .7) * PLANT_STEP;
	return {
		kind,
		state: "adult",
		variant: Math.floor(h3(gx, gz, 421 + face) * 3),
		x,
		z
	};
}
/** Mancha que junta as árvores em matas: ruído largo, em [-1, 1]. */
function clusterNoise(face, X, Z) {
	return vnoise(X * .07, Z * .07, 431 + face) * .75 + vnoise(X * .21, Z * .21, 433 + face) * .25;
}
/** Estados de célula que trocam a cor do chão. */
function groundStateKind(state) {
	switch (state) {
		case CellState.Burning:
		case CellState.Burned: return "burned";
		case CellState.Ash: return "ash";
		case CellState.Lava: return "lava";
		case CellState.Basalt: return "basalt";
		case CellState.Slide:
		case CellState.Crack: return "dirt";
		case CellState.Flooded:
		case CellState.Surge:
		case CellState.Wave:
		case CellState.Meltwater:
		case CellState.Lake: return "flood";
		case CellState.Mud:
		case CellState.Outwash: return "mud";
		default: return null;
	}
}
//#endregion
//#region src/pixel/deposits.ts
const KIND = {
	[Resource.Iron]: "crust",
	[Resource.Bauxite]: "block",
	[Resource.Coal]: "block",
	[Resource.Salt]: "block",
	[Resource.Sulfur]: "crust",
	[Resource.Nitrates]: "crust",
	[Resource.Potash]: "block",
	[Resource.Gold]: "spots",
	[Resource.Silver]: "spots",
	[Resource.RareEarths]: "spots",
	[Resource.Lithium]: "vein",
	[Resource.Uranium]: "vein",
	[Resource.Limestone]: "block"
};
const ROCK = [
	[
		92,
		86,
		77
	],
	[
		115,
		108,
		97
	],
	[
		138,
		130,
		117
	],
	[
		160,
		152,
		136
	]
];
/**
* Pinta a jazida `code` com centro em (cx, cz) pixels de arte do pedaço. `set(x, y, r, g, b)` recebe pixels de arte (o chamador
* divide pelo tamanho do texel); `get` devolve a cor que já está lá (para a sombra e a mancha).
*/
function paintDeposit(code, cx, cz, seed, set, get) {
	const type = depositType(code);
	if (type === Resource.None || isHiddenOil(code)) return;
	const info = RESOURCE_INFO[type];
	if (!info) return;
	const size = depositSize(code) + 1;
	if (type === Resource.Oil) {
		oilPool(cx, cz, size, seed, set, get);
		return;
	}
	const ore = info.color, kind = KIND[type] ?? "vein";
	const dark = ore.map((v) => Math.round(v * .62)), lite = ore.map((v) => Math.round(v + (255 - v) * .35));
	for (let k = 0; k < 2 + size; k++) {
		const x0 = cx + (h3(seed, k, 1) - .5) * 34, y0 = cz + (h3(seed, k, 2) - .5) * 22, rx = 3 + h3(seed, k, 3) * 3.5 + size * .6, ry = rx * .7;
		for (let y = -Math.ceil(ry) - 1; y <= Math.ceil(ry) + 3; y++) for (let x = -Math.ceil(rx) - 1; x <= Math.ceil(rx) + 3; x++) {
			const nx = (x - 2) / rx, ny = (y - 2) / (ry * .6);
			if (nx * nx + ny * ny > 1) continue;
			const c = get(Math.round(x0 + x), Math.round(y0 + y));
			if (c) set(Math.round(x0 + x), Math.round(y0 + y), c[0] * .7, c[1] * .7, c[2] * .7);
		}
		for (let y = -Math.ceil(ry); y <= Math.ceil(ry); y++) for (let x = -Math.ceil(rx); x <= Math.ceil(rx); x++) {
			const nx = x / rx, ny = y / ry;
			if (Math.hypot(nx, ny) + vnoise(x * .4 + seed, y * .4 + k, 61) * .25 > 1) continue;
			const l = -.6 * nx - .8 * ny, px = Math.round(x0 + x), py = Math.round(y0 + y);
			let c = ROCK[l > .35 ? 3 : l > -.1 ? 2 : l > -.5 ? 1 : 0];
			if (kind === "block" ? true : kind === "crust" ? ny < -.1 : kind === "vein" ? Math.abs(Math.sin(px * .9 + py * 1.7 + seed)) < .22 : h3(px, py, seed) < .2) c = l > .3 ? lite : l < -.4 ? dark : ore;
			set(px, py, c[0], c[1], c[2]);
		}
	}
}
function oilPool(cx, cz, size, seed, set, get) {
	const R = 12 + size * 5;
	for (let y = -R; y <= R; y++) for (let x = -Math.round(R * 1.6); x <= Math.round(R * 1.6); x++) {
		const nx = x / (R * 1.6), ny = y / R, q = Math.hypot(nx, ny) + vnoise(x * .12 + seed, y * .12, 63) * .3;
		const px = Math.round(cx + x), py = Math.round(cz + y);
		if (q > 1.25) continue;
		const c = get(px, py);
		if (!c) continue;
		if (q > .78) {
			set(px, py, c[0] * .55 + 36, c[1] * .55 + 32, c[2] * .55 + 26);
			continue;
		}
		const l = -.5 * nx - .8 * ny;
		if (l > .45 && h3(px, py, seed) < .4) {
			const k = h3(px, py, seed + 1);
			set(px, py, k < .33 ? 58 : k < .66 ? 47 : 74, k < .33 ? 53 : k < .66 ? 74 : 58, k < .33 ? 80 : k < .66 ? 74 : 58);
		} else set(px, py, l > .1 ? 35 : 20, l > .1 ? 35 : 20, l > .1 ? 42 : 22);
	}
}
//#endregion
//#region src/pixel/relief.ts
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smooth = (a, b, v) => {
	const t = clamp01((v - a) / (b - a));
	return t * t * (3 - 2 * t);
};
/**
* Altura da serra (0 a ~1,75) num ponto. Ruído de crista (1 − |ruído|): as cristas formam linhas ligadas que se ramificam, em vez de
* cones soltos. A maior escala segue torta por um ruído largo, para a serra não sair em grade.
*/
function ridge(X, Z, face) {
	const W = RELIEF.ridgeWaves, K = RELIEF.ridgeWeights, f = face * 17;
	const wx = X + vnoise(X * .02, Z * .02, 901 + f) * 9, wz = Z + vnoise(X * .02, Z * .02, 903 + f) * 9;
	let e = 0;
	for (let o = 0; o < W.length; o++) {
		const r = 1 - Math.abs(vnoise(wx / W[o], wz / W[o], 911 + o * 7 + f));
		e += r * r * K[o] * (o === 0 ? 1 : .5 + .5 * e);
	}
	return e;
}
/** Quanto do lugar é serra (0 a 1), pela altura da célula em metros. */
function ridgeWeight(heightM) {
	return smooth(RELIEF.ridgeFrom, RELIEF.ridgeFull, heightM);
}
/**
* As partes lisas da duna num ponto (para a grade da treliça): distorção da fase e altura da lomba das duas famílias (grande e pequena).
* As pequenas enchem o campo; as grandes passam por cima delas em faixas, e as duas se ligam (as cristas compartilham a distorção).
*/
function duneFields(X, Z, face, out, o) {
	const f = face * 13, cover = vnoise(X * .012, Z * .012, 931 + f) * .5 + .5;
	const field = smooth(1 - RELIEF.duneCover - .1, 1 - RELIEF.duneCover + .15, cover);
	out[o] = vnoise(X * .018, Z * .018, 941 + f) * 12 + vnoise(X * .06, Z * .06, 943 + f) * 2.5;
	out[o + 1] = field <= 0 ? 0 : field * smooth(-.1, .35, vnoise(X * .02, Z * .02, 937 + f)) * clamp01(.4 + .9 * vnoise(X * .05 - Z * .07, Z * .05 + X * .04, 950 + f));
	out[o + 2] = field <= 0 ? 0 : field * clamp01(.75 + .6 * vnoise(X * .035 - Z * .06, Z * .035 + X * .03, 947 + f));
}
function tone(s, along, dither) {
	const lee = .08 + .16 * along;
	if (s > .68 && s <= .72) return 1;
	if (s > .72 && s < .72 + lee * .45) return -2;
	if (s >= .72 + lee * .45 && s < .72 + lee + (dither - .5) * .03) return -1;
	return 0;
}
/** Tom da duna a partir das partes lisas (interpoladas) e do ponto: a fase fina é por pixel, e a crista sai nítida. A grande cobre a pequena. */
function duneToneFrom(X, Z, warp, bigAlong, smallAlong, dither) {
	const base = X * .85 + Z * .35 + warp;
	if (bigAlong > .2 + dither * .08) {
		const p = (X * .45 - Z * .8 + warp * 1.3) / (RELIEF.duneWave * 1.9) + .37, s = p - Math.floor(p), t = tone(s, bigAlong, dither);
		if (t !== 0 || s > .45) return t;
	}
	if (smallAlong >= .06 + dither * .06) {
		const p = base / RELIEF.duneWave, s = p - Math.floor(p), t = tone(s, smallAlong * .8, dither);
		if (t !== 0) return t;
		if (s > .5 && s <= .68 && smallAlong > .5 && dither > .35) return 1;
	}
	const pr = (X * .8 + Z * .5 + warp * .6) / (RELIEF.duneWave * .32), sr = pr - Math.floor(pr);
	return sr > .82 && sr < .9 && dither > .3 ? -1 : 0;
}
/** Tom pela inclinação já medida (gx, gz: subida por célula fina em x e z). */
function shadeFromGrad(gx, gz, gain, dither) {
	const lit = (gx + gz) / 2 * gain + (dither - .5) * .08;
	return lit > .09 ? 1 : lit < -.2 ? -2 : lit < -.06 ? -1 : 0;
}
//#endregion
//#region src/pixel/palette.ts
function hex(s) {
	const v = parseInt(s.replace("#", ""), 16);
	return [
		v >> 16 & 255,
		v >> 8 & 255,
		v & 255
	];
}
const tones = (...list) => list.map(hex);
/** Tons do chão por bioma: um deles é sorteado por pixel. */
const GROUND = {
	[Biome.Savanna]: tones("#bfb380", "#b6ac79", "#c3b883", "#bbb07d"),
	[Biome.HotDesert]: tones("#d5c08f", "#dfc897", "#dbc493", "#d8c391"),
	[Biome.ColdDesert]: tones("#b9ad94", "#b3a78e", "#bfb39a", "#b6aa91"),
	[Biome.TemperateForest]: tones("#5b744d", "#577149", "#526c46", "#59724b"),
	[Biome.TropicalForest]: tones("#455d38", "#4a5c3a", "#43593a", "#475b39"),
	[Biome.Grassland]: tones("#677f4d", "#637b4a", "#6c8451", "#657d4b"),
	[Biome.Steppe]: tones("#a39f6c", "#9c9867", "#a8a471", "#a09c6a"),
	[Biome.Tundra]: tones("#8b9177", "#868c72", "#91977c", "#899075"),
	[Biome.Taiga]: tones("#4f6649", "#4b6245", "#536a4c", "#4d6447"),
	[Biome.Swamp]: tones("#4f5f45", "#4b5a42", "#53644a", "#4d5c44"),
	[Biome.Mountain]: tones("#8a8273", "#847c6d", "#90887a", "#878071"),
	[Biome.SnowyPeak]: tones("#e3ebee", "#eef5f8", "#f2fbfd", "#e8f0f3"),
	[Biome.Ice]: tones("#e3ebee", "#eef5f8", "#f2fbfd", "#e8f0f3"),
	[Biome.Beach]: tones("#d8c087", "#ddc78c", "#e6cf93", "#dbc48a")
};
/** Água: fundo, raso e a faixa encostada na praia; espuma clara em degraus. */
const WATER_DEEP = tones("#0e2d5d", "#0d2b5a", "#102f60");
const WATER_SHALLOW = tones("#16396e", "#15376b", "#183c72");
const WATER_SHORE = tones("#22507f", "#214d7c", "#245383");
const FOAM = tones("#8fcfdc", "#a6dbe4");
/** Mar congelado e gelo boiando. */
const SEA_ICE = tones("#c9dfe8", "#d3e7ee", "#c4dbe5");
/** Terra queimada e cinza (o fogo do M2 deixa o chão assim até a vegetação voltar). */
const BURNED = tones("#585042", "#51493c", "#5f5647");
const ASH = tones("#6d6a62", "#66635c", "#747169");
/** Terra revirada da destruição (vídeos de guerra). */
const DIRT = tones("#4c4229", "#544a2f", "#463d26");
const LAVA = tones("#f08a2a", "#f6b13c", "#e0601e");
const BASALT = tones("#3a3634", "#34302e", "#403b38");
/** Sombra no chão: a cor do chão escurecida e puxada para o cinza-esverdeado (na savana dá perto de #7c7d6b). */
const SHADOW_MUL = [
	.65,
	.7,
	.82
];
function biomeTones(biome) {
	return GROUND[biome] ?? GROUND[Biome.Grassland];
}
function mean(list) {
	let r = 0, g = 0, b = 0;
	for (const c of list) {
		r += c[0];
		g += c[1];
		b += c[2];
	}
	return [
		r / list.length,
		g / list.length,
		b / list.length
	];
}
//#endregion
//#region src/pixel/plants.ts
/**
* Plantas em pixel de arte, desenhadas em código (`docs/M3-estilo.md`, item 6): copas em massas, 3 ou 4 tons, luz em cima e escuro embaixo,
* sem contorno. Tamanhos do vídeo: acácia ~32×27, pinheiro ~18×34. Cada espécie tem 4 estados (muda, adulta, seca e queimada) e algumas variantes.
*/
const PLANT_KINDS = [
	"acacia",
	"baobab",
	"pine",
	"snowPine",
	"oak",
	"midTree",
	"tropical",
	"palm",
	"mangrove",
	"cactusTall",
	"cactusLow",
	"shrub",
	"berryShrub",
	"desertShrub",
	"tundraShrub",
	"moss",
	"tallGrass",
	"flowers",
	"savannaGrass",
	"reedClump",
	"rock",
	"sandRock",
	"boulder",
	"pillar",
	"butte",
	"mesa",
	"doline"
];
/** `fallen`: árvore derrubada pelo impacto, deitada com a copa seca; `stump`: toco quebrado (ordem final, item 4). */
const PLANT_STATES = [
	"adult",
	"young",
	"dry",
	"burned",
	"fallen",
	"stump"
];
const T = (...s) => s.map(hex);
const TRUNK = T("#4a3428", "#5e4434", "#6e5240");
const CHAR$1 = T("#262321", "#34302c", "#45403a");
const DRY = T("#6b5832", "#86703f", "#a08a50", "#b7a163");
/**
* Copa em massas: cada massa é uma elipse irregular com luz vinda de cima e da esquerda. As massas de baixo cobrem as de cima,
* e a borda de cima delas fica clara contra o escuro da de trás: é o andar das copas do vídeo.
*/
function canopy(img, blobs, tones, seed, rough = .32) {
	const r = rng(seed);
	const order = [...blobs].sort((a, b) => a.cy - b.cy);
	const owner = new Int16Array(img.w * img.h).fill(-1);
	const jag = new Float32Array(img.w * img.h);
	for (let i = 0; i < jag.length; i++) jag[i] = r();
	order.forEach((b, i) => {
		for (let y = Math.floor(b.cy - b.ry - 1); y <= Math.ceil(b.cy + b.ry + 1); y++) for (let x = Math.floor(b.cx - b.rx - 1); x <= Math.ceil(b.cx + b.rx + 1); x++) {
			if (x < 0 || y < 0 || x >= img.w || y >= img.h) continue;
			const dx = (x + .5 - b.cx) / b.rx, dy = (y + .5 - b.cy) / b.ry;
			if (dx * dx + dy * dy < 1 + (jag[y * img.w + x] - .5) * rough * 2) owner[y * img.w + x] = i;
		}
	});
	const n = tones.length;
	for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
		const i = owner[y * img.w + x];
		if (i < 0) continue;
		const b = order[i];
		const nx = (x + .5 - b.cx) / b.rx, ny = (y + .5 - b.cy) / b.ry;
		let light = -.42 * nx - .9 * ny + (jag[y * img.w + x] - .5) * .3;
		const below = y + 1 < img.h ? owner[(y + 1) * img.w + x] : -1;
		if (below > i) light -= .5;
		if (below < 0) light -= .45;
		const k = Math.max(0, Math.min(n - 1, Math.floor((light + .95) / 1.9 * n)));
		img.set(x, y, tones[k]);
	}
}
function trunk(img, x, y0, y1, w, tones = TRUNK) {
	for (let y = y0; y <= y1; y++) for (let i = 0; i < w; i++) img.set(x + i, y, i === 0 ? tones[2] : i === w - 1 ? tones[0] : tones[1]);
}
function newPlant(w, h, ax) {
	const img = new Img(w, h);
	img.ax = ax;
	img.ay = h - 1;
	return img;
}
/** Copa da espécie no estado dado: seca troca os tons; queimada tira a copa. */
function leaves(state, tones) {
	return state === "dry" ? DRY : tones;
}
function acacia(state, v, s) {
	const W = Math.round(32 * s), H = Math.round(27 * s), img = newPlant(W, H, Math.floor(W / 2));
	const r = rng(101 + v * 7), cx = W / 2 + (r() - .5) * 2 * s;
	const top = 1 * s, trunkTop = 12 * s;
	const tr = state === "burned" ? CHAR$1 : TRUNK;
	trunk(img, Math.floor(cx) - 1, Math.round(trunkTop + 3 * s), H - 1, Math.max(2, Math.round(3 * s)), tr);
	const fork = Math.round(trunkTop + 4 * s);
	img.line(cx - 1, fork, cx - 9 * s, trunkTop, tr[0]);
	img.line(cx + 1, fork, cx + 8 * s, trunkTop, tr[0]);
	img.line(cx - 1, fork + 1, cx - 5 * s, trunkTop + 1, tr[1]);
	img.line(cx, fork - 1, cx + 3 * s, trunkTop, tr[1]);
	img.line(cx, fork, cx - 1 * s, trunkTop, tr[0]);
	if (state === "burned") {
		img.line(cx - 9 * s, trunkTop, cx - 12 * s, trunkTop - 3 * s, tr[0]);
		img.line(cx + 8 * s, trunkTop, cx + 11 * s, trunkTop - 3 * s, tr[0]);
		return img;
	}
	canopy(img, [
		{
			cx: cx + (r() - .5) * 3 * s,
			cy: top + 2.8 * s,
			rx: (8.5 + r() * 2) * s,
			ry: 2.6 * s
		},
		{
			cx: cx - 7 * s,
			cy: top + 5.6 * s,
			rx: (7.5 + r() * 1.5) * s,
			ry: 3.2 * s
		},
		{
			cx: cx + 7.5 * s,
			cy: top + 5.4 * s,
			rx: (7.5 + r() * 1.5) * s,
			ry: 3.2 * s
		},
		{
			cx: cx + (r() - .5) * 2 * s,
			cy: top + 8.4 * s,
			rx: (13.5 + r()) * s,
			ry: 3 * s
		}
	], leaves(state, T("#3c3c22", "#55552c", "#6b6b33", "#8e8a42", "#a29c50")), 103 + v * 11, .24);
	return img;
}
function baobab(state, v, s) {
	const W = Math.round(26 * s), H = Math.round(32 * s), img = newPlant(W, H, Math.floor(W / 2));
	const r = rng(201 + v * 5), cx = W / 2;
	const bark = state === "burned" ? CHAR$1 : T("#6f5f52", "#837262", "#988676");
	for (let y = Math.round(10 * s); y < H; y++) {
		const t = (y - 10 * s) / (H - 10 * s), half = (2 + 3.6 * Math.pow(t, .7)) * s;
		for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) {
			const u = (x - (cx - half)) / (2 * half);
			img.set(x, y, u < .28 ? bark[2] : u > .75 ? bark[0] : bark[1]);
		}
	}
	for (const [dx, dy] of [
		[-7, -3],
		[-3, -5],
		[3, -5],
		[7, -2]
	]) img.line(cx, 11 * s, cx + dx * s, (11 + dy) * s, bark[0]);
	if (state === "burned") return img;
	canopy(img, [
		{
			cx: cx - 7 * s,
			cy: 5.5 * s,
			rx: 4.5 * s,
			ry: 2.6 * s
		},
		{
			cx: cx + 1 * s,
			cy: 4 * s,
			rx: 5 * s,
			ry: 2.8 * s
		},
		{
			cx: cx + 7.5 * s,
			cy: 6.5 * s,
			rx: 4.2 * s,
			ry: 2.4 * s
		},
		{
			cx: cx + (r() - .5) * 3 * s,
			cy: 7.5 * s,
			rx: 6 * s,
			ry: 2.2 * s
		}
	], leaves(state, T("#55663a", "#6f8145", "#8c9b55", "#a3ae66")), 207 + v, .3);
	return img;
}
function pine(state, v, s, snow) {
	const W = Math.round(18 * s) | 1, H = Math.round(34 * s), img = newPlant(W, H, Math.floor(W / 2));
	const r = rng(301 + v * 13), cx = Math.floor(W / 2) + .5;
	const bottom = Math.round(29 * s), tiers = 5;
	const tr = state === "burned" ? CHAR$1 : TRUNK;
	trunk(img, Math.floor(cx) - 1, bottom - 2, H - 1, 2, tr);
	if (state === "burned") {
		trunk(img, Math.floor(cx) - 1, Math.round(2 * s), bottom, 2, tr);
		for (let t = 1; t < tiers; t++) {
			const y = Math.round(2 * s + t / tiers * (bottom - 2 * s));
			const len = 1.5 + t * 1.2 * s;
			img.line(cx - 1, y, cx - 1 - len, y + 1 + t * .4, tr[0]);
			img.line(cx, y + 1, cx + len, y + 2 + t * .4, tr[0]);
		}
		return img;
	}
	const tones = leaves(state, T("#1b2f27", "#223a30", "#2e4738", "#3b533f", "#4b6650"));
	const n = tones.length;
	const jag = rng(305 + v);
	for (let y = 0; y < bottom; y++) {
		const g = y / bottom, tierPos = g * tiers % 1, tier = Math.floor(g * tiers);
		const base = (1 + g * 7.6) * s, half = Math.max(.6, base * (.5 + .5 * tierPos) + (jag() - .5) * 1.1);
		for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x++) {
			const dx = (x + .5 - cx) / half;
			if (Math.abs(dx) > 1) continue;
			let light = -.75 * dx + (.5 - tierPos) * .7 + (r() - .5) * .6;
			if (tierPos > .8) light -= .6;
			const k = Math.max(0, Math.min(n - 1, Math.floor((light + 1.1) / 2.2 * n)));
			img.set(x, y, tones[k]);
			if (snow && state !== "dry" && tierPos < .28 + jag() * .12 && dx < .55 && y > 0) img.set(x, y, tier % 2 ? hex("#e6eef1") : hex("#f2f8fa"));
		}
	}
	return img;
}
function roundTree(state, v, s, W0, H0, tones, seed) {
	const W = Math.round(W0 * s), H = Math.round(H0 * s), img = newPlant(W, H, Math.floor(W / 2));
	const r = rng(seed + v * 17), cx = W / 2 + (r() - .5) * 2 * s;
	const tr = state === "burned" ? CHAR$1 : TRUNK;
	const crown = H0 * .62 * s;
	trunk(img, Math.floor(cx) - 1, Math.round(crown - 3 * s), H - 1, Math.max(2, Math.round(3 * s)), tr);
	img.line(cx, crown, cx - W * .22, crown - 5 * s, tr[0]);
	img.line(cx, crown, cx + W * .24, crown - 6 * s, tr[0]);
	if (state === "burned") {
		img.line(cx, crown - 2, cx, 3 * s, tr[0]);
		return img;
	}
	const R = W0 * .42 * s, cy = crown * .55;
	const blobs = [];
	const count = 6 + Math.floor(r() * 3);
	for (let i = 0; i < count; i++) {
		const a = i / count * Math.PI * 2 + r(), d = R * (.35 + r() * .35);
		blobs.push({
			cx: cx + Math.cos(a) * d,
			cy: cy + Math.sin(a) * d * .75,
			rx: R * (.45 + r() * .2),
			ry: R * (.42 + r() * .18)
		});
	}
	blobs.push({
		cx,
		cy,
		rx: R * .7,
		ry: R * .65
	});
	canopy(img, blobs, leaves(state, tones), seed + v * 31, .3);
	return img;
}
function palm(state, v, s) {
	const W = Math.round(18 * s), H = Math.round(26 * s), img = newPlant(W, H, Math.round(W * .45));
	const r = rng(401 + v * 3), bend = (r() - .3) * 3 * s;
	const bark = state === "burned" ? CHAR$1 : T("#6e5a40", "#8a7350", "#a38b62");
	let top = {
		x: 0,
		y: 0
	};
	for (let y = H - 1; y > 6 * s; y--) {
		const t = (H - 1 - y) / (H - 7 * s), x = W * .45 + bend * t * t;
		img.set(x, y, y % 3 === 0 ? bark[0] : bark[1]);
		img.set(x + 1, y, y % 3 === 0 ? bark[1] : bark[2]);
		top = {
			x,
			y
		};
	}
	if (state === "burned") return img;
	const fr = leaves(state, T("#365f2a", "#4b7c36", "#62983f", "#7fb04d"));
	for (const [fx, fy] of [
		[-1, -.25],
		[-.8, .45],
		[-.3, -.85],
		[.35, -.8],
		[.85, .4],
		[1, -.2],
		[.1, .6]
	]) {
		const len = (6 + r() * 2.5) * s;
		for (let i = 0; i <= len; i++) {
			const t = i / len, x = top.x + 1 + fx * i, y = top.y + fy * i * .6 + t * t * 4 * s;
			const k = t < .3 ? 3 : t < .65 ? 2 : 1;
			img.set(x, y, fr[k]);
			if (t > .15 && t < .85) img.set(x, y + 1, fr[k - 1]);
		}
	}
	img.rect(Math.round(top.x), Math.round(top.y) - 1, 2, 2, fr[2]);
	return img;
}
function mangrove(state, v, s) {
	const img = roundTree(state, v, s, 20, 22, T("#26402a", "#335536", "#456b43", "#5a8150"), 501);
	const r = rng(511 + v), base = img.h - 1, cx = img.ax;
	for (let i = -2; i <= 2; i++) img.line(cx + i * .6, base - 5 * s, cx + i * 2.4 * s + (r() - .5), base, TRUNK[0]);
	return img;
}
function cactus(state, v, s, tall) {
	const W = Math.round((tall ? 9 : 7) * s) | 1, H = Math.round((tall ? 15 : 6) * s), img = newPlant(W, H, Math.floor(W / 2));
	const g = state === "burned" ? CHAR$1 : state === "dry" ? T("#6f6a40", "#878152", "#9e9763") : T("#3f6b3c", "#548548", "#6c9e57");
	const cx = Math.floor(W / 2);
	if (!tall) {
		for (let y = 1; y < H; y++) for (let x = cx - 2; x <= cx + 2; x++) if (!(y === 1 && Math.abs(x - cx) === 2)) img.set(x, y, x < cx ? g[2] : x > cx ? g[0] : g[1]);
		img.set(cx, 0, hex("#d8a6c0"));
		return img;
	}
	for (let y = 0; y < H; y++) {
		img.set(cx - 1, y, g[2]);
		img.set(cx, y, g[1]);
		img.set(cx + 1, y, g[0]);
	}
	img.clear(cx - 1, 0);
	img.clear(cx + 1, 0);
	const arm = (dir, y, up) => {
		for (let i = 1; i <= 3; i++) img.set(cx + dir * (1 + i), y, g[1]);
		for (let i = 0; i < up; i++) {
			img.set(cx + dir * 4, y - i, g[dir < 0 ? 2 : 0]);
			img.set(cx + dir * 3, y - i - 1, g[1]);
		}
	};
	arm(-1, Math.round(8 * s) + v % 2, 4);
	arm(1, Math.round(6 * s) + v % 3, 3);
	return img;
}
function bush(state, v, s, W0, H0, tones, seed, berries = false) {
	const W = Math.max(3, Math.round(W0 * s)), H = Math.max(3, Math.round(H0 * s)), img = newPlant(W, H, Math.floor(W / 2));
	const r = rng(seed + v * 7);
	if (state === "burned") {
		for (let i = 0; i < 4; i++) img.line(W / 2, H - 1, W / 2 + (r() - .5) * W, H - 1 - r() * H * .8, CHAR$1[i % 2]);
		return img;
	}
	canopy(img, [
		{
			cx: W * .32,
			cy: H * .6,
			rx: W * .32,
			ry: H * .42
		},
		{
			cx: W * .66,
			cy: H * .58,
			rx: W * .33,
			ry: H * .44
		},
		{
			cx: W * .5,
			cy: H * .42,
			rx: W * .34,
			ry: H * .4
		}
	], leaves(state, tones), seed + v, .35);
	if (berries && state === "adult") for (let i = 0; i < 3 + v; i++) img.tint(Math.floor(r() * W), Math.floor(r() * H * .8), i % 2 ? hex("#b8322c") : hex("#d4483a"));
	return img;
}
function grassTuft(state, v, s, tones, seed, tall) {
	const W = Math.max(3, Math.round(7 * s)), H = Math.max(3, Math.round(tall * s)), img = newPlant(W, H, Math.floor(W / 2));
	const r = rng(seed + v * 5), t = state === "burned" ? CHAR$1 : leaves(state, tones);
	const blades = 4 + Math.floor(r() * 3);
	for (let i = 0; i < blades; i++) {
		const x0 = W / 2 + (r() - .5) * 2, lean = (i / (blades - 1) - .5) * W * .9, len = H * (.55 + r() * .45);
		img.line(x0, H - 1, x0 + lean, H - len, t[1 + i % (t.length - 1)]);
	}
	img.set(W / 2, H - 1, t[0]);
	return img;
}
function flowers(state, v, s) {
	const img = grassTuft(state, v, s, T("#3d6430", "#4f7b3a", "#679446"), 701, 5);
	if (state !== "adult" && state !== "young") return img;
	const r = rng(707 + v), petals = [
		hex("#e8d24a"),
		hex("#e07a3c"),
		hex("#f2f0e6"),
		hex("#c95a8a")
	];
	for (let i = 0; i < 3; i++) img.set(1 + Math.floor(r() * (img.w - 2)), Math.floor(r() * 2), petals[(v + i) % petals.length]);
	return img;
}
function reeds(state, v, s) {
	const W = Math.max(3, Math.round(7 * s)), H = Math.max(4, Math.round(10 * s)), img = newPlant(W, H, Math.floor(W / 2));
	const r = rng(801 + v), t = state === "burned" ? CHAR$1 : leaves(state, T("#4c6234", "#5f7a3e", "#78924c"));
	for (let i = 0; i < 5; i++) {
		const x = 1 + Math.floor(r() * (W - 2)), top = Math.floor(r() * H * .4);
		img.line(x, H - 1, x + (r() - .5) * 1.5, top, t[i % t.length]);
		if (state === "adult" && i % 2 === 0) {
			img.set(x, top, hex("#6a4a2c"));
			img.set(x, top + 1, hex("#7d5733"));
		}
	}
	return img;
}
function rock(v, s, tones, W0, H0, seed) {
	const W = Math.max(3, Math.round(W0 * s)), H = Math.max(2, Math.round(H0 * s)), img = newPlant(W, H, Math.floor(W / 2));
	const r = rng(seed + v * 3);
	const cx = W / 2, cy = H * .62, rx = W / 2, ry = H * .62;
	for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
		const dx = (x + .5 - cx) / rx, dy = (y + .5 - cy) / ry;
		if (dx * dx + dy * dy > 1 + (r() - .5) * .35) continue;
		const light = -.5 * dx - .9 * dy + (r() - .5) * .3;
		img.set(x, y, tones[Math.max(0, Math.min(tones.length - 1, Math.floor((light + 1) / 2 * tones.length)))]);
	}
	return img;
}
/**
* Formas do relevo de perto (M8, `docs/M8-especificacao.md` item 6; inspiradas nas paisagens da lista do usuário, desenho nosso):
* pilar de arenito, morro testemunho e mesa (camadas de rocha em faixas, luz da esquerda, topo plano visto de cima) e a dolina do
* carste (funil no chão). `SANDSTONE`: do escuro ao claro.
*/
const SANDSTONE = T("#5e3a2a", "#7a4a32", "#9a5e3c", "#b8764a", "#cf9460", "#e0b07a");
const CAP = T("#8c7a4e", "#a38f5c", "#b9a56c");
/**
* Contorno recortado: para cada ângulo, quanto o raio encolhe ou cresce (lóbulos e ombros, sem elipse perfeita). Mesmo valor para o
* topo e para a parede embaixo dele, para o paredão seguir o recorte do topo.
*/
function lobes(v, seed) {
	const r = rng(seed + v * 7), a = r() * 6.28, b = r() * 6.28, c = r() * 6.28, k = .1 + r() * .08;
	return (u) => 1 + k * Math.sin(u * 6.28 * 1.5 + a) + .07 * Math.sin(u * 6.28 * 3 + b) + .04 * Math.sin(u * 6.28 * 7 + c);
}
/**
* Paredão em camadas entre y0 e y1. `half(y)` é a meia largura e `edge(u)` o recorte (u de 0 na esquerda a 1 na direita). Faixas de
* espessura variada, quebradas em trechos; reentrâncias (sulcos verticais escuros) e saliências claras; luz da esquerda.
*/
function cliff(img, cx, y0, y1, half, edge, seed) {
	const r = rng(seed);
	const bandOf = new Int8Array(y1 - y0 + 2);
	for (let y = y0, b = 0; y <= y1 + 1; b++) {
		const t = 2 + Math.floor(r() * 4), tone = r() < .35 ? -1 : r() < .3 ? 1 : 0;
		for (let k = 0; k < t && y <= y1 + 1; k++, y++) bandOf[y - y0] = k === t - 1 ? tone - 1 : tone;
	}
	const grooves = Array.from({ length: 2 + Math.floor(r() * 6) }, () => ({
		u: .06 + r() * .88,
		w: .008 + r() * .04,
		top: r() * .7
	}));
	for (let y = y0; y <= y1; y++) {
		const t = (y - y0) / Math.max(1, y1 - y0), hw = half(y);
		const left = cx - hw * edge(.25) - 1.6 * Math.sin(y * .41 + seed) - .8 * Math.sin(y * 1.3 + seed * 2), right = cx + hw * edge(.75) + 1.6 * Math.sin(y * .37 + seed * 3) + .8 * Math.cos(y * 1.1 + seed);
		for (let x = Math.floor(left); x <= Math.ceil(right); x++) {
			if (x < 0 || x >= img.w) continue;
			const u = (x + .5 - left) / Math.max(1, right - left);
			let k = 4 - Math.floor(u * 3.4) + bandOf[y - y0];
			if ((x * 7 + (y >> 1) * 13 + seed) % 23 < 3) k += 1;
			for (const g of grooves) if (Math.abs(u - g.u) < g.w && t > g.top) k -= 2;
			if (r() < .08) k -= 1;
			if (x === Math.floor(left)) k = 5;
			if (x >= Math.ceil(right) - 1) k = 0;
			img.set(x, y, SANDSTONE[Math.max(0, Math.min(5, k))]);
		}
	}
}
/** Topo plano visto de cima, com o contorno em lóbulos: capim seco, pontos de mato e a beira clara (luz) ou escura. */
function cap(img, cx, cy, rx, ry, edge, seed) {
	const r = rng(seed);
	for (let y = Math.floor(cy - ry * 1.3); y <= Math.ceil(cy + ry * 1.3); y++) for (let x = Math.floor(cx - rx * 1.3); x <= Math.ceil(cx + rx * 1.3); x++) {
		if (x < 0 || y < 0 || x >= img.w || y >= img.h) continue;
		const dx = (x + .5 - cx) / rx, dy = (y + .5 - cy) / ry;
		const u = (Math.atan2(dy, dx) / 6.283 + 1.25) % 1;
		const d = Math.sqrt(dx * dx + dy * dy) / edge(u);
		if (d > 1 + (r() - .5) * .08) continue;
		if (d > .84) {
			img.set(x, y, SANDSTONE[dx < -.2 ? 5 : dy > .3 ? 2 : 3]);
			continue;
		}
		img.set(x, y, r() < .09 ? hex("#5f6a38") : CAP[Math.max(0, Math.min(2, Math.floor((1 - dy) * 1.2 - dx * .5 + r() * .7)))]);
	}
}
/** Pé de entulho em leque embaixo do paredão, com blocos caídos espalhados. */
function talus(img, cx, y0, y1, hw0, hw1, seed, blocks = 0) {
	const r = rng(seed);
	for (let y = y0; y <= y1; y++) {
		const t = (y - y0) / Math.max(1, y1 - y0), hw = hw0 + (hw1 - hw0) * t;
		for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
			if (x < 0 || x >= img.w || r() < t * .6) continue;
			const u = (x - (cx - hw)) / Math.max(1, 2 * hw);
			img.set(x, y, SANDSTONE[Math.max(1, Math.min(4, 3 - Math.floor(u * 2.5) + (r() < .3 ? -1 : 0)))]);
		}
	}
	for (let b = 0; b < blocks; b++) {
		const bx = cx + (r() * 2 - 1) * hw1 * .95, by = y0 + 2 + r() * (y1 - y0 - 2), w = 2 + Math.floor(r() * 3), h = 2 + Math.floor(r() * 2);
		for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
			const px = Math.round(bx) + x, py = Math.round(by) - y;
			if (px < 0 || py < 0 || px >= img.w || py >= img.h) continue;
			img.set(px, py, SANDSTONE[y === h - 1 ? x === 0 ? 5 : 4 : x === w - 1 ? 1 : 2]);
		}
	}
}
function pillar(v) {
	const H = 34 + v * 12, img = newPlant(19, H, 9), cx = 9, flat = () => 1;
	const r = rng(1231 + v), knots = Array.from({ length: 8 }, () => r());
	const half = (y) => {
		const t = y / H, k = knots[Math.floor(t * 7.99)];
		return 2.2 + 2.4 * t + (k - .5) * 1.6;
	};
	cliff(img, cx, 5, H - 6, half, flat, 1201 + v);
	cap(img, cx, 4, 3.4 + r(), 2.4, lobes(v, 1241), 1211 + v);
	talus(img, cx, H - 6, H - 1, 5, 8.5, 1221 + v, 2);
	return img;
}
function butte(v) {
	const W = 70 + v * 8, H = 50, cx = W / 2, img = newPlant(W, H, Math.floor(cx)), edge = lobes(v, 1331);
	cliff(img, cx, 12, 39, (y) => W * .29 + (y - 12) * .16, edge, 1301 + v);
	cap(img, cx, 8.5, W * .3, 8, edge, 1311 + v);
	talus(img, cx, 39, 49, W * .3, W * .47, 1321 + v, 5);
	return img;
}
function mesa(v) {
	const W = 124 + v * 12, H = 56, cx = W / 2, img = newPlant(W, H, Math.floor(cx)), edge = lobes(v, 1431);
	cliff(img, cx, 18, 45, (y) => W * .4 + (y - 18) * .12, edge, 1401 + v);
	cap(img, cx, 11, W * .41, 12, edge, 1411 + v);
	talus(img, cx, 45, 55, W * .41, W * .49, 1421 + v, 9);
	return img;
}
/** Dolina: funil no chão do calcário, borda de capim claro e o fundo escuro (às vezes com água). */
function doline(v) {
	const W = 34 + v * 6, H = 20 + v * 3, img = newPlant(W, H, Math.floor(W / 2)), r = rng(1501 + v);
	const tones = T("#2e3326", "#3f4632", "#55603f", "#6f7b50", "#8a9561", "#a3ab76");
	const water = v === 2;
	for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
		const dx = (x + .5 - W / 2) / (W / 2), dy = (y + .5 - H / 2) / (H / 2), d = Math.sqrt(dx * dx + dy * dy) + (r() - .5) * .12;
		if (d > 1) continue;
		let k = Math.floor(d * 5.2 + dy * 1.4);
		if (d < .3 && water) {
			img.set(x, y, d < .18 ? hex("#2c4a5e") : hex("#3a6177"));
			continue;
		}
		if (r() < .1) k -= 1;
		img.set(x, y, tones[Math.max(0, Math.min(5, k))]);
	}
	return img;
}
/** O desenho de uma planta (ou pedra) num estado. A muda é a mesma espécie com cerca de metade do tamanho. */
function plantArt(kind, state, v) {
	if (state === "fallen") return fallen(plantArt(kind, "dry", v));
	if (state === "stump") return stump(plantArt(kind, "burned", v));
	const s = state === "young" ? .55 : 1;
	switch (kind) {
		case "acacia": return acacia(state, v, s);
		case "baobab": return baobab(state, v, s);
		case "pine": return pine(state, v, s, false);
		case "snowPine": return pine(state, v, s, true);
		case "oak": return roundTree(state, v, s, 24, 26, T("#2c4a26", "#3c5e30", "#4e753b", "#64894a"), 601);
		case "midTree": return roundTree(state, v, s, 18, 22, T("#33532b", "#466c36", "#5a8343", "#71984f"), 611);
		case "tropical": return roundTree(state, v, s, 26, 28, T("#22361f", "#293e29", "#355033", "#45663d"), 621);
		case "palm": return palm(state, v, s);
		case "mangrove": return mangrove(state, v, s);
		case "cactusTall": return cactus(state, v, s, true);
		case "cactusLow": return cactus(state, v, s, false);
		case "shrub": return bush(state, v, s, 9, 7, T("#3b5a2d", "#4e7038", "#638845", "#789c51"), 901);
		case "berryShrub": return bush(state, v, s, 9, 7, T("#3b5a2d", "#4e7038", "#638845", "#789c51"), 911, true);
		case "desertShrub": return bush(state, v, s, 8, 5, T("#5f5f39", "#77764a", "#8f8d5a", "#a4a06a"), 921);
		case "tundraShrub": return bush(state, v, s, 8, 5, T("#535a40", "#666e4e", "#7b845f", "#8f9870"), 931);
		case "moss": return bush(state, v, s, 7, 3, T("#4a5e38", "#5c7344", "#6f8850"), 941);
		case "tallGrass": return grassTuft(state, v, s, T("#3d6430", "#4f7b3a", "#679446", "#7da552"), 951, 7);
		case "flowers": return flowers(state, v, s);
		case "savannaGrass": return grassTuft(state, v, s, T("#8d8550", "#a69e5e", "#c0b86f", "#d3cc84"), 961, 6);
		case "reedClump": return reeds(state, v, s);
		case "rock": return rock(v, state === "young" ? .7 : 1, T("#5c5b58", "#767570", "#8f8d87", "#a8a59d"), 7, 5, 971);
		case "sandRock": return rock(v, state === "young" ? .7 : 1, T("#8a6a48", "#a3805a", "#bb986d", "#cfae80"), 8, 5, 981);
		case "boulder": return rock(v, 1, T("#57564f", "#6f6d66", "#89877e", "#a29f95"), 13, 9, 991);
		case "pillar": return pillar(v);
		case "butte": return butte(v);
		case "mesa": return mesa(v);
		case "doline": return doline(v);
	}
}
/** A árvore deitada: o desenho girado 90° (a copa para a direita), com o pé do tronco à esquerda, no chão. */
function fallen(src) {
	const b = src.bounds(), w = b.x1 - b.x0 + 1;
	const o = new Img(b.y1 - b.y0 + 1, w);
	for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) {
		if (!src.filled(x, y)) continue;
		const c = src.get(x, y);
		o.set(b.y1 - y, x - b.x0, c);
	}
	o.ax = 0;
	o.ay = Math.min(w - 1, src.ax - b.x0 + 1);
	return o;
}
/** O toco: só a parte de baixo do tronco queimado, quebrada em ponta. */
function stump(src) {
	const b = src.bounds(), keep = Math.min(6, b.y1 - b.y0 + 1), w = b.x1 - b.x0 + 1;
	const o = new Img(w, keep);
	for (let y = 0; y < keep; y++) for (let x = 0; x < w; x++) {
		const sx = b.x0 + x, sy = b.y1 - keep + 1 + y;
		if (!src.filled(sx, sy)) continue;
		if (y === 0 && (x + sy) % 2 === 0) continue;
		o.set(x, y, src.get(sx, sy));
	}
	o.ax = src.ax - b.x0;
	o.ay = keep - 1;
	return o;
}
function plantShadow(kind, img) {
	const b = img.bounds(), w = b.x1 - b.x0 + 1;
	if (w <= 0) return null;
	switch (kind) {
		case "pine":
		case "snowPine": return {
			rx: w * .5,
			ry: w * .32,
			dx: w * .32,
			dy: w * .12
		};
		case "acacia":
		case "baobab":
		case "oak":
		case "midTree":
		case "tropical":
		case "mangrove": return {
			rx: w * .46,
			ry: w * .26,
			dx: w * .3,
			dy: w * .08
		};
		case "palm": return {
			rx: w * .4,
			ry: w * .22,
			dx: w * .35,
			dy: w * .05
		};
		case "cactusTall": return {
			rx: w * .45,
			ry: 1.6,
			dx: w * .5,
			dy: 1
		};
		case "moss":
		case "flowers":
		case "savannaGrass":
		case "tallGrass":
		case "reedClump":
		case "doline": return null;
		case "pillar": return {
			rx: w * .6,
			ry: w * .3,
			dx: w * .9,
			dy: .5
		};
		case "butte":
		case "mesa": return {
			rx: w * .5,
			ry: w * .14,
			dx: w * .18,
			dy: .5
		};
		default: return {
			rx: w * .5,
			ry: Math.max(1, w * .22),
			dx: w * .25,
			dy: .5
		};
	}
}
CRATER_ART.rings.map(hex);
CRATER_ART.turned.map(hex);
hex(CRATER_ART.rimSnow);
hex(CRATER_ART.rim);
hex(CRATER_ART.splatter);
CRATER_ART.water.map(hex);
/** Meia largura e meia altura da cratera (pixels de arte) para o tamanho do meteoro. */
function craterHalf(size) {
	const a = CRATER_ART.halfWidth[Math.max(0, Math.min(4, size))];
	return [a, Math.round(a * CRATER_ART.aspect)];
}
/** Uma planta em (X, Z) células finas cai dentro de alguma cratera (ou da borda revirada perto dela)? Ela some. */
function inCrater(marks, art, X, Z) {
	for (const m of marks) {
		const [a, b] = craterHalf(m.size);
		const dx = (X - m.X) * art, dz = (Z - m.Z) * art;
		if ((dx / a) ** 2 + (dz / b) ** 2 < 1.5) return true;
	}
	return false;
}
const LEVEL_TEXEL = [
	1,
	2,
	4
];
/** Células de folga em volta do pedaço: cobre a distorção das divisas (até ±24 finas = 6 células) e o vizinho de 1. */
const MARGIN = 7;
const LSTEP = .25;
const PAD = 2.5;
/** Banco dos desenhos de planta, na ordem dos índices (o mesmo nos dois lados). */
function plantIndex(kind, state, variant) {
	return (PLANT_KINDS.indexOf(kind) * PLANT_STATES.length + PLANT_STATES.indexOf(state)) * 3 + variant;
}
PLANT_KINDS.length * PLANT_STATES.length * 3;
let bank = null;
/** Desenho da sombra de uma planta: mancha de borda dura, um pouco irregular; âncora no pé da planta (como o desenho dela). */
function shadowArt(s, seed) {
	const rx = s.rx, ry = Math.max(.6, s.ry);
	const x0 = Math.floor(s.dx - rx) - 1, y0 = Math.floor(s.dy - ry) - 1, w = Math.ceil(2 * rx) + 3, h = Math.ceil(2 * ry) + 3;
	const img = new Img(w, h);
	img.ax = -x0;
	img.ay = -y0;
	for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
		const dx = (x0 + x + .5 - s.dx) / rx, dy = (y0 + y + .5 - s.dy) / ry;
		if (dx * dx + dy * dy <= 1 + (h3(x + seed, y, 7) - .5) * .3) img.set(x, y, [
			255,
			255,
			255
		]);
	}
	return img;
}
function plantBank() {
	if (bank) return bank;
	const art = [], shadow = [], far = [], cover = [];
	for (const k of PLANT_KINDS) for (const s of PLANT_STATES) for (let v = 0; v < 3; v++) {
		const img = plantArt(k, s, v);
		const lying = s === "fallen" || s === "stump", w = img.bounds().x1 - img.bounds().x0 + 1;
		art.push(img);
		shadow.push(lying ? TREES.has(k) ? {
			rx: w * .5,
			ry: 1.5,
			dx: w * .5,
			dy: 1
		} : null : plantShadow(k, img));
		far.push(img.average());
		cover.push(Math.min(.95, img.count() / 256));
	}
	bank = {
		art,
		shadow,
		far,
		cover
	};
	return bank;
}
const TONE_CACHE = /* @__PURE__ */ new Map();
function stateTones(kind) {
	switch (kind) {
		case "burned": return BURNED;
		case "ash": return ASH;
		case "lava": return LAVA;
		case "basalt": return BASALT;
		case "dirt": return DIRT;
		case "mud": return MUD;
		default: return null;
	}
}
const MUD = [
	hex("#6a5a3e"),
	hex("#615237"),
	hex("#706043")
];
const RUIN = [
	hex("#5d6259"),
	hex("#767b70"),
	hex("#868b7f"),
	hex("#9da293")
];
const RUIN_JOINT = [hex("#3a3d38")];
const RUIN_LIT = [hex("#aeb3a4")];
const WHEAT = [
	hex("#d8b448"),
	hex("#e2c25a"),
	hex("#c9a23c")
];
const WHEAT_DARK = [hex("#a8822c"), hex("#b8922f")];
const WHEAT_LIT = [hex("#f0d878")];
const TILLED = [hex("#7a5a36"), hex("#6c4e2e")];
const PATH = [
	hex("#b49a6a"),
	hex("#a88e60"),
	hex("#bea676")
];
const PATH_EDGE = [hex("#9a8a5a"), hex("#8e8a52")];
const BLIGHT = [
	hex("#9a9b98"),
	hex("#8e908d"),
	hex("#a5a6a2")
];
const BLIGHT_DARK = [hex("#7c7e7c"), hex("#737573")];
const TRACK = [hex("#4f4535"), hex("#463d2f")];
const ICE_BLUE = [
	hex("#b3cadb"),
	hex("#a8c1d4"),
	hex("#bcd1e0")
];
const CREVASSE = [hex("#55779a"), hex("#4a6c8f")];
const MUD_WET = [hex("#4f4430"), hex("#554a35")];
/** Fenda do terremoto: quase preta, com a beira um pouco mais clara. */
const CRACK = [
	hex("#231c15"),
	hex("#2b231a"),
	hex("#1d1712")
];
const RIVER_BANK = [
	hex("#5d7a3c"),
	hex("#567236"),
	hex("#648243")
];
const RIVER_MUD = [hex("#6b6a45"), hex("#625f3e")];
const CHAR = [
	hex("#2f2a24"),
	hex("#29251f"),
	hex("#35302a")
];
/** Terra queimada mais clara, oliva e marrom (as manchas de dentro do queimado). */
const SCORCH_OLIVE = [
	hex("#5c5a3a"),
	hex("#655a3c"),
	hex("#575234")
];
const SCORCH_GREY = [hex("#5e5a50"), hex("#57534a")];
const EMBER = [
	hex("#c2401c"),
	hex("#e0662a"),
	hex("#a8341a")
];
/** Água parada do pântano: verde-escura, mais funda no meio. */
const BOG = [
	hex("#3e6259"),
	hex("#436858"),
	hex("#3a5c52")
];
const BOG_EDGE = [
	hex("#4c5a3c"),
	hex("#526040"),
	hex("#475537")
];
const ROCKY = GROUND[Biome.Mountain];
const CLIFF = [
	hex("#4c463f"),
	hex("#605850"),
	hex("#7a7065"),
	hex("#958a7c")
];
const CLIFF_TOP = [hex("#b0a592"), hex("#a39885")];
const BEACH = GROUND[Biome.Beach];
const SNOW = GROUND[Biome.Ice];
const d = (tuft, flower, pebble, light, dark, flowers = []) => ({
	tuft,
	flower,
	pebble,
	light: hex(light),
	dark: hex(dark),
	flowers: flowers.map(hex)
});
const DECO = {
	[Biome.Savanna]: d(.42, .008, .004, "#d2d08c", "#93975c", [
		"#e8c23c",
		"#d8703a",
		"#f0eee0"
	]),
	[Biome.Grassland]: d(.45, .05, .015, "#86a35d", "#4f673d", [
		"#e8d24a",
		"#f2f0e6",
		"#c95a8a",
		"#d8703a"
	]),
	[Biome.TemperateForest]: d(.35, .02, .02, "#71905a", "#455d3b", [
		"#e8d24a",
		"#f2f0e6",
		"#b8322c"
	]),
	[Biome.TropicalForest]: d(.35, .015, .008, "#5a7848", "#364b2e", ["#d4483a", "#e8c23c"]),
	[Biome.Taiga]: d(.25, .006, .03, "#647c57", "#3c5238", ["#f2f0e6"]),
	[Biome.Tundra]: d(.3, .012, .04, "#a1a888", "#71775f", ["#e8d24a", "#c9a0d8"]),
	[Biome.Steppe]: d(.4, .008, .02, "#bdb97e", "#878355", ["#e8c23c"]),
	[Biome.HotDesert]: d(.012, 0, .02, "#c8b27c", "#a69064"),
	[Biome.ColdDesert]: d(.02, 0, .03, "#c4b8a0", "#8f846f"),
	[Biome.Swamp]: d(.4, .01, .008, "#64774f", "#3b4934", ["#f2f0e6"]),
	[Biome.Mountain]: d(.05, .002, .06, "#9d9586", "#6b6458"),
	[Biome.Beach]: d(.004, 0, .02, "#e9d49a", "#bea773"),
	[Biome.SnowyPeak]: d(0, 0, .012, "#d4dee2", "#b8c4ca"),
	[Biome.Ice]: d(0, 0, .006, "#d4dee2", "#b8c4ca")
};
const PEBBLE = [
	hex("#a29f97"),
	hex("#86837c"),
	hex("#6d6a64")
];
/**
* Distância com sinal até a troca de sinal de `h` (positiva onde h > 0), em unidades de `unit` por passo da grade: chanfro 3-4 em duas
* passadas (ida e volta), meio passo descontado (a costa fica entre dois pontos).
*/
function chamfer(h, n, unit) {
	const N = n * n, INF = 1e9, dIn = new Float32Array(N), dOut = new Float32Array(N);
	for (let q = 0; q < N; q++) {
		const land = h[q] > 0;
		dIn[q] = land ? INF : 0;
		dOut[q] = land ? 0 : INF;
	}
	for (const d of [dIn, dOut]) {
		for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
			const q = j * n + i;
			let v = d[q];
			if (i > 0) v = Math.min(v, d[q - 1] + 3);
			if (j > 0) {
				v = Math.min(v, d[q - n] + 3);
				if (i > 0) v = Math.min(v, d[q - n - 1] + 4);
				if (i < n - 1) v = Math.min(v, d[q - n + 1] + 4);
			}
			d[q] = v;
		}
		for (let j = n - 1; j >= 0; j--) for (let i = n - 1; i >= 0; i--) {
			const q = j * n + i;
			let v = d[q];
			if (i < n - 1) v = Math.min(v, d[q + 1] + 3);
			if (j < n - 1) {
				v = Math.min(v, d[q + n] + 3);
				if (i < n - 1) v = Math.min(v, d[q + n + 1] + 4);
				if (i > 0) v = Math.min(v, d[q + n - 1] + 4);
			}
			d[q] = v;
		}
	}
	const out = new Float32Array(N);
	for (let q = 0; q < N; q++) {
		const land = h[q] > 0, steps = (land ? dIn[q] : dOut[q]) / 3;
		out[q] = (land ? 1 : -1) * Math.max(0, Math.min(1e4, steps) - .5) * unit;
	}
	return out;
}
/** Campos na grade auxiliar (de 4 em 4 pixels de arte) em volta do pedaço. */
var Lattice = class {
	win;
	step;
	n;
	X0;
	Z0;
	wx;
	wz;
	/** Distância até a água (pixels de arte): positiva em terra, negativa na água. */
	land;
	/** Só o mar: distância até ele (para a praia, que só nasce perto do mar). */
	sea;
	/** Qual água está mais perto: 0 mar, 1 lago, 2 rio. */
	kind;
	/** Variação larga do tom do chão. */
	low;
	/** Relevo (item 8), na grade e só onde há serra ou deserto quente: altura da serra já pesada, crista para a neve, altura da célula (m) e as partes lisas da duna. */
	rel = null;
	/** Distorção das divisas de bioma (`biomeWarp`), na grade: o pixel interpola (eram 6 ruídos por pixel). */
	bw;
	crest = null;
	hm = null;
	/** Quanto o relevo vale (0 junto da aresta da face do cubo, 1 longe dela). */
	fadeR = null;
	/** Inclinação da serra medida em cada ponto da grade (diferença central): o pixel interpola e a sombra segue a curva, sem degraus. */
	gx = null;
	gz = null;
	dunes = null;
	/** Passo da grade (células finas): 0,25 de perto; 0,5 para o nível de longe. */
	constructor(win, ox, oz, step = LSTEP) {
		this.win = win;
		this.step = step;
		const LSTEP = step;
		const n = this.n = Math.round(37 / LSTEP) + 1;
		this.X0 = ox - PAD;
		this.Z0 = oz - PAD;
		const N = n * n;
		this.wx = new Float32Array(N);
		this.wz = new Float32Array(N);
		this.land = new Float32Array(N);
		this.sea = new Float32Array(N);
		this.kind = new Uint8Array(N);
		this.low = new Float32Array(N);
		const hs = new Float32Array(N), lk = new Float32Array(N), w = /* @__PURE__ */ new Float32Array(2);
		for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
			const q = j * n + i, X = this.X0 + i * LSTEP, Z = this.Z0 + j * LSTEP;
			win.warp(X, Z, w);
			const x = X + w[0], z = Z + w[1];
			this.wx[q] = x;
			this.wz[q] = z;
			hs[q] = win.bilinear(win.h, x, z);
			this.low[q] = vlow(X, Z, win.face);
			lk[q] = win.bilinear(win.lake, x, z);
		}
		const bw = this.bw = new Float32Array(N * 2);
		for (let q = 0; q < N; q++) {
			win.biomeWarp(this.wx[q], this.wz[q], w);
			bw[q * 2] = w[0];
			bw[q * 2 + 1] = w[1];
		}
		let hmax = -1e9, desert = false;
		for (let q = 0; q < win.h.length; q++) {
			hmax = Math.max(hmax, win.h[q]);
			if (win.biome[q] === Biome.HotDesert) desert = true;
		}
		if (hmax > RELIEF.ridgeFrom) {
			const rel = this.rel = new Float32Array(N), crest = this.crest = new Float32Array(N), hm = this.hm = new Float32Array(N), fr = this.fadeR = new Float32Array(N);
			for (let q = 0; q < N; q++) {
				const x = this.wx[q], z = this.wz[q];
				const edge = Math.min(x, z, win.fine - x, win.fine - z), fade = Math.max(0, Math.min(1, (edge - 1) / 16));
				const h = win.bspline(win.h, x, z), m = ridgeWeight(h) * fade;
				fr[q] = fade;
				const r = m > .01 || h > RELIEF.snowLine - 1800 ? ridge(x, z, win.face) : 0;
				rel[q] = r * m * 1.6;
				crest[q] = r * fade + .7 * (1 - fade);
				hm[q] = h;
			}
			const gx = this.gx = new Float32Array(N), gz = this.gz = new Float32Array(N);
			for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
				const q = j * n + i, l = i > 0 ? q - 1 : q, r = i < n - 1 ? q + 1 : q, u = j > 0 ? q - n : q, d = j < n - 1 ? q + n : q;
				gx[q] = (rel[r] - rel[l]) / ((r - l || 1) * LSTEP);
				gz[q] = (rel[d] - rel[u]) / (((d - u) / n || 1) * LSTEP);
			}
		}
		if (desert) {
			const D = this.dunes = new Float32Array(N * 3);
			for (let q = 0; q < N; q++) duneFields(this.wx[q], this.wz[q], win.face, D, q * 3);
		}
		const R = Math.max(1, Math.round(1 / LSTEP));
		const blur = (a) => {
			const t = new Float32Array(N);
			for (let pass = 0; pass < 2; pass++) for (const horiz of [true, false]) {
				for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
					let sum = 0, c = 0;
					for (let k = -R; k <= R; k++) {
						const x = horiz ? i + k : i, y = horiz ? j : j + k;
						if (x < 0 || y < 0 || x >= n || y >= n) continue;
						sum += a[y * n + x];
						c++;
					}
					t[j * n + i] = sum / c;
				}
				a.set(t);
			}
		};
		blur(hs);
		blur(lk);
		const grad = (a, i, j) => {
			const q = j * n + i, l = i > 0 ? q - 1 : q, r = i < n - 1 ? q + 1 : q, u = j > 0 ? q - n : q, dn = j < n - 1 ? q + n : q;
			const gx = (a[r] - a[l]) / ((r - l || 1) * LSTEP), gz = (a[dn] - a[u]) / (((dn - u) / n || 1) * LSTEP);
			return Math.hypot(gx, gz);
		};
		const cd = chamfer(hs, n, LSTEP * 16);
		for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
			const q = j * n + i;
			const gs = grad(hs, i, j), near = hs[q] / Math.max(.001, gs) * 16, far = cd[q];
			const sea = Math.max(-80, Math.min(80, Math.abs(near) < LSTEP * 16 * 1.5 && Math.abs(far) <= LSTEP * 16 * 2 ? near : far));
			const gl = grad(lk, i, j), lake = lk[q] > .001 ? Math.max(-80, Math.min(80, (.5 - lk[q]) / Math.max(.001, gl) * 16)) : 80;
			const river = Math.max(-80, Math.min(80, win.river(this.X0 + i * LSTEP, this.Z0 + j * LSTEP) * 16 - (LSTEP > .25 ? 2 : 0)));
			this.sea[q] = sea;
			let best = sea, k = 0;
			if (lake < best) {
				best = lake;
				k = 1;
			}
			if (river < best) {
				best = river;
				k = 2;
			}
			this.land[q] = best;
			this.kind[q] = k;
		}
	}
	/** Bilinear de um campo num ponto (células finas da face). */
	sample(a, X, Z) {
		const LSTEP = this.step;
		const n = this.n, u = (X - this.X0) / LSTEP, v = (Z - this.Z0) / LSTEP;
		const iu = Math.max(0, Math.min(n - 2, Math.floor(u))), iv = Math.max(0, Math.min(n - 2, Math.floor(v)));
		const tu = Math.max(0, Math.min(1, u - iu)), tv = Math.max(0, Math.min(1, v - iv)), q = iv * n + iu;
		return (a[q] * (1 - tu) + a[q + 1] * tu) * (1 - tv) + (a[q + n] * (1 - tu) + a[q + n + 1] * tu) * tv;
	}
	nearestKind(X, Z) {
		const LSTEP = this.step;
		const n = this.n, i = Math.max(0, Math.min(n - 1, Math.round((X - this.X0) / LSTEP))), j = Math.max(0, Math.min(n - 1, Math.round((Z - this.Z0) / LSTEP)));
		return this.kind[j * n + i];
	}
};
/**
* Onde o estado da célula (queimado, cinza, lava, terra revirada) acaba, a borda é dobrada por um ruído lento de ~2 células finas: sem isso a
* mancha do fogo ou da cratera sai em degraus da grade grossa.
*/
const STATE_WARP = 2.2;
/** Chão sem tufo nem flor (queimado, cinza, lava, terra revirada, cratera). */
const NO_DECO = 254;
function stateAt(win, x, z, ax, az, face) {
	const dx = vnoise(ax * .011, az * .011, 501 + face) * STATE_WARP + vnoise(ax * .05, az * .05, 503) * .5;
	const dz = vnoise(ax * .011, az * .011, 507 + face) * STATE_WARP + vnoise(ax * .05, az * .05, 509) * .5;
	return win.state[win.at(x + dx, z + dz)];
}
/** Um número de 32 bits por pixel: cada byte é um sorteio (tom, deslocamento x e z, e um extra). */
function hash32(x, y, z) {
	let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) | 0;
	h = Math.imul(h ^ h >>> 13, 1103515245);
	h = Math.imul(h ^ h >>> 16, 2654435761);
	return (h ^ h >>> 15) >>> 0;
}
function pick(list, r, low) {
	const n = list.length;
	return list[Math.max(0, Math.min(n - 1, Math.floor((r * .8 + low * .5 + .1) * n)))];
}
/** Bioma de um vizinho de terra que não é fundo de cratera nem `skip` (até 5 células, nas 8 direções). */
function aroundBiome(win, q, fallback, skip = -1) {
	const S = win.size;
	for (const k of [
		1,
		2,
		3,
		4,
		5
	]) for (const d of [
		k,
		-k,
		k * S,
		-k * S,
		k * (S + 1),
		-k * (S + 1),
		k * (S - 1),
		-k * (S - 1)
	]) {
		const p = q + d;
		if (p < 0 || p >= win.state.length || win.state[p] === CellState.Impact) continue;
		const b = win.biome[p];
		if (b === skip || b === Biome.ShallowOcean || b === Biome.DeepOcean) continue;
		return b;
	}
	return fallback;
}
/** A terra mais alta nas 8 células em volta (a célula da costa em si costuma ser praia baixa). */
function coastTop(win, q) {
	const S = win.size;
	let m = win.h[q];
	for (const d of [
		1,
		-1,
		S,
		-S,
		S + 1,
		S - 1,
		-S + 1,
		-S - 1
	]) {
		const p = q + d;
		if (p >= 0 && p < win.h.length) m = Math.max(m, win.h[p]);
	}
	return m;
}
const BW = /* @__PURE__ */ new Float32Array(2);
const CL = /* @__PURE__ */ new Float32Array(2);
/** A janela tem campo lavrado ou terreiro? (só então cada pixel olha o lote dele.) */
const FIELD_WINDOWS = /* @__PURE__ */ new WeakMap();
function hasFields(win) {
	let v = FIELD_WINDOWS.get(win);
	if (v === void 0) {
		v = win.state.includes(CellState.Field) || win.state.includes(CellState.Village);
		FIELD_WINDOWS.set(win, v);
	}
	return v;
}
function groundAt(H, win, ax, az, face, avg, out) {
	const hv = hash32(ax, az, 77 + face);
	const r0 = (hv & 255) / 256, r1 = (hv >>> 8 & 255) / 256 - .5, r2 = (hv >>> 16 & 255) / 256 - .5, r3 = (hv >>> 24) / 256;
	const land = H.land;
	if (land < 0) {
		const kind = H.kind, depth = -land;
		out.water = true;
		out.biome = Biome.ShallowOcean;
		const q = win.at(H.wx, H.wz);
		let list;
		if (win.ice[q] && kind === 0) list = SEA_ICE;
		else if (depth < 1.6) list = FOAM;
		else if (kind === 0 && depth > 3.4 && depth < 4.4 && h3(ax >> 1, az >> 1, 91) < .55) list = FOAM;
		else {
			const jit = r3 * 5 - 2.5;
			const shallow = kind === 0 ? 26 : 14;
			list = depth + jit < 7 ? WATER_SHORE : depth + jit < shallow || kind !== 0 ? WATER_SHALLOW : WATER_DEEP;
		}
		put(out, avg ? meanOf(list) : pick(list, r0, H.low));
		return;
	}
	out.water = false;
	if (H.L) {
		const B = H.L.bw, k = H.q * 2, kn = (H.q + H.L.n) * 2, tu = H.tu, tv = H.tv;
		BW[0] = (B[k] * (1 - tu) + B[k + 2] * tu) * (1 - tv) + (B[kn] * (1 - tu) + B[kn + 2] * tu) * tv;
		BW[1] = (B[k + 1] * (1 - tu) + B[k + 3] * tu) * (1 - tv) + (B[kn + 1] * (1 - tu) + B[kn + 3] * tu) * tv;
	} else win.biomeWarp(H.wx, H.wz, BW);
	const q = win.at(H.wx + BW[0] + r1 * .3, H.wz + BW[1] + r2 * .3);
	let biome = win.biome[q];
	if (win.state[q] === CellState.Impact) biome = aroundBiome(win, q, biome);
	else if (biome === Biome.Beach) biome = aroundBiome(win, q, biome, Biome.Beach);
	if (biome === Biome.ShallowOcean || biome === Biome.DeepOcean) biome = aroundBiome(win, q, Biome.Beach, Biome.Beach);
	if (win.ice[q] || (win.state[q] === CellState.Impact || win.state[q] === CellState.Ejecta) && win.temp[q] < 0) biome = Biome.Ice;
	out.biome = biome;
	let list = biomeTones(biome);
	const beachW = biome === Biome.Ice || biome === Biome.SnowyPeak ? 0 : biome === Biome.Swamp || biome === Biome.TropicalForest ? 6 : 14;
	if (H.sea < 13 && H.kind === 0 && biome !== Biome.Ice && coastTop(win, q) > RELIEF.cliffFrom) {
		const e = H.sea + vnoise(ax * .06, az * .06, 631 + face) * 1.5;
		if (e < 8.5) {
			list = CLIFF;
			out.biome = Biome.Mountain;
			put(out, avg ? meanOf(list) : CLIFF[Math.max(0, Math.min(3, Math.round(e * .38) - (vnoise(ax * .5, az * .12, 633) > .15 ? 1 : 0)))]);
			return;
		}
		if (e < 10) {
			list = CLIFF_TOP;
			out.biome = Biome.Mountain;
		}
	} else if (H.sea < beachW * (1 + .5 * vnoise(ax * .02, az * .02, 621 + face)) + r3 * 3 - 1.5) list = biome === Biome.Ice ? SNOW : BEACH;
	else if (H.kind === 2 && biome !== Biome.Ice && land < 9 + r3 * 3 + vnoise(ax * .04, az * .04, 613) * 8) list = land < 1.5 ? RIVER_MUD : RIVER_BANK;
	else if (land < 2.2 && H.kind !== 0 && biome !== Biome.Ice) list = biome === Biome.Swamp ? MUD : BEACH;
	const state = H.states ? stateAt(win, H.wx, H.wz, ax, az, face) : win.state[q];
	let st = stateTones(groundStateKind(state));
	if ((st === BURNED || st === ASH || !st && state !== CellState.Village && state !== CellState.Field && state !== CellState.Trench) && H.states) {
		const jx = vnoise(ax * .03, az * .03, 97 + face) * 1.4 + (h3(ax >> 1, az >> 1, 93) - .5) * .9;
		const jz = vnoise(ax * .03, az * .03, 99 + face) * 1.4 + (h3(ax >> 1, az >> 1, 95) - .5) * .9;
		const ok = groundStateKind(stateAt(win, H.wx + jx, H.wz + jz, ax, az, face));
		if (st && ok !== "burned" && ok !== "ash") st = stateTones(ok);
		else if (!st && (ok === "burned" || ok === "ash")) st = stateTones(ok);
	}
	if (st) {
		list = st;
		out.biome = NO_DECO;
		if (st === BURNED || st === ASH) {
			const v = vnoise(ax * .06, az * .06, 83 + face) + (h3(ax >> 1, az >> 1, 87) - .5) * .12;
			if (vnoise(ax * .3, az * .3, 85 + face) < -.62) list = CHAR;
			else if (v > .7) list = st === ASH ? BURNED : SCORCH_GREY;
			else if (st === BURNED && v > .05 && h3(ax >> 1, az >> 1, 91) < .7) list = SCORCH_OLIVE;
			if (state === CellState.Burning && h3(ax >> 1, az >> 1, 89) < .05) list = EMBER;
		}
	}
	if (state === CellState.Ruin) {
		const row = Math.floor(az / 11), rh = 8 + Math.floor(h3(row, 3, 701) * 6), v = az - row * 11;
		const bx = ax + h3(row, 1, 701) * 20, w = 12 + Math.floor(h3(row, 5, 701) * 10), col = Math.floor(bx / w), u = bx - col * w;
		const gone = h3(col, row, 703) < .3 || v >= rh, tall = h3(col, row, 705) < .35;
		const cut = u + v < 3 || w - u + (rh - v) < 4 + Math.floor(h3(col, row, 707) * 4);
		const tone = RUIN[Math.floor(h3(col, row, 709) * 4)];
		if (!gone && !cut) {
			list = u === 0 || v === 0 ? RUIN_JOINT : u === 1 || v === 1 ? RUIN_LIT : v === rh - 1 || u === w - 1 ? [RUIN[0]] : tall ? [tone, RUIN_LIT[0]] : [tone];
			out.biome = NO_DECO;
		} else if (h3(ax >> 1, az >> 1, 711) < .12) list = RUIN_JOINT;
	} else if (state === CellState.Blight) {
		list = vnoise(ax * .08, az * .08, 705) + (h3(ax >> 1, az >> 1, 707) - .5) * .3 > .25 ? BLIGHT_DARK : BLIGHT;
		out.biome = NO_DECO;
	} else if (state === CellState.Tracks) {
		const gx = Math.floor(ax / 40), gz = Math.floor(az / 40), cx = gx * 40 + 20 + (h3(gx, gz, 709) - .5) * 12, cz = gz * 40 + 20 + (h3(gx, gz, 711) - .5) * 12;
		const d = ((ax - cx) / 13) ** 2 + ((az - cz) / 8) ** 2;
		if (h3(gx, gz, 713) < .6 && d < 1) list = d < .6 ? TRACK : DIRT;
	}
	let tended = false;
	const own = hasFields(win) ? win.state[win.at(ax / 16, az / 16)] : 0;
	if (own === CellState.Field || state === CellState.Field) {
		if (own === CellState.Field) {
			const gx = Math.floor(ax / 64), gz = Math.floor(az / 32), u = ax - gx * 64, v = az - gz * 32;
			out.biome = NO_DECO;
			tended = true;
			if (u < 3 || v < 2) list = u < 2 || v < 1 ? PATH : TILLED;
			else list = (u + (h3(gx, gz, 731) < .5 ? 0 : 2)) % 4 === 0 ? WHEAT_DARK : r0 < .1 ? WHEAT_LIT : WHEAT;
		} else {
			list = biomeTones(biome);
			out.biome = biome;
		}
	}
	if (state === CellState.Village && own !== CellState.Village && own !== CellState.Field) {
		list = biomeTones(biome);
		out.biome = biome;
	}
	if (state === CellState.Road && own !== CellState.Field && own !== CellState.Village) {
		const rd = win.bspline(win.road, H.wx, H.wz) + vnoise(ax * .05, az * .05, 541) * .12;
		if (rd > .8) {
			list = PATH;
			out.biome = NO_DECO;
		} else if (rd > .74 && r0 < .6) {
			list = PATH_EDGE;
			out.biome = NO_DECO;
		}
	}
	if (own === CellState.Village) {
		const rd = win.bspline(win.road, ax / 16, az / 16) + vnoise(ax * .04, az * .04, 549) * .1;
		if (rd < .62) {
			list = biomeTones(biome);
			out.biome = biome;
		} else {
			list = rd < .7 || r0 < .1 ? PATH_EDGE : r0 > .97 ? biomeTones(biome) : PATH;
			out.biome = NO_DECO;
			tended = true;
		}
	}
	if (state === CellState.Crack) {
		win.crackLine(H.wx + vnoise(ax * .12, az * .12, 523) * .18, H.wz + vnoise(ax * .12, az * .12, 527) * .18, CL);
		const half = (.05 + .13 * CL[1]) * (.75 + .5 * vnoise(ax * .05, az * .05, 529));
		if (CL[0] < half) list = CRACK;
		else if (CL[0] < half + .1 && r0 > .45) list = DIRT;
		else {
			list = biomeTones(biome);
			out.biome = biome;
		}
	} else if (state === CellState.Slide) {
		const sl = win.bspline(win.slide, H.wx, H.wz) + vnoise(ax * .02, az * .02, 509) * .25 + vnoise(ax * .08, az * .08, 511) * .1;
		if (sl > .6 && r0 < .3) list = ROCKY;
		else if (sl > .75 && r0 < .55) list = DIRT;
		else {
			list = biomeTones(biome);
			out.biome = biome;
		}
	} else if (st === MUD) {
		const v = vnoise(ax * .03, az * .03, 507 + face) + r1 * .1;
		if (v > .45) list = WATER_SHORE;
		else if (v > .3) list = MUD_WET;
		else if (v < -.25) list = DIRT;
	} else if (!st && biome === Biome.Ice && land > 3) {
		const band = vnoise(ax * .004 + face * 17, az * .016, 515) + r1 * .05;
		if (Math.abs(vnoise(ax * .012 + face * 17, az * .003, 517) + .15 * vnoise(ax * .05, az * .05, 519)) < .03) list = CREVASSE;
		else if (band > .15) list = ICE_BLUE;
	} else if (!st && (biome === Biome.Swamp || biome === Biome.SnowyPeak)) {
		const v = vnoise(ax * .018 + face * 37, az * .018, 71 + biome) + vnoise(ax * .07, az * .07, 73) * .25 + r1 * .04;
		if (biome === Biome.Swamp && v > .36) list = v > .42 ? BOG : BOG_EDGE;
		else if (biome === Biome.SnowyPeak && vnoise(ax * .04 + face * 37, az * .04, 79) > .55) list = ROCKY;
	}
	let step = 0, snow = false;
	const Lr = H.L;
	if (Lr && !tended && (!st || state === CellState.Crack) && list !== BEACH && list !== RIVER_BANK && list !== RIVER_MUD && list !== MUD) {
		const q0 = H.q, n = Lr.n, tu = H.tu, tv = H.tv, dith = h3(ax >> 1, az >> 1, 97 + face);
		const rel = Lr.rel, crest = Lr.crest, hmA = Lr.hm, frA = Lr.fadeR, D = Lr.dunes;
		if (rel && crest && hmA && frA && bil(rel, q0, n, tu, tv) > .005) {
			step = shadeFromGrad(bil(Lr.gx, q0, n, tu, tv), bil(Lr.gz, q0, n, tu, tv), RELIEF.ridgeGain, dith);
			const iced = biome === Biome.Ice || biome === Biome.SnowyPeak, hm = bil(hmA, q0, n, tu, tv);
			if (hm + (bil(crest, q0, n, tu, tv) - 1) * 1800 + (dith - .5) * 80 + (iced ? 300 * bil(frA, q0, n, tu, tv) : 0) > RELIEF.snowLine && ridgeWeight(hm) > .55) {
				list = SNOW;
				snow = true;
			} else if (iced) {
				list = ROCKY;
				out.biome = Biome.Mountain;
			}
		} else if (D && biome === Biome.HotDesert) {
			const k = q0 * 3, kn = (q0 + n) * 3;
			const w = (D[k] * (1 - tu) + D[k + 3] * tu) * (1 - tv) + (D[kn] * (1 - tu) + D[kn + 3] * tu) * tv;
			const big = (D[k + 1] * (1 - tu) + D[k + 4] * tu) * (1 - tv) + (D[kn + 1] * (1 - tu) + D[kn + 4] * tu) * tv;
			const al = (D[k + 2] * (1 - tu) + D[k + 5] * tu) * (1 - tv) + (D[kn + 2] * (1 - tu) + D[kn + 5] * tu) * tv;
			if (Math.min(H.wx, H.wz, win.fine - H.wx, win.fine - H.wz) > 9) step = duneToneFrom(H.wx, H.wz, w, big, al, dith);
		}
	}
	put(out, avg ? meanOf(list) : pick(list, r0, H.low));
	if (step !== 0) {
		const k = step > 0 ? 1 + RELIEF.shadeLight : step === -1 ? 1 - RELIEF.shadeDark * .55 : 1 - RELIEF.shadeDark;
		out.r = Math.min(255, out.r * k * (snow && step < 0 ? .9 : 1));
		out.g = Math.min(255, out.g * k * (snow && step < 0 ? .94 : 1));
		out.b = Math.min(255, out.b * k);
	}
}
/** Bilinear na grade da treliça (ponto q0 e os vizinhos de baixo e da direita). */
function bil(a, q0, n, tu, tv) {
	return (a[q0] * (1 - tu) + a[q0 + 1] * tu) * (1 - tv) + (a[q0 + n] * (1 - tu) + a[q0 + n + 1] * tu) * tv;
}
function meanOf(list) {
	const key = list;
	let m = TONE_CACHE.get(key);
	if (!m) {
		m = [mean(list)];
		TONE_CACHE.set(key, m);
	}
	return m[0];
}
function put(o, c) {
	o.r = c[0];
	o.g = c[1];
	o.b = c[2];
}
/** Variação larga do tom (manchas suaves no chão, como no vídeo). */
function vlow(X, Z, face) {
	const ix = Math.floor(X * .5), iz = Math.floor(Z * .5), u = X * .5 - ix, v = Z * .5 - iz;
	const a = h3(ix, iz, 61 + face), b = h3(ix + 1, iz, 61 + face), c = h3(ix, iz + 1, 61 + face), e = h3(ix + 1, iz + 1, 61 + face);
	return (a + (b - a) * u) * (1 - v) + (c + (e - c) * u) * v - .5;
}
/** As plantas candidatas numa área (células finas da face), já com o estado do lugar. */
function plantsIn(win, L, face, X0, Z0, X1, Z1) {
	const out = [];
	const g0x = Math.floor(X0 / PLANT_STEP), g1x = Math.ceil(X1 / PLANT_STEP), g0z = Math.floor(Z0 / PLANT_STEP), g1z = Math.ceil(Z1 / PLANT_STEP);
	for (let gz = g0z; gz < g1z; gz++) for (let gx = g0x; gx < g1x; gx++) {
		if (h3(gx, gz, 401 + face) > .42) continue;
		const cx = (gx + .5) * PLANT_STEP, cz = (gz + .5) * PLANT_STEP;
		const wx = L.sample(L.wx, cx, cz), wz = L.sample(L.wz, cx, cz);
		win.biomeWarp(wx, wz, BW);
		const q = win.at(wx + BW[0], wz + BW[1]);
		const own = win.state[win.at(cx, cz)];
		if (own === CellState.Field || own === CellState.Village || own === CellState.Road || own === CellState.Trench) continue;
		const biome = win.biome[q];
		const dep = win.w.deposit[win.cell[q]];
		const p = pickPlant(face, gx, gz, biome, win.cover[q], win.state[q], win.temp[q], clusterNoise(face, cx, cz), dep !== 0 && depositType(dep) === Resource.Limestone);
		if (!p) continue;
		const land = L.sample(L.land, p.x, p.z), sea = L.sample(L.sea, p.x, p.z);
		const tree = TREES.has(p.kind);
		if (land < (FORMATIONS.has(p.kind) ? 12 : tree ? 7 : 3)) continue;
		if (sea < 10 && p.kind !== "palm" && biome !== Biome.Swamp) continue;
		if (win.ice[q] && p.kind !== "rock" && p.kind !== "boulder") continue;
		out.push(p);
	}
	return out;
}
function decorate(rgba, size, t, ox, oz, face, biomeOf) {
	const cell = 6, n = Math.ceil(512 / cell);
	const ax0 = Math.round(ox * 16), az0 = Math.round(oz * 16);
	for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
		const gx = Math.floor(ax0 / cell) + i, gz = Math.floor(az0 / cell) + j;
		const r = h3(gx, gz, 501 + face);
		if (r > .6) continue;
		const px = gx * cell + Math.floor(h3(gx, gz, 503) * cell) - ax0, py = gz * cell + Math.floor(h3(gx, gz, 507) * cell) - az0;
		const tx = Math.floor(px / t), ty = Math.floor(py / t);
		if (tx < 1 || ty < 1 || tx >= size - 3 || ty >= size - 3) continue;
		const biome = biomeOf[ty * size + tx];
		const dc = DECO[biome];
		if (!dc || biome === 255) continue;
		const set = (x, y, c) => {
			const X = Math.floor((px + x) / t), Y = Math.floor((py + y) / t);
			if (X < 0 || Y < 0 || X >= size || Y >= size || biomeOf[Y * size + X] !== biome) return;
			const o = (Y * size + X) * 4;
			rgba[o] = c[0];
			rgba[o + 1] = c[1];
			rgba[o + 2] = c[2];
		};
		const k = h3(gx, gz, 509);
		if (r < dc.tuft) {
			if (k < .4) {
				set(0, 0, dc.light);
				set(2, 0, dc.light);
				set(1, 1, dc.dark);
			} else if (k < .7) {
				set(0, 0, dc.light);
				set(1, 1, dc.dark);
				set(2, 1, dc.dark);
				set(3, 0, dc.light);
				set(1, 0, dc.dark);
			} else {
				set(1, 0, dc.light);
				set(0, 1, dc.dark);
				set(2, 1, dc.dark);
				set(1, 1, dc.dark);
			}
		} else if (r < dc.tuft + dc.flower && dc.flowers.length) {
			const c = dc.flowers[Math.floor(k * dc.flowers.length)];
			set(0, 0, c);
			set(0, 1, dc.dark);
			if (k > .5) {
				set(2, 1, c);
				set(2, 2, dc.dark);
			}
		} else if (r < dc.tuft + dc.flower + dc.pebble) {
			set(0, 0, PEBBLE[0]);
			set(1, 0, PEBBLE[1]);
			if (k > .5) {
				set(0, 1, PEBBLE[1]);
				set(1, 1, PEBBLE[2]);
			}
		}
	}
}
/** Um pedaço no nível pedido. */
/** As marcas de impacto que encostam no pedaço (mesma face), em células finas. */
function marksNear(w, face, ox, oz) {
	const m = w.marks, out = [];
	if (!m) return out;
	const n = w.n;
	for (let i = 0; i + 5 <= m.length; i += 5) {
		const c = m[i], f = Math.floor(c / (n * n));
		if (f !== face) continue;
		const rest = c - f * n * n, X = (rest % n + .5) * 4, Z = (n - 1 - Math.floor(rest / n) + .5) * 4;
		const [a] = craterHalf(m[i + 1]), reach = a * 2.4 / 16;
		if (X + reach < ox || X - reach > ox + 32 || Z + reach < oz || Z - reach > oz + 32) continue;
		out.push({
			face,
			X,
			Z,
			size: m[i + 1],
			seed: m[i + 2],
			wet: m[i + 3] === 1,
			snow: m[i + 4] === 1
		});
	}
	return out;
}
function paintChunk(w, hydro, face, cx, cz, level) {
	const t = LEVEL_TEXEL[level], size = 512 / t;
	const ox = cx * 32, oz = cz * 32;
	const win = new CellWindow(w, hydro, face, Math.floor(ox / 4) - MARGIN, Math.floor(oz / 4) - MARGIN, 22);
	const near = 8.5;
	win.rivers = win.rivers.filter((r) => Math.max(r.ax, r.bx) > ox - near && Math.min(r.ax, r.bx) < ox + 32 + near && Math.max(r.az, r.bz) > oz - near && Math.min(r.az, r.bz) < oz + 32 + near);
	const L = new Lattice(win, ox, oz, level === 2 ? .5 : LSTEP);
	const rgba = new Uint8Array(size * size * 4), biomeOf = new Uint8Array(size * size);
	const g = {
		r: 0,
		g: 0,
		b: 0,
		water: false,
		biome: 0
	};
	const avg = false;
	const H = {
		land: 0,
		sea: 0,
		wx: 0,
		wz: 0,
		low: 0,
		kind: 0,
		states: win.state.some((v) => groundStateKind(v) !== null),
		L,
		q: 0,
		tu: 0,
		tv: 0
	}, ln = L.n;
	for (let j = 0; j < size; j++) {
		const v = (oz + (j + .5) * t / 16 - L.Z0) / L.step, iv = Math.min(ln - 2, Math.floor(v)), tv = v - iv;
		for (let i = 0; i < size; i++) {
			const u = (ox + (i + .5) * t / 16 - L.X0) / L.step, iu = Math.min(ln - 2, Math.floor(u)), tu = u - iu;
			const q = iv * ln + iu, w00 = (1 - tu) * (1 - tv), w10 = tu * (1 - tv), w01 = (1 - tu) * tv, w11 = tu * tv;
			H.land = L.land[q] * w00 + L.land[q + 1] * w10 + L.land[q + ln] * w01 + L.land[q + ln + 1] * w11;
			H.sea = L.sea[q] * w00 + L.sea[q + 1] * w10 + L.sea[q + ln] * w01 + L.sea[q + ln + 1] * w11;
			H.wx = L.wx[q] * w00 + L.wx[q + 1] * w10 + L.wx[q + ln] * w01 + L.wx[q + ln + 1] * w11;
			H.wz = L.wz[q] * w00 + L.wz[q + 1] * w10 + L.wz[q + ln] * w01 + L.wz[q + ln + 1] * w11;
			H.low = L.low[q] * w00 + L.low[q + 1] * w10 + L.low[q + ln] * w01 + L.low[q + ln + 1] * w11;
			H.kind = L.kind[q + (tv < .5 ? 0 : ln) + (tu < .5 ? 0 : 1)];
			H.q = q;
			H.tu = tu;
			H.tv = tv;
			groundAt(H, win, Math.floor(ox * 16) + i * t, Math.floor(oz * 16) + j * t, face, avg, g);
			const o = (j * size + i) * 4;
			rgba[o] = g.r;
			rgba[o + 1] = g.g;
			rgba[o + 2] = g.b;
			rgba[o + 3] = 255;
			biomeOf[j * size + i] = g.water ? 255 : g.biome;
		}
	}
	if (t <= 2) decorate(rgba, size, t, ox, oz, face, biomeOf);
	const tex = (x, y) => {
		const i = Math.floor(x / t), j = Math.floor(y / t);
		return i < 0 || j < 0 || i >= size || j >= size ? -1 : j * size + i;
	};
	const setPx = (x, y, r, gg, b) => {
		const q = tex(x, y);
		if (q < 0 || biomeOf[q] === 255) return;
		rgba[q * 4] = r;
		rgba[q * 4 + 1] = gg;
		rgba[q * 4 + 2] = b;
	};
	const getPx = (x, y) => {
		const q = tex(x, y);
		return q < 0 || biomeOf[q] === 255 ? null : [
			rgba[q * 4],
			rgba[q * 4 + 1],
			rgba[q * 4 + 2]
		];
	};
	for (let j = 0; j < win.size; j++) for (let i = 0; i < win.size; i++) {
		const c = win.cell[j * win.size + i], code = w.deposit[c];
		if (!code || win.h[j * win.size + i] <= 0) continue;
		const X = (win.x0 + i) * 4 + 2, Z = (win.z0 + j) * 4 + 2;
		if (X < ox - 3 || Z < oz - 3 || X > ox + 32 + 3 || Z > oz + 32 + 3) continue;
		paintDeposit(code, (X - ox) * 16, (Z - oz) * 16, c, setPx, getPx);
	}
	const marks = marksNear(w, face, ox, oz);
	const B = plantBank();
	const list = plantsIn(win, L, face, ox, oz, ox + 32, oz + 32);
	const big = [], small = [], fire = [];
	for (const p of list) {
		if (p.x < ox || p.x >= ox + 32 || p.z < oz || p.z >= oz + 32) continue;
		if (marks.length && inCrater(marks, 16, p.x, p.z)) continue;
		if (win.state[win.at(Math.floor(p.x), Math.floor(p.z))] === CellState.Crack) {
			win.crackLine(p.x, p.z, CL);
			if (CL[0] < .45) continue;
		}
		const id = plantIndex(p.kind, p.state, p.variant);
		if (win.state[win.at(Math.floor(p.x), Math.floor(p.z))] === CellState.Burning) {
			const art = B.art[id], b = art.bounds(), tall = art.ay - b.y0, wide = TREES.has(p.kind);
			for (let k = 0; k < (wide ? 3 : 1); k++) fire.push(p.x + (h3(id, k, 3) - .5) * (b.x1 - b.x0) / 16 * .6, p.z + .01, tall * (.25 + .3 * k + h3(id, k, 4) * .15), wide ? 1 : 0);
		}
		(B.shadow[id] ? big : small).push(Math.round((p.x - ox) * 16), Math.round((p.z - oz) * 16), id);
	}
	const plants = new Float32Array(big.length + small.length + 1);
	plants[0] = big.length / 3;
	plants.set(big, 1);
	plants.set(small, 1 + big.length);
	const G = 33, mask = /* @__PURE__ */ new Uint8Array(1089);
	for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
		const X = ox + i, Z = oz + j, land = L.sample(L.land, X, Z);
		const st = win.state[win.at(X, Z)];
		if (st === CellState.Surge || st === CellState.Flooded || st === CellState.Wave) mask[j * G + i] = 3;
		else if (land < -4 && L.nearestKind(X, Z) === 0) mask[j * G + i] = 2;
		else if (land < -1) mask[j * G + i] = 4;
		else if (land < 2) mask[j * G + i] = 1;
		else if (st === CellState.Village || st === CellState.Field || st === CellState.Trench) mask[j * G + i] = 1;
	}
	const flames = fire;
	for (let j = 0; j < win.size; j++) for (let i = 0; i < win.size; i++) {
		if (win.state[j * win.size + i] !== CellState.Burning) continue;
		const c = win.cell[j * win.size + i], X = (win.x0 + i) * 4, Z = (win.z0 + j) * 4;
		for (let k = 0; k < 4; k++) {
			const x = X + .4 + h3(c, k, 1) * 3.2, z = Z + .4 + h3(c, k, 2) * 3.2;
			if (x >= ox && z >= oz && x < ox + 32 && z < oz + 32) flames.push(x, z, 0, 0);
		}
	}
	for (let j = 0; j < win.size; j++) for (let i = 0; i < win.size; i++) {
		if (win.state[j * win.size + i] !== CellState.Burned) continue;
		const c = win.cell[j * win.size + i], x = (win.x0 + i) * 4 + .5 + h3(c, 5, 1) * 3, z = (win.z0 + j) * 4 + .5 + h3(c, 5, 2) * 3;
		if (x >= ox && z >= oz && x < ox + 32 && z < oz + 32) flames.push(x, z, 0, 2);
	}
	for (let j = 0; j < win.size; j++) for (let i = 0; i < win.size; i++) {
		if (win.state[j * win.size + i] !== CellState.Crack) continue;
		const c = win.cell[j * win.size + i], X = (win.x0 + i) * 4, Z = (win.z0 + j) * 4;
		for (let k = 0; k < 2; k++) {
			const x = X + 1 + h3(c, k, 8) * 2, z = Z + 1 + h3(c, k, 9) * 2;
			if (x >= ox && z >= oz && x < ox + 32 && z < oz + 32) flames.push(x, z, 0, 4);
		}
	}
	for (let j = 0; j < win.size; j++) for (let i = 0; i < win.size; i++) {
		if (win.state[j * win.size + i] !== CellState.Wave) continue;
		if (j + 1 < win.size && win.state[(j + 1) * win.size + i] === CellState.Wave) continue;
		const X = (win.x0 + i) * 4, Z = (win.z0 + j) * 4;
		const wave = (a, b) => a >= 0 && b >= 0 && a < win.size && b < win.size && win.state[b * win.size + a] === CellState.Wave;
		const leftEnd = !wave(i - 1, j) && !wave(i - 1, j - 1) && !wave(i - 1, j + 1), rightEnd = !wave(i + 1, j) && !wave(i + 1, j - 1) && !wave(i + 1, j + 1);
		for (let k = 0; k < 8; k++) {
			const x = X - 1 + (k + .5) * (6 / 8), z = Z + 2, end = k === 0 && leftEnd ? 1 : k === 7 && rightEnd ? 2 : 0;
			if (end && k === 7) {
				if (x >= ox && z >= oz && x < ox + 32 && z < oz + 32) flames.push(x + .9, z, 2, 3);
				continue;
			}
			if (end && k === 0) {
				if (x >= ox && z >= oz && x < ox + 32 && z < oz + 32) flames.push(x - .9, z, 1, 3);
				continue;
			}
			if (x >= ox && z >= oz && x < ox + 32 && z < oz + 32) flames.push(x, z, 0, 3);
		}
	}
	return {
		level,
		size,
		rgba,
		plants,
		mask,
		flames: new Float32Array(flames)
	};
}
//#endregion
//#region scripts/sprites/chao.ts
const args = process.argv.slice(2);
const out = args[0] ?? "chao.png";
const name = args.find((a, i) => i > 0 && !a.startsWith("--")) ?? "TemperateForest";
const withPlants = !args.includes("--sem-plantas");
const biome = Biome[name];
if (biome === void 0) throw new Error(`bioma desconhecido: ${name} (use um de ${Object.keys(Biome).join(", ")})`);
const n = 32;
const cells = 6144;
const world = {
	n,
	height: new Int16Array(cells).fill(300),
	rgba: new Uint8Array(cells * 4),
	cover: new Uint8Array(cells).fill(160),
	state: new Uint8Array(cells),
	deposit: new Uint8Array(cells),
	ice: new Uint8Array(cells),
	temp: new Int8Array(cells).fill(biome === Biome.Ice || biome === Biome.SnowyPeak || biome === Biome.Tundra ? -10 : 15),
	volcano: new Uint8Array(cells)
};
for (let c = 0; c < cells; c++) world.rgba[c * 4 + 3] = 240 | biome;
const mid = Math.floor(2);
const chunk = paintChunk(world, null, 0, mid, mid, 0);
const S = chunk.size;
const px = chunk.rgba;
if (withPlants) {
	const bank = plantBank(), list = chunk.plants;
	list[0];
	const items = [];
	for (let i = 1; i + 2 < list.length; i += 3) items.push([
		list[i],
		list[i + 1],
		list[i + 2]
	]);
	items.sort((a, b) => a[1] - b[1]);
	for (const [x, y, idx] of items) {
		const s = bank.shadow[idx];
		if (s) {
			const sh = shadowArt(s, Math.floor(x * 7 + y));
			for (let j = 0; j < sh.h; j++) for (let i = 0; i < sh.w; i++) {
				if (sh.d[(j * sh.w + i) * 4 + 3] < 128) continue;
				const X = Math.round(x) - sh.ax + i, Y = Math.round(y) - sh.ay + j;
				if (X < 0 || Y < 0 || X >= S || Y >= S) continue;
				const o = (Y * S + X) * 4;
				for (let k = 0; k < 3; k++) px[o + k] = Math.round(px[o + k] * SHADOW_MUL[k]);
			}
		}
		const art = bank.art[idx];
		if (!art) continue;
		for (let j = 0; j < art.h; j++) for (let i = 0; i < art.w; i++) {
			const a = (j * art.w + i) * 4;
			if (art.d[a + 3] < 128) continue;
			const X = Math.round(x) - art.ax + i, Y = Math.round(y) - art.ay + j;
			if (X < 0 || Y < 0 || X >= S || Y >= S) continue;
			const o = (Y * S + X) * 4;
			px[o] = art.d[a];
			px[o + 1] = art.d[a + 1];
			px[o + 2] = art.d[a + 2];
			px[o + 3] = 255;
		}
	}
}
for (let i = 3; i < px.length; i += 4) px[i] = 255;
const crcTable = (/* @__PURE__ */ new Uint32Array(256)).map((_, k) => {
	let c = k;
	for (let b = 0; b < 8; b++) c = c & 1 ? 3988292384 ^ c >>> 1 : c >>> 1;
	return c >>> 0;
});
const crc = (b) => {
	let c = 4294967295;
	for (const v of b) c = crcTable[(c ^ v) & 255] ^ c >>> 8;
	return (c ^ 4294967295) >>> 0;
};
function png(w, h, rgba) {
	const raw = Buffer.alloc((w * 4 + 1) * h);
	for (let y = 0; y < h; y++) {
		raw[y * (w * 4 + 1)] = 0;
		Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1);
	}
	const part = (type, data) => {
		const len = Buffer.alloc(4);
		len.writeUInt32BE(data.length);
		const td = Buffer.concat([Buffer.from(type), data]);
		const c = Buffer.alloc(4);
		c.writeUInt32BE(crc(td));
		return Buffer.concat([
			len,
			td,
			c
		]);
	};
	const ihdr = Buffer.alloc(13);
	ihdr.writeUInt32BE(w, 0);
	ihdr.writeUInt32BE(h, 4);
	ihdr[8] = 8;
	ihdr[9] = 6;
	return Buffer.concat([
		Buffer.from([
			137,
			80,
			78,
			71,
			13,
			10,
			26,
			10
		]),
		part("IHDR", ihdr),
		part("IDAT", deflateSync(raw)),
		part("IEND", Buffer.alloc(0))
	]);
}
writeFileSync(out, png(S, S, px));
console.log(out, `${S}x${S}`, name, withPlants ? "com plantas" : "sem plantas");
//#endregion
export {};
