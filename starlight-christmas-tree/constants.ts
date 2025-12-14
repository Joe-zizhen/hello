export const TREE_COLORS = [
  '#2ecc71', // Bright Green
  '#27ae60', // Jungle Green
  '#f1c40f', // Gold
  '#e74c3c', // Red
  '#ecf0f1', // White
  '#3498db', // Ice Blue
  '#8e44ad', // Purple (Mystery)
];

// Colors specific to the "Galaxy" interaction mode
export const GALAXY_COLORS = [
  '#ffffff', // Pure White light
  '#81ecec', // Cyan mist
  '#74b9ff', // Soft Blue
  '#dfe6e9', // Silver
  '#ffeaa7', // Soft Gold
];

// Removed placeholder images as we now require user upload
export const MEMORY_PHOTOS: string[] = [];

// Reduced counts slightly for better mobile performance (FPS optimization)
export const PARTICLE_COUNT_MOBILE = 1000; 
export const PARTICLE_COUNT_DESKTOP = 2000;

// Physics Config
// EASE_INTERACT: Lower = Slower, more "drag", dreamier feel. 0.025 is very fluid.
export const EASE_INTERACT = 0.025; 
// FRICTION_INTERACT: Higher = Smoother, less vibration. 0.95 is like moving through water.
export const FRICTION_INTERACT = 0.95;

// Return Physics - Factor for the "Direct Slide" (Lerp)
// Higher = faster snap, Lower = slower drift. 0.08 is smooth but direct.
export const RETURN_SPEED = 0.08;