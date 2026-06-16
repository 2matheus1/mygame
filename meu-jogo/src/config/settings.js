/* ===========================================================================
   settings.js
   ---------------------------------------------------------------------------
   CENTRAL DE AJUSTES DO JOGO.
   Quase tudo que voce vai querer "balancear" esta aqui em um unico lugar.

   Onde alterar:
   - vida do jogador ............ PLAYER.maxLives
   - velocidade do jogador ...... PLAYER.speed
   - forca do pulo .............. PLAYER.jumpForce
   - dano dos inimigos .......... ENEMY.touchDamage / PROJECTILE.damage
   - velocidade dos inimigos .... ENEMY.speed
   - vida dos inimigos .......... ENEMY.maxHealth
   - bola de fogo ............... FIREBALL.*
   - projetil inimigo ........... PROJECTILE.*
   - layout das fases ........... src/levels/levelData.js
   - sprites .................... src/scenes/BootScene.js
   =========================================================================== */

export const WORLD = {
  width: 960,
  height: 540,
  gravityY: 900,
};

export const PLAYER = {
  maxLives: 3, // vidas iniciais do jogador
  speed: 220, // velocidade horizontal
  jumpForce: -480, // forca do pulo (negativo = para cima)
  invincibleMs: 1500, // tempo invencivel apos tomar dano
  knockbackX: 220, // empurrao horizontal ao tomar dano
  knockbackY: -260, // empurrao vertical ao tomar dano
  bodyWidth: 22,
  bodyHeight: 30,
};

export const FIREBALL = {
  speed: 420, // velocidade da bola de fogo
  lifespanMs: 1200, // tempo de vida
  damage: 1, // dano causado em inimigos
  cooldownMs: 400, // tempo minimo entre disparos
  bounceFromMuzzle: 0, // (reservado) gravidade extra; 0 = reta
};

export const ENEMY = {
  maxHealth: 2, // vidas de cada inimigo
  speed: 80, // velocidade de patrulha padrao
  touchDamage: 1, // dano ao encostar no jogador
  visionRange: 350, // distancia horizontal de visao
  visionHeight: 80, // diferenca maxima de altura para "ver"
  shootCooldownMs: 1800, // intervalo entre disparos
  bodyWidth: 24,
  bodyHeight: 24,
  edgePadding: 4, // margem para detectar borda da plataforma
};

export const PROJECTILE = {
  speed: 260, // velocidade do projetil inimigo
  damage: 2, // dano causado no jogador
  lifespanMs: 2500, // tempo de vida
  radius: 7,
};

export const HUD = {
  heartFull: "\u2665", // simbolo do coracao cheio
};

// Profundidades (z-order) para manter as camadas organizadas.
export const DEPTH = {
  bgFar: 0,
  bgNear: 1,
  decoBack: 2,
  platforms: 5,
  enemy: 6,
  projectile: 7,
  player: 8,
  fireball: 9,
  goal: 6,
  particles: 10,
  hud: 100,
  overlay: 200,
};
