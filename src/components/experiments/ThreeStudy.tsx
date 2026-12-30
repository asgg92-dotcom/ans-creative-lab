'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, useTexture } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { Suspense, useRef } from 'react';
import * as THREE from 'three';

export type StudyShape = 'sphere' | 'torus' | 'knot' | 'box' | 'icosa' | 'cylinder' | 'plane' | 'columns' | 'cluster' | 'octa';
export type StudySurface = 'chrome' | 'glass' | 'iridescent' | 'concrete' | 'wood' | 'velvet' | 'emissive' | 'terrain';
export type StudyLight = 'orbit' | 'mouse' | 'duo' | 'spot';

const MAPS = {
  concrete: {
    map: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/concrete_layers_02/concrete_layers_02_diff_1k.jpg',
    normalMap: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/concrete_layers_02/concrete_layers_02_nor_gl_1k.jpg',
    roughnessMap: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/concrete_layers_02/concrete_layers_02_rough_1k.jpg',
    displacementMap: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/concrete_layers_02/concrete_layers_02_disp_1k.jpg',
  },
  wood: {
    map: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/wood_cabinet_worn_long/wood_cabinet_worn_long_diff_1k.jpg',
    normalMap: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/wood_cabinet_worn_long/wood_cabinet_worn_long_nor_gl_1k.jpg',
    roughnessMap: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/wood_cabinet_worn_long/wood_cabinet_worn_long_rough_1k.jpg',
  },
  velvet: {
    map: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/fabric_pattern_07/fabric_pattern_07_col_1_1k.jpg',
    normalMap: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/fabric_pattern_07/fabric_pattern_07_nor_gl_1k.jpg',
    roughnessMap: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/fabric_pattern_07/fabric_pattern_07_rough_1k.jpg',
  },
};

function repeatTextures(textures: Record<string, THREE.Texture>, repeat: number) {
  Object.values(textures).forEach((texture) => {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeat, repeat);
  });
}

function Surface({ surface, color = '#d8d8d8' }: { surface: StudySurface; color?: string }) {
  const concrete = useTexture(surface === 'concrete' || surface === 'terrain' ? MAPS.concrete : MAPS.wood);
  const wood = useTexture(MAPS.wood);
  const velvet = useTexture(MAPS.velvet);
  if (surface === 'concrete' || surface === 'terrain') repeatTextures(concrete, surface === 'terrain' ? 3 : 2);
  if (surface === 'wood') repeatTextures(wood, 2);
  if (surface === 'velvet') repeatTextures(velvet, 3);

  if (surface === 'chrome') {
    return <meshPhysicalMaterial color={color} metalness={1} roughness={0.08} envMapIntensity={1.4} clearcoat={0.4} />;
  }
  if (surface === 'glass') {
    return <meshPhysicalMaterial color={color} roughness={0.04} transmission={1} thickness={1.4} ior={1.5} envMapIntensity={1} />;
  }
  if (surface === 'iridescent') {
    return (
      <meshPhysicalMaterial
        color="#ffffff"
        roughness={0.12}
        metalness={0.2}
        iridescence={1}
        iridescenceIOR={1.4}
        iridescenceThicknessRange={[80, 700]}
        clearcoat={1}
      />
    );
  }
  if (surface === 'concrete') return <meshStandardMaterial {...concrete} displacementScale={0.08} envMapIntensity={0.35} />;
  if (surface === 'terrain') return <meshStandardMaterial {...concrete} displacementScale={0.45} envMapIntensity={0.3} />;
  if (surface === 'wood') return <meshStandardMaterial {...wood} envMapIntensity={0.25} />;
  if (surface === 'velvet') {
    return <meshPhysicalMaterial {...velvet} roughness={1} sheen={1} sheenColor="#ffc1c1" envMapIntensity={0.15} />;
  }
  return <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.2} toneMapped={false} />;
}

function Geometry({ shape }: { shape: StudyShape }) {
  if (shape === 'torus') return <torusGeometry args={[1, 0.36, 128, 64]} />;
  if (shape === 'knot') return <torusKnotGeometry args={[0.85, 0.28, 220, 32]} />;
  if (shape === 'box') return <boxGeometry args={[1.6, 1.6, 1.6, 64, 64, 64]} />;
  if (shape === 'icosa') return <icosahedronGeometry args={[1.25, 1]} />;
  if (shape === 'cylinder') return <cylinderGeometry args={[0.8, 0.8, 2.1, 80]} />;
  if (shape === 'plane') return <planeGeometry args={[4.2, 2.6, 160, 100]} />;
  if (shape === 'octa') return <octahedronGeometry args={[1.35, 0]} />;
  return <sphereGeometry args={[1.25, 96, 96]} />;
}

function Subject({ shape, surface, color, spin }: { shape: StudyShape; surface: StudySurface; color?: string; spin: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * spin;
    ref.current.rotation.x = Math.sin(performance.now() / 1800) * 0.12;
  });

  if (shape === 'columns') {
    return (
      <group ref={ref}>
        {[-1.3, 0, 1.3].map((x) => (
          <mesh key={x} position={[x, 0, 0]} castShadow>
            <boxGeometry args={[0.7, 2.2, 0.7]} />
            <Surface surface={surface} color={color} />
          </mesh>
        ))}
      </group>
    );
  }

  if (shape === 'cluster') {
    return (
      <group ref={ref}>
        {[[0, 0, 0], [-0.9, 0.3, 0.2], [0.8, -0.2, 0.4], [0.2, 0.8, -0.3]].map((position, index) => (
          <mesh key={index} position={position as [number, number, number]} scale={index === 0 ? 1 : 0.55} castShadow>
            <icosahedronGeometry args={[0.8, 0]} />
            <Surface surface={surface} color={color} />
          </mesh>
        ))}
      </group>
    );
  }

  return (
    <group ref={ref}>
      <mesh castShadow receiveShadow rotation={shape === 'plane' ? [-0.8, 0, 0] : [0, 0, 0]}>
        <Geometry shape={shape} />
        <Surface surface={surface} color={color} />
      </mesh>
    </group>
  );
}

function Lights({ light, intensity }: { light: StudyLight; intensity: number }) {
  const key = useRef<THREE.SpotLight>(null);
  const warm = useRef<THREE.PointLight>(null);
  const cool = useRef<THREE.PointLight>(null);
  const { pointer, viewport } = useThree();

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (light === 'orbit' && key.current) key.current.position.set(Math.sin(t * 0.7) * 4, 2.4, Math.cos(t * 0.7) * 4);
    if (light === 'mouse' && key.current) key.current.position.set(pointer.x * viewport.width, pointer.y * viewport.height, 3.2);
    if (light === 'spot' && key.current) key.current.position.set(pointer.x * 3, 3.5, 3);
    if (warm.current) warm.current.position.set(Math.cos(t) * 2.5, 1, Math.sin(t) * 2.5);
    if (cool.current) cool.current.position.set(Math.sin(t * 0.8) * -2.5, -0.4, Math.cos(t * 0.8) * 2.5);
  });

  return (
    <>
      <ambientLight intensity={0.15} />
      <spotLight ref={key} intensity={intensity} angle={0.45} penumbra={0.8} position={[3, 4, 3]} castShadow color="#fff4e5" />
      <pointLight ref={warm} intensity={light === 'duo' ? 30 : 8} color="#ff7a3c" position={[2, 1, 2]} />
      <pointLight ref={cool} intensity={light === 'duo' ? 28 : 6} color="#6ec8ff" position={[-2, 0, 2]} />
    </>
  );
}

function Stage({ shape, surface, light, color, spin, intensity }: { shape: StudyShape; surface: StudySurface; light: StudyLight; color?: string; spin: number; intensity: number }) {
  return (
    <>
      <color attach="background" args={['#050505']} />
      <Lights light={light} intensity={intensity} />
      <Subject shape={shape} surface={surface} color={color} spin={spin} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.7, 0]} receiveShadow>
        <circleGeometry args={[8, 64]} />
        <meshStandardMaterial color="#0c0c0c" roughness={0.9} metalness={0.1} />
      </mesh>
      <Environment resolution={256} environmentIntensity={0.55}>
        <Lightformer form="rect" intensity={4} position={[0, 4, -4]} scale={[8, 4, 1]} />
        <Lightformer form="rect" intensity={2} color="#7eb6ff" position={[-4, 1, 2]} scale={[4, 2, 1]} />
        <Lightformer form="rect" intensity={2} color="#ffb088" position={[4, 0, 2]} scale={[3, 2, 1]} />
      </Environment>
      <EffectComposer>
        <Bloom intensity={surface === 'emissive' ? 1.1 : 0.25} luminanceThreshold={0.85} mipmapBlur />
      </EffectComposer>
    </>
  );
}

export function ThreeStudy({
  shape,
  surface,
  light,
  color,
  spin = 0.25,
  intensity = 80,
}: {
  shape: StudyShape;
  surface: StudySurface;
  light: StudyLight;
  color?: string;
  spin?: number;
  intensity?: number;
}) {
  return (
    <Canvas camera={{ position: [0, 0.4, 4.6], fov: 42 }} shadows gl={{ antialias: true }}>
      <Suspense fallback={null}>
        <Stage shape={shape} surface={surface} light={light} color={color} spin={spin} intensity={intensity} />
      </Suspense>
    </Canvas>
  );
}
