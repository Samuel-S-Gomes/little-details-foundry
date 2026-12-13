// =============================================================================
//  Meu Módulo RPG — sala-espera.js
//  "Sala de espera": enquanto o Mestre prepara o mundo, os jogadores (não-GM) não
//  veem o mapa nem a interface; só um painel com os próprios personagens, cujas
//  fichas abrem em modo leitura. Toda escrita de jogador é barrada (criar, editar,
//  apagar qualquer documento, inclusive mensagens/rolagens no chat).
//  Liga/desliga: botão na barra de Tokens (Mestre) ou setting de mundo.
//  FoundryVTT v13
// =============================================================================

import { MODULE_ID } from './reminders.js';

export const SALA_SETTING = 'sala-espera';
export const SALA_MUSICA = 'sala-espera-musica';
export const SALA_VIDEO = 'sala-espera-video';
export const SALA_MUSICA_VOLUME = 'sala-espera-musica-volume';
const SALA_PLAYLIST_ANTES = 'sala-espera-playlist-antes';
const SALA_AMBIENTE_ANTES = 'sala-espera-ambiente-antes';

const ativa = () => !game.user?.isGM && game.settings.get(MODULE_ID, SALA_SETTING);
const AVISO = 'Sala de espera: o Mestre está preparando a mesa. Só leitura por enquanto.';

// Ações da ficha que só navegam (abas, recolher seções) e continuam livres.
const ACOES_LIVRES = new Set(['tab', 'toggleCollapsed', 'toggleExpand', 'close', 'showArtwork']);

// Uma ação costuma disparar vários pre-hooks (item + ator, etc.): um aviso só.
let ultimoAviso = 0;
function avisar() {
  const agora = Date.now();
  if (agora - ultimoAviso < 3000) return;
  ultimoAviso = agora;
  ui.notifications.warn(AVISO);
}

function documentoPermitido(doc) {
  if (!doc) return false;
  if (doc instanceof Actor) return doc.isOwner;
  if (doc instanceof Item) return doc.parent instanceof Actor && doc.parent.isOwner;
  return false;
}

function painel() {
  let el = document.getElementById('mmr-sala-espera');
  if (el) return el;
  el = document.createElement('div');
  el.id = 'mmr-sala-espera';
  // Vídeo de fundo fica fora da .caixa, que é redesenhada (não reinicia o loop).
  const src = game.settings.get(MODULE_ID, SALA_VIDEO);
  if (src) {
    const v = document.createElement('video');
    Object.assign(v, { src, muted: true, loop: true, autoplay: true, playsInline: true });
    v.className = 'fundo';
    el.appendChild(v);
  }
  const caixa = document.createElement('div');
  caixa.className = 'caixa';
  el.appendChild(caixa);
  document.body.appendChild(el);
  el.addEventListener('click', ev => {
    const id = ev.target.closest('[data-actor]')?.dataset.actor;
    if (id) game.actors.get(id)?.sheet.render(true);
  });
  return el;
}

function desenharPainel() {
  // No hook 'setup' os atores podem ainda não existir: texto já aparece, lista vem no 'ready'.
  const atores = game.actors?.filter(a => a.isOwner && a.type === 'character') ?? null;
  const lista = atores === null ? '' : atores.length
    ? atores.map(a => `<button type="button" data-actor="${a.id}">
        <img src="${a.prototypeToken?.texture?.src || a.img}" alt=""><span>${foundry.utils.escapeHTML(a.name)}</span></button>`).join('')
    : '<p class="vazio">Nenhum personagem seu neste mundo.</p>';
  painel().querySelector('.caixa').innerHTML = `
      <h1>Sala de espera</h1>
      <p>O Mestre está preparando sua sessão.</p>
      <p>Por favor, aguarde enquanto escuta um jazz suave.</p>
      <p class="aviso-som">Clique em qualquer lugar.</p>
      <div class="lista">${lista}</div>`;
}

// ── Música de espera ────────────────────────────────────────────────────────
// Toca em loop só no navegador do jogador; as playlists do mundo ficam mudas para
// ele enquanto isso (volume de playlist é client setting, guardado para restaurar
// mesmo se ele recarregar a página no meio).
let musica = null;
let tocando = null; // src em execução (evita reiniciar a cada render)

async function ligarMusica() {
  const src = game.settings.get(MODULE_ID, SALA_MUSICA);
  const volume = game.settings.get(MODULE_ID, SALA_MUSICA_VOLUME);
  if (game.settings.get(MODULE_ID, SALA_PLAYLIST_ANTES) < 0) {
    await game.settings.set(MODULE_ID, SALA_PLAYLIST_ANTES, game.settings.get('core', 'globalPlaylistVolume'));
    await game.settings.set(MODULE_ID, SALA_AMBIENTE_ANTES, game.settings.get('core', 'globalAmbientVolume'));
    await game.settings.set('core', 'globalPlaylistVolume', 0);
    await game.settings.set('core', 'globalAmbientVolume', 0);
  }
  if (musica && tocando === src) { musica.volume = volume; return; }
  desligarSom();
  if (!src) return;
  tocando = src;
  // <audio> próprio (não o AudioContext do Foundry, que só destrava com gesto):
  // tenta tocar já; se o navegador barrar o autoplay, toca no 1º clique/tecla
  // em qualquer lugar e mostra o aviso no painel até lá.
  musica = new Audio(src);
  musica.loop = true;
  musica.volume = volume;
  try {
    await musica.play();
  } catch {
    aguardarGesto();
  }
}

function aguardarGesto() {
  document.getElementById('mmr-sala-espera')?.classList.add('sem-som');
  const tocar = () => {
    for (const t of ['pointerdown', 'keydown']) document.removeEventListener(t, tocar, true);
    document.getElementById('mmr-sala-espera')?.classList.remove('sem-som');
    musica?.play().catch(() => {});
  };
  for (const t of ['pointerdown', 'keydown']) document.addEventListener(t, tocar, true);
}

function desligarSom() {
  musica?.pause();
  musica = null;
  tocando = null;
}

async function desligarMusica() {
  desligarSom();
  const antes = game.settings.get(MODULE_ID, SALA_PLAYLIST_ANTES);
  if (antes >= 0) {
    await game.settings.set('core', 'globalPlaylistVolume', antes);
    await game.settings.set('core', 'globalAmbientVolume', game.settings.get(MODULE_ID, SALA_AMBIENTE_ANTES));
    await game.settings.set(MODULE_ID, SALA_PLAYLIST_ANTES, -1);
  }
}

function aplicar() {
  const on = ativa();
  if (!game.user.isGM) (on ? ligarMusica() : desligarMusica());
  document.body.classList.toggle('mmr-sala-espera', on);
  if (on) {
    desenharPainel();
    // Fecha janelas que não são fichas permitidas.
    for (const app of foundry.applications.instances.values()) {
      if (app.hasFrame && !documentoPermitido(app.document)) app.close();
    }
    for (const app of Object.values(ui.windows)) {
      if (!documentoPermitido(app.document ?? app.object)) app.close();
    }
  } else {
    document.getElementById('mmr-sala-espera')?.remove();
    for (const app of foundry.applications.instances.values()) {
      if (app.hasFrame && app.document) app.render();
    }
  }
}

function travarFicha(app, html) {
  const raiz = html instanceof HTMLElement ? html : html?.[0];
  if (!raiz) return;
  raiz.classList.add('mmr-so-leitura');
  raiz.querySelectorAll('input, select, textarea').forEach(el => { el.disabled = true; });
  raiz.querySelectorAll('[contenteditable]').forEach(el => el.setAttribute('contenteditable', 'false'));
}

// Barra cliques/arrastos que alterariam ou rolariam algo dentro de janelas.
function barrarInteracao(ev) {
  if (!ativa()) return;
  const alvo = ev.target;
  if (alvo.closest('#mmr-sala-espera')) return;
  if (ev.type === 'dragstart' || ev.type === 'drop' || ev.type === 'contextmenu') {
    ev.preventDefault(); ev.stopImmediatePropagation(); return;
  }
  const acao = alvo.closest('[data-action]');
  if (acao && ACOES_LIVRES.has(acao.dataset.action)) return;
  // Abas de navegação (v1 e v2)
  if (alvo.closest('nav.tabs, .sheet-tabs, [data-tab][data-group]') && !acao) return;
  if (acao || alvo.closest('.rollable, button, a.item-control, .item-image, [data-roll]')) {
    ev.preventDefault(); ev.stopImmediatePropagation();
  }
}

export function registerSalaEsperaHooks() {
  // Barreira de dados: nada de jogador sai deste cliente enquanto a sala está ativa.
  const tipos = CONST.ALL_DOCUMENT_TYPES ?? Object.keys(CONFIG).filter(k => CONFIG[k]?.documentClass?.metadata?.name === k);
  for (const tipo of tipos) {
    for (const op of ['preCreate', 'preUpdate', 'preDelete']) {
      Hooks.on(`${op}${tipo}`, (...args) => {
        if (!ativa()) return;
        // Exceção: o próprio Usuário (cor, personagem, cursor) não expõe nada.
        if (tipo === 'User' && op === 'preUpdate') return;
        avisar();
        return false;
      });
    }
  }

  Hooks.on('renderApplicationV2', (app, html) => {
    if (!ativa() || !app.hasFrame) return;
    if (!documentoPermitido(app.document)) { app.close(); return; }
    travarFicha(app, html);
  });
  Hooks.on('renderApplication', (app, html) => {
    if (!ativa() || !app.popOut) return;
    if (!documentoPermitido(app.document ?? app.object)) { app.close(); return; }
    travarFicha(app, html);
  });

  for (const tipo of ['click', 'pointerdown', 'dblclick', 'dragstart', 'drop', 'contextmenu']) {
    document.addEventListener(tipo, barrarInteracao, true);
  }

  // Lista de personagens muda (dono novo, nome, retrato).
  for (const h of ['createActor', 'updateActor', 'deleteActor']) {
    Hooks.on(h, () => { if (ativa()) desenharPainel(); });
  }

  // Botão do Mestre na barra de Tokens.
  Hooks.on('getSceneControlButtons', controls => {
    if (!game.user.isGM) return;
    const tokens = controls.tokens;
    if (!tokens) return;
    tokens.tools.mmrSalaEspera = {
      name: 'mmrSalaEspera',
      title: 'Sala de espera dos jogadores',
      icon: 'fa-solid fa-hourglass-half',
      order: Object.keys(tokens.tools).length,
      toggle: true,
      active: game.settings.get(MODULE_ID, SALA_SETTING),
      onChange: (_ev, ligado) => game.settings.set(MODULE_ID, SALA_SETTING, ligado)
    };
  });

  // Antes do 1º desenho do mapa: já esconde a barra "Carregando <cena>" e o
  // próprio mapa (a classe no <body> esconde tudo fora do painel, inclusive #loading).
  Hooks.once('setup', () => {
    if (!ativa()) return;
    document.body.classList.add('mmr-sala-espera');
    desenharPainel();
  });
  Hooks.once('ready', aplicar);
}

export function registerSalaEsperaSettings() {
  game.settings.register(MODULE_ID, SALA_MUSICA, {
    name: 'Sala de espera: música',
    hint: 'Arquivo de áudio tocado em loop para os jogadores na sala de espera (as playlists ficam mudas para eles). Vazio = sem música.',
    scope: 'world', config: true, restricted: true,
    type: String, default: 'assets/sala-espera/musica-elevador.mp3', filePicker: 'audio',
    onChange: () => aplicar()
  });
  game.settings.register(MODULE_ID, SALA_VIDEO, {
    name: 'Sala de espera: vídeo de fundo',
    hint: 'Vídeo em loop, sem som, atrás da mensagem. Vazio = fundo escuro.',
    scope: 'world', config: true, restricted: true,
    type: String, default: 'assets/sala-espera/fundo.mp4', filePicker: 'video',
    onChange: () => { document.getElementById('mmr-sala-espera')?.remove(); aplicar(); }
  });
  game.settings.register(MODULE_ID, SALA_MUSICA_VOLUME, {
    name: 'Sala de espera: volume da música',
    scope: 'world', config: true, restricted: true,
    type: Number, default: 0.4, range: { min: 0, max: 1, step: 0.05 },
    onChange: () => aplicar()
  });
  game.settings.register(MODULE_ID, SALA_PLAYLIST_ANTES, {
    scope: 'client', config: false, type: Number, default: -1
  });
  game.settings.register(MODULE_ID, SALA_AMBIENTE_ANTES, {
    scope: 'client', config: false, type: Number, default: 0.5
  });
}

export function onSalaEsperaChange(valor) {
  aplicar();
  if (game.user.isGM) {
    ui.notifications.info(valor ? 'Sala de espera LIGADA para os jogadores.' : 'Sala de espera desligada.');
    ui.controls?.render();
  }
}
