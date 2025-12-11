export interface TreeConfig {
  rotationSpeed: number;
  bloomIntensity: number;
  colorTheme: 'classic' | 'midnight' | 'royal';
}

export enum AnimationState {
  IDLE = 'IDLE',      // Floating scattered state
  ASSEMBLING = 'ASSEMBLING', // Flying into tree shape
  GLOWING = 'GLOWING' // Fully lit tree
}

export enum TreeMorphState {
  SCATTERED = 'SCATTERED',
  TREE_SHAPE = 'TREE_SHAPE'
}