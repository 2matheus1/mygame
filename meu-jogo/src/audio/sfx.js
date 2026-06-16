/* ===========================================================================
   sfx.js
   ---------------------------------------------------------------------------
   Efeitos sonoros simples gerados em tempo real com a Web Audio API.
   Assim o jogo tem som SEM precisar de arquivos de audio externos.

   >>> Para usar audio real <<<
   Carregue os arquivos no preload da BootScene (this.load.audio('jump', ...))
   e troque as chamadas playSfx(...) por this.sound.play(...).
   =========================================================================== */

let audioCtx = null;

function getCtx() {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  return audioCtx;
}

/** Os navegadores exigem um gesto do usuario para liberar o audio. */
export function unlockAudio() {
  const ctx = getCtx();
  if (ctx && ctx.state === "suspended") ctx.resume();
}

// Receitas de cada efeito: forma de onda, frequencia, duracao e "slide".
const RECIPES = {
  jump: { type: "square", freq: 420, to: 720, dur: 0.14, vol: 0.18 },
  shoot: { type: "sawtooth", freq: 700, to: 280, dur: 0.16, vol: 0.16 },
  enemyHurt: { type: "square", freq: 240, to: 120, dur: 0.12, vol: 0.18 },
  enemyDeath: { type: "sawtooth", freq: 320, to: 60, dur: 0.32, vol: 0.2 },
  playerHurt: { type: "triangle", freq: 200, to: 80, dur: 0.3, vol: 0.22 },
  coin: { type: "square", freq: 880, to: 1320, dur: 0.1, vol: 0.16 },
  win: { type: "square", freq: 520, to: 1040, dur: 0.5, vol: 0.2 },
  lose: { type: "sawtooth", freq: 300, to: 80, dur: 0.6, vol: 0.22 },
};

export function playSfx(name) {
  try {
    const ctx = getCtx();
    if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume();

    const r = RECIPES[name];
    if (!r) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = r.type;
    osc.frequency.setValueAtTime(r.freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, r.to), now + r.dur);

    gain.gain.setValueAtTime(r.vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + r.dur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + r.dur + 0.02);
  } catch (e) {
    /* silencioso: audio nunca deve quebrar o jogo */
  }
}
