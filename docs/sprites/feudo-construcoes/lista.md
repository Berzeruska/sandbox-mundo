# Construções do feudo — lista (artista, fila item 7)

Gerado por `python3 scripts/sprites/feudo_construcoes.py`. Nada disto está aprovado nem entrou em `assets/`.

## Folha 1 — interior do castelo (variação do castelo aprovado 64 × 64)
| Peça | Arquivo | Estado |
|---|---|---|
| Salão (térreo): lareira, mesa comprida com bancos, tapete, trono no eixo da porta | `castelo-interior/salao-vista-2.png` | **não consegui** no nível da base |
| Guarnição (alojamento): 3 camas, suporte de armas, mesa | `castelo-interior/guarnicao-vista-2.png` | **não consegui** no nível da base |

- Feito como o interior da casa: mesma tela 64 × 64, mesma última linha (60) e a porta na coluna da porta do castelo; o muro baixo
  da frente é recortado do próprio castelo (linhas 52–59). Pedra nas cores do castelo; madeira, lareira, camas e mesa recortadas do
  interior aprovado da casa.
- Por que não passa: fica plano (sem a profundidade e a luz do interior da casa), a planta é uma caixa e não segue as torres redondas,
  e a lareira recortada traz um pedaço da parede da casa. Só a vista 2; as outras 7 não foram feitas.
- Sugestão: o usuário gera pelo "New state" do PixelLab a partir do castelo aprovado, um por andar (salão, guarnição e, se quiser,
  os 4 andares e o terraço de 2027-01-01), como foi feito com a casa. Depois o artista alinha a base, como fez na casa.
- Portão: não ganhou interior (é passagem, não tem cômodo).

## Folha 2 — precisa de base (o usuário gera; o artista não inventa)
Medidas em pixel do chão (feudo.md 3.2). A caixa de chão é a largura × 50% da altura. Referência: o PNG do kit (`docs/sprites/feudo/`, rascunho).

| # | Peça | Kit | Medida pedida | Vistas | Interior |
|---|---|---|---|---|---|
| 1 | Templo (igreja; e as outras fés reais) | `igreja.png` | 135 × 128 | 8 | bancos, altar, vitrais, pia, escada do sino |
| 2 | Taverna | `taverna.png` | 61 × 69 | 8 | balcão, barris, mesas, lareira, quartos em cima |
| 3 | Ferraria | `ferraria.png` | 45 × 58 | 8 | forja, bigorna, fole, tina |
| 4 | Sobrado (loja embaixo, família em cima) | `sobrado-telha.png` (e tábua, ardósia) | 45 × 69 | 8 | loja e casa |
| 5 | Moinho d'água com roda | `moinho-dagua.png` | 61 × 58 + roda (4 quadros) | 8 | mó, sacos, engrenagem |
| 6 | Curtume | `curtume.png` | 61 × 58 | 8 | — |
| 7 | Celeiro | `celeiro.png` | 77 × 53 | 8 | feno, sacos do tributo |
| 8 | Poço | `poco.png` | 15 × 19 | 1 | — |
| 9 | Paliçada: trecho, canto, portão de madeira | sem kit | trecho ~20 × 24; portão com vão ≥ 16 × 26 | reto, lado, canto (+ diagonal) | — |
| 10 | Muralha: trecho, lado, torre, diagonal | `muro-trecho`, `muro-lado`, `torre-muralha` | 20 × 29; 12 × 28; 19 × 48 | + diagonal e canto de 45° | — |
| 11 | Miúdos de mercado | `banca`, `barril`, `caixa`, `carroca` | 20 × 18; 8 × 10; 9 × 9; 28 × 17 | 1–4 | — |
| 12 | Ponte de madeira | sem kit | [proposta do artista] a largura da rua + 2; o comprimento do rio + 8 | frente e lado | — |

A lista de interiores por peça junta a decisão de 2027-01-01 (igreja) e a proposta de `decisoes.md` (sobrado, taverna, ferraria). O resto é
sugestão e o usuário decide. Não há quartel: a guarnição mora no castelo.
