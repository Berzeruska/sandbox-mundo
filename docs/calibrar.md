# Calibrar: os números que mudam o jogo

Cada linha diz **o que o número muda**, **onde ele está** e a **faixa segura** (fora dela o jogo funciona, mas o efeito fica estranho
ou some). Os arquivos têm comentário ao lado de cada número. Mudou um número? Rode `npm run check`. Os testes conferem a regra, e não o
valor, então quase sempre continuam passando.

## Visual da vista de perto (`src/data/visual.ts`)

| Número | Muda o quê | Faixa segura |
|---|---|---|
| `CRATER_ART.halfWidth` | meia largura da cratera por tamanho (pixels de arte) | crescente, 10–70 |
| `CRATER_ART.aspect` | quanto a cratera achata na vista inclinada | 0,5–0,8 |
| `CRATER_ART.wetYears` | anos em que a cratera nova fica com água no fundo | 0–10 |
| `CRATER_ART.turnedBand` | largura da faixa de terra revirada em volta | 2–8 |
| `FX_TUNING.impact.smokeLayers` | camadas de fumaça da explosão | 30–90 |
| `FX_TUNING.impact.smokeSeconds` | quanto a fumaça dura (s) | 20–60 |
| `FX_TUNING.impact.smokeSpread` | até onde a fumaça se espalha (px de arte) | 80–220 |
| `FX_TUNING.impact.jets` | jatos de terra que sobem no impacto | 6–20 |
| `RELIEF.ridgeFrom` / `ridgeFull` | altura (m) em que a serra começa e em que está inteira | 400–1500 / 1200–2600 |
| `RELIEF.ridgeWaves` | tamanho das cristas (células finas por onda) | [18–60, 8–24, 4–10] |
| `RELIEF.ridgeGain` | quanto a inclinação vira sombra na serra | 1–5 |
| `RELIEF.snowLine` | altura (m) em que a crista fica branca | 2200–3600 |
| `RELIEF.shadeDark` / `shadeLight` | força da sombra e da luz do relevo | 0,1–0,35 |
| `RELIEF.duneWave` | tamanho das dunas (células finas por onda; a família grande é 1,8×) | 7–20 |
| `RELIEF.duneCover` | quanto do deserto quente tem campo de dunas | 0,3–0,9 |

## Simulação que já existe (marcos 1 a 3)

| Número | Muda o quê | Onde | Faixa segura |
|---|---|---|---|
| `TUNE.need` | quanto de comida um bicho precisa para manter a população | `src/world/ecology.ts` | 1,2–2 |
| `TUNE.feast` | quanto a fartura acelera o crescimento | `src/world/ecology.ts` | 1–1,6 |
| `TUNE.starve` | quão rápido a fome mata | `src/world/ecology.ts` | 3–10 |
| `TUNE.refuge` | fração da presa que o caçador nunca alcança (evita extinção por caça) | `src/world/ecology.ts` | 0,05–0,25 |
| `growth`, `density` de cada espécie | crescimento por ano e lotação por bloco | `src/world/species.ts` | ±50% do valor atual |
| `GIANT_WINTER` | frio (°C) e anos do inverno de impacto do meteoro gigante | `src/world/disasters/meteor.ts` | 1–6 °C, 10–60 anos |
| `GLACIAL_AMPLITUDE`, `GLACIAL_PERIOD_TICKS` | tamanho e período do ciclo glacial | `src/world/climate.ts` | 4–12 °C; ≥ 60.000 passos |
| `SEA_RISE_PER_DEGREE`, `SEA_DROP_PER_DEGREE` | quanto o mar sobe ou desce por grau | `src/world/climate.ts` | 3–20 m |
| `TEMP_VARIATION`, `RAIN_VARIATION` | quanto o clima varia de ano a ano | `src/world/climate.ts` | 1–5 °C; 0,2–0,7 |
