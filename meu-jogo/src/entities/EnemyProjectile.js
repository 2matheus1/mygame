/* ===========================================================================
   EnemyProjectile.js
   ---------------------------------------------------------------------------
   Projetil disparado pelos inimigos na direcao do jogador.
   Responsabilidades: movimento em linha reta, dano (2), tempo de vida e colisao.

   Ajustes ficam em src/config/settings.js -> PROJECTILE.
   =========================================================================== */

import Phaser from "phaser";
import { PROJECTILE, DEPTH } from "../config/settings.js";

export default class EnemyProjectile extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, "eproj1");
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(DEPTH.projectile);
    this.body.setAllowGravity(false);
    this.body.setCircle(PROJECTILE.radius, 2, 2);
    this.damage = PROJECTILE.damage;
    this.bornAt = 0;
    this.disableBody(true, true);
  }

  /** Lanca o projetil em uma direcao (vetor ja normalizado x,y). */
  fire(x, y, dirX, dirY = 0) {
    this.enableBody(true, x, y, true, true);
    this.body.setAllowGravity(false);
    const len = Math.hypot(dirX, dirY) || 1;
    this.setVelocity((dirX / len) * PROJECTILE.speed, (dirY / len) * PROJECTILE.speed);
    this.play("enemy-projectile");
    this.bornAt = this.scene.time.now;
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    if (!this.active) return;
    if (time - this.bornAt > PROJECTILE.lifespanMs) {
      this.deactivate();
    }
  }

  deactivate() {
    if (!this.active) return;
    this.disableBody(true, true);
  }
}
