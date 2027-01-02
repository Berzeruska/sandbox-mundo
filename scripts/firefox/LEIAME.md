# Firefox real, sem aparecer na tela

Roteiros que o Claude Code usou no fechamento do M3 para capturar e medir no Firefox do notebook, numa janela de 1920×1080 dentro de um compositor GNOME sem tela. São ferramentas de trabalho: o jogo não depende deles e o `npm run check` não os roda.

1. `./compositor.sh &` sobe o compositor em `wayland-9`. Depois: `ln -sfn ../wayland-9 /run/user/1000/snap.firefox/wayland-9` (o Firefox é snap).
2. `wd.mjs` é um cliente WebDriver mínimo sobre o `/snap/bin/geckodriver`, com `webgl.enable-privileged-extensions` ligado (relógio da GPU).
3. `shots.mjs <pasta> <lista.json>`: capturas da vista de perto em pixel. Precisa do servidor de desenvolvimento (`npx vite --port 5199`), porque usa `window.game` e importa módulos do `src/` (`page.js`). Cada item da lista: `{ "name", "kind", "arg", "scale", "skip" }` (`scale`: pixels de tela por pixel de arte, até 8); `kind` é `biome`, `deposit`, `oil`, `high`, `volcano`, `ice`, `hills` ou `coast`.
4. `bench.mjs <saida.txt>`: o "Medir desempenho" completo. Precisa de um build de produção com `window.game` exposto, servido em `:5299`: copie o repositório para fora dele, troque em `src/main.ts` o `if (import.meta.env.DEV)` por nada, rode `vite build` e `vite preview --port 5299`.
5. `passo.mjs <saida> [--preliminar] [--curto]`: o passo do relógio por parte (tarefa 0.1a), em várias situações. Precisa do build de medição (`VITE_MEDIR=1`) em `:5299`. O `passo-oficial.sh` faz tudo: build fora do repositório, servidor, compositor se faltar, roteiro e limpeza. Ele recusa rodar com o Firefox do usuário aberto, a não ser com `PRELIMINAR=1`. Resultado e leitura em `docs/testes/bloco0-passo-por-parte.md`.
6. `memoria.mjs <saida> [--preliminar] [--curto]`: a memória do jogo (tarefa 0.2), o processo da página com os ajudantes, depois da coleta de lixo forçada. Usa o contexto de sistema do Firefox (`start({ system: true })` no `wd.mjs`). O `passo-oficial.sh` roda a 0.1a e a 0.2 juntas (`SO_PASSO=1` ou `SO_MEMORIA=1` para uma só). Resultado e leitura em `docs/testes/bloco0-memoria.md`.

Cuidados (medidos nesta máquina): conferir `/sys/class/drm/card*/device/gpu_busy_percent` antes de medir; nesse compositor o ritmo de quadros não vale (ele não limita a 60 Hz), só os tempos de GPU e de trabalho da tela; se um roteiro cair, o Firefox de teste continua vivo e ocupa a GPU.
