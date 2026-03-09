export interface Oscillator {
  frequency: number;
  detune: number;
  color_source: [number, number, number];
}

export type WaveformType = 'sine' | 'triangle' | 'sawtooth' | 'square';

export interface Envelope {
  attack: number;
  decay: number;
  sustain: number;
  release: number;
}

export interface Filter {
  type: 'lowpass' | 'highpass' | 'bandpass';
  frequency: number;
  resonance: number;
}

export interface Effects {
  reverb: { wet: number; decay: number };
  delay: { time: string; feedback: number; wet: number };
}

export interface Arpeggiator {
  enabled: boolean;
  rate: string;
  pattern: 'up' | 'down' | 'upDown' | 'random';
}

export interface SynthParameters {
  oscillators: Oscillator[];
  waveform: WaveformType;
  envelope: Envelope;
  filter: Filter;
  effects: Effects;
  master: { volume: number; pan: number };
  arpeggiator: Arpeggiator;
  metadata: {
    color_analysis: Record<string, unknown>;
    feature_analysis: Record<string, unknown>;
  };
}

export interface AnalysisResponse {
  id: string;
  original_filename: string;
  created_at: string;
  synth_parameters: SynthParameters;
}
