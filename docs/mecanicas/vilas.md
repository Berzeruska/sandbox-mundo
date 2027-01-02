# Vila organizada: estradas, praça e casas no lugar certo

**Situação:** 1ª versão do mecanicista (2027-01-01); atualizada em 2027-01-02 (duas aldeias e duas cidades; regra maior em `feudo.md`). **Base decidida:** `docs/decisoes.md`, 2027-01-01, "Respostas ao 2º parecer", item Vilas.
O que está marcado **[proposta]** é sugestão do orientador ou minha; o resto é decisão do usuário. **As "4 vilas" viraram duas aldeias e duas
cidades** (decidido em 2027-01-01; referência `docs/sprites/feudo/cidade-mapa.png`); **o usuário escolhe antes de o bloco 2 começar** (decidido).
Esta regra é o degrau "aldeia" de `feudo.md` (como nasce, cresce e se monta qualquer lugar). Código: **bloco 2, tarefa 2.0b** de `docs/fatia-especificacao.md`.

## 1. O que é
A regra que diz **onde ficam as estradas, a praça, as casas, a paliçada e as roças** de uma vila. Substitui os **7 lugares fixos** de
`src/pixel/villages.ts` (`HUT_SLOTS`, casas em volta da fogueira), que **saem** (decidido).

## 2. Para que serve no jogo
A vila tem de parecer lugar onde gente vive e se organiza: entra-se pelo portão, a estrada leva à praça, cada casa tem o seu caminho até a porta.
De perto, isso dá o "palco" da rotina (ir ao campo, à praça, voltar para casa) e da guerra (a linha que chega pela estrada, a paliçada).
De longe, a forma da vila já diz se ela é grande, velha ou nova.

## 3. Como funciona

### 3.1 Onde pode haver vila (decidido)
- **Vila, casa, cidade e qualquer organização humana só em solo firme, plataforma ou barco.** [proposta] **Nesta fatia, só solo firme.**
- Toda peça (casa, praça, estrada, paliçada, roça) pergunta à **regra da água** (`agua.md` 3.2) se pode ficar ali, com a caixa inteira.

### 3.2 A forma (decidido: estradas; casas bem posicionadas em relação a elas)
[proposta] do orientador, a regra que o artista segue para montar as duas aldeias (as duas cidades seguem `feudo.md` 3.3):
1. **Estrada de terra** que entra pelo **portão** e se abre numa **praça**. A rua pode ser **curva** (segue o terreno).
2. **Caminhos** curtos da estrada até a **porta** de cada casa.
3. **Casas viradas para a estrada**, **sem encostar** umas nas outras.
4. **Paliçada** que acompanha a forma da vila (não um retângulo fixo).
5. **Roças do lado de fora** da paliçada.

### 3.3 Limites que a imagem impõe (o que já existe aprovado)
- A casa medieval tem 8 vistas, mas a fatia usa só as **retas**: frente (2ª), costas (5ª) e lado (7ª) (decisão de 2026-12-31). **Numa rua curva,
  cada casa usa a vista reta mais perto da direção da estrada**; a porta fica do lado da estrada. O lado esquerdo e o direito saem da mesma vista
  7 espelhada ([proposta]; se o espelho mudar algo que o usuário não queira, vira pergunta).
- O **interior de frente é mais largo** que a casa (Q9): o vão entre duas casas conta o **interior**, não o térreo, para a casa aberta não
  invadir a vizinha.

### 3.4 Medidas ([proposta] minha, em pixel do chão; o artista confere nas duas aldeias; as medidas de cidade estão em `feudo.md` 3.2)
| O quê | Valor | Por quê |
|---|---|---|
| Casa (caixa de chão, de frente) | ~44 px de largura (o interior; notas do artista) | a maior das duas larguras (casa aberta) |
| Estrada principal | 12–16 px | ~1 pessoa de altura (15 px do chão); passam duas lado a lado |
| Caminho até a porta | 6 px | uma pessoa |
| Vão mínimo entre casas | 8 px (entre as caixas do interior) | não encostam, nem abertas |
| Recuo da casa até a beira da estrada | 4–10 px | sobra para o caminho |
| Praça | ~80–120 px de lado | cabe a fogueira, o poço e a conversa da rotina |
| Paliçada | 10–20 px além da última casa | acompanha a forma |
| Roças | fora da paliçada, do lado do rio ou da lavoura | liga com `pessoas.md` 3 |

**Conta do tamanho (Vau, ~30 casas, `cenario-ultima-aldeia.md` 2):** cada lote ~52 × 60 px (casa + vãos) ≈ 3.100 px²; 30 lotes ≈ 94.000 px²;
com estrada, caminhos e praça, **~150.000 px² ≈ 390 × 390 px do chão**. Na distância "aldeia na tela" com `s = 2` são ~780 px de tela: **a vila
inteira cabe numa tela de 1920 × 1080**. No zoom máximo (`s = 8`) só umas 4 casas cabem de largura.

### 3.5 Como a vila cresce
- [proposta] A vila nasce com o portão, a estrada até a praça e as primeiras casas em volta da praça; as casas novas vão **ao longo da estrada**,
  do portão para fora; quando a estrada enche, sai uma **rua nova** da praça. A paliçada se refaz ao redor.
- **Determinismo** (regra 4): a forma sai da semente do mundo e do número da vila; mesma semente = mesma vila.
- O lugar de cada casa fica **guardado** (não recalculado a cada quadro): a casa nunca pula de lugar quando a vila cresce.

## 4. Com o que se liga
- **Água** (`agua.md`): toda peça pergunta; água que cobre uma casa a faz perder-se.
- **Pessoas** (`pessoas.md` 3 e 4): número de casas pela gente; rotina anda pela estrada e pelos caminhos; roça fora.
- **Interiores** (`interiores.md`): a porta da casa dá para o caminho.
- **Guerra** (`guerra.md`): a batalha chega pela estrada e pela paliçada (o desenho; a conta não muda na fatia).
- **Cenário** (`cenario-ultima-aldeia.md`): Vau ~30 casas; Alto, 4 aldeias.

## 5. Duas aldeias e duas cidades do artista (decidido: eram "4 vilas"; o usuário escolhe antes do bloco 2)
- Montadas com a casa medieval aprovada, a estrada e a paliçada como desenho de chão ([proposta]: estrada = terra batida pintada no chão do jogo,
  sem sprite novo; **paliçada e o portão de madeira dela não têm base** (o portão de **pedra**, 56 × 56, está aprovado e serve às cidades):
  o artista não inventa, põe na lista de `docs/lista-sprites.md` e, na folha,
  marca a paliçada só como linha de posição).
- [proposta] As quatro variam na forma para o usuário ver as diferenças. **Aldeias** (~30 casas, tamanho de Vau, e também numa versão pequena
  de ~8 casas): (1) rua reta até a praça; (2) rua curva seguindo o rio. **Cidades** [mec, `feudo.md` 3.3]: (3) feudo pequeno como a referência
  (~30–40 casas, castelo no morro, muro em trechos retos, campos em três faixas); (4) cidade maior (~150 casas) com duas ruas em "Y" a partir
  do portão, praça de mercado e arrabalde fora do muro. As cidades usam só peças aprovadas (casa, portão de pedra, castelo) e marcam como
  **lugar reservado** o que não tem base (templo, oficinas, muralha). Para que servem na fatia: pergunta F5 de `feudo.md`.
- Folha única, numerada, no zoom da aldeia (`s = 2`) e no máximo, sobre o chão do jogo; passa pelo crítico antes.

## 6. O que pode dar errado
| Problema | Defesa |
|---|---|
| Casa sobre a água | a regra da água com a caixa inteira (teste da 2.0a) |
| Casas encostando quando abertas | vão contado pelo interior; teste: nenhuma caixa de interior encosta noutra |
| Vila em grade (cara de cidade moderna) | a rua pode curvar e as casas seguem a estrada; "cidades com ruas em grade" ficam fora da fatia (seção 1 da fatia) |
| Casa pula de lugar ao crescer | lugar guardado |
| Vila grande não cabe no chão firme | cresce só onde "pode construir"; se não há, a vila para de crescer e a gente a mais vai para outra aldeia ([proposta]) |

## 7. Sprites
Aprovada: casa medieval (8 vistas; usadas as retas). **Sem base:** paliçada e o portão de madeira dela, poço, celeiro, estrada desenhada (se o usuário quiser sprite e não
chão pintado) → lista do artista (`docs/lista-sprites.md`); o usuário e o orientador fazem. Lista completa, com as de cidade: `feudo.md` 7.

## 8. Contradições
- `src/pixel/villages.ts` (lugares fixos em volta da fogueira, cabanas de palha e tendas, paliçada retangular `RX`, `RZ`) × a vila organizada:
  **substituição no bloco 2.**
- "Cidades com ruas em grade" estão fora da fatia: a vila da fatia é de estrada e praça, não grade.
