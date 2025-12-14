export interface Point {
  x: number;
  y: number;
}

export type ParticleShape = 'circle' | 'card';

export interface Particle {
  // Current 2D projected position (for rendering)
  x: number;
  y: number;
  
  // Physics state
  vx: number;
  vy: number;
  
  // Tree Target State (3D)
  treeX: number;
  treeY: number;
  treeZ: number;

  // Galaxy/Cloud Target State (3D)
  cloudX: number;
  cloudY: number;
  cloudZ: number;
  
  // Appearance
  size: number;
  color: string;
  alpha: number;
  phase: number;
  shape: ParticleShape;
  rotation: number; // For card rotation
}

export interface Photo {
  id: number;
  url: string;
  rotation: number;
}
