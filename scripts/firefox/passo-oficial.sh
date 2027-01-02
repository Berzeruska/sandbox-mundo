#!/bin/sh
# Medições oficiais do bloco 0 da fatia, de uma vez só: build de medição, servidor, compositor sem tela e os roteiros
# `passo.mjs` (0.1a, passo do relógio por parte; saída em docs/testes/bloco0-passo/) e `memoria.mjs` (0.2, memória do jogo;
# saída em docs/testes/bloco0-memoria/).
# Oficial:     sh scripts/firefox/passo-oficial.sh            (exige a máquina livre; ~25 min do passo + ~10 min da memória)
# Preliminar:  PRELIMINAR=1 CURTO=1 sh scripts/firefox/passo-oficial.sh   (com o Firefox do usuário aberto; não vale como oficial)
# Só uma parte: SO_PASSO=1 ou SO_MEMORIA=1. Se uma parte falhar, a outra roda assim mesmo e o script sai com erro no fim.
# Fecha só o que ele abriu (servidor, compositor se foi ele que subiu; o Firefox de teste fecha no próprio roteiro).
set -e
cd "$(dirname "$0")/../.."
D=${SAIDA:-docs/testes/bloco0-passo}
DM=${SAIDA_MEMORIA:-docs/testes/bloco0-memoria}
BUILD=${BUILD_DIR:-${TMPDIR:-/tmp}/sandbox-medir-passo}
LOGS="$BUILD-logs"
mkdir -p "$D" "$DM" "$LOGS"
FLAGS=""
NAME=oficial
if [ -n "$PRELIMINAR" ]; then FLAGS="--preliminar"; NAME=preliminar; fi
if [ -n "$CURTO" ]; then FLAGS="$FLAGS --curto"; fi
# Antes de começar não há Firefox de teste: qualquer Firefox aberto é o do usuário.
if [ -z "$PRELIMINAR" ] && pgrep -f "usr/lib/firefox/firefox" >/dev/null; then
  echo "Há um Firefox aberto. Feche-o (a medição oficial exige a máquina livre) ou rode com PRELIMINAR=1."; exit 1
fi
MAQ="$D"; if [ -n "$SO_MEMORIA" ]; then MAQ="$DM"; fi
{ echo "início $(date -Is)"; echo "gpu ocupada: $(cat /sys/class/drm/card*/device/gpu_busy_percent 2>/dev/null)%"; uptime; } > "$MAQ/$NAME-maquina.txt"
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
FALHOU=""
if [ -z "$SO_MEMORIA" ]; then
  node scripts/firefox/passo.mjs "$D/$NAME" $FLAGS || FALHOU="$FALHOU passo"
  cat "$D/$NAME.md" 2>/dev/null || true
  sleep 5
fi
if [ -z "$SO_PASSO" ]; then
  if [ "$MAQ" != "$DM" ]; then cp "$D/$NAME-maquina.txt" "$DM/$NAME-maquina.txt"; fi
  node scripts/firefox/memoria.mjs "$DM/$NAME" $FLAGS || FALHOU="$FALHOU memoria"
  cat "$DM/$NAME.md" 2>/dev/null || true
fi
{ echo "fim $(date -Is)"; uptime; } >> "$MAQ/$NAME-maquina.txt"
if [ -n "$FALHOU" ]; then echo "FALHOU:$FALHOU"; exit 1; fi
