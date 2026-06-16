/* ===========================================================================
   gameConfig.js
   ---------------------------------------------------------------------------
   Configuracao principal do Phaser 3.
   Aqui registramos as cenas, a fisica (Arcade) e o modo pixel art.
   =========================================================================== */

import Phaser from "phaser";

import { WORLD } from "./settings.js";
import BootScene from "../scenes/BootScene.js";
import LevelOneScene from "../scenes/LevelOneScene.js";
import LevelTwoScene from "../scenes/LevelTwoScene.js";
import LevelThreeScene from "../scenes/LevelThreeScene.js";
import GameOverScene from "../scenes/GameOverScene.js";
import VictoryScene from "../scenes/VictoryScene.js";

export const gameConfig = {
  type: Phaser.AUTO,
  width: WORLD.width, // 960
  height: WORLD.height, // 540
  parent: "game-container",
  backgroundColor: "#5fb7e6",
  pixelArt: true, // mantem os pixels nitidos (sem suavizacao)
  roundPixels: true,
  // Mantem a proporcao 16:9 e centraliza o canvas dentro do container.
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: "arcade",
    arcade: {
      gravity: { y: WORLD.gravityY }, // 900
      debug: false, // troque para true para visualizar as hitboxes
    },
  },
  // A ordem importa: BootScene gera as texturas antes das fases comecarem.
  scene: [
    BootScene,
    LevelOneScene,
    LevelTwoScene,
    LevelThreeScene,
    GameOverScene,
    VictoryScene,
  ],
};
