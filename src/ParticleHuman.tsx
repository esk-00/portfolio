
import { useEffect, useRef } from "react";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  delay: number;
  speed: number;
  swirl: number;
};

const PARTICLE_COUNT = 40000;
const TAU = Math.PI * 2;

const rand = (min: number, max: number) =>
  min + Math.random() * (max - min);

const clamp = (v: number) => Math.max(0, Math.min(1, v));

const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

function createParticles(image: HTMLImageElement): Particle[] {
  const source = document.createElement("canvas");
  source.width = image.naturalWidth;
  source.height = image.naturalHeight;

  const sourceCtx = source.getContext("2d", {
    willReadFrequently: true,
  })!;

  sourceCtx.drawImage(image, 0, 0);

  const pixels = sourceCtx.getImageData(
    0, 0, source.width, source.height
  ).data;

  const total = source.width * source.height;
  const cumulative = new Float32Array(total);

  let totalWeight = 0;

  // 明るいピクセルほど粒子が配置されやすい
  for (let i = 0; i < total; i++) {
    const j = i * 4;

    const luminance =
      pixels[j] * 0.299 +
      pixels[j + 1] * 0.587 +
      pixels[j + 2] * 0.114;

    const normalized = Math.max(0, (luminance - 10) / 245);
    const weight = Math.pow(normalized, 1.7);

    totalWeight += weight;
    cumulative[i] = totalWeight;
  }

  const particles: Particle[] = [];

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const target = Math.random() * totalWeight;

    // 累積輝度から配置位置を選択
    let low = 0;
    let high = total - 1;

    while (low < high) {
      const mid = (low + high) >>> 1;

      if (cumulative[mid] < target) {
        low = mid + 1;
      } else {
        high = mid;
      }
    }

    const index = low;
    const x = index % source.width;
    const y = Math.floor(index / source.width);

    const j = index * 4;

    const luminance =
      pixels[j] * 0.299 +
      pixels[j + 1] * 0.587 +
      pixels[j + 2] * 0.114;

    const angle = Math.atan2(
      y - source.height / 2,
      x - source.width / 2
    );

    const scatterAngle = angle + rand(-1.5, 1.5);
    const velocity = rand(130, 400);

    particles.push({
      x: x + rand(-0.35, 0.35),
      y: y + rand(-0.35, 0.35),

      vx: Math.cos(scatterAngle) * velocity + rand(-100, 100),
      vy: Math.sin(scatterAngle) * velocity + rand(-100, 100),

      size: rand(0.22, 0.68),
      alpha: 0.3 + (luminance / 255) * 0.7,

      phase: Math.random() * TAU,
      delay: Math.random(),
      speed: rand(0.7, 1.35),
      swirl: rand(-1, 1),
    });
  }

  return particles;
}

export default function ParticleHuman() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", {
      alpha: true,
      desynchronized: true,
    });

    if (!ctx) return;

    let particles: Particle[] = [];
    let running = true;
    let frameId = 0;
    let lastFrame = 0;

    let width = 0;
    let height = 0;
    let scale = 1;
    let offsetX = 0;
    let offsetY = 0;

    let imageWidth = 0;
    let imageHeight = 0;

    const image = new Image();
    image.src = "/human-particle-source.png";

    const resize = () => {
      const rect = canvas.getBoundingClientRect();

      width = rect.width;
      height = rect.height;

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (!imageWidth || !imageHeight) return;

      scale = Math.min(
        width / imageWidth,
        height / imageHeight
      ) * 1.3;

      offsetX = (width - imageWidth * scale) / 2;
      offsetY = (height - imageHeight * scale) / 2;
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const render = (time: number) => {
      if (!running) return;

      frameId = requestAnimationFrame(render);

      if (time - lastFrame < 30) return;
      lastFrame = time;

      if (!particles.length) return;

      // 18秒周期
      const cycle = (time % 18000) / 18000;

      const dissolve = smooth(0.20, 0.51, cycle);
      const gather = smooth(0.70, 0.96, cycle);

      ctx.clearRect(0, 0, width, height);

      ctx.save();
      ctx.translate(offsetX, offsetY);
      ctx.scale(scale, scale);

      for (const p of particles) {
        const localDissolve = smooth(
          0.20 + p.delay * 0.075,
          0.48 + p.delay * 0.055,
          cycle
        );

        const localGather = smooth(
          0.70 + p.delay * 0.045,
          0.96,
          cycle
        );

        const spread = localDissolve * (1 - localGather);

        const t = time * 0.0004 * p.speed + p.phase;

        // 元の分散演出を維持
        const swirlRadius = 25 + p.delay * 55;

        const swirlX =
          Math.cos(t * p.swirl + p.phase) * swirlRadius;

        const swirlY =
          Math.sin(t * p.swirl + p.phase) * swirlRadius;

        const x =
          p.x +
          p.vx * spread +
          swirlX * spread +
          Math.sin(t) * 1.1 * (1 - spread);

        const y =
          p.y +
          p.vy * spread +
          swirlY * spread +
          Math.cos(t * 0.85) * 1.1 * (1 - spread);

        // 微細な粒子を維持
        const radius = p.size * (1 + spread * 0.15);

        const alpha =
          p.alpha *
          (0.78 + 0.22 * Math.sin(t + p.phase)) *
          (1 - spread * 0.2);

        ctx.globalAlpha = clamp(alpha);
        ctx.fillStyle = "#f5f5f5";

        ctx.beginPath();
        ctx.arc(x, y, radius, 0, TAU);
        ctx.fill();
      }

      ctx.restore();
      ctx.globalAlpha = 1;
    };

    const initialize = () => {
      if (!running) return;

      imageWidth = image.naturalWidth;
      imageHeight = image.naturalHeight;

      if (!imageWidth || !imageHeight) {
        console.error("Particle source image is empty.");
        return;
      }

      resize();
      particles = createParticles(image);

      frameId = requestAnimationFrame(render);
    };

    image.onload = initialize;

    image.onerror = () => {
      console.error(
        "human-particle-source.png が読み込めません。publicフォルダを確認してください。"
      );
    };

    // キャッシュ済み画像にも対応
    if (image.complete && image.naturalWidth > 0) {
      initialize();
    }

    return () => {
      running = false;
      cancelAnimationFrame(frameId);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
    />
  );
}
