/* ===========================================================================
   levelData.js
   ---------------------------------------------------------------------------
   >>> ONDE ALTERAR O LAYOUT DAS FASES <<<

   Cada fase e descrita por dados puros (sem logica). A BaseLevelScene le
   esses dados e monta o mundo. Para criar/editar uma fase, mexa aqui.

   Formato de cada fase:
   {
     name:       texto exibido no HUD ("Fase 1")
     next:       chave da proxima cena (ou null para a ultima)
     worldWidth: largura total do mundo (a tela tem 960px)
     spawn:      { x, y } posicao inicial do jogador
     solids:     blocos solidos -> { x, y, w, h, type }
                 type: 'ground' (chao), 'stone' (plataforma), 'crate' (caixa)
                 x,y = canto superior esquerdo do bloco
     enemies:    inimigos -> { x, y, patrolLeft, patrolRight, speed?, canShoot?, health? }
     coins:      moedas decorativas -> { x, y }
     decor:      enfeites sem colisao -> { key, x, y, scale?, scrollFactor? }
                 keys: cloud, mountain, bush, tree, flower, rock, sign
     goal:       objetivo final -> { x, y }  (base da bandeira)
   }

   Convencoes uteis:
   - O topo do chao principal fica em y = 480 (altura do mundo = 540).
   - Buracos sao simplesmente "vaos" entre os blocos de chao.
   =========================================================================== */

const GROUND_TOP = 480;
const GROUND_H = 60;

/* --------------------------------------------------------------------------
   FASE 1 - Introducao (anda, pula, atira, primeiro projetil)
   -------------------------------------------------------------------------- */
const level1 = {
  name: "Fase 1",
  next: "LevelTwoScene",
  worldWidth: 3200,
  spawn: { x: 90, y: 430 },
  solids: [
    // Chao principal dividido em segmentos (os vaos sao os buracos)
    { x: 0, y: GROUND_TOP, w: 680, h: GROUND_H, type: "ground" }, // inicio
    { x: 770, y: GROUND_TOP, w: 730, h: GROUND_H, type: "ground" }, // buraco 1 (680-770)
    { x: 1600, y: GROUND_TOP, w: 680, h: GROUND_H, type: "ground" }, // buraco 2 (1500-1600)
    { x: 2420, y: GROUND_TOP, w: 780, h: GROUND_H, type: "ground" }, // buraco 3 grande (2280-2420)

    // Plataformas elevadas
    { x: 320, y: 372, w: 160, h: 24, type: "stone" }, // plataforma com moedas
    { x: 980, y: 360, w: 170, h: 24, type: "stone" }, // plataforma com inimigo
    { x: 1680, y: 384, w: 130, h: 24, type: "stone" }, // suspensa
    { x: 1880, y: 300, w: 130, h: 24, type: "stone" }, // suspensa (alta)
    { x: 2080, y: 372, w: 130, h: 24, type: "stone" }, // suspensa

    // Obstaculos (caixas)
    { x: 560, y: 448, w: 32, h: 32, type: "crate" },
    { x: 1320, y: 448, w: 32, h: 32, type: "crate" },
    { x: 1352, y: 448, w: 32, h: 32, type: "crate" },
  ],
  enemies: [
    { x: 480, y: 440, patrolLeft: 360, patrolRight: 640, canShoot: false }, // 1 - ensina ataque
    { x: 1060, y: 330, patrolLeft: 990, patrolRight: 1140, canShoot: false }, // 2 - plataforma
    { x: 1760, y: 440, patrolLeft: 1620, patrolRight: 1960, canShoot: true }, // 3 - atira
    { x: 1930, y: 270, patrolLeft: 1885, patrolRight: 2000, canShoot: true, speed: 70 }, // 4 - suspensa
    { x: 2760, y: 440, patrolLeft: 2480, patrolRight: 3060, canShoot: true, speed: 110 }, // 5 - desafio
  ],
  coins: [
    { x: 350, y: 336 },
    { x: 390, y: 336 },
    { x: 430, y: 336 },
    { x: 1020, y: 324 },
    { x: 1900, y: 264 },
    { x: 2120, y: 336 },
  ],
  decor: [
    { key: "sign", x: 150, y: GROUND_TOP },
    { key: "bush", x: 250, y: GROUND_TOP },
    { key: "tree", x: 900, y: GROUND_TOP },
    { key: "flower", x: 430, y: GROUND_TOP },
    { key: "flower", x: 1180, y: GROUND_TOP },
    { key: "rock", x: 2050, y: GROUND_TOP },
    { key: "bush", x: 2600, y: GROUND_TOP },
    { key: "tree", x: 3000, y: GROUND_TOP },
    { key: "flower", x: 2900, y: GROUND_TOP },
  ],
  goal: { x: 3120, y: GROUND_TOP },
};

/* --------------------------------------------------------------------------
   FASE 2 - Mais plataformas suspensas e mais atiradores
   -------------------------------------------------------------------------- */
const level2 = {
  name: "Fase 2",
  next: "LevelThreeScene",
  worldWidth: 3400,
  spawn: { x: 90, y: 430 },
  solids: [
    { x: 0, y: GROUND_TOP, w: 560, h: GROUND_H, type: "ground" },
    { x: 700, y: GROUND_TOP, w: 520, h: GROUND_H, type: "ground" }, // buraco
    { x: 1360, y: GROUND_TOP, w: 480, h: GROUND_H, type: "ground" }, // buraco
    { x: 2000, y: GROUND_TOP, w: 520, h: GROUND_H, type: "ground" }, // buraco
    { x: 2680, y: GROUND_TOP, w: 720, h: GROUND_H, type: "ground" }, // buraco grande

    // Escadinha de plataformas
    { x: 560, y: 400, w: 110, h: 24, type: "stone" },
    { x: 980, y: 350, w: 120, h: 24, type: "stone" },
    { x: 1240, y: 300, w: 120, h: 24, type: "stone" },
    { x: 1560, y: 360, w: 130, h: 24, type: "stone" },
    { x: 1860, y: 320, w: 120, h: 24, type: "stone" },
    { x: 2120, y: 380, w: 120, h: 24, type: "stone" },
    { x: 2360, y: 300, w: 120, h: 24, type: "stone" },

    // Obstaculos
    { x: 360, y: 448, w: 32, h: 32, type: "crate" },
    { x: 1140, y: 448, w: 32, h: 32, type: "crate" },
    { x: 1172, y: 416, w: 32, h: 32, type: "crate" },
    { x: 2580, y: 448, w: 32, h: 32, type: "crate" },
  ],
  enemies: [
    { x: 320, y: 440, patrolLeft: 200, patrolRight: 520, canShoot: false },
    { x: 1040, y: 320, patrolLeft: 985, patrolRight: 1090, canShoot: false, speed: 70 },
    { x: 1620, y: 330, patrolLeft: 1565, patrolRight: 1680, canShoot: true, speed: 70 },
    { x: 1900, y: 290, patrolLeft: 1865, patrolRight: 1970, canShoot: true, speed: 70 },
    { x: 2200, y: 440, patrolLeft: 2010, patrolRight: 2500, canShoot: true, speed: 100 },
    { x: 3000, y: 440, patrolLeft: 2700, patrolRight: 3340, canShoot: true, speed: 120 },
  ],
  coins: [
    { x: 600, y: 364 },
    { x: 1020, y: 314 },
    { x: 1280, y: 264 },
    { x: 1900, y: 284 },
    { x: 2400, y: 264 },
    { x: 3200, y: 444 },
  ],
  decor: [
    { key: "sign", x: 140, y: GROUND_TOP },
    { key: "tree", x: 460, y: GROUND_TOP },
    { key: "bush", x: 820, y: GROUND_TOP },
    { key: "flower", x: 760, y: GROUND_TOP },
    { key: "rock", x: 1450, y: GROUND_TOP },
    { key: "tree", x: 2150, y: GROUND_TOP },
    { key: "bush", x: 2780, y: GROUND_TOP },
    { key: "flower", x: 3100, y: GROUND_TOP },
  ],
  goal: { x: 3320, y: GROUND_TOP },
};

/* --------------------------------------------------------------------------
   FASE 3 - Desafio final: buracos largos, muitos atiradores
   -------------------------------------------------------------------------- */
const level3 = {
  name: "Fase 3",
  next: null, // ultima fase -> VictoryScene
  worldWidth: 3600,
  spawn: { x: 90, y: 430 },
  solids: [
    { x: 0, y: GROUND_TOP, w: 480, h: GROUND_H, type: "ground" },
    { x: 640, y: GROUND_TOP, w: 360, h: GROUND_H, type: "ground" }, // buraco
    { x: 1180, y: GROUND_TOP, w: 360, h: GROUND_H, type: "ground" }, // buraco
    { x: 1760, y: GROUND_TOP, w: 360, h: GROUND_H, type: "ground" }, // buraco
    { x: 2320, y: GROUND_TOP, w: 420, h: GROUND_H, type: "ground" }, // buraco
    { x: 2960, y: GROUND_TOP, w: 640, h: GROUND_H, type: "ground" }, // reta final

    // Plataformas de travessia
    { x: 520, y: 400, w: 96, h: 24, type: "stone" },
    { x: 1040, y: 360, w: 110, h: 24, type: "stone" },
    { x: 1300, y: 300, w: 110, h: 24, type: "stone" },
    { x: 1600, y: 360, w: 110, h: 24, type: "stone" },
    { x: 1880, y: 320, w: 110, h: 24, type: "stone" },
    { x: 2160, y: 280, w: 110, h: 24, type: "stone" },
    { x: 2440, y: 360, w: 110, h: 24, type: "stone" },
    { x: 2700, y: 320, w: 110, h: 24, type: "stone" },

    // Obstaculos
    { x: 300, y: 448, w: 32, h: 32, type: "crate" },
    { x: 332, y: 416, w: 32, h: 32, type: "crate" },
    { x: 3100, y: 448, w: 32, h: 32, type: "crate" },
  ],
  enemies: [
    { x: 300, y: 440, patrolLeft: 180, patrolRight: 440, canShoot: false, speed: 90 },
    { x: 820, y: 440, patrolLeft: 660, patrolRight: 980, canShoot: true, speed: 90 },
    { x: 1340, y: 270, patrolLeft: 1305, patrolRight: 1400, canShoot: true, speed: 70 },
    { x: 1920, y: 290, patrolLeft: 1885, patrolRight: 1980, canShoot: true, speed: 80 },
    { x: 2200, y: 250, patrolLeft: 2165, patrolRight: 2260, canShoot: true, speed: 80 },
    { x: 2520, y: 440, patrolLeft: 2330, patrolRight: 2720, canShoot: true, speed: 110 },
    { x: 3250, y: 440, patrolLeft: 2980, patrolRight: 3520, canShoot: true, speed: 130 },
  ],
  coins: [
    { x: 540, y: 364 },
    { x: 1080, y: 324 },
    { x: 1340, y: 264 },
    { x: 1920, y: 284 },
    { x: 2200, y: 244 },
    { x: 2720, y: 284 },
    { x: 3400, y: 444 },
  ],
  decor: [
    { key: "sign", x: 140, y: GROUND_TOP },
    { key: "rock", x: 380, y: GROUND_TOP },
    { key: "tree", x: 900, y: GROUND_TOP },
    { key: "bush", x: 1250, y: GROUND_TOP },
    { key: "flower", x: 1230, y: GROUND_TOP },
    { key: "rock", x: 2450, y: GROUND_TOP },
    { key: "tree", x: 3050, y: GROUND_TOP },
    { key: "bush", x: 3300, y: GROUND_TOP },
    { key: "flower", x: 3450, y: GROUND_TOP },
  ],
  goal: { x: 3520, y: GROUND_TOP },
};

export const LEVELS = {
  LevelOneScene: level1,
  LevelTwoScene: level2,
  LevelThreeScene: level3,
};
