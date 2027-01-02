import { parseWorldKind } from './world/state';
import { countIsolationReload } from './ui/isolation';
import { opensOnWorldChoice } from './ui/menu-state';
import { App } from './app';
import { GAME_NAME } from './core/version';

const root = document.querySelector<HTMLDivElement>('#app');
if (!root) throw new Error('Elemento #app não encontrado');

document.title = GAME_NAME;

// Prévia de um branch (publicada em /previa/<branch>/): etiqueta fixa para não confundir com a oficial.
const previewLabel = (import.meta.env.VITE_PREVIEW as string | undefined)?.trim();
if (previewLabel) {
  const badge = document.createElement('div');
  badge.className = 'preview-badge';
  badge.textContent = `PRÉVIA ${previewLabel}`;
  root.append(badge);
  document.title = `${GAME_NAME} (prévia ${previewLabel})`;
}

// A geração roda no Web Worker: a página já abre e mostra "Gerando mundo…" sem travar.
const search = new URLSearchParams(window.location.search);
const seed = search.get('seed')?.trim() || 'pangeia';
const app = new App(root, seed, parseWorldKind(search.get('tipo')), opensOnWorldChoice(search));
app.start();
// No build de medição (`VITE_MEDIR=1`, `scripts/firefox/passo.mjs`) o jogo fica exposto como no servidor de desenvolvimento.
if (import.meta.env.DEV || import.meta.env.VITE_MEDIR === '1') (window as unknown as { game: App }).game = app;

// PWA: guarda o jogo para abrir offline (só no build publicado, não no servidor de desenvolvimento).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err: unknown) => console.warn('Service worker não registrado:', err));
  });
  // Memória compartilhada (correção 2): a página só fica isolada quando o service worker que põe os
  // cabeçalhos já a controla. Na primeira visita (ou ao trocar de versão) ele assume depois de a
  // página abrir: recarrega uma vez. A marca na sessão impede recarregar em laço se o navegador não
  // isolar mesmo assim.
  const reloadKey = 'sandbox-mundo:isolamento';
  const reloadOnce = (): void => {
    if (window.crossOriginIsolated) return;
    try {
      if (sessionStorage.getItem(reloadKey)) return;
      sessionStorage.setItem(reloadKey, '1');
    } catch {
      return;
    }
    countIsolationReload();
    window.location.reload();
  };
  navigator.serviceWorker.addEventListener('controllerchange', reloadOnce);
  if (navigator.serviceWorker.controller) reloadOnce();
}
