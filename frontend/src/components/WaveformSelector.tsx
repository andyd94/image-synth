import type { WaveformType } from '../types/synth';

interface Props {
  value: WaveformType;
  onChange: (waveform: WaveformType) => void;
}

const WAVEFORMS: { type: WaveformType; label: string; path: string }[] = [
  { type: 'sine', label: 'Sine', path: 'M0,12 Q6,0 12,12 Q18,24 24,12' },
  { type: 'triangle', label: 'Triangle', path: 'M0,12 L6,2 L18,22 L24,12' },
  { type: 'sawtooth', label: 'Saw', path: 'M0,22 L12,2 L12,22 L24,2' },
  { type: 'square', label: 'Square', path: 'M0,22 L0,2 L12,2 L12,22 L24,22 L24,2' },
];

export function WaveformSelector({ value, onChange }: Props) {
  return (
    <div className="param-group">
      <label className="param-group__label">Waveform</label>
      <div className="waveform-selector">
        {WAVEFORMS.map((w) => (
          <button
            key={w.type}
            className={`waveform-btn ${value === w.type ? 'waveform-btn--active' : ''}`}
            onClick={() => onChange(w.type)}
            title={w.label}
          >
            <svg width="32" height="24" viewBox="0 0 24 24">
              <path d={w.path} fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
            <span>{w.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
