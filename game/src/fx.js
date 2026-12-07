// Confetti: canvas particles for the moments that deserve them — a long word
// landing, a combo catching fire, the tower finished. Pure canvas, no assets;
// the animation loop only runs while particles are alive.
const COLORS = ['#e0654a', '#e5b83e', '#5fb878', '#4a9fd8', '#9a63c7', '#d45d9e', '#ffd94d'];

/**
 * Wire confetti to a full-screen canvas. `burst(x, y, count)` throws a spray
 * of pieces from a point; `rain()` showers the whole screen for a win.
 * Coordinates are CSS pixels in the window.
 */
export function createFx(canvas) {
  const ctx = canvas.getContext('2d');
  let particles = [];
  let rafId = null;
  let lastTime = 0;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function spawn(x, y, vx, vy) {
    particles.push({
      x, y, vx, vy,
      w: 6 + Math.random() * 6,
      h: 8 + Math.random() * 8,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 12,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      life: 1,
      decay: 0.35 + Math.random() * 0.3,
    });
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
    lastTime = now;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter((p) => p.life > 0 && p.y < canvas.height + 30);
    for (const p of particles) {
      p.vy += 900 * dt; // gravity
      p.vx *= 1 - 1.6 * dt; // air drag
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      p.life -= p.decay * dt;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.fillStyle = p.color;
      // Flip around the vertical axis as it spins, like real paper.
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w * Math.abs(Math.cos(p.rot * 2)), p.h);
      ctx.restore();
    }
    if (particles.length > 0) {
      rafId = requestAnimationFrame(frame);
    } else {
      rafId = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function kick() {
    if (rafId === null) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(frame);
    }
  }

  return {
    /** A spray of confetti from (x, y), thrown up and out. */
    burst(x, y, count = 60) {
      for (let i = 0; i < count; i += 1) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
        const speed = 260 + Math.random() * 420;
        spawn(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed);
      }
      kick();
    },
    /** Confetti rain across the top of the screen, for finishing the tower. */
    rain(count = 220) {
      for (let i = 0; i < count; i += 1) {
        spawn(
          Math.random() * canvas.width,
          -20 - Math.random() * canvas.height * 0.4,
          (Math.random() - 0.5) * 120,
          60 + Math.random() * 160,
        );
      }
      kick();
    },
  };
}
