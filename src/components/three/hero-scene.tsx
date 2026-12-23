import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Environment, MeshDistortMaterial, ContactShadows } from '@react-three/drei'
import type { Mesh } from 'three'

function Orb({ position, color, scale, speed, distort }: { position: [number, number, number]; color: string; scale: number; speed: number; distort: number }) {
  const ref = useRef<Mesh>(null)
  useFrame((state) => {
    const m = ref.current
    if (!m) return
    m.rotation.x = state.clock.elapsedTime * 0.18 * speed
    m.rotation.y = state.clock.elapsedTime * 0.25 * speed
  })
  return (
    <Float speed={speed} rotationIntensity={0.5} floatIntensity={0.8}>
      <mesh ref={ref} position={position} scale={scale}>
        <icosahedronGeometry args={[1, 4]} />
        <MeshDistortMaterial color={color} roughness={0.18} metalness={0.15} distort={distort} speed={2} transparent opacity={0.92} />
      </mesh>
    </Float>
  )
}

function Ring() {
  const ref = useRef<Mesh>(null)
  useFrame((state) => {
    const m = ref.current
    if (!m) return
    m.rotation.x = Math.PI / 2.4 + Math.sin(state.clock.elapsedTime * 0.35) * 0.12
    m.rotation.z = state.clock.elapsedTime * 0.18
  })
  return (
    <mesh ref={ref} position={[0, -0.1, -0.2]}>
      <torusGeometry args={[2.1, 0.045, 32, 140]} />
      <meshStandardMaterial color="#5eead4" roughness={0.2} metalness={0.6} transparent opacity={0.7} />
    </mesh>
  )
}

function Scene() {
  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[5, 5, 5]} intensity={1.2} color="#ffffff" />
      <pointLight position={[-4, 2, 3]} intensity={18} color="#2dd4bf" />
      <pointLight position={[4, -2, 2]} intensity={10} color="#fbbf24" />
      <Orb position={[-1.1, 0.6, 0]} color="#14b8a6" scale={1.05} speed={1} distort={0.35} />
      <Orb position={[1.45, -0.5, -0.3]} color="#0f766e" scale={0.72} speed={1.2} distort={0.28} />
      <Orb position={[0.2, 1.35, -0.8]} color="#f59e0b" scale={0.32} speed={1.6} distort={0.22} />
      <Orb position={[1.7, 1.1, -1]} color="#99f6e4" scale={0.22} speed={1.4} distort={0.18} />
      <Ring />
      <ContactShadows position={[0, -2.2, 0]} opacity={0.28} scale={10} blur={2.4} far={4} />
      <Environment preset="city" />
    </>
  )
}

export default function HeroScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 5.8], fov: 45 }}
      dpr={[1, 1.8]}
      gl={{ antialias: true, alpha: true }}
      style={{ width: '100%', height: '100%' }}
    >
      <Scene />
    </Canvas>
  )
}
