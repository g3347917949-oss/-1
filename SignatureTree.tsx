import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TreeMorphState } from '../types';

interface SignatureTreeProps {
  morphState: TreeMorphState;
}

// --- CONFIGURATION ---
const FOLIAGE_COUNT = 5500; // Increased density
const ORNAMENT_COUNT = 800; // More ornaments

// Luxury Palette
const C_DARK = new THREE.Color('#011810');
const C_GREEN_RICH = new THREE.Color('#064e3b'); // Emerald
const C_GREEN_BRIGHT = new THREE.Color('#10b981'); // Highlight Green
const C_GOLD = new THREE.Color('#CFB53B');
const C_GOLD_LIGHT = new THREE.Color('#F4E59F');
const C_RED_VELVET = new THREE.Color('#8a1c1c');
const C_SILVER = new THREE.Color('#cbd5e1');

// Bauble Palette
const BAUBLE_PALETTE = [C_GOLD, C_GOLD, C_RED_VELVET, C_RED_VELVET, C_GREEN_RICH, C_SILVER];

// --- SHADER MATERIALS ---

const foliageVertexShader = `
  uniform float uTime;
  uniform float uMorph;
  
  attribute vec3 aScatterPos;
  attribute vec3 aTreePos;
  attribute float aRandom;
  
  varying float vRandom;

  float easeInOut(float t) {
    return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
  }

  void main() {
    vRandom = aRandom;
    float t = easeInOut(uMorph);
    vec3 pos = mix(aScatterPos, aTreePos, t);
    
    // Organic movement
    float breathe = sin(uTime * 1.2 + pos.y * 0.3) * 0.08 * t;
    pos += normal * breathe;
    
    // Shimmer
    float jitter = sin(uTime * 3.0 + aRandom * 20.0) * 0.015;
    pos.x += jitter;
    pos.z += jitter;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = (70.0 * (0.4 + aRandom * 0.6)) / -mvPosition.z;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const foliageFragmentShader = `
  uniform vec3 uColorCore;
  uniform vec3 uColorEdge;
  
  varying float vRandom;

  void main() {
    vec2 coord = gl_PointCoord - vec2(0.5);
    float dist = length(coord);
    if (dist > 0.5) discard;
    
    float alpha = 1.0 - smoothstep(0.1, 0.5, dist);
    
    // Core is Deep Green, Edge is Gold/Light
    // We mix based on distance
    vec3 finalColor = mix(uColorCore, uColorEdge, smoothstep(0.0, 0.4, dist));
    
    // Sparkle center
    if (dist < 0.1 && vRandom > 0.9) {
      finalColor = vec3(1.0, 1.0, 0.9); 
    }

    gl_FragColor = vec4(finalColor, alpha * 0.95);
  }
`;

// --- FOLIAGE COMPONENT ---

const FoliageLayer: React.FC<{ morphState: TreeMorphState }> = ({ morphState }) => {
  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  
  const { positions, scatterPos, treePos, randoms } = useMemo(() => {
    const p = new Float32Array(FOLIAGE_COUNT * 3);
    const s = new Float32Array(FOLIAGE_COUNT * 3);
    const t = new Float32Array(FOLIAGE_COUNT * 3);
    const r = new Float32Array(FOLIAGE_COUNT);

    const treeHeight = 11;
    const treeRadius = 4.2;

    for (let i = 0; i < FOLIAGE_COUNT; i++) {
      // Tree Cone
      const h = Math.random(); 
      const rad = (1 - h) * treeRadius; 
      const radVol = rad * Math.sqrt(Math.random()); 
      const theta = Math.random() * Math.PI * 2;
      
      const tx = radVol * Math.cos(theta);
      const ty = (h * treeHeight) - (treeHeight / 2);
      const tz = radVol * Math.sin(theta);

      // Sphere Scatter
      const sr = 12 + Math.random() * 15;
      const su = Math.random();
      const sv = Math.random();
      const stheta = 2 * Math.PI * su;
      const sphi = Math.acos(2 * sv - 1);
      
      const sx = sr * Math.sin(sphi) * Math.cos(stheta);
      const sy = sr * Math.sin(sphi) * Math.sin(stheta);
      const sz = sr * Math.cos(sphi);

      t[i * 3] = tx; t[i * 3 + 1] = ty; t[i * 3 + 2] = tz;
      s[i * 3] = sx; s[i * 3 + 1] = sy; s[i * 3 + 2] = sz;
      p[i * 3] = sx; p[i * 3 + 1] = sy; p[i * 3 + 2] = sz;
      r[i] = Math.random();
    }
    return { positions: p, scatterPos: s, treePos: t, randoms: r };
  }, []);

  useFrame((state) => {
    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
      const target = morphState === TreeMorphState.TREE_SHAPE ? 1.0 : 0.0;
      shaderRef.current.uniforms.uMorph.value = THREE.MathUtils.lerp(
        shaderRef.current.uniforms.uMorph.value,
        target,
        0.02
      );
    }
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={positions.length / 3} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-aScatterPos" count={scatterPos.length / 3} array={scatterPos} itemSize={3} />
        <bufferAttribute attach="attributes-aTreePos" count={treePos.length / 3} array={treePos} itemSize={3} />
        <bufferAttribute attach="attributes-aRandom" count={randoms.length} array={randoms} itemSize={1} />
      </bufferGeometry>
      <shaderMaterial
        ref={shaderRef}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        vertexShader={foliageVertexShader}
        fragmentShader={foliageFragmentShader}
        uniforms={{
          uTime: { value: 0 },
          uMorph: { value: 0 },
          // Main deep green core, with a golden/light edge
          uColorCore: { value: C_GREEN_RICH }, 
          uColorEdge: { value: C_GOLD_LIGHT }
        }}
      />
    </points>
  );
};

// --- ORNAMENT SYSTEM ---

enum OrnType {
  GIFT = 0,
  BAUBLE = 1,
  LIGHT = 2,
  STAR = 3
}

const OrnamentSystem: React.FC<{ morphState: TreeMorphState }> = ({ morphState }) => {
  const giftsRef = useRef<THREE.InstancedMesh>(null);
  const baublesRef = useRef<THREE.InstancedMesh>(null);
  const lightsRef = useRef<THREE.InstancedMesh>(null);
  const starsRef = useRef<THREE.InstancedMesh>(null); // New stars
  
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Geometries
  const geoGift = useMemo(() => new THREE.BoxGeometry(0.35, 0.35, 0.35), []);
  const geoBauble = useMemo(() => new THREE.SphereGeometry(0.2, 24, 24), []);
  const geoLight = useMemo(() => new THREE.SphereGeometry(0.05, 8, 8), []);
  // Star geometry: Octahedron looks like a diamond star
  const geoStar = useMemo(() => new THREE.OctahedronGeometry(0.15, 0), []);

  // Materials
  const matGift = useMemo(() => new THREE.MeshStandardMaterial({
    color: C_RED_VELVET, roughness: 0.7, metalness: 0.1
  }), []);
  
  // Bauble material is white to allow instance color tinting
  const matBauble = useMemo(() => new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 0.1, metalness: 0.9, envMapIntensity: 2.0
  }), []);
  
  const matLight = useMemo(() => new THREE.MeshStandardMaterial({
    color: C_GOLD_LIGHT, emissive: C_GOLD_LIGHT, emissiveIntensity: 3.0, toneMapped: false
  }), []);

  const matStar = useMemo(() => new THREE.MeshStandardMaterial({
    color: C_GOLD, emissive: C_GOLD, emissiveIntensity: 1.5, metalness: 1, roughness: 0
  }), []);

  // Data Gen
  const { data: allOrnaments, indices } = useMemo(() => {
    const items = [];
    const treeHeight = 10;
    const treeRadius = 4.0;
    
    // Indices containers
    const idxG = [], idxB = [], idxL = [], idxS = [];

    for (let i = 0; i < ORNAMENT_COUNT; i++) {
      const rand = Math.random();
      
      // Adjusted distribution
      let type = OrnType.LIGHT;
      if (rand < 0.1) type = OrnType.GIFT;       // 10% Gifts
      else if (rand < 0.35) type = OrnType.BAUBLE; // 25% Baubles
      else if (rand < 0.50) type = OrnType.STAR;   // 15% Stars
      else type = OrnType.LIGHT;                   // 50% Lights

      let weight = 0.5;
      let color = new THREE.Color(1, 1, 1);

      if (type === OrnType.GIFT) {
        weight = 0.95;
      } else if (type === OrnType.BAUBLE) {
        weight = 0.6;
        // Assign random color from palette
        color = BAUBLE_PALETTE[Math.floor(Math.random() * BAUBLE_PALETTE.length)];
      } else if (type === OrnType.STAR) {
        weight = 0.3;
      } else {
        weight = 0.1;
      }

      // Positions
      const h = Math.random();
      const r = (1 - h) * treeRadius + 0.3; 
      const theta = h * 40 + (i * 0.618 * Math.PI * 2); // Golden angle spread
      const tx = r * Math.cos(theta);
      const ty = (h * treeHeight) - (treeHeight / 2);
      const tz = r * Math.sin(theta);
      const treePos = new THREE.Vector3(tx, ty, tz);

      const sr = 12 + Math.random() * 25;
      const sTheta = Math.random() * Math.PI * 2;
      const sPhi = Math.random() * Math.PI;
      const sx = sr * Math.sin(sPhi) * Math.cos(sTheta);
      const sy = sr * Math.sin(sPhi) * Math.sin(sTheta);
      const sz = sr * Math.cos(sPhi);
      const scatterPos = new THREE.Vector3(sx, sy, sz);

      const rot = new THREE.Euler(Math.random()*Math.PI, Math.random()*Math.PI, Math.random()*Math.PI);

      items.push({
        type, weight, color,
        treePos, scatterPos,
        currentPos: scatterPos.clone(),
        rot,
        rotSpeed: (Math.random() - 0.5) * 0.03,
        phase: Math.random() * Math.PI * 2
      });

      if (type === OrnType.GIFT) idxG.push(i);
      else if (type === OrnType.BAUBLE) idxB.push(i);
      else if (type === OrnType.STAR) idxS.push(i);
      else idxL.push(i);
    }
    return { data: items, indices: { g: idxG, b: idxB, s: idxS, l: idxL } };
  }, []);

  // Apply Colors to Baubles
  useLayoutEffect(() => {
    if (baublesRef.current) {
      indices.b.forEach((dataIndex, i) => {
        baublesRef.current!.setColorAt(i, allOrnaments[dataIndex].color);
      });
      baublesRef.current.instanceColor!.needsUpdate = true;
    }
  }, [allOrnaments, indices]);

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();
    const isAssembling = morphState === TreeMorphState.TREE_SHAPE;
    
    [
      { ref: giftsRef, idxs: indices.g },
      { ref: baublesRef, idxs: indices.b },
      { ref: lightsRef, idxs: indices.l },
      { ref: starsRef, idxs: indices.s }
    ].forEach(({ ref, idxs }) => {
      if (!ref.current) return;
      let needsUpdate = false;
      
      for (let i = 0; i < idxs.length; i++) {
        const item = allOrnaments[idxs[i]];
        
        // Physics & Motion
        const speed = isAssembling ? 1.5 : 0.4;
        const lerpFactor = delta * speed * (1.0 - item.weight * 0.4);
        const target = isAssembling ? item.treePos : item.scatterPos;
        
        item.currentPos.lerp(target, lerpFactor);
        dummy.position.copy(item.currentPos);

        // Float
        const floatAmp = (1.0 - item.weight) * 0.4; 
        dummy.position.y += Math.sin(time * 2.0 + item.phase) * floatAmp;
        
        // Rotate
        item.rot.x += item.rotSpeed;
        item.rot.y += item.rotSpeed;
        dummy.rotation.copy(item.rot);
        
        // Special scales
        if (item.type === OrnType.LIGHT) {
          const pulse = 1.0 + Math.sin(time * 6.0 + item.phase) * 0.5;
          dummy.scale.setScalar(pulse);
        } else if (item.type === OrnType.STAR) {
          const twincle = 1.0 + Math.sin(time * 4.0 + item.phase) * 0.3;
          dummy.scale.setScalar(twincle);
        } else {
          dummy.scale.setScalar(1);
        }

        dummy.updateMatrix();
        ref.current.setMatrixAt(i, dummy.matrix);
        needsUpdate = true;
      }
      if (needsUpdate) ref.current.instanceMatrix.needsUpdate = true;
    });
  });

  return (
    <group>
      <instancedMesh ref={giftsRef} args={[geoGift, matGift, indices.g.length]} castShadow receiveShadow />
      <instancedMesh ref={baublesRef} args={[geoBauble, matBauble, indices.b.length]} castShadow receiveShadow />
      <instancedMesh ref={starsRef} args={[geoStar, matStar, indices.s.length]} />
      <instancedMesh ref={lightsRef} args={[geoLight, matLight, indices.l.length]} />
    </group>
  );
};

// --- TREE TOPPER ---

const TreeTopper: React.FC<{ morphState: TreeMorphState }> = ({ morphState }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // High up random position for scatter
  const scatterPos = useMemo(() => new THREE.Vector3(0, 20, 0), []);
  const treePos = useMemo(() => new THREE.Vector3(0, 5.8, 0), []); // Top of tree (height/2 + offset)
  const currentPos = useRef(scatterPos.clone());
  
  useFrame((state, delta) => {
    if (!meshRef.current) return;
    
    const isAssembling = morphState === TreeMorphState.TREE_SHAPE;
    const target = isAssembling ? treePos : scatterPos;
    
    // Topper moves elegantly slow
    currentPos.current.lerp(target, delta * 0.8);
    
    meshRef.current.position.copy(currentPos.current);
    
    // Spin
    meshRef.current.rotation.y += delta * 0.5;
    
    // Bob
    if (isAssembling) {
        meshRef.current.position.y += Math.sin(state.clock.elapsedTime * 2) * 0.02;
    }
  });

  return (
    <group>
        {/* Main Star Body */}
        <mesh ref={meshRef}>
            <octahedronGeometry args={[0.6, 0]} />
            <meshStandardMaterial 
                color={C_GOLD} 
                emissive={C_GOLD}
                emissiveIntensity={2}
                metalness={1}
                roughness={0}
            />
            {/* Halo light attached to star */}
            <pointLight distance={5} intensity={5} color="#F4E59F" />
        </mesh>
    </group>
  );
};

// --- MAIN COMPONENT ---

const SignatureTree: React.FC<SignatureTreeProps> = ({ morphState }) => {
  return (
    <group>
      <TreeTopper morphState={morphState} />
      <FoliageLayer morphState={morphState} />
      <OrnamentSystem morphState={morphState} />
    </group>
  );
};

export default SignatureTree;