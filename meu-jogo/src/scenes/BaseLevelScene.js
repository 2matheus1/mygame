/* ===========================================================================
   BaseLevelScene.js
   ---------------------------------------------------------------------------
   Cena base com TODA a logica de uma fase. As fases concretas
   (LevelOneScene, LevelTwoScene, LevelThreeScene) apenas herdam desta
   classe e usam seus proprios dados de src/levels/levelData.js.

   Responsabilidades:
     - montar o mapa (chao, plataformas, obstaculos) a partir dos dados;
     - criar jogador, inimigos, moedas, decoracoes e objetivo;
     - configurar TODAS as colisoes;
     - manter o HUD fixo (vidas, nome da fase, mensagens);
     - controlar camera, vitoria e derrota.
   =========================================================================== */

import Phaser from "phaser";

import Player from "../entities/Player.js";
import Enemy from "../entities/Enemy.js";
import Fireball from "../entities/Fireball.js";
import EnemyProjectile from "../entities/EnemyProjectile.js";
import { LEVELS } from "../levels/levelData.js";
import { WORLD, PLAYER, ENEMY, HUD, DEPTH } from "../config/settings.js";
import { playSfx, unlockAudio } from "../audio/sfx.js";

const TILE = 32; // tamanho do bloco usado para "ladrilhar" o chao

export default class BaseLevelScene extends Phaser.Scene {
  constructor(key) {
    super(key);
  }

  create() {
    // Estados possiveis: 'playing' | 'won' | 'lost'
    this.levelState = "playing";
    this.transitioning = false;
    this.score = 0;

    // Dados desta fase (selecionados pela chave da cena)
    this.level = LEVELS[this.scene.key];

    const worldW = this.level.worldWidth;
    const worldH = WORLD.height;

    // Limites do mundo e da camera. Desligamos a colisao no FUNDO para
    // que o jogador possa "cair" dentro dos buracos.
    this.physics.world.setBounds(0, 0, worldW, worldH);
    this.physics.world.setBoundsCollision(true, true, true, false);
    this.cameras.main.setBounds(0, 0, worldW, worldH);

    this.createBackground(worldW, worldH);
    this.createSolids();
    this.createCoins();
    this.createGoal();
    this.createPlayer();
    this.createEnemies();
    this.createProjectilePools();
    this.setupColliders();
    this.createHud();
    this.setupControlKeys();

    // Camera segue o jogador com leve suavizacao.
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    this.cameras.main.setDeadzone(120, 80);

    // Mensagem de inicio da fase.
    this.showCenterMessage(this.level.name, "Avance ate a bandeira!", 1600);

    // Decoracoes do cenario (sem colisao).
    this.createDecor();
  }

  /* ====================================================================== */
  /* CONSTRUCAO DO MUNDO                                                     */
  /* ====================================================================== */

  createBackground(worldW, worldH) {
    const { width, height } = this.scale;

    // Ceu fixo na camera.
    this.add.image(0, 0, "sky").setOrigin(0).setScrollFactor(0).setDepth(0);

    // Camadas com parallax (atualizadas em update()).
    this.bgMountains = this.add
      .tileSprite(0, height - 200, width, 200, "mountain")
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(1);

    this.bgClouds = this.add
      .tileSprite(0, 40, width, 120, "cloud")
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(2)
      .setAlpha(0.9);

    this.bgHills = this.add
      .tileSprite(0, height - 200, width, 200, "hills")
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(3);
  }

  /** Cria os blocos solidos (chao, plataformas, caixas). */
  createSolids() {
    // Grupo estatico para as colisoes.
    this.platforms = this.physics.add.staticGroup();

    const tileKeyFor = (type) =>
      type === "stone" ? "tile_stone" : type === "crate" ? "tile_crate" : "tile_ground";

    this.level.solids.forEach((s) => {
      const key = tileKeyFor(s.type);

      // Visual: TileSprite "ladrilhado" (da a sensacao de tilemap).
      this.add
        .tileSprite(s.x, s.y, s.w, s.h, key)
        .setOrigin(0, 0)
        .setDepth(DEPTH.platforms);

      // Fisica: corpo estatico invisivel do tamanho exato do bloco.
      const body = this.platforms.create(s.x + s.w / 2, s.y + s.h / 2, "__pixel");
      body.setVisible(false);
      body.displayWidth = s.w;
      body.displayHeight = s.h;
      body.refreshBody();
    });
  }

  createCoins() {
    this.coins = this.physics.add.group({ allowGravity: false, immovable: true });
    (this.level.coins || []).forEach((c) => {
      const coin = this.coins.create(c.x, c.y, "coin1");
      coin.setDepth(DEPTH.platforms - 1);
      coin.play("coin-spin");
      coin.body.setAllowGravity(false);
    });
  }

  createGoal() {
    // Bandeira de fim de fase (corpo estatico para overlap).
    this.goal = this.physics.add.staticImage(this.level.goal.x, this.level.goal.y, "goal_flag");
    this.goal.setOrigin(0.5, 1); // base encostando no chao
    this.goal.setDepth(DEPTH.goal);
    this.goal.refreshBody();
    // Leve balanco da bandeira.
    this.tweens.add({
      targets: this.goal,
      angle: { from: -1.5, to: 1.5 },
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
  }

  createPlayer() {
    this.player = new Player(this, this.level.spawn.x, this.level.spawn.y);
  }

  createEnemies() {
    this.enemies = this.physics.add.group();
    this.level.enemies.forEach((e) => {
      const enemy = new Enemy(this, e.x, e.y, {
        patrolLeft: e.patrolLeft,
        patrolRight: e.patrolRight,
        speed: e.speed,
        canShoot: e.canShoot,
        health: e.health,
      });
      this.enemies.add(enemy);
    });
  }

  createProjectilePools() {
    // "Pools" reaproveitam objetos em vez de criar/destruir o tempo todo.
    this.fireballs = this.physics.add.group({
      classType: Fireball,
      maxSize: 24,
      runChildUpdate: false,
    });
    this.enemyProjectiles = this.physics.add.group({
      classType: EnemyProjectile,
      maxSize: 40,
      runChildUpdate: false,
    });
  }

  createDecor() {
    (this.level.decor || []).forEach((d) => {
      this.add
        .image(d.x, d.y, d.key)
        .setOrigin(0.5, 1)
        .setScale(d.scale ?? 1)
        .setScrollFactor(d.scrollFactor ?? 1)
        .setDepth(4);
    });
  }

  /* ====================================================================== */
  /* COLISOES                                                                */
  /* ====================================================================== */

  setupColliders() {
    // Jogador e inimigos pisam nas plataformas.
    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.enemies, this.platforms);

    // Projeteis somem ao bater em plataformas.
    this.physics.add.collider(this.fireballs, this.platforms, (fb) => fb.deactivate());
    this.physics.add.collider(this.enemyProjectiles, this.platforms, (p) => p.deactivate());

    // Bola de fogo do jogador acerta inimigo.
    this.physics.add.overlap(this.fireballs, this.enemies, this.onFireballHitsEnemy, null, this);

    // Projetil inimigo acerta o jogador.
    this.physics.add.overlap(
      this.player,
      this.enemyProjectiles,
      this.onProjectileHitsPlayer,
      null,
      this
    );

    // Jogador encosta no inimigo.
    this.physics.add.overlap(this.player, this.enemies, this.onPlayerTouchesEnemy, null, this);

    // Jogador pega moeda.
    this.physics.add.overlap(this.player, this.coins, this.onCollectCoin, null, this);

    // Jogador alcanca a bandeira.
    this.physics.add.overlap(this.player, this.goal, this.onReachGoal, null, this);
  }

  onFireballHitsEnemy(fireball, enemy) {
    if (!fireball.active || enemy.isDying) return;
    fireball.deactivate();
    enemy.hit(fireball.damage);
  }

  onProjectileHitsPlayer(player, projectile) {
    if (!projectile.active || this.levelState !== "playing") return;
    projectile.deactivate();
    player.takeDamage(projectile.damage, projectile.x);
  }

  onPlayerTouchesEnemy(player, enemy) {
    if (enemy.isDying || this.levelState !== "playing") return;
    player.takeDamage(ENEMY.touchDamage, enemy.x);
  }

  onCollectCoin(player, coin) {
    coin.disableBody(true, true);
    this.score += 1;
    this.playSound("coin");
  }

  onReachGoal() {
    this.winLevel();
  }

  /* ====================================================================== */
  /* CRIACAO DE PROJETEIS (chamado pelas entidades)                         */
  /* ====================================================================== */

  spawnFireball(x, y, direction) {
    const fb = this.fireballs.get(x, y);
    if (!fb) return;
    fb.fire(x, y, direction);
  }

  spawnEnemyProjectile(x, y, dirX, dirY) {
    const p = this.enemyProjectiles.get(x, y);
    if (!p) return;
    p.fire(x, y, dirX, dirY);
  }

  /* ====================================================================== */
  /* HUD                                                                     */
  /* ====================================================================== */

  createHud() {
    // Titulo da fase
    this.add
      .text(16, 14, this.level.name, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: "16px",
        color: "#ffffff",
      })
      .setScrollFactor(0)
      .setDepth(DEPTH.hud)
      .setShadow(2, 2, "#000000", 2);

    // Rotulo "Vidas"
    this.add
      .text(16, 44, "Vidas", {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: "10px",
        color: "#ffd34d",
      })
      .setScrollFactor(0)
      .setDepth(DEPTH.hud)
      .setShadow(2, 2, "#000000", 2);

    // Coracoes (um por vida)
    this.heartIcons = [];
    for (let i = 0; i < PLAYER.maxLives; i++) {
      const heart = this.add
        .image(80 + i * 24, 50, "heart")
        .setScrollFactor(0)
        .setDepth(DEPTH.hud)
        .setScale(1.1);
      this.heartIcons.push(heart);
    }
    this.updateHearts(this.player.lives);

    // Mensagem temporaria (dano, etc.)
    this.hudMessageText = this.add
      .text(this.scale.width / 2, 90, "", {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: "12px",
        color: "#ff8080",
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud)
      .setAlpha(0)
      .setShadow(2, 2, "#000000", 2);

    // Dica de controles (apenas na fase 1).
    if (this.scene.key === "LevelOneScene") {
      this.add
        .text(
          this.scale.width / 2,
          this.scale.height - 22,
          "Mover: A/D ou setas   Pular: W/Espaco   Fogo: F/X",
          { fontFamily: "monospace", fontSize: "12px", color: "#e8f0ff" }
        )
        .setOrigin(0.5)
        .setScrollFactor(0)
        .setDepth(DEPTH.hud)
        .setShadow(1, 1, "#000000", 2);
    }
  }

  updateHearts(lives) {
    this.heartIcons.forEach((heart, i) => {
      heart.setVisible(i < lives);
    });
  }

  onPlayerLivesChanged(lives) {
    this.updateHearts(lives);
  }

  showHudMessage(text) {
    if (!this.hudMessageText) return;
    this.tweens.killTweensOf(this.hudMessageText);
    this.hudMessageText.setText(text).setAlpha(1);
    this.tweens.add({
      targets: this.hudMessageText,
      alpha: 0,
      delay: 700,
      duration: 600,
    });
  }

  /** Mensagem grande no centro (inicio de fase). */
  showCenterMessage(title, subtitle, duration = 1500) {
    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2 - 20;
    const t1 = this.add
      .text(cx, cy, title, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: "32px",
        color: "#ffffff",
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(DEPTH.overlay)
      .setShadow(3, 3, "#000000", 4);
    const t2 = this.add
      .text(cx, cy + 44, subtitle, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: "12px",
        color: "#ffd34d",
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(DEPTH.overlay)
      .setShadow(2, 2, "#000000", 3);

    this.tweens.add({
      targets: [t1, t2],
      alpha: 0,
      delay: duration,
      duration: 500,
      onComplete: () => {
        t1.destroy();
        t2.destroy();
      },
    });
  }

  /* ====================================================================== */
  /* CONTROLES GLOBAIS (ENTER)                                               */
  /* ====================================================================== */

  setupControlKeys() {
    this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    // Libera o audio no primeiro toque de tecla.
    this.input.keyboard.once("keydown", () => unlockAudio());
  }

  playSound(name) {
    playSfx(name);
  }

  /* ====================================================================== */
  /* VITORIA / DERROTA                                                       */
  /* ====================================================================== */

  winLevel() {
    if (this.levelState !== "playing") return;
    this.levelState = "won";
    this.playSound("win");

    // Para o jogador e congela inimigos.
    this.player.setVelocity(0, 0);
    this.player.body.moves = false;
    this.freezeEnemies();

    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2 - 30;
    const isLast = !this.level.next;

    this.add
      .text(cx, cy, "Fase concluida!", {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: "28px",
        color: "#7CFC00",
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(DEPTH.overlay)
      .setShadow(3, 3, "#000000", 4);

    this.add
      .text(cx, cy + 50, isLast ? "Pressione ENTER para finalizar" : "Pressione ENTER para avancar", {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: "12px",
        color: "#ffffff",
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(DEPTH.overlay)
      .setShadow(2, 2, "#000000", 3);
  }

  onPlayerDead() {
    if (this.levelState !== "playing") return;
    this.levelState = "lost";
    this.playSound("lose");
    this.freezeEnemies();

    // Pequena pausa para a animacao de morte e vai para a tela de derrota,
    // que reinicia a fase (automatico em 2s ou com ENTER).
    this.time.delayedCall(900, () => {
      this.scene.start("GameOverScene", { levelKey: this.scene.key });
    });
  }

  freezeEnemies() {
    this.enemies.getChildren().forEach((e) => {
      if (e.body) e.setVelocity(0, 0);
    });
  }

  goToNextLevel() {
    if (this.transitioning) return;
    this.transitioning = true;
    if (this.level.next) {
      this.scene.start(this.level.next);
    } else {
      this.scene.start("VictoryScene");
    }
  }

  /* ====================================================================== */
  /* LOOP PRINCIPAL                                                          */
  /* ====================================================================== */

  update(time, delta) {
    // Parallax das camadas de fundo.
    const sx = this.cameras.main.scrollX;
    if (this.bgMountains) this.bgMountains.tilePositionX = sx * 0.15;
    if (this.bgClouds) this.bgClouds.tilePositionX = sx * 0.08;
    if (this.bgHills) this.bgHills.tilePositionX = sx * 0.35;

    if (this.levelState === "won") {
      if (Phaser.Input.Keyboard.JustDown(this.enterKey)) this.goToNextLevel();
      return;
    }

    if (this.levelState !== "playing") return;

    // Atualiza jogador e inimigos.
    this.player.update(time);
    this.enemies.getChildren().forEach((enemy) => enemy.update(time, this.player));

    // Caiu para fora do mapa? Morte imediata.
    if (!this.player.isDead && this.player.y > WORLD.height + 80) {
      this.player.fallOut();
    }
  }
}
