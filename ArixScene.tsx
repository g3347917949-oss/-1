import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, MeshReflectorMaterial, Stars, Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import * as THREE from 'three';
import SignatureTree from './SignatureTree';
import { AnimationState, TreeMorphState } from '../types';

interface ArixSceneProps {
  animState: AnimationState;
  morphState: TreeMorphState;
  intensity: number;
}

const ArixScene: React.FC<ArixSceneProps> = ({ animState, morphState, intensity }) => {
  const { mouse } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (groupRef.current) {
      // Gentle parallax effect
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        (mouse.x * Math.PI) / 12,
        0.02
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        (mouse.y * Math.PI) / 24,
        0.02
      );
    }
  });

  return (
    <>
      <color attach="background" args={['#011810']} />
      
      {/* --- Environment & Lighting (Cinematic) --- */}
      {/* City preset gives good reflections for the ornaments */}
      <Environment preset="city" />
      
      <ambientLight intensity={0.3} color="#064e3b" />
      
      {/* Key Light (Gold Warmth) - Positioned higher for tree top */}
      <spotLight
        position={[8, 15, 8]}
        angle={0.3}
        penumbra={0.5}
        intensity={3.0 * intensity}
        color="#F4E59F"
        castShadow
        shadow-bias={-0.0001}
      />
      
      {/* Back/Rim Light (Highlight Edges) */}
      <spotLight
        position={[-5, 8, -8]}
        angle={0.5}
        penumbra={1}
        intensity={4.0 * intensity}
        color="#064e3b"
      />
      
      {/* Fill Light from bottom for dramatic up-lighting */}
      <pointLight position={[0, -5, 5]} intensity={1.5} color="#D4AF37" distance={15} />

      {/* --- Scene Content --- */}
      <group ref={groupRef}>
        
        <SignatureTree morphState={morphState} />

        {/* Floor Reflections */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -6, 0]}>
          <planeGeometry args={[100, 100]} />
          <MeshReflectorMaterial
            blur={[400, 100]}
            resolution={1024}
            mixBlur={1}
            mixStrength={80}
            roughness={0.6}
            depthScale={1.2}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#010a05"
            metalness={0.8}
            mirror={0.5}
          />
        </mesh>
        
        {/* Background Atmosphere */}
        <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade speed={1} />
        
        {/* Magical floating particles (Ambient) */}
        {animState === AnimationState.GLOWING && (
          <Sparkles 
            count={150} 
            scale={10} 
            size={3} 
            speed={0.2} 
            opacity={0.4} 
            color="#F4E59F" 
          />
        )}
      </group>

      {/* --- Post Processing --- */}
      <EffectComposer disableNormalPass>
        <Noise opacity={0.03} />
        {/* Adjusted Bloom for the new emissive lights */}
        <Bloom 
          luminanceThreshold={1.1} 
          mipmapBlur 
          intensity={0.8 * intensity} 
          radius={0.5}
        />
        <Vignette eskil={false} offset={0.1} darkness={1.0} />
      </EffectComposer>
    </>
  );
};

export default ArixScene;