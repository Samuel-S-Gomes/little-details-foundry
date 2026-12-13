# Changelog

Todas as mudanças notáveis neste projeto serão documentadas aqui.

O formato segue [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/).

---

## [0.15.1] — 2026-12-13
### Corrigido
- Sala de espera: título e mensagem já aparecem no início do carregamento (antes ficava só a caixa vazia até o mundo terminar de carregar).

## [0.15.0] — 2026-12-13
### Adicionado
- Sala de espera: vídeo de fundo em loop, sem som (setting `sala-espera-video`, padrão `assets/sala-espera/fundo.mp4`), com a mensagem numa caixa escura translúcida por cima.

## [0.14.8] — 2026-12-13
### Corrigido
- Sala de espera: a barra "Carregando <cena>" e o mapa não aparecem mais ao entrar (sala aplicada já no hook `setup`).

## [0.14.7] — 2026-12-13
### Alterado
- Sala de espera: aviso "Clique em qualquer lugar." sem emoji.

## [0.14.6] — 2026-12-13
### Alterado
- Sala de espera: texto "Por favor, aguarde enquanto escuta um jazz suave."

## [0.14.5] — 2026-12-13
### Alterado
- Sala de espera: textos do painel ("O Mestre está preparando sua sessão." / "Por favor, aguarde enquanto escuta um jazz suave." / "Clique em qualquer lugar.").

## [0.14.4] — 2026-12-13
### Alterado
- Sala de espera: cartão do personagem mostra o token inteiro (sem recorte circular).

## [0.14.3] — 2026-12-13
### Corrigido
- Sala de espera: aviso de "só leitura" não aparece mais duplicado (no máximo um a cada 3 s).

## [0.14.2] — 2026-12-13
### Alterado
- Sala de espera: a música tenta tocar sozinha ao entrar (elemento `<audio>` próprio); se o navegador bloquear o autoplay, toca no primeiro clique/tecla e o painel mostra o aviso.

## [0.14.1] — 2026-12-13
### Corrigido
- Sala de espera: some também o que outros módulos põem fora da interface (HUD do Calendaria etc.); só ficam o painel, as fichas e as dicas.

## [0.14.0] — 2026-12-13
### Adicionado
- **Sala de espera**: botão de ampulheta na barra de Tokens (Mestre). Ligada, jogadores não veem mapa nem interface; só um painel com os próprios personagens, ficha em modo leitura (campos desativados, sem rolar, arrastar ou menu). Toda criação/edição/exclusão de documento por jogador é barrada.
- Música de espera em loop para o jogador (settings `sala-espera-musica`, com seletor de arquivo, e volume); as playlists do mundo ficam mudas para ele e voltam ao volume anterior ao sair.

## [0.13.2] — 2026-11-24
- Ações de arma: o botão de TR rola para os alvos do ataque (ou tokens selecionados), nunca para o personagem de quem clicou.

## [0.13.1] — 2026-11-24
- Ações de arma: a coluna Fórmula da ficha não lista mais o dano das ações de arma (só das activities normais).

## [0.13.0] — 2026-11-24
- Ações de arma (homebrew): `scripts/acoes-arma.js` bloqueia a ação se a arma não estiver equipada ou sem proficiência e põe no card o botão de TR do alvo (CD = 8 + mod. + prof.). As activities são gravadas pela macro `Foundry/macros/acoes-arma/acoes-arma.js`.

## [0.12.3] — 2026-11-18

### Corrigido
- Exportar ficha: usos com fórmula que o sistema não resolve (ex.: `@scale.fighter.action-surge` em classe importada sem a escala) apareciam crus na lista de características. Agora a fórmula é avaliada com os dados do item; se não der número, os usos são omitidos.

---

## [0.12.2] — 2026-11-18

### Alterado
- Exportar ficha: descrições das características correm por **Aliados e Organizações → Outras Características** com a mesma fonte, e só o que sobra vai para o anexo; descrições repetidas (ex.: Spellcasting de várias classes) entram uma vez.
- Anexo em **duas colunas**, fonte 6,5 com nomes em negrito, ordenado (características, história, magias). Ficha do Del Nailo: de 11 para 5 páginas.

### Corrigido
- Tags do Plutonium/5etools (`@item[longsword|phb]`, `{@spell ...}`) e `&Reference[...]` apareciam cruas no texto.

---

## [0.12.1] — 2026-11-18

### Corrigido
- Exportar ficha: o download falhava ("Algo deu errado") porque o arquivo temporário era apagado 100 ms depois do clique; agora fica disponível por 1 minuto.

---

## [0.12.0] — 2026-11-18

### Adicionado
- **Exportar ficha (PDF)** no menu ⋮ da ficha de personagem (dnd5e): preenche a ficha oficial em PT-BR (3 páginas, campos editáveis) com atributos, salvaguardas, perícias, CA, PV, dados de vida, testes contra a morte, ataques, proficiências, equipamento (com conteúdo das mochilas), moedas, personalidade, detalhes, história, retrato, características (lista + descrições) e magias por círculo (preparadas marcadas, espaços totais/usados, pacto). Cada campo usa a maior fonte que cabe; o que não cabe nem em fonte mínima vai para páginas de anexo no fim.

---

## [0.11.0] — 2026-11-17

### Adicionado
- **Ajustar partículas do clima do Calendaria** (setting de mundo, ligada por padrão): quando o Calendaria liga um efeito do FXMaster na cena, o GM troca tamanho, quantidade, velocidade, duração, opacidade e cor das partículas pelos valores do campo `fxAjustes` do clima (ex.: `{ snow: { scale: 0.8, speed: 2 } }`, na escala dos presets do FXMaster). Vale para clima sorteado, escolhido à mão e depois de recarregar a página.

---

## [0.10.0] — 2026-10-30

### Adicionado
- **Fixar janelas**: uma janela fixada não fecha com ESC nem com o botão ✕ (nem a do Levels, cuja limpeza ao fechar nem chega a rodar). Fixar = **duplo clique direito** na barra de título; soltar = clicar no alfinete que aparece ao lado do título. Fechamentos feitos pelo próprio sistema (troca de cena, documento apagado) continuam valendo e soltam o pin.
  - Setting de cliente **"Gesto para fixar janela"**: duplo clique direito (padrão), Shift + clique direito, duplo clique do meio ou desligado.
  - Atalho de teclado opcional **"Fixar/soltar a janela ativa"** (sem tecla padrão; definir em Configurar Controles).
- **Módulos visíveis só para o Mestre** (setting de mundo, ligada por padrão): jogadores não veem "Gerenciar Módulos", "Detalhes de Suporte" (que também lista os módulos) nem a contagem de módulos na aba Configurações, e essas janelas se recusam a abrir para eles. Só interface — os dados continuam acessíveis pelo console.

---

## [0.9.1] — 2026-10-30

### Corrigido
- Hurricane Knight: nome da feature "Lighting Destruction" → **"Lightning Destruction"** (item e tabela da subclasse Storm Knight).

---

## [0.9.0] — 2026-10-30

### Adicionado
- Hurricane Knight — **notas condicionais** nas descrições: `@HKSe[<id da feature>]{Título: texto}` só aparece se a ficha tiver aquela feature (fora de ficha, no compêndio, aparece sempre). Usado em Destructive Tornado (Storm Heart, Thunderous Storm) e Hurricane Strike (Thunder Blast, Steel Cyclone). A linha separadora só aparece quando há nota visível.

---

## [0.8.5] — 2026-10-30

### Alterado
- Hurricane Knight — **Lightning Destruction**: o texto da magia saiu da feature; fica só o link para *Chain Lightning* do SRD (`dnd5e.spells`). A ação da feature continua igual.

---

## [0.8.4] — 2026-10-29

### Alterado
- Hurricane Knight: pré-requisito exibido nas features das subclasses — "Steel Wind Warrior N" → "Gume da Tempestade N", "Storm Knight N" → "Trovão da Tempestade N".

---

## [0.8.3] — 2026-10-29

### Alterado — Hurricane Knight entregue por feature (sem a classe na ficha)
- Valores de escala (`@scale.hurricane-knight.*`, `@scale.storm-knight.*`, `@scale.steel-wind-warrior.*`) trocados por fórmulas sobre o **nível total do personagem** (`@details.level`) e o PB — mesmos números da tabela original, funcionam sem classe/subclasse: alcance do Air Blast/Thunder Blast (`5 × PB`), voo do Gale Step/Defensive Gust (`10 × PB`), dano de Destructive Tornado, Thunder Blast, Storm Heart, Electrify e Rage Tornado, usos de Defensive Gust e Wind Body.
- Linhas "Current …" removidas do texto (o valor aparece nas etiquetas da ação e no card de chat).
- Defensive Gust: a ação usa a distância do Gale Step (antes usava o deslocamento a pé).
- Pré-requisito das features da classe: "Hurricane Knight N" → "Tempestuoso N".

---

## [0.8.2] — 2026-10-29

### Alterado
- Hurricane Knight: removidas as "Foundry notes" do texto das features (One With the Storm, Floating Step, Knight Order, Steel Cyclone, Storm Heart, Thunder Blast, Thunderous Storm, Wind Armor, Wind Heart) e a observação de template do Air Control.

---

## [0.8.1] — 2026-10-29

### Alterado — Hurricane Knight (revisão no VTT)
- **Thunder Blast** saiu do Air Blast e virou activity do próprio item Thunder Blast (só o Storm Knight recebe). Ataque à distância (classificação "arma"), dano relâmpago **ou** trovão escolhido no diálogo de dano.
- **Thunder Blast** ganhou a activity **Hurricane Strike (Lightning)**: a opção de relâmpago só existe para o Storm Knight.
- **Storm Heart**: dano extra com escolha relâmpago/trovão no diálogo de dano.
- **Floating Step**: efeito Midi-QOL removido; a feature é só informativa.
- **Wind Armor**: o efeito não mexe mais na CA. Vira marcador no token até o início do próximo turno (DAE `turnStart`; 1 rodada/6 s de reserva).
- **Defensive Gust**: move até a distância do Gale Step (era "floating step speed", erro de digitação do original). Novo scale value `@scale.hurricane-knight.gale-step-distance` (20/30/40/50/60 ft nos níveis 3/5/9/13/17), mostrado no texto do Gale Step e do Defensive Gust.
- **Wind Body**: texto da magia removido; link para *Investiture of Wind* do compêndio Magia (`coisas-dnd`).

### Corrigido
- Valores de escala no texto das features (`@scale...`) apareciam crus; agora usam `[[lookup ...]]` e mostram o valor atual quando o item está numa ficha.
- IDs de activity do Air Blast com 15 caracteres (o Foundry exige 16).
- Erros de texto: "lighting" → "lightning", "were" → "where", concordâncias e frases quebradas (Floating Step, Gale Step, Whirlwind Ward, Rage Tornado, Electrify etc.). Knight Order agora cita os níveis reais da subclasse (6, 11, 14).

---

## [0.8.0] — 2026-10-22

### Adicionado
- Feature **Telhado à luz da tocha**: o telhado de um prédio, visto de fora, aparece só até onde a luz que o token carrega (tocha, lanterna) ou a visão no escuro alcança — e inteiro de dia (luz global da cena). Resolve o telhado sumindo na névoa porque as paredes cortam a linha de visão, sem o "Reveals Fog of War" do Better Roofs revelar o telhado inteiro no escuro.
  - Só age quando o token enxerga algum pedaço do prédio, está abaixo do telhado e o telhado não está esmaecido (token embaixo dele).
  - Nova opção **"Telhado à luz da tocha"** na aba Sobreposição da configuração do tile (liga por telhado).
  - Nova setting **"Telhado à luz da tocha"** (world, restrita ao GM, ligada por padrão) para desligar tudo.
  - Por cliente: recorte na máscara de visão + luz virtual local (sem paredes, sem cor) para o telhado não ficar escuro. Luzes do cenário não entram no recorte.

---

## [0.7.0] — 2026-10-14

### Adicionado
- Feature **Esconder clima abaixo do chão**: some com as partículas do FXMaster (neve, chuva...) na tela de quem está vendo um andar com elevação negativa — token selecionado, andar do widget do Levels (GM) ou token do próprio jogador. Decisão local por cliente; atualiza ao selecionar token, mudar elevação ou trocar de andar no Levels.
  - Nova setting **"Esconder clima abaixo do chão"** (world, restrita ao GM, ligada por padrão).

---

## [0.6.0] — 2026-10-03

### Adicionado
- Feature **Ocultar elevação dos tokens**: esconde o número de elevação (ex.: `-10 ft`) que o Foundry desenha acima dos tokens.
  - Nova setting **"Ocultar elevação dos tokens"** (world, restrita ao GM, ligada por padrão) para ligar/desligar.
  - Novo menu **"Quem vê a elevação"** com uma checkbox por usuário (nome, papel e status de conexão). Por padrão só o GM vê.
  - Mudanças valem na hora para todos os clientes conectados, sem recarregar.

 — 2026-06-23

### Corrigido
- **Recapitulador não era consumido** após a rolagem (o efeito permanecia no ator). A causa: o consumo dependia de casar o estado da checkbox entre dois hooks via um `Set` de UUIDs, frágil em alguns fluxos. Agora a intenção de consumo é gravada **no próprio objeto de configuração da rolagem** (compartilhado entre `dnd5e.buildRollConfig` e `dnd5e.postRollConfiguration`), garantindo que o efeito seja deletado exatamente quando a rolagem é confirmada com a checkbox marcada.
- **Checkbox agora é injetada dentro do `<form>`** do diálogo (via `app.form`), garantindo que entre no `FormData` e dispare a reconstrução da rolagem — sem isso, o `+2` podia não ser aplicado.
- **Ícone do Recapitulador agora aparece no token.** O Active Effect ganhou `statuses`, tornando-o "temporário" aos olhos do Foundry, que então desenha o ícone sobre o token (como o Arcane Armor).

---

## [0.5.0] — 2026-06-23

### Adicionado
- Feature **Recapitulador**: um Active Effect que concede **+2 de uso único** a qualquer rolagem do dnd5e.
  - Enquanto o ator tem o efeito, toda rolagem abre o modal padrão com uma checkbox extra **"Usar Recapitulador (+2)"**.
  - Marcar a checkbox e confirmar a rolagem soma o `+2` na fórmula e **consome o efeito** (deleta automaticamente). Marcar/desmarcar sem rolar, ou fechar o modal, não consome nada.
  - Funciona para o **GM e todos os jogadores**, cada um na própria rolagem — os hooks são carregados via esmodule em todos os clientes.
  - Nova setting **"Ativar Recapitulador"** (world, restrita ao GM) para ligar/desligar a feature.
  - API do módulo (`game.modules.get('meu-modulo-rpg').api`) com `apply`, `remove`, `toggle`, `applyToSelected`, `toggleSelected` para uso via macro.

### Corrigido
- Legibilidade da janela **"Gerenciar Lembretes"**: o texto das mensagens e dos botões ficava claro sobre fundo claro (invisível) quando o Foundry aplicava tema escuro à janela. Agora a janela usa fundo de pergaminho com texto escuro explícito.

---

## [0.4.1] — 2026-05-15

### Corrigido
- Erro ao abrir o menu **"Gerenciar Lembretes"**: `Template part "form" must render a single HTML element`. O template `templates/reminders-config.hbs` tinha `<header>`, `<section>` e `<footer>` como irmãos no topo, mas o `ApplicationV2 + HandlebarsApplicationMixin` do Foundry v13 exige que cada part renderize um único elemento raiz. Tudo foi envolvido em um `<div class="mmr-reminders-root">`; CSS não precisou ser ajustado (seletores já são descendentes de `#mmr-reminders-config`).

---

## [0.4.0] — 2026-05-13

### Adicionado
- Sistema de **lembretes em pop-up para o GM** (estilo post-it):
  - Carrossel cíclico de mensagens visíveis apenas para o GM.
  - Cada post-it aparece a cada `X` segundos e some sozinho após `Y` segundos (ambos configuráveis).
  - Botão `×` no canto do card para dispensar manualmente sem esperar o tempo.
  - Card arrastável com posição salva por usuário (client setting).
- Janela dedicada **"Gerenciar Lembretes"** acessível pelas configurações do módulo:
  - Adicionar, editar e remover mensagens individualmente.
  - Mensagens vazias são descartadas automaticamente ao salvar.
- Toggle global **"Ativar lembretes do GM"** nas settings para ligar/desligar todo o sistema.

### Infraestrutura
- Primeira UI configurável do módulo: ApplicationV2 + HandlebarsApplicationMixin (Foundry v13).
- `module.json` agora declara `styles/reminders.css`.
- Novo template Handlebars em `templates/reminders-config.hbs`.

---

## [0.3.1] — 2026-05-12

### Corrigido
- Ícones das features da Hurricane Knight: paths apontavam para arquivos inexistentes na biblioteca core do Foundry, exibindo o fallback. Substituídos por paths confirmados (cruzados com `spell-icon-migration.json` do dnd5e e fontes oficiais do compêndio do sistema).

---

## [0.3.0] — 2026-05-12

### Adicionado
- Compêndio `Hurricane Knight` (Item) com a classe homebrew completa de D&D 5e (1–20):
  - Classe `Hurricane Knight` com 24 advancements (hit die d10, proficiências, skill choice, item grants, 5 ASIs, slot de subclass no 3, 3 scale values).
  - Subclasses `Steel Wind Warrior` e `Storm Knight` com suas próprias progressões.
  - 27 features (15 da classe + 12 de subclasses) com activities, scale values e active effects.
  - Starting equipment configurado para o wizard de criação.
  - Compatibilidade com Midi-QOL para integrações de vantagem/desvantagem.

### Infraestrutura
- Pipeline de build dos compêndios via `@foundryvtt/foundryvtt-cli` (`tools/build-packs.mjs`).
- Workflow `release.yml` agora compila o LevelDB no GitHub Actions antes de empacotar o `.zip`.
- `.gitignore` ignora os artefatos LevelDB; versionamos apenas os JSON-fonte.
- `module.json` declara o pack `hurricane-knight` e bump de compatibilidade do dnd5e para 5.0.0+ (verificado em 5.3.2).

---

## [0.1.0] — 2026-04-27

### Adicionado
- Alerta ao GM quando personagem com item vigiado equipado sofre dano (`Item.0otYDkF02RnuX8Gy`)
- Pop-up exclusivo ao GM exibindo nome do personagem e variação de HP
