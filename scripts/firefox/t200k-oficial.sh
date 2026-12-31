#!/bin/sh
# Rodada OFICIAL do teste das 200 mil (critérios em docs/testes/200mil-criterios.md). Roda sem aparecer na tela
# (compositor sem tela em wayland-9, Firefox de teste com perfil próprio). Exige a máquina livre: feche o Firefox
# do usuário (e vídeo, jogos, compilações). Leva ~75 min. Resultado em docs/testes/200mil-oficial/.
set -e
cd "$(dirname "$0")/../.."
D=docs/testes/200mil-oficial
mkdir -p $D
if pgrep -x firefox >/dev/null || pgrep -f "firefox/current/usr/lib/firefox/firefox" >/dev/null; then
  echo "Há um Firefox aberto. Feche-o (a rodada oficial exige a máquina livre)."; exit 1
fi
{ echo "início $(date -Is)"; echo "gpu ocupada: $(cat /sys/class/drm/card*/device/gpu_busy_percent 2>/dev/null)%"; uptime; } > $D/maquina.txt
npx vite build > $D/build.log 2>&1
npx vite preview --port 5299 --strictPort > $D/preview.log 2>&1 & PREV=$!
STARTED_COMP=0
if [ ! -S /run/user/1000/wayland-9 ]; then sh scripts/firefox/compositor.sh > $D/comp.log 2>&1 & COMP=$!; STARTED_COMP=1; sleep 6; fi
ln -sfn ../wayland-9 /run/user/1000/snap.firefox/wayland-9
sleep 3
for r in 1 2 3; do
  for n in 0 20000 50000 100000; do node scripts/firefox/t200k.mjs $D/n$n-r$r.json $n 0; done
  node scripts/firefox/t200k.mjs $D/n200000-r$r.json 200000 2000 far near
done
node scripts/firefox/t200k.mjs $D/n200000-long.json 200000 0 long
# "Medir desempenho" completo com e sem pessoas (trabalho da tela, recomposição, travadas da data).
for r in 1 2 3; do
  URL='http://localhost:5299/?seed=terra' node scripts/firefox/bench.mjs $D/bench-n0-r$r.txt
  URL='http://localhost:5299/?seed=terra&people=200000' node scripts/firefox/bench.mjs $D/bench-n200000-r$r.txt
done
echo "fim $(date -Is)" >> $D/maquina.txt; uptime >> $D/maquina.txt
kill $PREV 2>/dev/null || true
[ $STARTED_COMP = 1 ] && kill $COMP 2>/dev/null || true
node scripts/firefox/t200k-resumo.mjs $D > $D/resumo.md
cat $D/resumo.md
