import { Float, Line, Stars } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'

export function NebulaLights() {
  return (
    <>
      <ambientLight intensity={0.38} />
      <pointLight position={[5, 5, 5]} intensity={2.2} color="#6ffcff" />
      <pointLight position={[-4, 2, -3]} intensity={1.8} color="#ff5ea8" />
      <pointLight position={[0, -3, 4]} intensity={1.4} color="#ffd166" />
    </>
  )
}

export function StarDome({ speed = 0.45 }: { speed?: number }) {
  return (
    <Stars
      radius={60}
      depth={28}
      count={900}
      factor={4}
      saturation={0.6}
      fade
      speed={speed}
    />
  )
}

export function HeroConstellation({ paused = false }: { paused?: boolean }) {
  const coreRef = useRef<THREE.Group>(null)

  useFrame((state, delta) => {
    if (paused) return
    if (!coreRef.current) return
    coreRef.current.rotation.y += delta * 0.24
    coreRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.45) * 0.16
  })

  return (
    <group ref={coreRef}>
      <Float speed={paused ? 0 : 1.6} rotationIntensity={paused ? 0 : 0.35} floatIntensity={paused ? 0 : 0.8}>
        <mesh position={[0, 0, 0]}>
          <icosahedronGeometry args={[1.15, 1]} />
          <meshStandardMaterial
            color="#51f6ff"
            emissive="#1ba7ff"
            emissiveIntensity={0.75}
            roughness={0.32}
            metalness={0.35}
          />
        </mesh>
      </Float>
      <Float speed={paused ? 0 : 1.1} rotationIntensity={paused ? 0 : 0.55} floatIntensity={paused ? 0 : 0.7}>
        <mesh position={[-2.2, -0.35, -0.65]} rotation={[0.4, 0.7, 0.15]}>
          <boxGeometry args={[0.88, 0.88, 0.88]} />
          <meshStandardMaterial
            color="#ffcc4d"
            emissive="#ff7a3d"
            emissiveIntensity={0.55}
            roughness={0.24}
            metalness={0.45}
          />
        </mesh>
      </Float>
      <Float speed={paused ? 0 : 1.35} rotationIntensity={paused ? 0 : 0.5} floatIntensity={paused ? 0 : 0.9}>
        <mesh position={[2.2, 0.2, -0.25]} rotation={[0.8, 0.15, 0.2]}>
          <octahedronGeometry args={[0.78, 0]} />
          <meshStandardMaterial
            color="#a0ff7a"
            emissive="#1bd6a4"
            emissiveIntensity={0.65}
            roughness={0.3}
            metalness={0.28}
          />
        </mesh>
      </Float>
      <Line
        points={[
          [-2.2, -0.35, -0.65],
          [0, 0, 0],
          [2.2, 0.2, -0.25],
        ]}
        color="#8af7ff"
        lineWidth={2}
        transparent
        opacity={0.58}
      />
    </group>
  )
}
