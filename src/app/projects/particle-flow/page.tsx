'use client';

import { useRef, useState } from 'react';
import { ControlDock, SliderControl } from '@/components/experiments/ControlDock';
import ParticleFlowCanvas from './ParticleFlowCanvas';

export default function ParticleFlowPage() {
  const radiusRef = useRef(140);
  const forceRef = useRef(0.35);
  const flowRef = useRef(0.08);
  const [radius, setRadius] = useState(140);
  const [force, setForce] = useState(0.35);
  const [flow, setFlow] = useState(0.08);
  radiusRef.current = radius;
  forceRef.current = force;
  flowRef.current = flow;

  return (
    <main className="relative h-screen w-full overflow-hidden bg-black">
      <ParticleFlowCanvas radiusRef={radiusRef} forceRef={forceRef} flowRef={flowRef} />
      <ControlDock>
        <SliderControl label="반응 범위" value={radius} min={40} max={320} step={1} onChange={setRadius} />
        <SliderControl label="힘" value={force} min={0} max={1.2} onChange={setForce} />
        <SliderControl label="흐름" value={flow} min={0} max={0.25} onChange={setFlow} />
      </ControlDock>
    </main>
  );
}
