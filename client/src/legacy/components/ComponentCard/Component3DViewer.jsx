/**
 * Component3DViewer.jsx
 * Interactive 3D component models with OrbitControls (rotate, zoom, inspect from all angles).
 * Procedural 3D electronic components: Arduino UNO, HC-SR04 Ultrasonic, L298N, SG90 Servo,
 * DC Gear Motor, IR Sensor, 9V Battery, Breadboard, Buzzer, LED, Resistor.
 */
import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

// ── 1. Arduino UNO 3D Model ──
function ArduinoUnoModel() {
  const meshRef = useRef();
  useFrame(() => {
    if (meshRef.current) meshRef.current.rotation.y += 0.003;
  });

  return (
    <group ref={meshRef}>
      {/* Cyan PCB Board */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[2.2, 0.08, 1.6]} />
        <meshStandardMaterial color="#005B60" roughness={0.3} metalness={0.2} />
      </mesh>
      {/* USB Connector */}
      <mesh position={[-1.0, 0.12, 0.4]}>
        <boxGeometry args={[0.4, 0.22, 0.35]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* DC Barrel Jack */}
      <mesh position={[-0.95, 0.12, -0.45]}>
        <boxGeometry args={[0.45, 0.24, 0.38]} />
        <meshStandardMaterial color="#0f172a" roughness={0.6} />
      </mesh>
      {/* ATmega328P Microcontroller Chip */}
      <mesh position={[0.2, 0.08, 0]}>
        <boxGeometry args={[0.9, 0.08, 0.32]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* Top Female Pin Headers */}
      <mesh position={[0.2, 0.1, 0.7]}>
        <boxGeometry args={[1.5, 0.16, 0.1]} />
        <meshStandardMaterial color="#020617" roughness={0.8} />
      </mesh>
      {/* Bottom Female Pin Headers */}
      <mesh position={[0.2, 0.1, -0.7]}>
        <boxGeometry args={[1.5, 0.16, 0.1]} />
        <meshStandardMaterial color="#020617" roughness={0.8} />
      </mesh>
      {/* Reset Button */}
      <mesh position={[-0.7, 0.08, 0.65]}>
        <boxGeometry args={[0.15, 0.1, 0.15]} />
        <meshStandardMaterial color="#dc2626" />
      </mesh>
      {/* Crystal Oscillator */}
      <mesh position={[-0.4, 0.08, 0.1]}>
        <cylinderGeometry args={[0.06, 0.06, 0.2, 12]} rotation={[0, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.9} />
      </mesh>
    </group>
  );
}

// ── 2. Ultrasonic Sensor HC-SR04 3D Model ──
function UltrasonicModel() {
  const meshRef = useRef();
  useFrame(() => {
    if (meshRef.current) meshRef.current.rotation.y += 0.003;
  });

  return (
    <group ref={meshRef}>
      {/* Blue PCB */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[2.1, 0.9, 0.06]} />
        <meshStandardMaterial color="#1e3a8a" roughness={0.3} />
      </mesh>
      {/* Transducer 1 (Trig) */}
      <group position={[-0.55, 0, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh>
          <cylinderGeometry args={[0.36, 0.36, 0.5, 24]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.26, 0]}>
          <circleGeometry args={[0.32, 24]} />
          <meshStandardMaterial color="#334155" roughness={0.8} />
        </mesh>
      </group>
      {/* Transducer 2 (Echo) */}
      <group position={[0.55, 0, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh>
          <cylinderGeometry args={[0.36, 0.36, 0.5, 24]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.26, 0]}>
          <circleGeometry args={[0.32, 24]} />
          <meshStandardMaterial color="#334155" roughness={0.8} />
        </mesh>
      </group>
      {/* 4 Header Pins */}
      <mesh position={[0, -0.48, 0]}>
        <boxGeometry args={[0.4, 0.12, 0.06]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.9} />
      </mesh>
    </group>
  );
}

// ── 3. L298N Motor Driver 3D Model ──
function MotorDriverModel() {
  const meshRef = useRef();
  useFrame(() => {
    if (meshRef.current) meshRef.current.rotation.y += 0.003;
  });

  return (
    <group ref={meshRef}>
      {/* Red PCB */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1.8, 0.08, 1.8]} />
        <meshStandardMaterial color="#991b1b" roughness={0.3} />
      </mesh>
      {/* Massive Black Heat Sink with Cooling Fins */}
      <mesh position={[0, 0.45, 0.1]}>
        <boxGeometry args={[1.2, 0.8, 0.5]} />
        <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.3} />
      </mesh>
      {/* Terminal Blocks Green */}
      <mesh position={[-0.7, 0.18, 0]}>
        <boxGeometry args={[0.3, 0.3, 0.7]} />
        <meshStandardMaterial color="#047857" />
      </mesh>
      <mesh position={[0.7, 0.18, 0]}>
        <boxGeometry args={[0.3, 0.3, 0.7]} />
        <meshStandardMaterial color="#047857" />
      </mesh>
      <mesh position={[0, 0.18, -0.7]}>
        <boxGeometry args={[0.7, 0.3, 0.3]} />
        <meshStandardMaterial color="#047857" />
      </mesh>
      {/* Filter Capacitors */}
      <mesh position={[-0.4, 0.25, 0.6]}>
        <cylinderGeometry args={[0.16, 0.16, 0.45, 16]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
    </group>
  );
}

// ── 4. Servo Motor SG90 3D Model ──
function ServoModel() {
  const meshRef = useRef();
  useFrame(() => {
    if (meshRef.current) meshRef.current.rotation.y += 0.003;
  });

  return (
    <group ref={meshRef}>
      {/* Blue Casing */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.9, 1.2, 0.5]} />
        <meshStandardMaterial color="#2563eb" transparent opacity={0.88} roughness={0.2} />
      </mesh>
      {/* Mounting Wings */}
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[1.4, 0.08, 0.5]} />
        <meshStandardMaterial color="#1d4ed8" />
      </mesh>
      {/* Drive Gear Spline */}
      <mesh position={[0.22, 0.68, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.18, 16]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      {/* White Cross Horn */}
      <mesh position={[0.22, 0.78, 0]}>
        <boxGeometry args={[0.8, 0.04, 0.18]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      {/* Ribbon Cable */}
      <mesh position={[-0.45, -0.4, 0]}>
        <boxGeometry args={[0.1, 0.05, 0.2]} />
        <meshStandardMaterial color="#ea580c" />
      </mesh>
    </group>
  );
}

// ── 5. DC Gear Motor 3D Model ──
function GearMotorModel() {
  const meshRef = useRef();
  useFrame(() => {
    if (meshRef.current) meshRef.current.rotation.y += 0.003;
  });

  return (
    <group ref={meshRef}>
      {/* Yellow Plastic Gearbox */}
      <mesh position={[-0.2, 0, 0]}>
        <boxGeometry args={[1.1, 0.75, 0.65]} />
        <meshStandardMaterial color="#eab308" roughness={0.3} />
      </mesh>
      {/* Silver DC Motor Canister */}
      <mesh position={[0.7, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.3, 0.3, 0.8, 20]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
      </mesh>
      {/* White Drive Shaft Output */}
      <mesh position={[-0.5, 0, 0.45]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.4, 12]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}

// ── 6. IR Sensor Module 3D Model ──
function IRSensorModel() {
  const meshRef = useRef();
  useFrame(() => {
    if (meshRef.current) meshRef.current.rotation.y += 0.003;
  });

  return (
    <group ref={meshRef}>
      {/* Black PCB */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1.6, 0.65, 0.06]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} />
      </mesh>
      {/* Clear IR Emitter LED */}
      <mesh position={[0.65, 0.12, 0.15]} rotation={[0, Math.PI / 2, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.3, 16]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.7} />
      </mesh>
      {/* Black Photodiode Receiver LED */}
      <mesh position={[0.65, -0.12, 0.15]} rotation={[0, Math.PI / 2, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.3, 16]} />
        <meshStandardMaterial color="#020617" roughness={0.2} />
      </mesh>
      {/* Blue Trimmer Potentiometer */}
      <mesh position={[-0.1, 0, 0.1]}>
        <boxGeometry args={[0.32, 0.32, 0.2]} />
        <meshStandardMaterial color="#2563eb" />
      </mesh>
      {/* Adjustment Screw */}
      <mesh position={[-0.1, 0, 0.22]}>
        <cylinderGeometry args={[0.07, 0.07, 0.05, 12]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
      </mesh>
      {/* Pins */}
      <mesh position={[-0.75, 0, 0]}>
        <boxGeometry args={[0.1, 0.3, 0.05]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.9} />
      </mesh>
    </group>
  );
}

// ── 7. Generic / Resistor / LED / Breadboard Fallback ──
function GenericModel({ id = '' }) {
  const meshRef = useRef();
  useFrame(() => {
    if (meshRef.current) meshRef.current.rotation.y += 0.003;
  });

  if (id.includes('led')) {
    return (
      <group ref={meshRef}>
        <mesh position={[0, 0.2, 0]}>
          <sphereGeometry args={[0.35, 24, 24]} />
          <meshStandardMaterial color="#22c55e" emissive="#16a34a" emissiveIntensity={1.5} transparent opacity={0.85} />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[0.35, 0.35, 0.2, 24]} />
          <meshStandardMaterial color="#15803d" transparent opacity={0.9} />
        </mesh>
        <mesh position={[-0.1, -0.6, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.8, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
        </mesh>
        <mesh position={[0.1, -0.5, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.6, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
        </mesh>
      </group>
    );
  }

  if (id.includes('battery')) {
    return (
      <group ref={meshRef}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.8, 1.4, 0.5]} />
          <meshStandardMaterial color="#eab308" metalness={0.4} roughness={0.3} />
        </mesh>
        <mesh position={[-0.2, 0.75, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.1, 16]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} />
        </mesh>
        <mesh position={[0.2, 0.75, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.1, 6]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} />
        </mesh>
      </group>
    );
  }

  return (
    <group ref={meshRef}>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1.4, 0.8, 0.4]} />
        <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.22]}>
        <circleGeometry args={[0.2, 24]} />
        <meshStandardMaterial color="#00d4ff" emissive="#00d4ff" emissiveIntensity={2} />
      </mesh>
    </group>
  );
}

export default function Component3DViewer({ componentId, className = 'h-52 w-full', autoRotate = true }) {
  const id = (componentId || '').toLowerCase();

  return (
    <div className={`relative rounded-xl overflow-hidden bg-black/40 border border-white/5 ${className}`}>
      {/* 3D Interaction Hint */}
      <div className="absolute bottom-2 right-2 z-10 px-2 py-0.5 rounded bg-black/60 border border-white/10 text-[9px] font-mono text-cyan-300 pointer-events-none backdrop-blur-xs">
        🖱️ Drag to rotate • Scroll to zoom
      </div>

      <Canvas camera={{ position: [0, 1.2, 2.8], fov: 48 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={1.0} />
        <directionalLight position={[4, 5, 4]} intensity={1.5} />
        <directionalLight position={[-4, -2, -3]} intensity={0.6} color="#00d4ff" />

        {id.includes('arduino') ? (
          <ArduinoUnoModel />
        ) : id.includes('ultrasonic') ? (
          <UltrasonicModel />
        ) : id.includes('motor-driver') || id.includes('l298n') ? (
          <MotorDriverModel />
        ) : id.includes('servo') ? (
          <ServoModel />
        ) : id.includes('gear-motor') || id.includes('dc-motor') ? (
          <GearMotorModel />
        ) : id.includes('ir-sensor') ? (
          <IRSensorModel />
        ) : (
          <GenericModel id={id} />
        )}

        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          autoRotate={autoRotate}
          autoRotateSpeed={1.0}
          maxDistance={5.0}
          minDistance={1.2}
        />
      </Canvas>
    </div>
  );
}
