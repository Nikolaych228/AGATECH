import { useMemo, type MutableRefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, useGLTF } from '@react-three/drei';
import * as THREE from 'three';

// Vite подставляет '/AGATECH/' при сборке для Pages и '/' в dev-режиме
const MODEL_URL = `${import.meta.env.BASE_URL}models/agatech_smm_orbit.glb`;

type OrbSceneProps = {
  /** 0 = original tilted model angle, 1 = horizontal ring angle. */
  scrollProgressRef?: MutableRefObject<number>;
};

function applyMaterial(object: THREE.Object3D, material: THREE.Material) {
  object.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      mesh.material = material;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
  });
}

function OrbitModel({ scrollProgressRef }: OrbSceneProps) {
  const { scene } = useGLTF(MODEL_URL);
  const ringNormal = useMemo(() => new THREE.Vector3(0.50847, 0.73877, -0.44235).normalize(), []);
  const assembled = useMemo(() => {
    const source = scene.clone(true);
    const orbitGroup = new THREE.Group();
    orbitGroup.name = 'Animated_Orbit_Group';
    const root = new THREE.Group();
    root.name = 'Animated_AGATECH_Orbit';

    const dottedPath = source.getObjectByName('Dotted_Orbit_Path');
    const particles = source.getObjectByName('Orbit_Particles');
    const sourceCore = source.getObjectByName('Blue_Core_Sphere');
    if (sourceCore) sourceCore.removeFromParent();

    // Replace the source's narrow opaque-looking ring with a wider, clean glass torus.
    // The supplied GLB still provides the central sphere and orbit particles.
    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#d9f1ff'),
      metalness: 0.025,
      roughness: 0.035,
      transmission: 0.96,
      thickness: 3.1,
      ior: 1.46,
      clearcoat: 1,
      clearcoatRoughness: 0.012,
      envMapIntensity: 2.9,
      transparent: true,
      opacity: 1,
      side: THREE.DoubleSide,
    });
    const glassRing = new THREE.Mesh(new THREE.TorusGeometry(1.68, 0.305, 64, 256), glassMaterial);
    glassRing.name = 'Thick_Clear_Glass_Orbit';
    glassRing.scale.set(1.18, 0.88, 1);
    glassRing.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), ringNormal);
    glassRing.castShadow = true;
    glassRing.receiveShadow = true;
    glassRing.renderOrder = 2;
    orbitGroup.add(glassRing);

    const iridescentMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#9bcfff'),
      metalness: 0.28,
      roughness: 0.09,
      clearcoat: 1,
      clearcoatRoughness: 0.035,
      emissive: new THREE.Color('#244bff'),
      emissiveIntensity: 0.055,
      envMapIntensity: 2.0,
      side: THREE.DoubleSide,
    });
    const innerRim = new THREE.Mesh(new THREE.TorusGeometry(1.68, 0.075, 40, 256), iridescentMaterial);
    innerRim.name = 'Iridescent_Glass_Edge';
    innerRim.scale.set(1.18, 0.88, 1);
    innerRim.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), ringNormal);
    innerRim.rotateZ(0.035);
    innerRim.renderOrder = 3;
    orbitGroup.add(innerRim);

    if (dottedPath) {
      const pathMaterial = new THREE.MeshBasicMaterial({ color: '#78baff', transparent: true, opacity: 0.66 });
      applyMaterial(dottedPath, pathMaterial);
      orbitGroup.add(dottedPath);
    }
    if (particles) {
      const particleMaterial = new THREE.MeshPhysicalMaterial({
        color: '#d9efff', metalness: 0.12, roughness: 0.16, clearcoat: 1,
        emissive: '#1b68ff', emissiveIntensity: 0.12,
      });
      applyMaterial(particles, particleMaterial);
      orbitGroup.add(particles);
    }

    // A saturated inner core remains visibly cobalt on the pale page background.
    const coreGroup = new THREE.Group();
    coreGroup.name = 'Visible_Blue_Glass_Core';
    const coreMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#005DFF'),
      metalness: 0.12,
      roughness: 0.105,
      transmission: 0.055,
      thickness: 1.35,
      ior: 1.48,
      clearcoat: 1,
      clearcoatRoughness: 0.018,
      envMapIntensity: 2.2,
      emissive: new THREE.Color('#004DFF'),
      emissiveIntensity: 0.68,
    });
    const innerCore = new THREE.Mesh(new THREE.SphereGeometry(0.47, 96, 96), coreMaterial);
    innerCore.name = 'Cobalt_Glass_Inner_Core';
    innerCore.castShadow = true;
    innerCore.receiveShadow = true;
    coreGroup.add(innerCore);

    const shellMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#83C8FF'),
      metalness: 0.015,
      roughness: 0.025,
      transmission: 0.72,
      thickness: 0.72,
      ior: 1.43,
      clearcoat: 1,
      clearcoatRoughness: 0.012,
      envMapIntensity: 2.8,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
    });
    const glassShell = new THREE.Mesh(new THREE.SphereGeometry(0.505, 96, 96), shellMaterial);
    glassShell.name = 'Blue_Glass_Outer_Shell';
    glassShell.renderOrder = 4;
    coreGroup.add(glassShell);

    root.add(coreGroup);
    root.add(orbitGroup);
    return { root, orbitGroup, core: coreGroup };
  }, [scene, ringNormal]);

  const identity = useMemo(() => new THREE.Quaternion(), []);
  const horizontal = useMemo(
    () => new THREE.Quaternion().setFromUnitVectors(ringNormal, new THREE.Vector3(0, 1, 0)),
    [ringNormal],
  );
  const scrollOrientation = useMemo(() => new THREE.Quaternion(), []);
  const spinOrientation = useMemo(() => new THREE.Quaternion(), []);

  useFrame((state, delta) => {
    const progress = THREE.MathUtils.clamp(scrollProgressRef?.current ?? 0, 0, 1);
    const time = state.clock.elapsedTime;

    scrollOrientation.slerpQuaternions(identity, horizontal, progress);
    spinOrientation.setFromAxisAngle(ringNormal, time * 0.15);
    assembled.orbitGroup.quaternion.copy(scrollOrientation).multiply(spinOrientation);

    assembled.root.position.y = Math.sin(time * 0.62) * 0.028;
    assembled.root.rotation.y = Math.sin(time * 0.22) * 0.018;

    if (assembled.core) {
      assembled.core.rotation.y += delta * 0.18;
      assembled.core.rotation.x = Math.sin(time * 0.16) * 0.035;
    }
  });

  return <primitive object={assembled.root} scale={1.04} />;
}

export default function OrbScene({ scrollProgressRef }: OrbSceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 7.7], fov: 36 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.24;
      }}
    >
      <ambientLight intensity={1.8} />
      <directionalLight position={[4, 5, 6]} intensity={3.4} color="#ffffff" />
      <directionalLight position={[-4, -2, 2]} intensity={1.8} color="#b6e2ff" />
      <pointLight position={[-3, -1, 4]} intensity={3.1} color="#087aff" />
      <pointLight position={[2, 3, -2]} intensity={2.1} color="#9b73ff" />
      <pointLight position={[0, -3, 1]} intensity={1.1} color="#e4f6ff" />
      <Environment preset="studio" />
      <OrbitModel scrollProgressRef={scrollProgressRef} />
    </Canvas>
  );
}

useGLTF.preload(MODEL_URL);