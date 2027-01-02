#!/bin/sh
# Passo do relógio por parte (0.1a da fatia): build de medição, servidor, compositor sem tela e o roteiro `passo.mjs`.
# Oficial:     sh scripts/firefox/passo-oficial.sh            (exige a máquina livre; ~25 min; saída em docs/testes/bloco0-passo/)
# Preliminar:  PRELIMINAR=1 CURTO=1 sh scripts/firefox/passo-oficial.sh   (com o Firefox do usuário aberto; não vale como oficial)
# Fecha só o que ele abriu (servidor, compositor se foi ele que subiu; o Firefox de teste fecha no próprio roteiro).
set -e
cd "$(dirname "$0")/../.."
D=${SAIDA:-docs/testes/bloco0-passo}
BUILD=${BUILD_DIR:-${TMPDIR:-/tmp}/sandbox-medir-passo}
LOGS="$BUILD-logs"
mkdir -p "$D" "$LOGS"
FLAGS=""
NAME=oficial
if [ -n "$PRELIMINAR" ]; then FLAGS="--preliminar"; NAME=preliminar; fi
if [ -n "$CURTO" ]; then FLAGS="$FLAGS --curto"; fi
# Antes de começar não há Firefox de teste: qualquer Firefox aberto é o do usuário.
if [ -z "$PRELIMINAR" ] && pgrep -f "usr/lib/firefox/firefox" >/dev/null; then
  echo "Há um Firefox aberto. Feche-o (a medição oficial exige a máquina livre) ou rode com PRELIMINAR=1."; exit 1
fi
{ echo "início $(date -Is)"; echo "gpu ocupada: $(cat /sys/class/drm/card*/device/gpu_busy_percent 2>/dev/null)%"; uptime; } > "$D/$NAME-maquina.txt"
VITE_MEDIR=1 node_modules/.bin/vite build --outDir "$BUILD" --emptyOutDir > "$LOGS/build.log" 2>&1
node_modules/.bin/vite preview --outDir "$BUILD" --port 5299 --strictPort > "$LOGS/preview.log" 2>&1 &
PREV=$!
COMP=""
if ! pgrep -f "wayland-display=wayland-9" >/dev/null; then
  setsid sh scripts/firefox/compositor.sh > "$LOGS/comp.log" 2>&1 &
  COMP=$!
  sleep 6
fi
ln -sfn ../wayland-9 /run/user/1000/snap.firefox/wayland-9
cleanup() {
  kill "$PREV" 2>/dev/null || true
  if [ -n "$COMP" ]; then kill -- -"$COMP" 2>/dev/null || kill "$COMP" 2>/dev/null || true; fi
}
trap cleanup EXIT INT TERM
sleep 3
node scripts/firefox/passo.mjs "$D/$NAME" $FLAGS
{ echo "fim $(date -Is)"; uptime; } >> "$D/$NAME-maquina.txt"
cat "$D/$NAME.md"
