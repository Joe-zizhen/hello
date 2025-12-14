import React, { useRef, useEffect, useCallback } from 'react';
import { 
  PARTICLE_COUNT_DESKTOP, 
  PARTICLE_COUNT_MOBILE, 
  TREE_COLORS, 
  GALAXY_COLORS,
  FRICTION_INTERACT, 
  EASE_INTERACT,
  RETURN_SPEED
} from '../constants';
import { Point, Particle } from '../types';

interface TreeCanvasProps {
  isInteracting: boolean;
  touchPos: Point | null;
}

export const TreeCanvas: React.FC<TreeCanvasProps> = ({ isInteracting, touchPos }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationFrameRef = useRef<number>(0);
  
  // Camera/Rotation State
  const rotationRef = useRef({ x: 0, y: 0 });
  const targetRotationRef = useRef({ x: 0, y: 0 });

  const getParticleCount = () => {
    return window.innerWidth < 768 ? PARTICLE_COUNT_MOBILE : PARTICLE_COUNT_DESKTOP;
  };

  const initParticles = useCallback((width: number, height: number) => {
    const count = getParticleCount();
    const newParticles: Particle[] = [];
    
    // Tree Dimensions
    const treeHeight = height * 0.65;
    const treeBaseY = height * 0.85;
    const treeTopY = treeBaseY - treeHeight;
    const maxTreeRadius = Math.min(width * 0.35, treeHeight * 0.4);

    for (let i = 0; i < count; i++) {
      // --- 1. TREE STATE (Spiral Cone) ---
      const p = i / count;
      const yNorm = p; 
      const yPos = treeTopY + yNorm * treeHeight;
      const coneRadius = yNorm * maxTreeRadius;
      
      const angle = i * 2.399; // Golden angle
      const r = Math.sqrt(Math.random()) * coneRadius;
      
      const treeX = width / 2 + Math.cos(angle) * r;
      const treeY = yPos;
      const treeZ = Math.sin(angle) * r;

      // --- 2. GALAXY STATE (Chaotic 3D Cloud) ---
      const spread = Math.max(width, height);
      const randomNormal = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) / 2;
      
      const cloudX = randomNormal() * spread;
      const cloudY = randomNormal() * spread * 0.8;
      const cloudZ = randomNormal() * spread;

      // --- 3. APPEARANCE ---
      const isCard = Math.random() < 0.04; // Slightly fewer cards for performance
      
      let color;
      if (isCard) {
         color = '#ffffff';
      } else {
         const palette = Math.random() > 0.5 ? TREE_COLORS : GALAXY_COLORS;
         color = palette[Math.floor(Math.random() * palette.length)];
      }

      newParticles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 0,
        vy: 0,
        
        treeX,
        treeY,
        treeZ,
        
        cloudX,
        cloudY,
        cloudZ,
        
        shape: isCard ? 'card' : 'circle',
        size: isCard ? Math.random() * 8 + 4 : Math.random() * 2 + 0.5,
        rotation: Math.random() * Math.PI * 2,
        color,
        alpha: Math.random() * 0.6 + 0.4,
        phase: Math.random() * Math.PI * 2,
      });
    }
    particlesRef.current = newParticles;
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Performance: Use 'lighter' sparingly. If very laggy, switch to 'source-over'.
    // 'lighter' is expensive on some mobile GPUs but essential for the look.
    ctx.globalCompositeOperation = 'lighter';

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const time = Date.now() * 0.001;

    // --- INTERACTION LOGIC (Rotation) ---
    if (isInteracting && touchPos) {
        // Drastically reduced sensitivity for a "Heavy", Cinematic feel
        // The galaxy will rotate very slowly even if you move your finger fast
        const sensitivity = 0.0008; 
        const dx = touchPos.x - cx;
        const dy = touchPos.y - cy;
        targetRotationRef.current.y = dx * sensitivity;
        targetRotationRef.current.x = dy * sensitivity;
    } else {
        // Slow rotation drift when idle
        targetRotationRef.current.y = Math.sin(time * 0.5) * 0.1;
        targetRotationRef.current.x = Math.cos(time * 0.3) * 0.05;
    }

    // Heavy Inertia: 0.02 is very low, meaning the rotation lags behind the target significantly.
    // This removes jitter and makes it feel liquid.
    rotationRef.current.x += (targetRotationRef.current.x - rotationRef.current.x) * 0.02;
    rotationRef.current.y += (targetRotationRef.current.y - rotationRef.current.y) * 0.02;

    const cosY = Math.cos(rotationRef.current.y);
    const sinY = Math.sin(rotationRef.current.y);
    const cosX = Math.cos(rotationRef.current.x);
    const sinX = Math.sin(rotationRef.current.x);

    particlesRef.current.forEach((p) => {
      let targetX, targetY, scale = 1;

      if (isInteracting) {
        // === INTERACTION MODE (3D GALAXY) ===
        // Rotate Cloud Coordinates
        let x1 = p.cloudX * cosY - p.cloudZ * sinY;
        let z1 = p.cloudX * sinY + p.cloudZ * cosY;
        let y1 = p.cloudY * cosX - z1 * sinX;
        let z2 = p.cloudY * sinX + z1 * cosX;

        // Perspective Projection
        const focalLength = 800;
        const zDepth = z2 + focalLength;
        
        if (zDepth > 0) {
            scale = focalLength / zDepth;
            targetX = cx + x1 * scale;
            targetY = cy + y1 * scale;
        } else {
            scale = 0;
            targetX = p.x;
            targetY = p.y;
        }

        // Apply Momentum Physics (Swirling/Fluid feel)
        const dx = targetX - p.x;
        const dy = targetY - p.y;
        
        // EASE_INTERACT is now very low (0.025), so particles will "trail" behind the 3D rotation
        p.vx += dx * EASE_INTERACT;
        p.vy += dy * EASE_INTERACT;
        p.vx *= FRICTION_INTERACT;
        p.vy *= FRICTION_INTERACT;
        p.x += p.vx;
        p.y += p.vy;

      } else {
        // === RETURN MODE (DIRECT TREE FORMATION) ===
        // Direct Linear Interpolation for a clean snap back.
        
        p.vx = 0; // Kill velocity
        p.vy = 0;
        
        // Move X and Y directly towards tree home
        p.x += (p.treeX - p.x) * RETURN_SPEED;
        p.y += (p.treeY - p.y) * RETURN_SPEED;
        
        targetX = p.treeX; 
        targetY = p.treeY;
        scale = 1; 
      }

      // --- RENDERING OPTIMIZATION ---
      if (scale <= 0) return; 

      const twinkle = Math.sin(time * 3 + p.phase);
      const alpha = p.alpha * (0.6 + 0.4 * twinkle);
      const drawSize = p.size * scale;
      
      ctx.globalAlpha = alpha;

      if (p.shape === 'card') {
          // Simple colored rectangles
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation + rotationRef.current.y); 
          ctx.fillStyle = p.color;
          const w = drawSize;
          const h = drawSize * 1.4;
          ctx.fillRect(-w/2, -h/2, w, h);
          ctx.restore();
      } else {
          // Simple circles
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, drawSize, 0, Math.PI * 2);
          ctx.fill();
          
          if (drawSize > 2.5) {
             ctx.globalAlpha = alpha * 0.3;
             ctx.beginPath();
             ctx.arc(p.x, p.y, drawSize * 2, 0, Math.PI * 2);
             ctx.fill();
          }
      }
    });

    ctx.globalAlpha = 1.0;
    ctx.globalCompositeOperation = 'source-over';

    animationFrameRef.current = requestAnimationFrame(draw);
  }, [isInteracting, touchPos]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles(canvas.width, canvas.height);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    draw();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [initParticles, draw]);

  return (
    <canvas 
      ref={canvasRef}
      className="absolute inset-0 block touch-none"
    />
  );
};