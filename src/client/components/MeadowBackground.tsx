import React, { useEffect, useRef } from 'react';

export const MeadowBackground: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener('resize', handleResize);

    // Particle system for floating spores/fireflies
    const particleCount = 28;
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 2.2 + 0.8,
      speedX: (Math.random() - 0.5) * 0.4,
      speedY: -Math.random() * 0.5 - 0.2, // gently float upward
      alpha: Math.random() * 0.6 + 0.2,
      pulseSpeed: Math.random() * 0.03 + 0.01,
      color: Math.random() > 0.4 ? 'rgba(52, 211, 153, ' : 'rgba(251, 191, 36, ' // emerald or amber firefly
    }));

    // Grass blades parameters
    const bladeCount = 45;
    const blades = Array.from({ length: bladeCount }, (_, i) => ({
      x: (i / bladeCount) * width + (Math.random() * 15 - 7.5),
      height: Math.random() * 45 + 35,
      bendOffset: Math.random() * Math.PI * 2,
      thickness: Math.random() * 3 + 2,
      color: i % 2 === 0 ? '#064e3b' : '#047857'
    }));

    let time = 0;

    const render = () => {
      time += 0.02;
      ctx.clearRect(0, 0, width, height);

      // 1. Atmospheric Vignette Background
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, '#06130b');
      bgGrad.addColorStop(0.6, '#0b1d13');
      bgGrad.addColorStop(1, '#052e16');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Draw Floating Spores / Fireflies
      particles.forEach((p) => {
        p.x += p.speedX + Math.sin(time + p.y * 0.01) * 0.2;
        p.y += p.speedY;

        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }

        const currentAlpha = p.alpha + Math.sin(time * p.pulseSpeed * 60) * 0.15;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${Math.max(0.1, currentAlpha)})`;
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#34d399';
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // 3. Draw Swaying Grass at Bottom
      blades.forEach((b) => {
        const sway = Math.sin(time + b.bendOffset) * 12;
        ctx.beginPath();
        ctx.moveTo(b.x, height);
        ctx.quadraticCurveTo(b.x + sway * 0.5, height - b.height * 0.5, b.x + sway, height - b.height);
        ctx.strokeStyle = b.color;
        ctx.lineWidth = b.thickness;
        ctx.lineCap = 'round';
        ctx.stroke();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-emerald-800/40 shadow-2xl">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
      <div className="relative z-10">{children}</div>
    </div>
  );
};
