/* ===========================================================================
   BootScene.js
   ---------------------------------------------------------------------------
   Esta cena NAO desenha uma fase. Ela serve para:
     1) Gerar TODAS as texturas (sprites) por codigo, usando Graphics.
        Assim o jogo roda sem nenhum arquivo de imagem externo.
     2) Registrar as animacoes (anims) usadas por jogador, inimigos, etc.
     3) Iniciar a primeira fase.

   >>> ONDE TROCAR OS SPRITES <<<
   Se um dia voce tiver imagens reais (PNG / spritesheets), basta carregar
   elas em preload() com this.load.image(...) / this.load.spritesheet(...)
   usando as MESMAS chaves (keys) abaixo, e remover a geracao por codigo.
   O resto do jogo continua funcionando sem alteracoes.
   =========================================================================== */

import Phaser from "phaser";

// Paleta de cores reutilizada nos sprites (formato 0xRRGGBB)
const COLOR = {
  // Jogador "Fagulha"
  cap: 0xe23b3b,
  capDark: 0xa81f1f,
  skin: 0xf4c79a,
  eye: 0x232a3a,
  shirt: 0x3a7bd8,
  shirtDark: 0x2a59ad,
  overalls: 0x27407a,
  shoe: 0x5a3a1a,
  glow: 0xffb14d,
  // Inimigo "Espinho"
  enemyBody: 0x7d3fb5,
  enemyDark: 0x5a2b86,
  enemyFoot: 0x3a1c57,
  enemyEye: 0xfff2c4,
  enemyPupil: 0x1a1024,
  // Cenario
  grass: 0x4caf50,
  grassDark: 0x388e3c,
  dirt: 0x9c6b3f,
  dirtDark: 0x7a5230,
  stone: 0x8d97a8,
  stoneDark: 0x6c7686,
  crate: 0xc08a4a,
  crateDark: 0x8a6030,
};

export default class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  preload() {
    // Texto simples de carregamento (as texturas sao geradas em create()).
    const { width, height } = this.scale;
    this.add
      .text(width / 2, height / 2, "Carregando...", {
        fontFamily: "monospace",
        fontSize: "20px",
        color: "#ffffff",
      })
      .setOrigin(0.5);
  }

  create() {
    // 1x1 branco usado como corpo de fisica invisivel das plataformas.
    this.makePixel();

    // Sprites principais
    this.makePlayerTextures();
    this.makeEnemyTextures();
    this.makeFireballTextures();
    this.makeEnemyProjectileTextures();

    // Tiles de chao / plataforma
    this.makeTileTextures();

    // Objetivo (bandeira) e itens
    this.makeGoalTexture();
    this.makeCoinTextures();
    this.makeHeartTexture();

    // Decoracoes (sem colisao)
    this.makeDecorTextures();

    // Fundos com parallax
    this.makeBackgroundTextures();

    // Registra as animacoes que dependem das texturas acima
    this.registerAnimations();

    // Comeca a aventura na Fase 1
    this.scene.start("LevelOneScene");
  }

  /* ---------------------------------------------------------------------- */
  /* Utilitarios de desenho                                                 */
  /* ---------------------------------------------------------------------- */

  /** Cria um Graphics, executa o callback de desenho e gera a textura. */
  texture(key, w, h, drawFn) {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    drawFn(g);
    g.generateTexture(key, w, h);
    g.destroy();
  }

  /** Retangulo preenchido (atalho). */
  rect(g, color, x, y, w, h, alpha = 1) {
    g.fillStyle(color, alpha);
    g.fillRect(x, y, w, h);
  }

  makePixel() {
    this.texture("__pixel", 1, 1, (g) => this.rect(g, 0xffffff, 0, 0, 1, 1));
  }

  /* ---------------------------------------------------------------------- */
  /* Jogador                                                                */
  /* ---------------------------------------------------------------------- */

  /**
   * Desenha um quadro do jogador. Sempre virado para a DIREITA;
   * a inversao para a esquerda eh feita com flipX no Player.
   * legPhase: 0 = parado, 1 = passo A, 2 = passo B, 3 = pulando
   * shoot: desenha a mao brilhando com a bola de fogo nascendo
   */
  drawPlayerFrame(g, legPhase, shoot = false) {
    // Bone/cabeca
    this.rect(g, COLOR.cap, 6, 0, 16, 5); // topo do bone
    this.rect(g, COLOR.capDark, 4, 5, 22, 3); // aba do bone
    this.rect(g, COLOR.skin, 7, 8, 14, 9); // rosto
    this.rect(g, COLOR.eye, 15, 11, 3, 3); // olho (lado direito)
    this.rect(g, COLOR.capDark, 7, 8, 14, 1); // sombra sob a aba

    // Tronco / camisa
    this.rect(g, COLOR.shirt, 7, 17, 14, 11);
    this.rect(g, COLOR.shirtDark, 7, 24, 14, 4); // sombra inferior
    this.rect(g, COLOR.overalls, 10, 19, 8, 9); // macacao
    this.rect(g, COLOR.overalls, 8, 18, 2, 6); // alca esq
    this.rect(g, COLOR.overalls, 18, 18, 2, 6); // alca dir

    // Braco/mao da frente (de onde sai a bola de fogo)
    if (shoot) {
      this.rect(g, COLOR.skin, 21, 17, 6, 5); // braco esticado
      this.rect(g, COLOR.glow, 25, 16, 4, 7, 0.95); // brilho na mao
      this.rect(g, 0xffe7a3, 27, 18, 2, 3); // nucleo claro
    } else {
      this.rect(g, COLOR.skin, 20, 19, 5, 6); // mao relaxada
    }

    // Pernas / sapatos
    if (legPhase === 1) {
      this.rect(g, COLOR.overalls, 8, 28, 5, 7);
      this.rect(g, COLOR.overalls, 16, 28, 5, 6);
      this.rect(g, COLOR.shoe, 6, 34, 7, 4);
      this.rect(g, COLOR.shoe, 16, 33, 7, 4);
    } else if (legPhase === 2) {
      this.rect(g, COLOR.overalls, 9, 28, 5, 6);
      this.rect(g, COLOR.overalls, 15, 28, 5, 7);
      this.rect(g, COLOR.shoe, 9, 33, 7, 4);
      this.rect(g, COLOR.shoe, 17, 34, 7, 4);
    } else if (legPhase === 3) {
      // pulando: pernas recolhidas
      this.rect(g, COLOR.overalls, 8, 27, 6, 6);
      this.rect(g, COLOR.overalls, 15, 27, 6, 6);
      this.rect(g, COLOR.shoe, 7, 31, 7, 4);
      this.rect(g, COLOR.shoe, 16, 31, 7, 4);
    } else {
      // parado
      this.rect(g, COLOR.overalls, 9, 28, 4, 7);
      this.rect(g, COLOR.overalls, 16, 28, 4, 7);
      this.rect(g, COLOR.shoe, 8, 34, 6, 4);
      this.rect(g, COLOR.shoe, 16, 34, 6, 4);
    }
  }

  makePlayerTextures() {
    const W = 30;
    const H = 38;
    this.texture("player_idle", W, H, (g) => this.drawPlayerFrame(g, 0));
    this.texture("player_walk1", W, H, (g) => this.drawPlayerFrame(g, 1));
    this.texture("player_walk2", W, H, (g) => this.drawPlayerFrame(g, 2));
    this.texture("player_jump", W, H, (g) => this.drawPlayerFrame(g, 3));
    this.texture("player_shoot", W, H, (g) => this.drawPlayerFrame(g, 0, true));
  }

  /* ---------------------------------------------------------------------- */
  /* Inimigo                                                                */
  /* ---------------------------------------------------------------------- */

  drawEnemyFrame(g, footPhase) {
    // Corpo arredondado (monstrinho roxo)
    this.rect(g, COLOR.enemyBody, 3, 4, 22, 18);
    this.rect(g, COLOR.enemyBody, 5, 2, 18, 4);
    this.rect(g, COLOR.enemyDark, 3, 16, 22, 6); // sombra
    // Espinhos no topo
    this.rect(g, COLOR.enemyDark, 7, 0, 3, 3);
    this.rect(g, COLOR.enemyDark, 13, 0, 3, 3);
    this.rect(g, COLOR.enemyDark, 19, 0, 3, 3);
    // Olhos
    this.rect(g, COLOR.enemyEye, 8, 8, 5, 5);
    this.rect(g, COLOR.enemyEye, 16, 8, 5, 5);
    this.rect(g, COLOR.enemyPupil, 10, 10, 3, 3);
    this.rect(g, COLOR.enemyPupil, 18, 10, 3, 3);
    // Boca
    this.rect(g, COLOR.enemyPupil, 10, 17, 8, 2);
    // Pes (alternam para dar sensacao de andar)
    if (footPhase === 1) {
      this.rect(g, COLOR.enemyFoot, 4, 22, 7, 3);
      this.rect(g, COLOR.enemyFoot, 16, 21, 7, 3);
    } else {
      this.rect(g, COLOR.enemyFoot, 5, 21, 7, 3);
      this.rect(g, COLOR.enemyFoot, 17, 22, 7, 3);
    }
  }

  makeEnemyTextures() {
    const W = 28;
    const H = 26;
    this.texture("enemy_walk1", W, H, (g) => this.drawEnemyFrame(g, 1));
    this.texture("enemy_walk2", W, H, (g) => this.drawEnemyFrame(g, 2));
  }

  /* ---------------------------------------------------------------------- */
  /* Bola de fogo do jogador                                                */
  /* ---------------------------------------------------------------------- */

  drawFireball(g, variant) {
    // Halo externo
    g.fillStyle(0xff7a18, 0.35);
    g.fillCircle(11, 11, 11);
    // Corpo
    g.fillStyle(0xff9d2e, 1);
    g.fillCircle(11, 11, 8);
    // Nucleo
    g.fillStyle(0xffe066, 1);
    g.fillCircle(11 - (variant ? 1 : -1), 11, 4);
    g.fillStyle(0xffffff, 0.9);
    g.fillCircle(10, 10, variant ? 1.5 : 2);
  }

  makeFireballTextures() {
    this.texture("fireball1", 22, 22, (g) => this.drawFireball(g, 0));
    this.texture("fireball2", 22, 22, (g) => this.drawFireball(g, 1));
  }

  /* ---------------------------------------------------------------------- */
  /* Projetil do inimigo                                                    */
  /* ---------------------------------------------------------------------- */

  drawProjectile(g, variant) {
    g.fillStyle(0x8e2de2, 0.3);
    g.fillCircle(9, 9, 9);
    g.fillStyle(0x7a1fd0, 1);
    g.fillCircle(9, 9, 6);
    g.fillStyle(0xc77dff, 1);
    g.fillCircle(9, 9, variant ? 2.5 : 3.5);
  }

  makeEnemyProjectileTextures() {
    this.texture("eproj1", 18, 18, (g) => this.drawProjectile(g, 0));
    this.texture("eproj2", 18, 18, (g) => this.drawProjectile(g, 1));
  }

  /* ---------------------------------------------------------------------- */
  /* Tiles (chao e plataformas) - 32x32                                     */
  /* ---------------------------------------------------------------------- */

  makeTileTextures() {
    const T = 32;
    // Chao com grama
    this.texture("tile_ground", T, T, (g) => {
      this.rect(g, COLOR.dirt, 0, 0, T, T);
      this.rect(g, COLOR.dirtDark, 0, 0, T, T, 1);
      this.rect(g, COLOR.dirt, 2, 8, T - 4, T - 10);
      this.rect(g, COLOR.grass, 0, 0, T, 9);
      this.rect(g, COLOR.grassDark, 0, 7, T, 3);
      // pedrinhas
      this.rect(g, COLOR.dirtDark, 6, 16, 4, 4);
      this.rect(g, COLOR.dirtDark, 20, 22, 5, 4);
    });
    // Plataforma de pedra
    this.texture("tile_stone", T, T, (g) => {
      this.rect(g, COLOR.stoneDark, 0, 0, T, T);
      this.rect(g, COLOR.stone, 1, 1, T - 2, T - 3);
      this.rect(g, COLOR.stoneDark, 0, 15, T, 2);
      this.rect(g, COLOR.stoneDark, 15, 0, 2, 15);
      this.rect(g, COLOR.stoneDark, 8, 17, 2, 15);
      this.rect(g, COLOR.stoneDark, 23, 17, 2, 15);
    });
    // Caixa / obstaculo
    this.texture("tile_crate", T, T, (g) => {
      this.rect(g, COLOR.crateDark, 0, 0, T, T);
      this.rect(g, COLOR.crate, 2, 2, T - 4, T - 4);
      this.rect(g, COLOR.crateDark, 2, 2, T - 4, 3);
      this.rect(g, COLOR.crateDark, 2, T - 5, T - 4, 3);
      this.rect(g, COLOR.crateDark, T / 2 - 1, 2, 2, T - 4);
    });
  }

  /* ---------------------------------------------------------------------- */
  /* Objetivo / itens                                                       */
  /* ---------------------------------------------------------------------- */

  makeGoalTexture() {
    // Bandeira no mastro
    this.texture("goal_flag", 48, 150, (g) => {
      this.rect(g, 0xdddddd, 6, 4, 4, 146); // mastro
      this.rect(g, 0x9a9a9a, 6, 4, 2, 146);
      g.fillStyle(0xffd34d, 1);
      g.fillTriangle(10, 8, 10, 36, 44, 22); // bandeira
      g.fillStyle(0xff8c1a, 1);
      g.fillTriangle(10, 22, 10, 36, 30, 29);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(10, 6, 5); // topo do mastro
    });
  }

  makeCoinTextures() {
    const draw = (g, squash) => {
      g.fillStyle(0xffd34d, 1);
      g.fillEllipse(9, 9, 16 - squash * 2, 16);
      g.fillStyle(0xffe98a, 1);
      g.fillEllipse(9, 9, 8 - squash * 2, 9);
      g.fillStyle(0xb8860b, 1);
      g.fillRect(8, 5, 2 - squash, 8);
    };
    this.texture("coin1", 18, 18, (g) => draw(g, 0));
    this.texture("coin2", 18, 18, (g) => draw(g, 3));
  }

  makeHeartTexture() {
    this.texture("heart", 18, 16, (g) => {
      g.fillStyle(0xff4d6d, 1);
      g.fillCircle(5, 5, 4);
      g.fillCircle(13, 5, 4);
      g.fillTriangle(1, 6, 17, 6, 9, 16);
      g.fillStyle(0xff8fa3, 1);
      g.fillCircle(4, 4, 1.5);
    });
  }

  /* ---------------------------------------------------------------------- */
  /* Decoracoes (sem colisao) e fundos                                      */
  /* ---------------------------------------------------------------------- */

  makeDecorTextures() {
    // Nuvem
    this.texture("cloud", 96, 48, (g) => {
      g.fillStyle(0xffffff, 0.95);
      g.fillCircle(28, 30, 18);
      g.fillCircle(50, 24, 22);
      g.fillCircle(72, 30, 17);
      g.fillRect(24, 30, 52, 14);
    });
    // Arbusto
    this.texture("bush", 80, 34, (g) => {
      g.fillStyle(0x3a9d4a, 1);
      g.fillCircle(20, 22, 16);
      g.fillCircle(42, 16, 18);
      g.fillCircle(62, 22, 15);
      g.fillStyle(0x2f8a3d, 1);
      g.fillRect(6, 26, 70, 8);
    });
    // Arvore simples
    this.texture("tree", 80, 110, (g) => {
      this.rect(g, 0x7a5230, 34, 60, 12, 50); // tronco
      this.rect(g, 0x5e3e22, 34, 60, 4, 50);
      g.fillStyle(0x2f8a3d, 1);
      g.fillCircle(40, 40, 30);
      g.fillCircle(20, 50, 20);
      g.fillCircle(60, 50, 20);
      g.fillStyle(0x3fae54, 1);
      g.fillCircle(40, 34, 18);
    });
    // Flor
    this.texture("flower", 18, 22, (g) => {
      this.rect(g, 0x2f8a3d, 8, 8, 2, 14); // caule
      g.fillStyle(0xff5d8f, 1);
      g.fillCircle(4, 6, 3);
      g.fillCircle(14, 6, 3);
      g.fillCircle(9, 2, 3);
      g.fillCircle(9, 11, 3);
      g.fillStyle(0xffe066, 1);
      g.fillCircle(9, 6, 3);
    });
    // Pedra decorativa
    this.texture("rock", 40, 26, (g) => {
      g.fillStyle(0x8d97a8, 1);
      g.fillEllipse(20, 18, 38, 18);
      g.fillStyle(0x6c7686, 1);
      g.fillEllipse(20, 22, 38, 10);
    });
    // Placa
    this.texture("sign", 44, 44, (g) => {
      this.rect(g, 0x7a5230, 20, 18, 4, 26); // poste
      this.rect(g, 0xc08a4a, 4, 6, 36, 18); // placa
      this.rect(g, 0x8a6030, 4, 6, 36, 3);
      this.rect(g, 0x5e3e22, 9, 12, 26, 2);
      this.rect(g, 0x5e3e22, 9, 16, 18, 2);
    });
    // Estrela (fundo)
    this.texture("star", 8, 8, (g) => {
      g.fillStyle(0xfff6c0, 1);
      g.fillRect(3, 0, 2, 8);
      g.fillRect(0, 3, 8, 2);
    });
    // Montanha (parallax distante)
    this.texture("mountain", 320, 200, (g) => {
      g.fillStyle(0x6f7fb0, 1);
      g.fillTriangle(0, 200, 160, 30, 320, 200);
      g.fillStyle(0x8190c2, 1);
      g.fillTriangle(110, 80, 160, 30, 210, 80);
      g.fillStyle(0xffffff, 0.9);
      g.fillTriangle(135, 55, 160, 30, 185, 55);
    });
  }

  makeBackgroundTextures() {
    const { width, height } = this.scale;
    // Ceu com degrade (textura do tamanho da tela; repetida/fixa na camera)
    this.texture("sky", width, height, (g) => {
      g.fillGradientStyle(0x5fb7e6, 0x5fb7e6, 0xcdeeff, 0xcdeeff, 1);
      g.fillRect(0, 0, width, height);
    });
    // Colina larga para o fundo proximo (parallax)
    this.texture("hills", 480, 200, (g) => {
      g.fillStyle(0x6cc36f, 1);
      g.fillEllipse(120, 230, 360, 260);
      g.fillEllipse(360, 240, 380, 280);
      g.fillStyle(0x57b05c, 1);
      g.fillEllipse(240, 250, 420, 240);
    });
  }

  /* ---------------------------------------------------------------------- */
  /* Animacoes                                                              */
  /* ---------------------------------------------------------------------- */

  registerAnimations() {
    const a = this.anims;

    a.create({ key: "player-idle", frames: [{ key: "player_idle" }], frameRate: 1, repeat: -1 });
    a.create({
      key: "player-walk",
      frames: [{ key: "player_walk1" }, { key: "player_idle" }, { key: "player_walk2" }, { key: "player_idle" }],
      frameRate: 10,
      repeat: -1,
    });
    a.create({ key: "player-jump", frames: [{ key: "player_jump" }], frameRate: 1, repeat: -1 });
    a.create({ key: "player-shoot", frames: [{ key: "player_shoot" }], frameRate: 1, repeat: 0 });

    a.create({
      key: "enemy-walk",
      frames: [{ key: "enemy_walk1" }, { key: "enemy_walk2" }],
      frameRate: 6,
      repeat: -1,
    });

    a.create({
      key: "fireball-spin",
      frames: [{ key: "fireball1" }, { key: "fireball2" }],
      frameRate: 12,
      repeat: -1,
    });

    a.create({
      key: "enemy-projectile",
      frames: [{ key: "eproj1" }, { key: "eproj2" }],
      frameRate: 10,
      repeat: -1,
    });

    a.create({
      key: "coin-spin",
      frames: [{ key: "coin1" }, { key: "coin2" }],
      frameRate: 8,
      repeat: -1,
    });
  }
}
