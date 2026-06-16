/* ===========================================================================
   Player.js
   ---------------------------------------------------------------------------
   Personagem principal "Fagulha".
   Responsabilidades:
     - movimentacao (esquerda / direita / parado);
     - pulo (apenas quando esta no chao);
     - disparo de bola de fogo (com cooldown);
     - vidas, dano e invencibilidade temporaria (piscando);
     - animacoes e direcao atual.

   Ajustes ficam em src/config/settings.js -> PLAYER e FIREBALL.
   =========================================================================== */

import Phaser from "phaser";
import { PLAYER, FIREBALL, DEPTH } from "../config/settings.js";

export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, "player_idle");
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(DEPTH.player);
    this.setCollideWorldBounds(true);
    // Hitbox um pouco menor que o sprite, alinhada aos pes.
    this.body.setSize(PLAYER.bodyWidth, PLAYER.bodyHeight);
    this.body.setOffset((30 - PLAYER.bodyWidth) / 2, 38 - PLAYER.bodyHeight);

    // Estado
    this.lives = PLAYER.maxLives;
    this.facing = 1; // 1 = direita, -1 = esquerda
    this.lastShotAt = -99999;
    this.invincibleUntil = 0;
    this.shootAnimUntil = 0;
    this.isDead = false;

    this.setupInput(scene);
  }

  setupInput(scene) {
    const kb = scene.input.keyboard;
    this.cursors = kb.createCursorKeys();
    this.keys = kb.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      up: Phaser.Input.Keyboard.KeyCodes.W,
      fireF: Phaser.Input.Keyboard.KeyCodes.F,
      fireX: Phaser.Input.Keyboard.KeyCodes.X,
    });
  }

  get isInvincible() {
    return this.scene.time.now < this.invincibleUntil;
  }

  /** Chamado pela cena a cada frame (apenas quando a fase esta "playing"). */
  update(time) {
    if (this.isDead) return;

    const onGround = this.body.blocked.down || this.body.touching.down;
    const left = this.cursors.left.isDown || this.keys.left.isDown;
    const right = this.cursors.right.isDown || this.keys.right.isDown;
    const jumpPressed =
      Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
      Phaser.Input.Keyboard.JustDown(this.cursors.space) ||
      Phaser.Input.Keyboard.JustDown(this.keys.up);
    const firePressed =
      Phaser.Input.Keyboard.JustDown(this.keys.fireF) ||
      Phaser.Input.Keyboard.JustDown(this.keys.fireX);

    // --- Movimento horizontal ---
    if (left && !right) {
      this.setVelocityX(-PLAYER.speed);
      this.facing = -1;
      this.setFlipX(true);
    } else if (right && !left) {
      this.setVelocityX(PLAYER.speed);
      this.facing = 1;
      this.setFlipX(false);
    } else {
      // Para imediatamente ao soltar (sem patinar).
      this.setVelocityX(0);
    }

    // --- Pulo (somente no chao) ---
    if (jumpPressed && onGround) {
      this.setVelocityY(PLAYER.jumpForce);
      this.scene.playSound?.("jump");
    }

    // --- Tiro ---
    if (firePressed) {
      this.shoot(time);
    }

    this.updateAnimation(time, onGround);
    this.updateBlink(time);
  }

  shoot(time) {
    if (time - this.lastShotAt < FIREBALL.cooldownMs) return; // cooldown
    this.lastShotAt = time;
    this.shootAnimUntil = time + 150;

    const muzzleX = this.x + this.facing * 18;
    const muzzleY = this.y - 2;
    this.scene.spawnFireball(muzzleX, muzzleY, this.facing);
    this.scene.playSound?.("shoot");
  }

  updateAnimation(time, onGround) {
    if (!onGround) {
      this.play("player-jump", true);
    } else if (time < this.shootAnimUntil) {
      this.play("player-shoot", true);
    } else if (this.body.velocity.x !== 0) {
      this.play("player-walk", true);
    } else {
      this.play("player-idle", true);
    }
  }

  /** Pisca enquanto estiver invencivel; volta ao normal quando acaba. */
  updateBlink(time) {
    if (this.isInvincible) {
      this.setAlpha(Math.floor(time / 90) % 2 === 0 ? 1 : 0.3);
    } else {
      this.setAlpha(1);
      this.clearTint();
    }
  }

  /**
   * Aplica dano vindo de uma fonte (inimigo/projetil).
   * Retorna true se o dano foi efetivamente aplicado.
   */
  takeDamage(amount, sourceX) {
    if (this.isDead || this.isInvincible) return false;

    this.lives = Math.max(0, this.lives - amount);
    this.scene.onPlayerLivesChanged(this.lives);
    this.scene.playSound?.("playerHurt");

    if (this.lives <= 0) {
      this.die();
      return true;
    }

    // Invencibilidade + piscar + empurrao para tras
    this.invincibleUntil = this.scene.time.now + PLAYER.invincibleMs;
    this.setTint(0xff6b6b);
    const dir = sourceX <= this.x ? 1 : -1; // empurra para longe da fonte
    this.setVelocity(dir * PLAYER.knockbackX, PLAYER.knockbackY);
    this.scene.showHudMessage(`-${amount} vida${amount > 1 ? "s" : ""}!`);
    return true;
  }

  /** Morte instantanea (ex.: cair em buraco) ou vidas chegando a zero. */
  die() {
    if (this.isDead) return;
    this.isDead = true;
    this.lives = 0;
    this.scene.onPlayerLivesChanged(0);
    this.setVelocity(0, -200);
    this.body.checkCollision.none = true;
    this.setTint(0x888888);
    this.scene.onPlayerDead();
  }

  /** Usado quando o jogador cai para fora do mapa. */
  fallOut() {
    if (this.isDead) return;
    this.lives = 0;
    this.die();
  }
}
