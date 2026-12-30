'use client';

import { useState } from 'react';
import { ControlDock, SelectControl, SliderControl } from '@/components/experiments/ControlDock';
import { ThreeStudy, type StudyLight, type StudyShape, type StudySurface } from '@/components/experiments/ThreeStudy';

const SHAPES: { value: StudyShape; label: string }[] = [
  { value: 'sphere', label: '구' },
  { value: 'torus', label: '토러스' },
  { value: 'knot', label: '매듭' },
  { value: 'box', label: '상자' },
  { value: 'icosa', label: '다면체' },
  { value: 'octa', label: '팔면체' },
  { value: 'cylinder', label: '원기둥' },
  { value: 'plane', label: '판' },
  { value: 'columns', label: '기둥' },
  { value: 'cluster', label: '군집' },
];

const SURFACES: { value: StudySurface; label: string }[] = [
  { value: 'chrome', label: '크롬' },
  { value: 'glass', label: '유리' },
  { value: 'iridescent', label: '무지개 박막' },
  { value: 'concrete', label: '콘크리트' },
  { value: 'wood', label: '나무' },
  { value: 'velvet', label: '벨벳' },
  { value: 'emissive', label: '발광' },
  { value: 'terrain', label: '지면 변위' },
];

const LIGHTS: { value: StudyLight; label: string }[] = [
  { value: 'orbit', label: '회전 키 라이트' },
  { value: 'mouse', label: '마우스를 따르는 빛' },
  { value: 'spot', label: '스포트라이트' },
  { value: 'duo', label: '주황·파란 색광' },
];

export default function MaterialStagePage() {
  const [shape, setShape] = useState<StudyShape>('sphere');
  const [surface, setSurface] = useState<StudySurface>('chrome');
  const [light, setLight] = useState<StudyLight>('orbit');
  const [color, setColor] = useState('#e6e6e6');
  const [spin, setSpin] = useState(0.25);
  const [intensity, setIntensity] = useState(80);

  return (
    <main className="relative h-screen w-full bg-black">
      <ThreeStudy shape={shape} surface={surface} light={light} color={color} spin={spin} intensity={intensity} />
      <ControlDock>
        <SelectControl label="조형" value={shape} options={SHAPES} onChange={(value) => setShape(value as StudyShape)} />
        <SelectControl label="질감" value={surface} options={SURFACES} onChange={(value) => setSurface(value as StudySurface)} />
        <SelectControl label="조명" value={light} options={LIGHTS} onChange={(value) => setLight(value as StudyLight)} />
        <label className="flex items-center justify-between text-[11px] tracking-wide text-white/60">
          색
          <input type="color" value={color} onChange={(event) => setColor(event.target.value)} />
        </label>
        <SliderControl label="회전" value={spin} min={0} max={1.5} onChange={setSpin} />
        <SliderControl label="조명 세기" value={intensity} min={5} max={180} step={1} onChange={setIntensity} />
      </ControlDock>
    </main>
  );
}
