# Mecânica: Salvar e carregar

**Situação:** proposta do mecanicista (2026-12-31, etapa (c) parte 2). **Aguardando aprovação do usuário.**
**Decidido** (entrada "fatia jogável"): vários mundos com **nome, data e miniatura**; **salvamento automático**; **exportar e importar
arquivo**; o mundo carregado **continua igual** ao que seria sem salvar (teste automático); arquivo com **número de versão**.
O resto é proposta; o que é só técnico está marcado "técnico" (regra 9: o programador decide e registra).

## 1. Para que serve
Jogar por dias no mesmo mundo, guardar "antes de provocar a guerra" e voltar, mandar um mundo para alguém. A confiança de que o mundo
**é o mesmo** depois de carregar é o que faz a Crônica e o "por quê?" valerem.

## 2. O que se guarda (técnico, proposta)
**Tudo o que a simulação tem, nada do desenho.** Um "retrato" completo no passo em que se salva:
- cabeçalho: **versão do formato** (número inteiro, começa em 1), versão do jogo (commit), nome, data real, ano e mês do mundo e o **tempo dentro do mês** (segundo do mês, 0 a 2.591.999, mais a fração do relógio; tempo novo de 2027-01-01, bloco 0.5), semente,
  tipo de mundo, velocidade, era-teto;
- planeta (placas, relevo, clima, biomas), ecologia e bichos, pessoas (as colunas do nível 1, notáveis e história), aldeias e estoques,
  países, tensões, guerras e **batalhas em andamento** (com a lista guardada no início e o passo em que estão, `guerra.md` 4.8.0), Dagon e
  monólitos, Crônica e as causas do "por quê?";
- **o estado de cada gerador de sorte** (da simulação, dos ajudantes, de cada batalha) — sem isso o "continua igual" não fecha;
- o que o jogador está fazendo que muda a conta: ser controlado, interior aberto.
**Não se guarda:** câmera (proposta: guarda só para voltar ao mesmo lugar, sem efeito na conta), corpos e sangue (são desenho; somem), sons.
**Por que retrato e não "semente + lista do que o jogador fez":** repetir 1.000 anos para carregar levaria minutos; o retrato carrega na hora.

## 3. Onde e como (técnico, proposta)
- No navegador, em **IndexedDB** (sem dependência nova). Compressão com o `CompressionStream` do próprio navegador (gzip), também sem
  dependência. Tamanho: **a medir** (estimativa: pessoas ~9,6 MB em 200 mil antes de comprimir, pelo protótipo; o planeta, a medir).
- **Sem travar:** os ajudantes montam a parte deles e mandam os dados em bloco; a tela não espera (meta: nenhum quadro > 50 ms durante o
  salvamento; salvar em ≤ 1 s com o mundo cheio). O relógio **pausa o passo** só no instante do retrato (todos no mesmo passo) e segue.
- **Miniatura:** o globo visto de longe, 160×90, tirada na hora de salvar (desenho, fora da simulação).

## 4. Vários mundos e automático (proposta)
- Tela "Mundos" (no menu atual, "salvar e carregar"): lista com miniatura, nome (o jogador escreve; padrão: nome do maior país + ano), data
  real e ano do mundo. Carregar, renomear, apagar (pede confirmação), exportar.
- **Automático:** a cada **10 min de tela** e ao fechar a aba; guarda **3 vagas que se revezam** por mundo, separadas dos salvamentos do
  jogador. Desligável nas configurações (ligado por padrão).
- **Antes de um poder grande** (bomba, provocar guerra) [proposta]: um salvamento automático extra, para o jogador poder voltar.

## 5. Exportar e importar
Arquivo `.mundo` (cabeçalho em texto + dados comprimidos). Importar confere a versão (seção 6) e um **código de conferência** do conteúdo:
arquivo corrompido é recusado com mensagem clara, nunca carregado pela metade.

## 6. Número de versão
- Mesmo número: carrega.
- Número mais velho: o jogo tem um **conversor** de cada versão para a seguinte; se não tiver, avisa "este mundo é de uma versão antiga e
  não pode ser aberto" e não apaga nada.
- Número mais novo (arquivo de um jogo mais novo): recusa com aviso.
- **Um mundo convertido não promete "continuar igual"** ao que seria no jogo antigo (as regras mudaram); o aviso diz isso.

## 7. O teste automático (decidido que existe; critério proposto, escrito antes de medir)
Para cada tipo de mundo e 3 sementes, com 2.000 pessoas, uma guerra e o Dagon: rodar **N** passos → salvar → carregar numa simulação
nova → rodar mais **M** passos; e, em paralelo, rodar **N + M** sem salvar. **Passa se o retrato final for idêntico byte a byte** (e a
Crônica igual). Casos obrigatórios: salvar no meio de uma batalha; no meio de uma recomposição das placas; com um ser controlado; e
exportar → importar. Sem relógio real (regra 12).

## 8. O que pode dar errado
| Problema | Defesa |
|---|---|
| Carregado ≠ sem salvar | guardar o estado de todo gerador; o teste da seção 7 em todo commit |
| Ajudante num passo diferente | retrato só quando todos estão no mesmo passo |
| Navegador apaga o IndexedDB (falta de espaço) | pedir armazenamento persistente (`navigator.storage.persist`); lembrar de exportar |
| Salvar engasga a tela | dados em bloco pelos ajudantes; medir no "Medir desempenho" |
| Arquivo grande | compressão; medir; se passar de ~50 MB, avisar |

## 9. Contradições
- **Código:** não existe salvar hoje (nenhum uso de armazenamento na simulação); nada a substituir.
- O teste "carregado = sem salvar" exige que **toda** sorte passe pelo gerador com semente (regra 4): o código de hoje já segue isso; a
  batalha e o desenho dos corpos (que não pode usar o sorteio) estão em `guerra.md` 4.8.0.

## 9. O que já existe no código (bloco 0.5, técnico)
- `src/sim/save/format.ts`: o retrato em bytes, com "MUND", a versão (`SAVE_VERSION = 1`), o cabeçalho em JSON com as chaves em ordem fixa
  (ano, mês, segundo do mês 0–2.591.999 e fração), as partes por nome em ordem alfabética e o código de conferência (FNV-1a).
  Recusa arquivo corrompido, versão mais nova e versão antiga sem conversor.
- `src/sim/save/time.ts`: passo e fração do passo ↔ ano, mês, segundo e fração. `src/sim/save/parts.ts`: partes `planeta/*` e `cronica`
  (com a causa de cada fato).
- **Falta ligar:** a fração do passo está no acumulador privado de `Clock` (`src/core/time.ts`), e o retrato é montado em `src/sim/core.ts`.
  O estado dos geradores de sorte ainda não sai de `src/core/rng.ts`.
- Teste: `tests/sim/save/snapshot.test.ts`.
