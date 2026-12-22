/**
 * Robot3D.jsx
 * Futuristic Interactive Robot Animation using React Three Fiber and Three.js.
 * Movements:
 * 1. Head rotation: Intelligent environmental survey and cursor tracking.
 * 2. Scanning: Visor laser scan bar, projecting telemetry scan cone/beam.
 * 3. Walking: Articulated bipedal stride with knee and hip kinematics.
 * 4. Hand movement: Raising arms, scanning gestures, and articulated finger joints.
 * 5. Blinking eyes: Cybernetic LED matrix visor with realistic blinking cycles.
 */
import React, { useRef, useState, useMemo, useCallback } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/* ─────────────────────────── Helpers ─────────────────────────── */
const isWebGLAvailable = () => {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
  } catch {
    return false;
  }
};

/* ────────────────────── Ambient Particles ────────────────────── */
const CyberParticles = ({ count = 50 }) => {
  const mesh = useRef();
  const { positions, speeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 7;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 6;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 6;
      spd[i] = 0.3 + Math.random() * 0.7;
    }
    return { positions: pos, speeds: spd };
  }, [count]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!mesh.current) return;
    const posAttr = mesh.current.geometry.attributes.position;
    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      posAttr.array[idx + 1] += Math.sin(t * speeds[i] + i) * 0.003;
      posAttr.array[idx] += Math.cos(t * speeds[i] * 0.6 + i) * 0.002;
    }
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={mesh}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.035} color="#00d4ff" transparent opacity={0.65} />
    </points>
  );
};

/* ────────────────── Futuristic Cyber Robot ─────────────────── */
const FuturisticRobot = ({ isHovered, isScanning, onTriggerScan }) => {
  const robotGroup = useRef();
  const headGroup = useRef();
  const leftArmGroup = useRef();
  const rightArmGroup = useRef();
  const leftForearm = useRef();
  const rightForearm = useRef();
  const leftLegGroup = useRef();
  const rightLegGroup = useRef();
  const leftLowerLeg = useRef();
  const rightLowerLeg = useRef();
  const scanLaserRef = useRef();
  const scanBeamCone = useRef();
  const leftEyeRef = useRef();
  const rightEyeRef = useRef();
  const chestCoreLight = useRef();

  const mouse = useRef({ x: 0, y: 0 });
  const scanIntensity = useRef(0);

  useFrame(({ clock, pointer }) => {
    const t = clock.getElapsedTime();
    mouse.current.x = pointer.x;
    mouse.current.y = pointer.y;

    if (!robotGroup.current) return;

    // ──────────────────────────────────────────────────────────
    // 1. WALKING KINEMATICS (Articulated Stride)
    // ──────────────────────────────────────────────────────────
    const walkSpeed = 2.4;
    const walkCycle = Math.sin(t * walkSpeed);
    const cosCycle = Math.cos(t * walkSpeed);

    // Subtle torso walking bounce & pelvis sway
    robotGroup.current.position.y = -0.3 + Math.abs(cosCycle) * 0.08;
    robotGroup.current.position.x = Math.sin(t * walkSpeed * 0.5) * 0.03;
    robotGroup.current.rotation.z = -Math.sin(t * walkSpeed) * 0.02;

    // Left leg motion
    if (leftLegGroup.current) {
      leftLegGroup.current.rotation.x = walkCycle * 0.45;
      if (leftLowerLeg.current) {
        // Knee bends when leg swings back
        leftLowerLeg.current.rotation.x = walkCycle > 0 ? walkCycle * 0.4 : 0.05;
      }
    }

    // Right leg motion (anti-phase)
    if (rightLegGroup.current) {
      rightLegGroup.current.rotation.x = -walkCycle * 0.45;
      if (rightLowerLeg.current) {
        rightLowerLeg.current.rotation.x = walkCycle < 0 ? -walkCycle * 0.4 : 0.05;
      }
    }

    // ──────────────────────────────────────────────────────────
    // 2. HEAD ROTATION (Survey & Tracking)
    // ──────────────────────────────────────────────────────────
    if (headGroup.current) {
      // Natural automated surveying sweeps
      const surveyAngleY = Math.sin(t * 0.8) * 0.35 + Math.sin(t * 1.6) * 0.12;
      const surveyAngleX = Math.cos(t * 1.1) * 0.08;

      // Mouse influence
      const targetLookY = surveyAngleY + mouse.current.x * 0.45;
      const targetLookX = surveyAngleX - mouse.current.y * 0.25;

      headGroup.current.rotation.y += (targetLookY - headGroup.current.rotation.y) * 0.08;
      headGroup.current.rotation.x += (targetLookX - headGroup.current.rotation.x) * 0.08;
      headGroup.current.rotation.z = Math.sin(t * 1.2) * 0.04;
    }

    // ──────────────────────────────────────────────────────────
    // 3. HAND MOVEMENT & SCANNING GESTURES
    // ──────────────────────────────────────────────────────────
    // Left arm: subtle natural counter-walk swing with active hand gestures
    if (leftArmGroup.current) {
      leftArmGroup.current.rotation.x = -walkCycle * 0.35 + 0.1;
      leftArmGroup.current.rotation.z = -0.2 + Math.sin(t * 1.5) * 0.08;
      if (leftForearm.current) {
        leftForearm.current.rotation.x = 0.3 + Math.sin(t * 2) * 0.1;
      }
    }

    // Right arm: Futuristic scanner pose (raised or scanning forward)
    if (rightArmGroup.current) {
      const scanPoseLift = isHovered || isScanning ? -0.8 : -0.3;
      const targetArmX = scanPoseLift + Math.sin(t * 1.5) * 0.1;
      rightArmGroup.current.rotation.x += (targetArmX - rightArmGroup.current.rotation.x) * 0.08;
      rightArmGroup.current.rotation.z = 0.25 + (isHovered ? 0.2 : 0);

      if (rightForearm.current) {
        const targetForearmX = isHovered ? -0.6 : -0.25;
        rightForearm.current.rotation.x += (targetForearmX - rightForearm.current.rotation.x) * 0.08;
        rightForearm.current.rotation.y = Math.sin(t * 2) * 0.15;
      }
    }

    // ──────────────────────────────────────────────────────────
    // 4. SCANNING LASER & TELEMETRY BEAM
    // ──────────────────────────────────────────────────────────
    if (scanLaserRef.current) {
      // Sweeping laser line across the visor
      const laserSweep = Math.sin(t * 4.5) * 0.28;
      scanLaserRef.current.position.x = laserSweep;
      scanLaserRef.current.material.opacity = 0.8 + Math.sin(t * 8) * 0.2;
    }

    if (scanBeamCone.current) {
      // Forward sensor scanning projection cone
      const targetOpacity = isHovered || isScanning ? 0.45 : 0.18;
      scanBeamCone.current.material.opacity += (targetOpacity - scanBeamCone.current.material.opacity) * 0.1;
      scanBeamCone.current.rotation.z = Math.sin(t * 3) * 0.1;
    }

    // ──────────────────────────────────────────────────────────
    // 5. BLINKING EYES & STATUS MATRIX
    // ──────────────────────────────────────────────────────────
    if (leftEyeRef.current && rightEyeRef.current) {
      // Periodic cybernetic eye blink cycle
      const blinkTimer = Math.sin(t * 3.5);
      const isBlinking = blinkTimer > 0.95;
      const eyeOpacity = isBlinking ? 0.05 : 1.0;

      leftEyeRef.current.material.opacity = eyeOpacity;
      rightEyeRef.current.material.opacity = eyeOpacity;
    }

    // Pulse chest core reactor
    if (chestCoreLight.current) {
      chestCoreLight.current.intensity = 1.8 + Math.sin(t * 4) * 0.8;
    }
  });

  const neonCyan = '#00d4ff';
  const electricBlue = '#0066ff';
  const darkTitanium = '#0a0e27';
  const carbonGrey = '#1e293b';

  return (
    <group ref={robotGroup} onClick={onTriggerScan} position={[0, -0.3, 0]}>
      {/* ── TORSO / CHEST ── */}
      <group position={[0, 0.4, 0]}>
        {/* Main armored chest chassis */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.9, 1.1, 0.65]} />
          <meshStandardMaterial color={electricBlue} metalness={0.7} roughness={0.25} />
        </mesh>

        {/* Titanium breastplate */}
        <mesh position={[0, 0.1, 0.34]}>
          <boxGeometry args={[0.72, 0.75, 0.06]} />
          <meshStandardMaterial color={darkTitanium} metalness={0.9} roughness={0.2} />
        </mesh>

        {/* Arc Reactor / Central Telemetry Sensor */}
        <group position={[0, 0.18, 0.38]}>
          <mesh>
            <cylinderGeometry args={[0.16, 0.16, 0.04, 24]} />
            <meshStandardMaterial color="#021024" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <circleGeometry args={[0.12, 24]} />
            <meshStandardMaterial color={neonCyan} emissive={neonCyan} emissiveIntensity={3} />
          </mesh>
          <pointLight ref={chestCoreLight} color={neonCyan} distance={3} intensity={2} />
        </group>

        {/* Spine & Cable conduits */}
        <mesh position={[0, -0.15, -0.34]}>
          <boxGeometry args={[0.2, 0.7, 0.08]} />
          <meshStandardMaterial color="#475569" metalness={0.9} roughness={0.3} />
        </mesh>
      </group>

      {/* ── HEAD & SENSOR ARRAY ── */}
      <group ref={headGroup} position={[0, 1.35, 0]}>
        {/* Cyber Helm Shell */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.62, 0.58, 0.62]} />
          <meshStandardMaterial color="#1a254f" metalness={0.65} roughness={0.3} />
        </mesh>

        {/* Visor Housing */}
        <mesh position={[0, 0.02, 0.3]}>
          <boxGeometry args={[0.54, 0.22, 0.08]} />
          <meshStandardMaterial color="#050a18" metalness={0.95} roughness={0.1} />
        </mesh>

        {/* Translucent Glass Visor */}
        <mesh position={[0, 0.02, 0.34]}>
          <boxGeometry args={[0.5, 0.18, 0.02]} />
          <meshStandardMaterial color="#001a33" transparent opacity={0.6} roughness={0.1} />
        </mesh>

        {/* Left Cyber Eye LED */}
        <mesh ref={leftEyeRef} position={[-0.14, 0.02, 0.36]}>
          <sphereGeometry args={[0.045, 16, 16]} />
          <meshStandardMaterial color={neonCyan} emissive={neonCyan} emissiveIntensity={4} transparent />
        </mesh>

        {/* Right Cyber Eye LED */}
        <mesh ref={rightEyeRef} position={[0.14, 0.02, 0.36]}>
          <sphereGeometry args={[0.045, 16, 16]} />
          <meshStandardMaterial color={neonCyan} emissive={neonCyan} emissiveIntensity={4} transparent />
        </mesh>

        {/* ── Active Scanning Laser Line (sweeps across visor) ── */}
        <mesh ref={scanLaserRef} position={[0, 0.02, 0.37]}>
          <boxGeometry args={[0.04, 0.16, 0.01]} />
          <meshStandardMaterial color="#00ffff" emissive="#00ffff" emissiveIntensity={5} transparent opacity={0.9} />
        </mesh>

        {/* ── Forward Telemetry Scanning Cone / Projection Beam ── */}
        <mesh
          ref={scanBeamCone}
          position={[0, 0.02, 1.4]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <coneGeometry args={[0.7, 2.2, 16, 1, true]} />
          <meshBasicMaterial
            color="#00d4ff"
            transparent
            opacity={0.18}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Dual Sensor Antennas with status nodes */}
        <group position={[-0.24, 0.36, 0]}>
          <mesh>
            <cylinderGeometry args={[0.015, 0.015, 0.28, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} />
          </mesh>
          <mesh position={[0, 0.16, 0]}>
            <sphereGeometry args={[0.035, 12, 12]} />
            <meshStandardMaterial color={neonCyan} emissive={neonCyan} emissiveIntensity={3} />
          </mesh>
        </group>

        <group position={[0.24, 0.36, 0]}>
          <mesh>
            <cylinderGeometry args={[0.015, 0.015, 0.28, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} />
          </mesh>
          <mesh position={[0, 0.16, 0]}>
            <sphereGeometry args={[0.035, 12, 12]} />
            <meshStandardMaterial color={neonCyan} emissive={neonCyan} emissiveIntensity={3} />
          </mesh>
        </group>
      </group>

      {/* ── LEFT ARM (Walking / Gestural Articulation) ── */}
      <group ref={leftArmGroup} position={[-0.56, 0.8, 0]}>
        {/* Shoulder Pad */}
        <mesh>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial color="#0f172a" metalness={0.8} />
        </mesh>
        {/* Upper Arm */}
        <mesh position={[0, -0.24, 0]}>
          <cylinderGeometry args={[0.07, 0.065, 0.36, 12]} />
          <meshStandardMaterial color="#1e3a8a" metalness={0.6} />
        </mesh>
        {/* Forearm & Hand */}
        <group ref={leftForearm} position={[0, -0.44, 0]}>
          <mesh position={[0, -0.18, 0]}>
            <cylinderGeometry args={[0.06, 0.05, 0.3, 12]} />
            <meshStandardMaterial color="#0284c7" metalness={0.7} />
          </mesh>
          {/* Cyber Hand with articulated grip fingers */}
          <mesh position={[0, -0.38, 0]}>
            <boxGeometry args={[0.09, 0.12, 0.06]} />
            <meshStandardMaterial color="#334155" metalness={0.9} />
          </mesh>
        </group>
      </group>

      {/* ── RIGHT ARM (Scanning & Forward Sensor Gestures) ── */}
      <group ref={rightArmGroup} position={[0.56, 0.8, 0]}>
        {/* Shoulder Pad */}
        <mesh>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial color="#0f172a" metalness={0.8} />
        </mesh>
        {/* Upper Arm */}
        <mesh position={[0, -0.24, 0]}>
          <cylinderGeometry args={[0.07, 0.065, 0.36, 12]} />
          <meshStandardMaterial color="#1e3a8a" metalness={0.6} />
        </mesh>
        {/* Forearm & Palm Scanner */}
        <group ref={rightForearm} position={[0, -0.44, 0]}>
          <mesh position={[0, -0.18, 0]}>
            <cylinderGeometry args={[0.06, 0.05, 0.3, 12]} />
            <meshStandardMaterial color="#0284c7" metalness={0.7} />
          </mesh>
          {/* Hand with Holographic Palm Projector */}
          <mesh position={[0, -0.38, 0]}>
            <boxGeometry args={[0.09, 0.12, 0.06]} />
            <meshStandardMaterial color="#334155" metalness={0.9} />
          </mesh>
          {/* Palm glowing emitter */}
          <mesh position={[0, -0.38, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.035, 16]} />
            <meshStandardMaterial color={neonCyan} emissive={neonCyan} emissiveIntensity={4} />
          </mesh>
        </group>
      </group>

      {/* ── PELVIS & BIPEDAL LEGS ── */}
      <group position={[0, -0.2, 0]}>
        {/* Pelvic Hub */}
        <mesh>
          <boxGeometry args={[0.65, 0.22, 0.45]} />
          <meshStandardMaterial color={carbonGrey} metalness={0.8} />
        </mesh>

        {/* Left Leg */}
        <group ref={leftLegGroup} position={[-0.22, -0.12, 0]}>
          {/* Hip Ball */}
          <mesh>
            <sphereGeometry args={[0.09, 12, 12]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          {/* Thigh */}
          <mesh position={[0, -0.24, 0]}>
            <cylinderGeometry args={[0.08, 0.07, 0.38, 12]} />
            <meshStandardMaterial color="#1e3a8a" metalness={0.7} />
          </mesh>
          {/* Lower Leg & Foot */}
          <group ref={leftLowerLeg} position={[0, -0.45, 0]}>
            <mesh position={[0, -0.2, 0]}>
              <cylinderGeometry args={[0.065, 0.055, 0.36, 12]} />
              <meshStandardMaterial color="#0284c7" metalness={0.8} />
            </mesh>
            {/* Magneto Foot */}
            <mesh position={[0, -0.4, 0.08]}>
              <boxGeometry args={[0.14, 0.08, 0.28]} />
              <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.2} />
            </mesh>
          </group>
        </group>

        {/* Right Leg */}
        <group ref={rightLegGroup} position={[0.22, -0.12, 0]}>
          {/* Hip Ball */}
          <mesh>
            <sphereGeometry args={[0.09, 12, 12]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          {/* Thigh */}
          <mesh position={[0, -0.24, 0]}>
            <cylinderGeometry args={[0.08, 0.07, 0.38, 12]} />
            <meshStandardMaterial color="#1e3a8a" metalness={0.7} />
          </mesh>
          {/* Lower Leg & Foot */}
          <group ref={rightLowerLeg} position={[0, -0.45, 0]}>
            <mesh position={[0, -0.2, 0]}>
              <cylinderGeometry args={[0.065, 0.055, 0.36, 12]} />
              <meshStandardMaterial color="#0284c7" metalness={0.8} />
            </mesh>
            {/* Magneto Foot */}
            <mesh position={[0, -0.4, 0.08]}>
              <boxGeometry args={[0.14, 0.08, 0.28]} />
              <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.2} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Floor Telemetry Glowing Grid */}
      <mesh position={[0, -1.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.6, 1.4, 32]} />
        <meshBasicMaterial color="#00d4ff" transparent opacity={0.2} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

/* ──────────────────── Canvas Container ──────────────────── */
export default function Robot3D() {
  const [hovered, setHovered] = useState(false);
  const [scanning, setScanning] = useState(false);

  const handleScanTrigger = useCallback(() => {
    setScanning(true);
    setTimeout(() => setScanning(false), 2000);
  }, []);

  if (!isWebGLAvailable()) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
        <div className="w-48 h-48 rounded-full bg-cyan-500/10 border-2 border-cyan-400 flex items-center justify-center shadow-neon-cyan animate-pulse">
          <span className="text-6xl select-none">🤖</span>
        </div>
        <div className="text-xs font-mono text-cyan-300 mt-4">
          Futuristic STEM Autonomous Robot Active
        </div>
      </div>
    );
  }

  return (
    <div
      className="w-full h-full relative cursor-pointer select-none"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Interactive Floating Telemetry Pill */}
      <div className="absolute top-4 right-4 z-10 px-3 py-1 rounded-full bg-black/60 border border-cyan-500/30 text-[10px] font-mono text-cyan-300 backdrop-blur-md flex items-center gap-1.5 shadow-neon-blue">
        <span className="w-2 h-2 rounded-full bg-neon-green animate-ping" />
        <span>{scanning ? 'SCANNING SURROUNDINGS' : 'TRACKING & SURVEYING'}</span>
      </div>

      <Canvas
        camera={{ position: [0, 0.8, 3.6], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.8} />
        <directionalLight position={[4, 6, 5]} intensity={1.4} color="#ffffff" />
        <pointLight position={[-4, 2, -2]} intensity={1.5} color="#00d4ff" />
        <pointLight position={[3, -2, 2]} intensity={1.2} color="#7b2fff" />

        <CyberParticles count={45} />
        <FuturisticRobot
          isHovered={hovered}
          isScanning={scanning}
          onTriggerScan={handleScanTrigger}
        />
      </Canvas>
    </div>
  );
}
