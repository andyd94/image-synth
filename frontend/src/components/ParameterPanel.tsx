import type { SynthParameters, WaveformType } from '../types/synth';
import { WaveformSelector } from './WaveformSelector';
import { EffectsRack } from './EffectsRack';

interface Props {
  params: SynthParameters;
  onChange: (path: string, value: number) => void;
  onWaveformChange: (waveform: WaveformType) => void;
}

function Slider({ label, value, min, max, step, path, onChange, unit = '' }: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  path: string;
  onChange: (path: string, value: number) => void;
  unit?: string;
}) {
  return (
    <div className="slider">
      <div className="slider__header">
        <label>{label}</label>
        <span className="slider__value">{value.toFixed(step < 1 ? 2 : 0)}{unit}</span>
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

export function ParameterPanel({ params, onChange, onWaveformChange }: Props) {
  return (
    <div className="parameter-panel">
      <WaveformSelector value={params.waveform} onChange={onWaveformChange} />

      <div className="param-group">
        <label className="param-group__label">Envelope</label>
        <div className="param-group__grid">
          <Slider label="Attack" value={params.envelope.attack} min={0.01} max={2} step={0.01} path="envelope.attack" onChange={onChange} unit="s" />
          <Slider label="Decay" value={params.envelope.decay} min={0.01} max={2} step={0.01} path="envelope.decay" onChange={onChange} unit="s" />
          <Slider label="Sustain" value={params.envelope.sustain} min={0} max={1} step={0.01} path="envelope.sustain" onChange={onChange} />
          <Slider label="Release" value={params.envelope.release} min={0.01} max={4} step={0.01} path="envelope.release" onChange={onChange} unit="s" />
        </div>
      </div>

      <div className="param-group">
        <label className="param-group__label">Filter</label>
        <div className="param-group__grid">
          <Slider label="Cutoff" value={params.filter.frequency} min={200} max={8000} step={10} path="filter.frequency" onChange={onChange} unit="Hz" />
          <Slider label="Resonance" value={params.filter.resonance} min={0.5} max={15} step={0.1} path="filter.resonance" onChange={onChange} />
        </div>
      </div>

      <EffectsRack params={params} onChange={onChange} />

      <div className="param-group">
        <label className="param-group__label">Master</label>
        <div className="param-group__grid">
          <Slider label="Volume" value={params.master.volume} min={-24} max={0} step={0.5} path="master.volume" onChange={onChange} unit="dB" />
          <Slider label="Pan" value={params.master.pan} min={-1} max={1} step={0.01} path="master.pan" onChange={onChange} />
        </div>
      </div>
    </div>
  );
}
