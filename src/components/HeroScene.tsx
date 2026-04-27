import { Canvas } from '@react-three/fiber'
import { HeroConstellation, NebulaLights, StarDome } from './ScenePrimitives'

interface HeroSceneProps {
  reducedMotion: boolean
}

export function HeroScene({ reducedMotion }: HeroSceneProps) {
  return (
    <Canvas camera={{ position: [0, 0.2, 6], fov: 44 }}>
      <NebulaLights />
      <StarDome speed={reducedMotion ? 0 : 0.45} />
      <HeroConstellation paused={reducedMotion} />
    </Canvas>
  )
}
