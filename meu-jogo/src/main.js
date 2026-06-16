/* ===========================================================================
   main.js
   ---------------------------------------------------------------------------
   Ponto de entrada do jogo. Cria a instancia do Phaser com a configuracao.
   =========================================================================== */

import Phaser from "phaser";
import { gameConfig } from "./config/gameConfig.js";

// Cria o jogo. A partir daqui o Phaser assume o controle do loop principal.
const game = new Phaser.Game(gameConfig);

// Exposto no window apenas para facilitar debug no console do navegador.
window.__GAME__ = game;
