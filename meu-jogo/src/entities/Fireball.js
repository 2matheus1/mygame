/* ===========================================================================
   Fireball.js
   ---------------------------------------------------------------------------
   Bola de fogo lancada pelo jogador.
   Responsabilidades: movimento em linha reta, tempo de vida, dano e colisao.

   Ajustes de comportamento ficam em src/config/settings.js -> FIREBALL.
   E criada via "pool" (grupo) na cena, entao usamos fire()/deactivate()
   para reaproveitar o mesmo objeto e nao criar lixo a cada disparo.
   =========================================================================== */

import Phaser from "phaser";
import { FIREBALL, DEPTH } from "../config/settings.js";

export default class Fireball extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, "fireball1");
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(DEPTH.fireball);
    this.body.setAllowGravity(false);
    this.body.setCircle(8, 3, 3); // hitbox redonda
    this.damage = FIREBALL.damage;
    this.bornAt = 0;
    this.disableBody(true, true);
  }

  /** Dispara a bola na direcao informada (1 = direita, -1 = esquerda). */
  fire(x, y, direction) {
    this.enableBody(true, x, y, true, true);
    this.body.setAllowGravity(false);
    this.setVelocity(FIREBALL.speed * direction, 0);
    this.setFlipX(direction < 0);
    this.setAngularVelocity(direction * 360);
    this.play("fireball-spin");
    this.bornAt = this.scene.time.now;
    this.setScale(0.6);
    this.scene.tweens.add({ targets: this, scale: 1, duration: 120 });
  }

  /** Chamado automaticamente todo frame enquanto o objeto estiver ativo. */
  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    if (!this.active) return;

    // Some apos o tempo de vida configurado.
    if (time - this.bornAt > FIREBALL.lifespanMs) {
      this.deactivate();
    }
  }

  /** Pequeno "puff" e desativa para reuso. */
  deactivate() {
    if (!this.active) return;
    this.setAngularVelocity(0);
    this.disableBody(true, true);
  }
}
