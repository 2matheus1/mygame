/* ===========================================================================
   GameOverScene.js
   ---------------------------------------------------------------------------
   Tela de derrota. Recebe { levelKey } e reinicia AQUELA fase do zero.
   Reinicia automaticamente em 2 segundos OU ao pressionar ENTER.
   =========================================================================== */

import Phaser from "phaser";

export default class GameOverScene extends Phaser.Scene {
  constructor() {
    super("GameOverScene");
  }

  init(data) {
    // Fase a reiniciar (padrao: Fase 1).
    this.levelKey = data && data.levelKey ? data.levelKey : "LevelOneScene";
  }

  create() {
    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2;

    this.cameras.main.setBackgroundColor("#1a0d14");

    this.add
      .text(cx, cy - 60, "Voce perdeu!", {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: "34px",
        color: "#ff4d6d",
      })
      .setOrigin(0.5)
      .setShadow(3, 3, "#000000", 4);

    this.add
      .text(cx, cy + 10, "Reiniciando a fase...", {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: "14px",
        color: "#ffffff",
      })
      .setOrigin(0.5);

    this.add
      .text(cx, cy + 50, "Pressione ENTER para tentar agora", {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: "11px",
        color: "#ffd34d",
      })
      .setOrigin(0.5);

    // Reinicio automatico apos 2 segundos.
    this.autoRestart = this.time.delayedCall(2000, () => this.restartLevel());

    // Ou reinicio imediato com ENTER.
    this.input.keyboard.once("keydown-ENTER", () => this.restartLevel());
  }

  restartLevel() {
    if (this.autoRestart) this.autoRestart.remove(false);
    this.scene.start(this.levelKey);
  }
}
