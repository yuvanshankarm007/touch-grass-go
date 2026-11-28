import React, { useEffect, useRef } from 'react';

interface LivingTerrariumProps {
  waterCurrent: number;
  waterGoal: number;
  isWatering: boolean;
}

export const LivingTerrarium: React.FC<LivingTerrariumProps> = ({ waterCurrent, waterGoal, isWatering }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener('resize', handleResize);

    // Raindrop particles (burst when watering)
    const raindrops: Array<{ x: number; y: number; speed: number; length: number }> = [];

    // Ambient floating petals/spores
    const petals = Array.from({ length: 20 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 4 + 2,
      speedX: (Math.random() - 0.5) * 0.8,
      speedY: Math.random() * 0.6 + 0.3,
      angle: Math.random() * Math.PI * 2,
      color: Math.random() > 0.5 ? '#f472b6' : '#34d399'
    }));

    let time = 0;

    const render = () => {
      time += 0.02;
      ctx.clearRect(0, 0, width, height);

      // 1. Terrarium Glass Dome Background
      const domeGrad = ctx.createRadialGradient(width / 2, height / 2, 20, width / 2, height / 2, width * 0.6);
      domeGrad.addColorStop(0, '#0a2318');
      domeGrad.addColorStop(0.7, '#04170d');
      domeGrad.addColorStop(1, '#020b06');
      ctx.fillStyle = domeGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Procedural Growing Bonsai Tree
      const growthFactor = Math.min(1.0, Math.max(0.2, waterCurrent / waterGoal));
      const treeBaseX = width / 2;
      const treeBaseY = height - 25;
      const trunkHeight = 65 * growthFactor + 30;

      // Draw Soil Hill
      ctx.beginPath();
      ctx.ellipse(treeBaseX, height - 12, 85, 20, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#1c1917';
      ctx.fill();
      ctx.strokeStyle = '#292524';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw Trunk
      ctx.beginPath();
      ctx.moveTo(treeBaseX - 8, treeBaseY);
      ctx.quadraticCurveTo(treeBaseX - 3 + Math.sin(time) * 3, treeBaseY - trunkHeight * 0.5, treeBaseX - 3, treeBaseY - trunkHeight);
      ctx.lineTo(treeBaseX + 3, treeBaseY - trunkHeight);
      ctx.quadraticCurveTo(treeBaseX + 3 + Math.sin(time) * 3, treeBaseY - trunkHeight * 0.5, treeBaseX + 8, treeBaseY);
      ctx.fillStyle = '#78350f';
      ctx.fill();

      // Foliage Canopies (clouds of leaves)
      const foliageRadius = (45 * growthFactor + 20);
      const canopyY = treeBaseY - trunkHeight - 10;

      // Canopy 1 (Center)
      ctx.beginPath();
      ctx.arc(treeBaseX + Math.sin(time) * 4, canopyY, foliageRadius, 0, Math.PI * 2);
      ctx.fillStyle = growthFactor >= 1.0 ? '#db2777' : '#059669'; // Turns Pink Bloom when 100%!
      ctx.shadowBlur = 20;
      ctx.shadowColor = growthFactor >= 1.0 ? '#ec4899' : '#10b981';
      ctx.fill();
      ctx.shadowBlur = 0;

      // Canopy 2 (Left)
      ctx.beginPath();
      ctx.arc(treeBaseX - 28 + Math.sin(time + 1) * 3, canopyY + 12, foliageRadius * 0.75, 0, Math.PI * 2);
      ctx.fillStyle = growthFactor >= 1.0 ? '#f472b6' : '#10b981';
      ctx.fill();

      // Canopy 3 (Right)
      ctx.beginPath();
      ctx.arc(treeBaseX + 28 + Math.sin(time + 2) * 3, canopyY + 14, foliageRadius * 0.72, 0, Math.PI * 2);
      ctx.fillStyle = growthFactor >= 1.0 ? '#f43f5e' : '#34d399';
      ctx.fill();

      // 3. Raindrop Shower when Watering
      if (isWatering || Math.random() < 0.25) {
        raindrops.push({
          x: Math.random() * width,
          y: -10,
          speed: Math.random() * 8 + 8,
          length: Math.random() * 12 + 8
        });
      }

      for (let i = raindrops.length - 1; i >= 0; i--) {
        const drop = raindrops[i];
        drop.y += drop.speed;
        ctx.beginPath();
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x, drop.y + drop.length);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        if (drop.y > height) {
          raindrops.splice(i, 1);
        }
      }

      // 4. Floating Petals
      petals.forEach((p) => {
        p.x += p.speedX;
        p.y += p.speedY;
        p.angle += 0.02;

        if (p.y > height) {
          p.y = -10;
          p.x = Math.random() * width;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.restore();
      });

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, [waterCurrent, waterGoal, isWatering]);

  return (
    <div className="relative w-full h-64 sm:h-72 rounded-3xl overflow-hidden border-2 border-emerald-800/60 shadow-2xl">
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  );
};
