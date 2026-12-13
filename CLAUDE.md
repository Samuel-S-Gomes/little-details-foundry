# CLAUDE.md — Module Implementation State

> Estado da implementação do módulo `meu-modulo-rpg` (FoundryVTT v13 + dnd5e 5.3.x). Cobre o compêndio **Hurricane Knight**, o **sistema de lembretes do GM**, o **Recapitulador**, o **ocultar elevação dos tokens**, o **clima por andar** e o **telhado à luz da tocha**. Use-o como ponto de retomada entre sessões.

---

## Status geral

### Hurricane Knight (compêndio)
- ✅ Classe Hurricane Knight + 2 subclasses + 27 features implementadas no compêndio
- ✅ Pipeline de build (JSON-fonte → LevelDB) via `@foundryvtt/foundryvtt-cli`
- ✅ Workflow do GitHub Actions com 3 triggers e idempotência
- ✅ Release **v0.3.1** publicada (fix de ícones em cima da v0.3.0)
- ✅ Testado em parte no VTT (29/10): escolha de resistência no 14 ok; revisão gerou a v0.8.1 (ver CHANGELOG)
- ✅ v0.8.5: Lightning Destruction só com link para Chain Lightning do SRD (`dnd5e.spells`)
- ⏳ Conferir v0.8.1 no VTT (lookup dos scale values, Thunder Blast só no Storm Knight, marcador do Wind Armor)

### Fixar janelas (v0.10.0)

`scripts/fixar-janelas.js`. O ESC do core (`ClientKeybindings.#onDismiss`) chama `app.close({closeKey: true})` em `ui.windows` (v1) e em `foundry.applications.instances` com frame (v2). Fixar troca o `close` **da instância** (shadow do protótipo) por um que recusa `closeKey` — necessário porque subclasses fazem limpeza antes do `super.close()` (Levels 6: `LevelsUI.close` desliga `rangeEnabled`, salva e recalcula visibilidade). Botão ✕ (v2 `[data-action=close]`, v1 `.header-button.close`) barrado por listener de captura em `document`. Fechamento por código passa (Levels fecha com `close(true)` no `canvasInit`) e os hooks `closeApplication`/`closeApplicationV2` soltam o pin. Gesto: `pointerdown` em captura na `.window-header` (setting de cliente `fixar-janela-gesto`); alfinete `.mmr-pin` após `.window-title`, clique solta. Keybinding `fixar-janela-ativa` sem tecla (usa `ui.activeWindow`). Testado com janelas falsas v1/v2 no Brave headless; teste real pendente.

## Sala de espera (v0.14.0)

`scripts/sala-espera.js`. Setting de mundo `sala-espera` (default false) + toggle `mmrSalaEspera` na barra de Tokens (GM, `getSceneControlButtons`). Para não-GM ligada: `body.mmr-sala-espera` esconde `#board`, `#interface` e (v0.14.1) todo filho do `<body>` que não seja o painel, `.sheet` ou `#tooltip` (HUD do Calendaria ficava à mostra); painel `#mmr-sala-espera` (z 50) lista atores `character` próprios; janelas que não sejam ficha de ator próprio/item dele fecham (`renderApplicationV2`/`renderApplication` + varredura ao ligar); fichas com input/select/textarea desativados; listener de captura barra cliques em `[data-action]` (menos `tab`, `toggleCollapsed`…), `.rollable`, botões, arrastos e menu de contexto; `preCreate/preUpdate/preDelete` de todo `CONST.ALL_DOCUMENT_TYPES` retorna false (exceto update de User). Música de espera: settings `sala-espera-musica` (filePicker audio, padrão `assets/sala-espera/musica-elevador.mp3` no servidor — Pixabay, viacheslavstarostin) e `-volume` (0,4); (v0.14.2) `new Audio(src)` com `loop` e `.play()` imediato — o AudioContext do Foundry só destrava com gesto; se o autoplay for barrado, classe `sem-som` no painel (aviso) e toca no 1º `pointerdown`/`keydown`; `core.globalPlaylistVolume` do jogador vai a 0 e o valor anterior fica na client setting `sala-espera-playlist-antes` (-1 = nada guardado) para restaurar mesmo após recarregar. Mesmo tratamento para `core.globalAmbientVolume` (sons da cena), guardado em `sala-espera-ambiente-antes`. Vídeo de fundo (v0.15.0): setting `sala-espera-video` (padrão `assets/sala-espera/fundo.mp4` no servidor = `Materiais/Main Edit.mp4` recodificado 1080p CRF 28 sem áudio, 8 MB); `<video muted loop autoplay>` fora da `.caixa` (só a caixa é redesenhada). Testado só com `node --check`; teste real pendente.

## Exportar ficha em PDF (v0.12.0)

`scripts/exportar-ficha.js` (coleta, só Foundry) + `scripts/ficha-pdf.js` (preenchimento puro, roda no Node). Hook `getHeaderControlsActorSheetV2` (o core dispara para a cadeia de classes) → item "Exportar ficha (PDF)" com `onClick`, só `character` e dono. Carrega `vendor/pdf-lib.min.js` (1.17.1, UMD → `globalThis.PDFLib`) sob demanda e a ficha vazia `assets/ficha-dnd5e.pdf` (cópia de `RPG/Sistemas/D&D/Fichas/Ficha vazia - Copia.pdf`). Usa dados preparados do dnd5e 5.1: `abilities.*.save.value`, `skills.*.total/passive`, `item.labels.modifier/damages` (armas), `attributes.spell.dc/attack`, `system.method`+`system.prepared` (magias). Campos: página 1 nomes em inglês nos atributos (`STR`, `STRmod`, `Res-STR`, `RB-STR-R`), perícias por nome PT (Acrobacia = `Acrobatics` + `RB-Acrobacia`), morte `Check Box 1-3` sucesso / `4-6` falha; página 3 truques `Turques..Turques6`, círculos 1–9 em `linhasMagia()`, usados `Espaços Usados` + sufixo `''`,`0`..`7`. Moedas não têm campo: desenhadas nas caixinhas PC/PP/PE/PO/PL (x 249, y 605–712 pt do topo). Fonte: maior que cabe (linha mín. 3,5; bloco mín. 5, altura de linha ×1,18); estouro → "(continua no anexo)" e páginas de anexo (2 colunas, 6,5 pt, `NOME:` em negrito, seções por `ordem`). `dados.fluxos`: texto corrido por vários campos com a mesma fonte (características: Aliados e Organizações → Outras Características; história) e o resto, reconstruído em parágrafos, vai ao anexo. Tags do Plutonium `@tag[a|fonte|rótulo]` → rótulo ou 1º termo; HTML vem com `&amp;Reference`. `uses.max` pode ficar como fórmula crua quando o `@scale` não existe (classes do Plutonium): `usosTexto` avalia com `Roll.replaceFormulaData`+`Roll.safeEval` e omite se falhar. Magias: preparadas primeiro; excesso vai para o anexo. Teste: `node tools/testar-ficha-pdf.mjs <dump atores.jsonl> NOME saida.pdf` (ator aproximado a partir do JSON cru; dump em `Foundry/exportador-ficha/atores.jsonl`). Teste real no Foundry pendente (retrato, rótulos de traços, fórmulas de usos).

## Módulos só para o Mestre (v0.10.0)

`scripts/modulos-so-mestre.js`: hook `renderSettings` remove `[data-app=modules]`, `[data-app=support]` e `.modules` para não-GM; `_canRender` de `ModuleManagement` e `SupportDetails` lança erro (o core mostra como aviso e não abre). Setting de mundo `modulos-so-mestre` (default true). Limitação: client-scope settings de módulos ainda aparecem como abas em Configurar Configurações; `game.modules` no console.

## Notas condicionais do Hurricane Knight (v0.9.0)

`scripts/hk-notas.js` registra o enricher `@HKSe[<id>]{Título: texto}` (em `init`, via `registerHkNotas`). Cada nota fica sozinha num `<p>` (o v13 aplica enrichers por nó de texto e `replaceParent` troca o `<p>` inteiro); o texto não pode ter `}` nem HTML. Mostra se a ficha dona (`relativeTo` → item → actor; o dnd5e 5.1.10 passa o item em tooltip, ficha e card de chat) tem a feature (flag `hurricaneKnight`, `compendiumSource` ou nome do índice do compêndio); sem ficha, mostra sempre. CSS no fim de `styles/reminders.css` (separador na 1ª nota visível). Testado num harness que reproduz `#replaceTextNode`; teste real pendente.

## Sistema de Lembretes do GM (v0.4.0)
- ✅ Código completo na branch `claude/gm-reminder-notifications-zVBDp` (commit `fd4caf8`)
- ✅ `ReminderManager` (carrossel + drag + persist), `ReminderListConfig` (ApplicationV2), CSS e template Handlebars
- ✅ 5 settings + 1 menu registrados em `main.js`
- ⏳ Aguardando merge em `main` → workflow publica v0.4.0 automaticamente
- ⏳ Aguardando teste real no Foundry

### Blocker compartilhado
- ⚠️ **Repositório está privado** → o botão Update do Foundry recebe 404
  - Usuário aprovou tornar o repo **público**; passos passados a ele
  - Depois disso, reinstala no Foundry via manifest URL → atualizações futuras funcionam normalmente

---

## Objetivo

Adicionar uma classe homebrew completa de D&D 5e (1–20) ao módulo, num **compêndio do tipo Item**, com **automação total** via:
- `Advancement` (ItemGrant, ItemChoice, Subclass, ScaleValue, Trait, HitPoints, AbilityScoreImprovement)
- `Activities` do dnd5e 5.x (save, attack, utility, damage)
- `ActiveEffects` para resistências, voo, bônus de atributo, buffs com duração, etc.
- Compatível com **Midi-QOL** (instalado na mesa do usuário)

A classe deve "parecer oficial" — integrada com level-up wizard, starting equipment, save DC automático (8 + PB + CHA), scale values acessíveis via `@scale.<id>.<key>`.

### Fonte do conteúdo
Hurricane Knight (5e Class) — D&D Wiki (GNU FDL 1.3). O texto integral foi colado pelo usuário e está fielmente reproduzido nos documentos. Subclasses: **Steel Wind Warrior** e **Storm Knight**.

### Decisões tomadas com o usuário
1. **Wind Armor** → (29/10) só marcador visual no token até o início do próximo turno (DAE `turnStart`), sem mudar números; a penalidade é lembrada na mesa.
2. **Hurricane Strike** → standalone Action; sistema não consegue forçar "consome 1 ataque do Attack action".
3. **Defensive Gust** → (29/10) "floating step speed" era erro de digitação: usa a distância do Gale Step (`gale-step-distance`).
4. **Wind Body** → (29/10) só link para `Compendium.coisas-dnd.magia.Item.atLnHck2yPXyuqoH` (Investiture of Wind, no Foundry do usuário).
5. **Thunder Blast** → (29/10) activities no próprio item (só Storm Knight): ataque à distância (arma, CHA, relâmpago/trovão) + Hurricane Strike (Lightning). Air Blast não tem mais a 3ª activity.
10. **Floating Step** → (29/10) só informativo, sem efeito. **Wind Walker** passa de 24 com o +4 — aceito, não será usado. **Air Control** com CHA ≤ 0 = 0 usos — aceito.
11. **Escolha de tipo de dano** → partes com 2 tipos (`["lightning","thunder"]`) mostram seletor no diálogo de dano do dnd5e (lido no 5.1.10). Se o Midi pular o diálogo (fast-forward), vale o 1º tipo.
12. **Valores no texto** → `[[lookup @scale.x.y]]` (enricher do dnd5e). `@scale` cru não é substituído na descrição.
6. **Build** → roda no **GitHub Actions** (não local), via `@foundryvtt/foundryvtt-cli`.
7. **dnd5e target**: 5.3.x (Foundry v13, regras 2014).
8. **Idioma**: inglês original.
9. **Visibilidade do repo**: público (aprovado em sessão; usuário ainda precisa aplicar).

---

## Estrutura do compêndio

Compêndio: **`hurricane-knight`** (type: Item) — path: `packs/hurricane-knight/`

Folders (4):
- `Class & Subclasses` — `HKOclasssub00001`
- `Class Features` — `HKOfeatures00001`
- `Steel Wind Warrior Features` — `HKOsteelwindFts1`
- `Storm Knight Features` — `HKOstormKnightFt`

### IDs (16-char alfanuméricos)

**Classe e subclasses:**
| Doc | _id |
|---|---|
| Hurricane Knight (class) | `HKCmainHurricane` |
| Steel Wind Warrior (subclass) | `HKSsteelwindWarr` |
| Storm Knight (subclass) | `HKSstormKnight00` |

**Class Features (15):**
| Feature | _id | Level |
|---|---|---|
| Wind Armor | `HKFwindArmor0001` | 1 |
| Air Blast | `HKFairBlast00001` | 1 |
| Hurricane Strike | `HKFhurricaneStrk` | 2 |
| Destructive Tornado | `HKFdestructTorn1` | 2 |
| Knight Order | `HKFknightOrder01` | 3 |
| Gale Step | `HKFgaleStep00001` | 3 |
| Extra Attack | `HKFextraAttack01` | 5 |
| Wind Heart | `HKFwindHeart0001` | 6 |
| Floating Step | `HKFfloatingStep1` | 7 |
| Defensive Gust | `HKFdefensiveGust` | 9 |
| Air Control | `HKFairControl001` | 10 |
| Air Bubble | `HKFairBubble0001` | 15 |
| One With the Storm | `HKFoneWithStorm1` | 15 |
| Flight | `HKFflight0000001` | 18 |
| Wind Walker | `HKFwindWalker001` | 20 |

**Steel Wind Warrior Features (5):**
| Feature | _id | Level |
|---|---|---|
| Steel Cyclone | `HKFsteelCyclone1` | 3 |
| Whirlwind Ward | `HKFwhirlwindWard` | 3 |
| Wrecking Wind | `HKFwreckingWind1` | 6 |
| Rage Tornado | `HKFrageTornado01` | 11 |
| Wind Body | `HKFwindBody00001` | 14 |

**Storm Knight Features (7):**
| Feature | _id | Level |
|---|---|---|
| Thunder Blast | `HKFthunderBlast1` | 3 |
| Storm Heart | `HKFstormHeart001` | 3 |
| Resistance: Lightning | `HKFresistLightng` | 3 (choice) / 14 (auto) |
| Resistance: Thunder | `HKFresistThunder` | 3 (choice) / 14 (auto) |
| Electrify | `HKFelectrify0001` | 6 |
| Thunderous Storm | `HKFthunderousStm` | 11 |
| Lightning Destruction | `HKFlightningDest` | 14 |

### Scale Values
- **Classe (`@scale.hurricane-knight.*`):**
  - `air-blast-distance` (distance ft): 10 / 15 (5) / 20 (9) / 25 (13) / 30 (17)
  - `destructive-tornado-dice` (dice): 3d6 / 4d6 (6) / 5d6 (11) / 6d6 (16)
  - `defensive-gust-uses` (number): 1 / 2 (13) / 3 (17)
  - `gale-step-distance` (distance ft): 20 (3) / 30 (5) / 40 (9) / 50 (13) / 60 (17) — = 10 × PB
- **Steel Wind Warrior (`@scale.steel-wind-warrior.*`):**
  - `rage-tornado-dice` (dice): 4d6 (11) / 6d6 (17)
  - `wind-body-uses` (number): 1 (14) / 2 (17)
- **Storm Knight (`@scale.storm-knight.*`):**
  - `thunder-blast-die` (dice): 1d4 (3) / 1d6 (5) / 1d8 (11) / 1d10 (17)
  - `storm-heart-bonus-dice` (dice): 1d6 (3) / 2d6 (11)
  - `electrify-dice` (dice): 2d8 (6) / 3d8 (11) / 4d8 (17)

### Active Effects embarcados (7)
- `aefWindArmACBst1` — Wind Armor (on-use, sem changes: marcador no token até o início do próximo turno)
- `aefAirBubblePass` — Air Bubble (passivo; resistance thunder)
- `aefFlightPassive` — Flight (passivo; upgrade fly = 60 ft)
- `aefWindWalkerPas` — Wind Walker (passivo; dex +4 / dex.max 24 / Midi flags advantage dex-check + grants disadvantage attack.opportunity)
- `aefWhirlWardBuff` — Whirlwind Ward (on-use, resistance b/p/s + bypass mgc, 1 round)
- `aefResistLightng` — Resistance: Lightning (passivo)
- `aefResistThundrr` — Resistance: Thunder (passivo)

---

## Sistema de Lembretes do GM (v0.4.0)

Carrossel cíclico de mensagens em pop-up no estilo post-it, visíveis apenas para o GM. Cada card aparece a cada X segundos, some sozinho após Y segundos (ambos configuráveis), pode ser arrastado (posição salva por usuário) e fechado manualmente via botão `×`. Lista de mensagens gerenciada por janela dedicada acessível via configurações do módulo.

### Decisões tomadas com o usuário
1. **Edição da lista**: janela dedicada (ApplicationV2 + HandlebarsApplicationMixin), não textarea bruta.
2. **Posicionamento**: card arrastável; última posição salva em client setting por usuário.
3. **Ordem**: sequencial cíclica (após a última mensagem, volta à primeira).
4. **Extras incluídos**: botão `×` de fechar manual + toggle global on/off.
5. **Extras descartados**: hotkey, pausa em combate, som de notificação.
6. **Idioma**: PT-BR literal inline (consistente com `main.js` atual; sem pasta `lang/`).
7. **Unidades**: segundos para X e Y (defaults: X=600s, Y=10s).

### Arquivos da feature
- `scripts/reminders.js` — classe `ReminderManager` (singleton). Métodos públicos: `init`, `start`, `stop`, `refresh`, `dismissCurrent`, `handleSettingChange`, `isActive`. Estado em campos privados (`#currentIndex`, `#intervalTimerId`, `#durationTimerId`, `#currentElement`, `#messages`, `#dragState`).
- `scripts/reminders-config.js` — classe `ReminderListConfig` (ApplicationV2 + HandlebarsApplicationMixin). Sistema `actions` do V2 com `addMessage` / `removeMessage`. Estado de rascunho em `#draftMessages` preservado entre re-renders via `#syncFromDOM()`.
- `styles/reminders.css` — visual post-it (amarelo `#fff7a8`, rotação `-1.2deg`, sombra, fade in/out animado) + estilos da janela de gerenciamento.
- `templates/reminders-config.hbs` — template Handlebars. Botão "Adicionar mensagem" + iteração `{{#each messages}}` + footer "Salvar". Pré-carregado via `loadTemplates` no hook `init`.

### Settings registradas (em `main.js` hook `init`)
| Key | Scope | Tipo | Default | Restricted | Config UI |
|---|---|---|---|---|---|
| `reminder-enabled` | world | Boolean | `false` | true | true |
| `reminder-interval-seconds` | world | Number | `600` | true | true |
| `reminder-duration-seconds` | world | Number | `10` | true | true |
| `reminder-messages` | world | Array `{id, text}` | `[]` | true | false |
| `reminder-position` | client | Object `{x, y}` | `{x:20, y:80}` | false | false |

E um `registerMenu`: `reminder-list-menu` → `ReminderListConfig`, label "Gerenciar Lembretes", `restricted: true`. Cada setting tem `onChange` que roteia para `ReminderManager.instance?.handleSettingChange(key)`.

### Comportamento do ciclo
- `start()` agenda primeiro post-it após X seg (não imediato — mais previsível).
- `showNext()` renderiza `messages[index]`, agenda `dismissCurrent` em Y seg, incrementa índice com `% length`.
- `dismissCurrent()` limpa timer de duração, inicia animação de saída via classe `.mmr-postit-leaving` (com `animationend` listener), e agenda próximo `scheduleNext` em X seg.
- `refresh()` chamado quando settings mudam → `stop()` + `start()` se `isActive()`.
- `isActive()` = `game.user.isGM && enabled && messages.length > 0`. Esta combinação restringe ao GM em runtime; settings `restricted: true` restringem em UI.
- Reset de `currentIndex` para `% length` quando a lista encolhe (evita OOB).

### Render do post-it
- Injetado direto em `document.body` via `document.createElement` (não Application). Mais leve e dá liberdade de posicionamento.
- Texto da mensagem via `.textContent` (não `innerHTML`) — evita XSS.
- `z-index: 100` — acima do canvas/HUD, abaixo de `.window-app` (9999+). Proposital, para não cobrir character sheet.
- Drag implementado com pointer events nativos (`pointerdown` / `pointermove` / `pointerup` + `setPointerCapture`). **Não** usa `foundry.utils.Draggable` (acoplado a Applications).
- `#clampToViewport` garante que o card não fique off-screen após resize da janela.

### Como aparece para o jogador
- Nenhum post-it é renderizado (gate `game.user.isGM` no `init` e em `isActive`).
- Settings `restricted: true` ficam invisíveis na UI de configurações para não-GMs.
- Menu "Gerenciar Lembretes" também `restricted: true`.

---

## Ocultar elevação dos tokens (v0.6.0)

Esconde o tooltip de elevação do core (`Token#tooltip`, texto vindo de `_getTooltipText()`, só aparece quando elevação ≠ 0) para quem não estiver marcado como "pode ver".

### Decisões tomadas com o usuário
1. Oculta **só para quem não está marcado**; por padrão só o GM vê.
2. Liga/desliga por setting + escolha **por usuário via checkbox** em janela dedicada.
3. Mudanças valem para todos os conectados sem reload.

### Arquivos da feature
- `scripts/elevation-tooltip.js` — constantes das settings, `canUserView(user, viewers?)`, `refreshElevationTooltips()`, `registerElevationTooltipHooks()`.
- `scripts/elevation-viewers-config.js` — `ElevationViewersConfig` (ApplicationV2 + HandlebarsApplicationMixin, `tag: 'form'`), lista `game.users` com checkbox `name=<userId>`.
- `templates/elevation-viewers-config.hbs` — raiz única `.mmr-elev-root`.
- CSS no fim de `styles/reminders.css` (escopo `#mmr-elevation-viewers`, pergaminho explícito como a janela de lembretes).

### Settings
| Key | Scope | Tipo | Default | Restricted | Config UI |
|---|---|---|---|---|---|
| `elevation-tooltip-hide-enabled` | world | Boolean | `true` | true | true |
| `elevation-tooltip-viewers` | world | Object `{userId: bool}` | `{}` | true | false |

Menu `elevation-viewers-menu` → `ElevationViewersConfig`. Usuário **sem entrada** no mapa segue o padrão `user.isGM` (jogador novo nasce oculto).

### Mecânica
- Hook `refreshToken` (todos os clientes) → `token.tooltip.visible = false` se o usuário atual não pode ver. O core chama o hook **depois** de `_applyRenderFlags`, então sobrescreve o `tooltip.visible = !isSecret` de `_refreshState`.
- Decisão cacheada em `hideForMe` (o hook dispara a cada frame de animação de movimento).
- `onChange` das duas settings → `refreshElevationTooltips()`: recalcula o cache e marca `refreshState` em todos os tokens (o core restaura a visibilidade; o hook oculta de novo se preciso).
- `updateUser` do próprio usuário com mudança de `role` também recalcula.
- **Conflito com o Levels:** a setting `levels.hideElevation` zera `tooltip.text` em `refreshToken`. Se estiver ativa, nossa checkbox não consegue mostrar o número de volta → recomendar "Não ocultar" no Levels.

---

## Esconder clima abaixo do chão (v0.7.0)

Pedido na mesa `vontade-tempestuosa` (Monastério com Levels): a neve do FXMaster aparecia no subsolo. A região "Sem neve — Subsolo" (gate `pov` do FXMaster) só age com token **selecionado**.

- `scripts/clima-por-andar.js` — `andarVisto()` (token selecionado → maior elevação; GM sem token → `CONFIG.Levels.UI.range[0]` se `rangeEnabled`; jogador → `game.user.character` ou primeiro token próprio) e `atualizarClimaPorAndar()` → `canvas.particleeffects.visible = !(andar < 0)`. Nenhum código do FXMaster mexe em `visible` da camada (só nos containers), então não há disputa.
- Hooks (todos os clientes, coalescidos num frame): `canvasReady`, `controlToken`, `updateToken` com `elevation`, `levelsUiChangeLevel`, `renderLevelsUI`, `closeLevelsUI` (o `close` do Levels zera `rangeEnabled` antes do hook).
- Setting `clima-oculto-abaixo-do-chao` (world, Boolean, default `true`, restricted) → `onChange: atualizarClimaPorAndar`.
- Esconde a camada inteira de partículas (inclusive efeitos de região do FXMaster) — aceitável enquanto só houver clima de cena.

---

## Ajustes do clima do Calendaria (v0.11.0)

`scripts/clima-ajustes.js`. Calendaria 1.0.17 só manda ao FXMaster o nome do preset (densidade/velocidade relativas só quando o clima é escolhido à mão; clima sorteado não leva). O FXMaster 8 grava o efeito em `scene.flags.fxmaster.effects.apiPreset_<preset>_p<n>` com opções **comprimidas** (scale/speed/density/lifetime de 0.1–5 viram 0.1–1). No `updateScene` com `flags.fxmaster`, `canvasReady` e `calendaria.weatherChange` (coalescidos 250 ms), o GM principal lê o clima atual da zona da cena (`CALENDARIA.managers.WeatherManager.getCurrentWeather(null, scene)` → `getPreset(id).fxAjustes`, chaveado por tipo de partícula, valores na escala antiga) e grava só o que difere, convertendo com `CONFIG.fxmaster.normalizeEffectOptionsForStorageFromLegacy(def, valores)`. Idempotente pela comparação (não entra em laço com a própria gravação). Registro em `flags.meu-modulo-rpg.climaAjuste`. Setting `clima-ajustes-calendaria` (world, default true). Testado com stubs em Node; teste real pendente. Valores usados na mesa vontade-tempestuosa: `Foundry/macros/vontade-clima/instalar-clima.js`.

## Telhado à luz da tocha (v0.8.0)

Pedido na mesa `vontade-tempestuosa`: de fora do templo, as paredes cortam a LOS e o telhado (elev 9) some na névoa. O "Reveals Fog of War" do Better Roofs (versão instalada só tem o modo "mostrar tile inteiro"; o antigo modo Mask foi removido) revela o telhado todo mesmo no escuro — usuário rejeitou.

- `scripts/telhado-tocha.js`, hook `sightRefresh` (todos os clientes, nada gravado):
  1. **Máscara de visão**: `PIXI.Container` dentro de `canvas.masks.vision` (irmão do container `vision` do core); por tile, `SpriteMesh` da textura com shader branco×alfa (igual ao Better Roofs) e `sprite.mask` = `PIXI.Graphics` com círculos (stencil; o PIXI 7.4 chama `forceStencil` sozinho). Raio = max(`token.light.radius` se ativa, `visionSource.radius`); dia (`globalLightSource` ativa e escuridão dentro da faixa dele) → sem máscara (inteiro).
  2. **Iluminação**: o telhado restringe luz e a tocha real é cortada pelas paredes → ficaria escuro. `PointLightSource` local (`sourceId` `meu-modulo-rpg.telhado.<tokenId>`, `walls: false`, `vision: false`, `color: null`, `alpha: 0`, animação copiada da tocha). Illumination/background usam MAX_COLOR, então não clareia em dobro onde a tocha real já ilumina. Só chama `perception.update({refreshLighting})` quando a luz muda (evita laço com o próprio `sightRefresh`).
  - Condições: fonte de visão ativa de um Token, `tile.visible && !tile.occluded && !hidden`, olho (`losHeight`) abaixo da elevação do tile, e LOS toca o tile (pontos/meios do `los`, 5 px para fora, `mesh.containsCanvasPoint`).
- Flag por tile `flags.meu-modulo-rpg.telhadoTocha` (checkbox injetada em `renderTileConfig`, aba `overhead`). Setting `telhado-tocha-ativo` (world, Boolean, default `true`, restricted).
- Limitações: só luz/visão do próprio token (lampiões do cenário não recortam); luz virtual sem paredes também acenderia o chão dentro do prédio para outro token do mesmo cliente que esteja lá dentro.
- Teste real no Foundry pendente.

---

## Infraestrutura de release (atualizada após v0.4.0)

### Arquivos da pipeline
- `module.json` — campos `manifest` e `download` apontam para `releases/latest/download/...`. Sistema mínimo dnd5e 5.0.0, verified 5.3.2.
- `package.json` — devDep `@foundryvtt/foundryvtt-cli`, scripts `build:packs` / `clean:packs`.
- `tools/build-packs.mjs` — lê `module.json`, itera `packs`, compila cada `_source/*.json` em LevelDB no próprio dir do pack.
- `.github/workflows/release.yml` — triggers: `push.tags: v*`, `push.branches: main`, `workflow_dispatch`.
  - Lê versão do `module.json` quando o trigger não é tag.
  - Checa se a tag já existe (idempotência); pula se sim.
  - `softprops/action-gh-release@v2` cria a tag automaticamente via `tag_name`.
  - Sobe **dois assets**: `meu-modulo-rpg.zip` e `module.json`.
- `.gitignore` — ignora LevelDB (`*.ldb`, `*.log`, `*.sst`, `CURRENT`, `LOCK`, `MANIFEST*`) sob `packs/*/`.
- `release.sh` — fluxo gráfico legacy via zenity; ainda funciona mas não é mais a única forma (push em main já dispara o workflow).

### Como fazer uma release (fluxo recomendado, daqui pra frente)
1. Mexer no que precisa, em qualquer branch.
2. Bumpar `version` no `module.json`.
3. Mergear em `main`.
4. Pronto — workflow detecta versão nova, compila o LevelDB, cria tag `vX.Y.Z` e a release com os 2 assets.
   - Se a tag já existir, o workflow pula sem erro.

### IDs do que está publicado
- Última release publicada: **v0.3.1** (fix de ícones, 2026-05-12)
- Em branch aguardando merge: **v0.4.0** (sistema de lembretes do GM) na branch `claude/gm-reminder-notifications-zVBDp`
- URLs públicas (só funcionam quando o repo for público):
  - Manifest: `https://github.com/Samuel-S-Gomes/little-details-foundry/releases/latest/download/module.json`
  - Download: `https://github.com/Samuel-S-Gomes/little-details-foundry/releases/latest/download/meu-modulo-rpg.zip`

---

## Issue ativo

### Repositório privado → Foundry recebe 404
- O Foundry faz request HTTP **não autenticado** para a manifest URL.
- GitHub retorna **404** para qualquer asset de repo privado consultado sem credenciais.
- Sintoma: erro "No module manifest found at https://..." no Foundry.

**Resolução (passou-se ao usuário):**
1. Settings → General → Danger Zone → Change repository visibility → Make public.
2. No Foundry: desinstalar `meu-modulo-rpg` atual → Install Module → colar manifest URL → Install.
3. A partir dessa reinstalação, o `manifest` fica gravado e o botão Update funciona em todas as futuras releases.

A instalação atual do usuário (v0.2.1) foi feita manualmente (zip baixado pelo navegador logado), e o `module.json` daquele zip não tinha `manifest`, então o "Check for Updates" sempre falharia até a reinstalação.

---

## Pendências

- ⏳ Usuário tornar o repo público.
- ⏳ Reinstalar o módulo via manifest URL.
- ⏳ Mergear branch `claude/gm-reminder-notifications-zVBDp` em `main` → workflow publica v0.4.0.
- ⏳ Testar a classe Hurricane Knight dentro do Foundry (level-up wizard, scale values em activities, active effects passivos, escolha de subclasse, escolha de resistência no Storm Knight em L3 + L14).
- ⏳ Testar o sistema de lembretes do GM (ativar, ver post-it aparecer/sumir, arrastar, reload preservar posição, dispensar manual, gerenciar lista, isolamento de jogador).
- ⏳ Ajustes que possam ser necessários após os testes reais.

---

## Convenções técnicas (referência rápida)

### Compêndio (Hurricane Knight)
- IDs Foundry: exatamente 16 chars alfanuméricos `[A-Za-z0-9]`. Sem hífens, sem underscores.
- `_key` no JSON-source:
  - Items: `!items!<id>`
  - Folders: `!folders!<id>`
  - **Embedded effects: `!items.effects!<itemId>.<effectId>`** (esquecer disso é a causa do `LEVEL_INVALID_KEY`)
- UUID de referência cross-compêndio dentro do mesmo módulo:
  `Compendium.meu-modulo-rpg.hurricane-knight.Item.<feature-id>`
- Activities em `system.activities` como objeto chaveado por id (não array).
- Item-level uses em `system.uses` (max + recovery array). Activities consomem via `consumption.targets: [{type: "itemUses", value: "1"}]`.
- Save DC: usar `save.dc = { calculation: "cha", formula: "" }` — o sistema calcula 8 + PB + mod CHA sozinho (mais limpo que `calculation: ""` + `formula: "..."`).
- Active Effect change modes: 0=CUSTOM, 1=MULTIPLY, 2=ADD, 3=DOWNGRADE, 4=UPGRADE, 5=OVERRIDE.
- `transfer: true` em AE = aplica automaticamente ao ator quando o item é equipado/adquirido.
- `transfer: false` + `disabled: true` em AE + activity tem `effects: [{ _id }]` = aplica via activity ao usar.

### Scripts/UI (sistema de lembretes e features futuras)
- `module.json` carrega tudo via `esmodules` (não `scripts`); o entry é `scripts/main.js`.
- `MODULE_ID` é exportado de `scripts/reminders.js` e importado em `main.js` / `reminders-config.js` — fonte única.
- Settings registradas no hook `init`, não `ready` (Foundry exige settings antes de `ready`).
- `game.settings.register` com `restricted: true` esconde da UI para não-GMs; combinar com gate `game.user.isGM` em runtime para defesa em camadas.
- Para gating de funcionalidades GM-only em hooks, sempre `if (!game.user.isGM) return;` no topo do callback.
- ApplicationV2: usar `foundry.applications.api.ApplicationV2` + `HandlebarsApplicationMixin`. Handlers de UI declarados via `static DEFAULT_OPTIONS.actions = { actionName: ... }` e atributos `data-action="actionName"` no template HBS. Métodos podem ser static — V2 chama com `this` ligado à instância.
- Templates HBS pré-carregados via `loadTemplates(['modules/meu-modulo-rpg/templates/...'])` no `init`.
- Texto vindo do usuário → sempre `element.textContent = ...`, nunca `innerHTML`, para evitar XSS.
- Drag em DOM solto → pointer events nativos (`pointerdown`/`pointermove`/`pointerup` + `setPointerCapture`); não usar `foundry.utils.Draggable` (acoplado a `Application`).
- Comentários PT-BR só quando o porquê não é óbvio. Strings de UI inline em PT-BR (sem pasta `lang/` por enquanto).

---

## Histórico de sessões

### 2026-05-12 — implementação completa
- Pesquisa, planejamento e perguntas-chave esclarecidas com o usuário.
- 30 documentos JSON criados em `packs/hurricane-knight/_source/`.
- Build local validado (`npm run build:packs`) → 42 keys no LevelDB (4 folders + 30 items + 8 effects).
- Bug encontrado e corrigido: embedded effects exigem `_key` explícito (`!items.effects!<itemId>.<effectId>`).
- Commit + push na branch `claude/foundry-new-feature-WCcV6`.

### 2026-05-12 — release v0.3.0
- Adicionado campo `manifest` no `module.json`.
- Workflow atualizado: 3 triggers, idempotência, sobe `module.json` como asset.
- Sandbox bloqueou push direto para `main` e push de tags; resolvido via PR + merge pelo GitHub MCP API.
- PR #1 mergeado em main, sha `13b8cdd`; workflow rodou e publicou v0.3.0.
- Erro "no manifest URL" no Foundry → diagnóstico: repo é privado, GitHub retorna 404 para clientes anônimos.
- Usuário aprovou tornar o repo público.

### 2026-10-29 — entrega por feature (v0.8.3)
- O GM **não dá a classe**: entrega as features direto na ficha conforme a afinidade. Por isso nada pode depender de `@scale` (só existe com classe/subclasse na ficha). Fórmulas com `@details.level` (nível total) e `@prof`, conferidas contra as tabelas nos níveis 1–20. Os ScaleValues da classe continuam lá, sem uso pelas features.
- Pré-requisito exibido: "Tempestuoso N" ; subclasses (v0.8.4): "Trovão da Tempestade N" (Storm Knight) e "Gume da Tempestade N" (Steel Wind Warrior). Só a etiqueta — nomes dos itens seguem em inglês.
- Gramática de rolagem do v13 aceita `(expr)dN` e `1d(expr)` (lido em `client/dice/grammar.pegjs`).

### 2026-10-29 — revisão da classe no VTT (v0.8.1)
- Usuário revisou a classe no Foundry (dnd5e **5.1.10** instalado, não 5.3). Ajustes descritos no CHANGELOG [0.8.1].
- `npm run build:packs` local ok (41 keys). Publicada v0.8.1 e instalada no servidor (troca de pasta com o Foundry sem mundo aberto + `pm2 restart foundry`; backup da 0.7.0 em `~/backup-modulos/`).
- **Armadilha do release:** enviar commit e tag no mesmo push faz os dois runs do workflow verem a tag e pularem a release. Enviar `main` primeiro (como o `release.sh`) ou só `main` + deixar o workflow criar a tag. Conserto usado: apagar a tag remota + `gh workflow run release.yml`.

### 2026-05-13 — sistema de lembretes do GM (v0.4.0 em branch)
- Pesquisa do código existente (apenas alerta de combate em `main.js`, sem settings, sem CSS, sem i18n).
- Perguntas-chave alinhadas com o usuário: janela dedicada para edição da lista, drag com persist por usuário, ordem sequencial cíclica, extras = botão fechar + toggle global.
- Plano final escrito em `/root/.claude/plans/preciso-criar-uma-funcionalidade-valiant-fern.md`.
- Implementação:
  - `scripts/reminders.js` (ReminderManager singleton com ciclo, timers, drag, fade in/out).
  - `scripts/reminders-config.js` (ReminderListConfig — ApplicationV2 + HandlebarsApplicationMixin).
  - `styles/reminders.css` (post-it amarelo + janela de gerenciamento).
  - `templates/reminders-config.hbs` (template Handlebars).
  - `scripts/main.js` modificado (5 settings + 1 menu + hook ready instanciando o manager).
  - `module.json` bumpado para `0.4.0` + campo `styles`.
  - `CHANGELOG.md` com entrada `[0.4.0]`.
- Sintaxe validada com `node --check`.
- Commit `fd4caf8` na branch `claude/gm-reminder-notifications-zVBDp`; push feito.
- PR ainda **não criado** — aguardando confirmação do usuário antes de abrir.

### 2026-10-03 — ocultar elevação dos tokens (v0.6.0)
- Pedido no contexto de mapas com Levels (subsolo/chão/telhado): o "-10 ft" acima do token incomodava.
- Implementado `elevation-tooltip.js` + `elevation-viewers-config.js` + template + CSS; settings e menu em `main.js`.
- Sintaxe validada com `node --check`. Teste real no Foundry pendente.

### 2026-10-22 — telhado à luz da tocha (v0.8.0)
- Lido o código do core v13 (máscara de visão, iluminação por profundidade, fontes de luz), do Better Roofs (só modo "mostrar") e do Levels 6 (visibilidade de tile/névoa). Implementado `telhado-tocha.js` + setting + checkbox no tile. `node --check` ok. Teste real pendente.

### 2026-10-14 — clima por andar (v0.7.0)
- Neve do FXMaster no subsolo para quem não tinha token selecionado. Lido o código do FXMaster 7.2.2 (gate `pov`) e do Levels 6 (`levelsUiChangeLevel`).
- Implementado `clima-por-andar.js` + setting. `node --check` ok. Teste real no Foundry pendente.
