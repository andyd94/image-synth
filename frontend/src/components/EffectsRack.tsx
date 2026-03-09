import type { SynthParameters } from '../types/synth';

interface Props {
  params: SynthParameters;
  onChange: (path: string, value: number) => void;
}

function Slider({ label, value, min, max, step, path, onChange }: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  path: string;
  onChange: (path: string, value: number) => void;
}) {
  return (
    <div className="slider">
      <div className="slider__header">
        <label>{label}</label>
        <span className="slider__value">{value.toFixed(step < 1 ? 2 : 0)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(path, parseFloat(e.target.value))}
      />
    </div>
  );
}

export function EffectsRack({ params, onChange }: Props) {
  return (
    <div className="param-group">
      <label className="param-group__label">Effects</label>
      <div className="effects-rack">
        <div className="effect-section">
          <h4>Reverb</h4>
          <Slider label="Wet" value={params.effects.reverb.wet} min={0} max={1} step={0.01} path="effects.reverb.wet" onChange={onChange} />
        </div>
        <div className="effect-section">
          <h4>Delay</h4>
          <Slider label="Feedback" value={params.effects.delay.feedback} min={0} max={0.8} step={0.01} path="effects.delay.feedback" onChange={onChange} />
          <Slider label="Wet" value={params.effects.delay.wet} min={0} max={1} step={0.01} path="effects.delay.wet" onChange={onChange} />
        </div>
      </div>
    </div>
  );
}
