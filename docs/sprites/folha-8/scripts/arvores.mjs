import { writeFileSync } from "node:fs";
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
2 ** ([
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
].length - 1 + 1) - 2 >>> 0;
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
computeLinks();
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
Biome.Savanna, Biome.Grassland, Biome.TemperateForest, Biome.TropicalForest, Biome.Taiga, Biome.Tundra, Biome.Steppe, Biome.HotDesert, Biome.ColdDesert, Biome.Swamp, Biome.Mountain, Biome.Beach, Biome.SnowyPeak;
Biome.HotDesert, Biome.ColdDesert, Biome.Steppe, Biome.Savanna;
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
Resource.Iron, Resource.Bauxite, Resource.Coal, Resource.Salt, Resource.Sulfur, Resource.Nitrates, Resource.Potash, Resource.Gold, Resource.Silver, Resource.RareEarths, Resource.Lithium, Resource.Uranium, Resource.Limestone;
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
tones("#0e2d5d", "#0d2b5a", "#102f60");
tones("#16396e", "#15376b", "#183c72");
tones("#22507f", "#214d7c", "#245383");
tones("#8fcfdc", "#a6dbe4");
tones("#c9dfe8", "#d3e7ee", "#c4dbe5");
tones("#585042", "#51493c", "#5f5647");
tones("#6d6a62", "#66635c", "#747169");
tones("#4c4229", "#544a2f", "#463d26");
tones("#f08a2a", "#f6b13c", "#e0601e");
tones("#3a3634", "#34302e", "#403b38");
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
PLANT_KINDS.length * PLANT_STATES.length * 3;
let bank = null;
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
hex("#6a5a3e"), hex("#615237"), hex("#706043");
hex("#5d6259"), hex("#767b70"), hex("#868b7f"), hex("#9da293");
hex("#3a3d38");
hex("#aeb3a4");
hex("#d8b448"), hex("#e2c25a"), hex("#c9a23c");
hex("#a8822c"), hex("#b8922f");
hex("#f0d878");
hex("#7a5a36"), hex("#6c4e2e");
hex("#b49a6a"), hex("#a88e60"), hex("#bea676");
hex("#9a8a5a"), hex("#8e8a52");
hex("#9a9b98"), hex("#8e908d"), hex("#a5a6a2");
hex("#7c7e7c"), hex("#737573");
hex("#4f4535"), hex("#463d2f");
hex("#b3cadb"), hex("#a8c1d4"), hex("#bcd1e0");
hex("#55779a"), hex("#4a6c8f");
hex("#4f4430"), hex("#554a35");
hex("#231c15"), hex("#2b231a"), hex("#1d1712");
hex("#5d7a3c"), hex("#567236"), hex("#648243");
hex("#6b6a45"), hex("#625f3e");
hex("#2f2a24"), hex("#29251f"), hex("#35302a");
hex("#5c5a3a"), hex("#655a3c"), hex("#575234");
hex("#5e5a50"), hex("#57534a");
hex("#c2401c"), hex("#e0662a"), hex("#a8341a");
hex("#3e6259"), hex("#436858"), hex("#3a5c52");
hex("#4c5a3c"), hex("#526040"), hex("#475537");
GROUND[Biome.Mountain];
hex("#4c463f"), hex("#605850"), hex("#7a7065"), hex("#958a7c");
hex("#b0a592"), hex("#a39885");
GROUND[Biome.Beach];
GROUND[Biome.Ice];
const d = (tuft, flower, pebble, light, dark, flowers = []) => ({
	tuft,
	flower,
	pebble,
	light: hex(light),
	dark: hex(dark),
	flowers: flowers.map(hex)
});
Biome.Savanna, d(.42, .008, .004, "#d2d08c", "#93975c", [
	"#e8c23c",
	"#d8703a",
	"#f0eee0"
]), Biome.Grassland, d(.45, .05, .015, "#86a35d", "#4f673d", [
	"#e8d24a",
	"#f2f0e6",
	"#c95a8a",
	"#d8703a"
]), Biome.TemperateForest, d(.35, .02, .02, "#71905a", "#455d3b", [
	"#e8d24a",
	"#f2f0e6",
	"#b8322c"
]), Biome.TropicalForest, d(.35, .015, .008, "#5a7848", "#364b2e", ["#d4483a", "#e8c23c"]), Biome.Taiga, d(.25, .006, .03, "#647c57", "#3c5238", ["#f2f0e6"]), Biome.Tundra, d(.3, .012, .04, "#a1a888", "#71775f", ["#e8d24a", "#c9a0d8"]), Biome.Steppe, d(.4, .008, .02, "#bdb97e", "#878355", ["#e8c23c"]), Biome.HotDesert, d(.012, 0, .02, "#c8b27c", "#a69064"), Biome.ColdDesert, d(.02, 0, .03, "#c4b8a0", "#8f846f"), Biome.Swamp, d(.4, .01, .008, "#64774f", "#3b4934", ["#f2f0e6"]), Biome.Mountain, d(.05, .002, .06, "#9d9586", "#6b6458"), Biome.Beach, d(.004, 0, .02, "#e9d49a", "#bea773"), Biome.SnowyPeak, d(0, 0, .012, "#d4dee2", "#b8c4ca"), Biome.Ice, d(0, 0, .006, "#d4dee2", "#b8c4ca");
hex("#a29f97"), hex("#86837c"), hex("#6d6a64");
//#endregion
//#region ../../../../../tmp/claude-1000/s/514145780211/scratchpad/f8/arvores.ts
const b = plantBank();
const out = [];
let i = 0;
for (const k of PLANT_KINDS) for (const s of PLANT_STATES) for (let v = 0; v < 3; v++) {
	const a = b.art[i++];
	if (s !== "adult") continue;
	out.push({
		k,
		v,
		w: a.w,
		h: a.h,
		ax: a.ax,
		ay: a.ay,
		d: Array.from(a.d),
		sh: b.shadow[i - 1]
	});
}
writeFileSync(process.argv[2], JSON.stringify(out));
//#endregion
export {};
