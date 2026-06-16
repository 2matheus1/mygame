# Aventura do Fagulha — Jogo 2D de Plataforma (Phaser 3)

Jogo 2D de plataforma lateral, estilo retrô (inspirado em Super Mario World, mas
com identidade própria), feito com **HTML + CSS + JavaScript + Phaser 3** e
empacotado com **Vite**.

São **3 fases jogáveis**, com personagem controlável, pulo, bola de fogo,
inimigos que patrulham e atiram, projéteis, sistema de vidas, dano,
invencibilidade, HUD fixo, câmera com rolagem lateral, vitória e reinício.

> **Importante:** o jogo **não usa nenhuma imagem ou áudio externo**. Todos os
> sprites são desenhados por código (Phaser `Graphics`) na `BootScene`, e os
> efeitos sonoros são gerados em tempo real com a Web Audio API. Assim ele roda
> direto no navegador, só com arquivos locais.

---

## Como rodar

### Opção recomendada (Vite)

```bash
npm install
npm run dev
```

Abra o endereço que o Vite mostrar (geralmente `http://localhost:5173`).

Para gerar a versão de produção:

```bash
npm run build      # gera a pasta dist/
npm run preview    # serve a pasta dist/ para conferir
```

### Sem build (HTML puro)

O projeto usa módulos ES (`import`). Por causa das regras de CORS dos
navegadores, **abrir o `index.html` com duplo clique (file://) não funciona**
para módulos. Use o Vite (acima) ou qualquer servidor estático simples, por
exemplo:

```bash
npx serve .
# ou
python3 -m http.server 8000
```

Se você realmente quiser usar `file://`, troque, no `index.html`, o import por
NPM pelo CDN do Phaser e ajuste os imports para a variável global `Phaser`
(há um comentário indicando isso no próprio `index.html`).

---

## Controles

| Ação                       | Teclas                        |
| -------------------------- | ----------------------------- |
| Andar para a esquerda      | `A` ou seta ←                 |
| Andar para a direita       | `D` ou seta →                 |
| Pular                      | `W`, `Espaço` ou seta ↑       |
| Lançar bola de fogo        | `F` ou `X`                    |
| Continuar / Reiniciar      | `ENTER`                       |

---

## Estrutura do projeto

```
meu-jogo/
├── index.html              # carrega o canvas e o main.js
├── style.css               # centraliza o canvas, fundo escuro, fonte retrô
├── package.json            # scripts (dev/build/preview) e dependências
├── vite.config.js          # base relativa para o build
└── src/
    ├── main.js             # cria a instância do Phaser
    ├── config/
    │   ├── gameConfig.js   # configuração do Phaser (cenas, física, pixelArt)
    │   └── settings.js     # >>> CENTRAL DE AJUSTES (balanceamento) <<<
    ├── audio/
    │   └── sfx.js          # efeitos sonoros gerados por código (Web Audio)
    ├── levels/
    │   └── levelData.js    # >>> LAYOUT DAS 3 FASES <<<
    ├── entities/
    │   ├── Player.js          # jogador: movimento, pulo, tiro, vidas, dano
    │   ├── Enemy.js           # inimigo: patrulha, detecção, disparo, morte
    │   ├── Fireball.js        # bola de fogo do jogador
    │   └── EnemyProjectile.js # projétil do inimigo
    └── scenes/
        ├── BootScene.js       # gera TODAS as texturas/animações por código
        ├── BaseLevelScene.js  # toda a lógica de uma fase (reutilizada)
        ├── LevelOneScene.js   # Fase 1 (só herda da base)
        ├── LevelTwoScene.js   # Fase 2
        ├── LevelThreeScene.js # Fase 3
        ├── GameOverScene.js   # tela de derrota (reinicia a fase)
        └── VictoryScene.js    # tela final (após a Fase 3)
```

---

## Regras de gameplay

- O jogador começa com **3 vidas**.
- Encostar em um inimigo: **−1 vida**.
- Ser atingido por projétil inimigo: **−2 vidas**.
- Cair em um buraco / fora do mapa: **morre na hora** e a fase reinicia.
- Ao tomar dano: fica **invencível por ~1,5s**, pisca, é empurrado para trás e o
  HUD é atualizado. Não toma dano repetido durante a invencibilidade.
- Cada inimigo tem **2 vidas**; cada bola de fogo tira **1** (morre com 2 tiros).
- Inimigos **patrulham** plataformas (não caem), **detectam** o jogador (até
  350px na horizontal e 80px de diferença de altura) e **disparam** projéteis
  com cooldown.
- Ao chegar na **bandeira**, a fase é concluída (ENTER para avançar).
- Quando as vidas chegam a 0, a tela de derrota aparece e a fase reinicia
  automaticamente em 2s (ou ENTER para tentar na hora).

---

## Onde alterar cada coisa

Quase todo o "balanceamento" está em **`src/config/settings.js`**:

| O que mudar                    | Onde                                            |
| ------------------------------ | ----------------------------------------------- |
| Vidas do jogador               | `settings.js` → `PLAYER.maxLives`               |
| Velocidade do jogador          | `settings.js` → `PLAYER.speed`                  |
| Força do pulo                  | `settings.js` → `PLAYER.jumpForce`              |
| Invencibilidade / empurrão     | `settings.js` → `PLAYER.invincibleMs / knockback` |
| Bola de fogo (vel./dano/etc.)  | `settings.js` → `FIREBALL`                       |
| Vida/velocidade dos inimigos   | `settings.js` → `ENEMY.maxHealth / speed`        |
| Visão e cooldown de tiro       | `settings.js` → `ENEMY.visionRange / shootCooldownMs` |
| Projétil inimigo (vel./dano)   | `settings.js` → `PROJECTILE`                      |
| Gravidade do mundo             | `settings.js` → `WORLD.gravityY`                 |
| **Layout das fases**           | `src/levels/levelData.js`                        |
| Quantidade/posição de inimigos | `src/levels/levelData.js` → `enemies[]`          |
| **Sprites (aparência)**        | `src/scenes/BootScene.js`                        |
| Sons                           | `src/audio/sfx.js`                               |

### Criar/editar uma fase

Abra `src/levels/levelData.js`. Cada fase é só um objeto de dados:

- `solids`: blocos sólidos `{ x, y, w, h, type }` (`ground`, `stone`, `crate`).
  Os **buracos** são apenas os vãos entre os blocos de chão.
- `enemies`: `{ x, y, patrolLeft, patrolRight, speed?, canShoot?, health? }`.
- `coins`: moedas decorativas `{ x, y }`.
- `decor`: enfeites sem colisão `{ key, x, y }` (`cloud`, `tree`, `bush`, etc.).
- `goal`: posição da bandeira de fim de fase.
- `spawn`: onde o jogador começa.
- `worldWidth`: largura total do mundo (a tela tem 960px; o resto rola).

### Trocar os sprites por imagens reais

Hoje os sprites são gerados em `BootScene.js`. Para usar PNGs/spritesheets:

1. Coloque os arquivos em uma pasta (ex.: `public/assets/`).
2. No `preload()` da `BootScene`, carregue com as **mesmas chaves** já usadas
   (ex.: `this.load.spritesheet('player_idle', ...)`).
3. Remova/ignore a geração por código correspondente.

O restante do jogo continua funcionando sem mudanças, pois tudo referencia as
texturas pelas chaves.

---

## Detalhes técnicos

- **Phaser 3**, Arcade Physics, `pixelArt: true`, mundo maior que a tela com
  câmera seguindo o jogador (`startFollow` + `setBounds`).
- A colisão do **fundo do mundo é desligada** para o jogador poder cair nos
  buracos; a queda é detectada e causa morte.
- Plataformas: o visual é um `TileSprite` "ladrilhado" (sensação de tilemap) e a
  colisão é um corpo estático invisível do tamanho exato do bloco.
- Projéteis (bola de fogo e tiro inimigo) usam **pools** (grupos reutilizáveis)
  para não criar/destruir objetos a cada disparo.
- Fundo com **parallax** em 3 camadas (montanhas, nuvens, colinas).
