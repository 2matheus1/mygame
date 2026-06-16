/* ===========================================================================
   VictoryScene.js
   ---------------------------------------------------------------------------
   Tela final, exibida ao concluir a Fase 3.
   Pressione ENTER para jogar novamente desde a Fase 1.
   =========================================================================== */

import Phaser from "phaser";

export default class VictoryScene extends Phaser.Scene {
  constructor() {
    super("VictoryScene");
  }

  create() {
    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2;

    this.cameras.main.setBackgroundColor("#0d1a14");

    this.add
      .text(cx, cy - 70, "VOCE VENCEU!", {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: "40px",
        color: "#7CFC00",
      })
      .setOrigin(0.5)
      .setShadow(3, 3, "#000000", 5);

    this.add
      .text(cx, cy, "Voce completou as 3 fases da", {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: "13px",
        color: "#ffffff",
      })
      .setOrigin(0.5);

    this.add
      .text(cx, cy + 26, "Aventura do Fagulha!", {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: "13px",
        color: "#ffd34d",
      })
      .setOrigin(0.5);

    this.add
      .text(cx, cy + 80, "Pressione ENTER para jogar de novo", {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: "12px",
        color: "#ffffff",
      })
      .setOrigin(0.5);

    // Confete simples caindo (decorativo).
    this.confetti = [];
    for (let i = 0; i < 40; i++) {
      const c = this.add.rectangle(
        Phaser.Math.Between(0, this.scale.width),
        Phaser.Math.Between(-this.scale.height, 0),
        6,
        6,
        Phaser.Display.Color.RandomRGB().color
      );
      c.vy = Phaser.Math.Between(40, 120);
      this.confetti.push(c);
    }

    this.input.keyboard.once("keydown-ENTER", () => this.scene.start("LevelOneScene"));
  }

  update(time, delta) {
    const dt = delta / 1000;
    this.confetti.forEach((c) => {
      c.y += c.vy * dt;
      c.angle += 90 * dt;
      if (c.y > this.scale.height + 10) {
        c.y = -10;
        c.x = Phaser.Math.Between(0, this.scale.width);
      }
    });
  }
}
