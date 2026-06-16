/* ===========================================================================
   Enemy.js
   ---------------------------------------------------------------------------
   Inimigo "Espinho".
   Responsabilidades:
     - vida (2 por padrao);
     - patrulha entre dois limites (nao cai da plataforma);
     - deteccao do jogador (distancia + altura);
     - disparo de projetil com cooldown;
     - receber dano (pisca) e morrer.

   Ajustes ficam em src/config/settings.js -> ENEMY.
   A posicao, os limites da patrulha e se o inimigo atira sao definidos
   no arquivo de fase: src/levels/levelData.js.
   =========================================================================== */

import Phaser from "phaser";
import { ENEMY, DEPTH } from "../config/settings.js";

export default class Enemy extends Phaser.Physics.Arcade.Sprite {
  /**
   * @param {object} opts
   *   patrolLeft, patrolRight : limites X da patrulha
   *   speed                   : velocidade de patrulha
   *   canShoot                : se dispara projeteis ao ver o jogador
   *   health                  : vidas
   */
  constructor(scene, x, y, opts = {}) {
    super(scene, x, y, "enemy_walk1");
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(DEPTH.enemy);
    this.body.setSize(ENEMY.bodyWidth, ENEMY.bodyHeight);
    this.body.setOffset((28 - ENEMY.bodyWidth) / 2, 26 - ENEMY.bodyHeight);
    this.setCollideWorldBounds(true);

    this.maxHealth = opts.health ?? ENEMY.maxHealth;
    this.health = this.maxHealth;
    this.speed = opts.speed ?? ENEMY.speed;
    this.canShoot = opts.canShoot ?? false;
    this.patrolLeft = opts.patrolLeft ?? x - 80;
    this.patrolRight = opts.patrolRight ?? x + 80;

    this.dir = -1; // comeca andando para a esquerda
    this.lastShotAt = -99999;
    this.isDying = false;

    this.play("enemy-walk");
  }

  /** Atualizacao por frame, recebendo o jogador como alvo. */
  update(time, player) {
    if (this.isDying || !this.body) return;

    // --- Patrulha: vira nos limites ou ao bater em parede ---
    if (this.x <= this.patrolLeft || this.body.blocked.left) {
      this.dir = 1;
    } else if (this.x >= this.patrolRight || this.body.blocked.right) {
      this.dir = -1;
    }
    this.setVelocityX(this.speed * this.dir);
    this.setFlipX(this.dir < 0);

    // --- Deteccao e disparo ---
    if (this.canShoot && player && player.active && !player.isDead) {
      const dx = player.x - this.x;
      const dy = player.y - this.y;
      const sameLevel = Math.abs(dy) <= ENEMY.visionHeight;
      const inRange = Math.abs(dx) <= ENEMY.visionRange;

      if (sameLevel && inRange) {
        // Olha para o jogador
        this.dir = dx < 0 ? -1 : 1;
        this.setFlipX(this.dir < 0);
        if (time - this.lastShotAt >= ENEMY.shootCooldownMs) {
          this.lastShotAt = time;
          this.shoot(player);
        }
      }
    }
  }

  shoot(player) {
    const muzzleX = this.x + this.dir * 16;
    const muzzleY = this.y;
    const dirX = player.x - muzzleX;
    const dirY = player.y - muzzleY;
    this.scene.spawnEnemyProjectile(muzzleX, muzzleY, dirX, dirY);
  }

  /** Recebe dano de uma bola de fogo. */
  hit(damage = 1) {
    if (this.isDying) return;
    this.health -= damage;
    this.scene.playSound?.("enemyHurt");

    if (this.health <= 0) {
      this.die();
      return;
    }

    // Pisca em vermelho rapidamente para indicar o dano.
    this.setTint(0xff5555);
    this.scene.time.delayedCall(120, () => this.active && this.clearTint());
  }

  /** Animacao simples de morte (encolhe e some) e depois destroi. */
  die() {
    if (this.isDying) return;
    this.isDying = true;
    this.scene.playSound?.("enemyDeath");
    this.body.enable = false;
    this.setVelocity(0, 0);
    this.scene.tweens.add({
      targets: this,
      scaleX: 0,
      scaleY: 0,
      angle: 180,
      alpha: 0,
      duration: 260,
      ease: "Back.easeIn",
      onComplete: () => this.destroy(),
    });
  }
}
