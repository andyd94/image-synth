import { useRef, useCallback, useEffect } from 'react';
import * as Tone from 'tone';
import type { SynthParameters } from '../types/synth';

export function useKeyboardSynth(params: SynthParameters | null) {
  const polyRef = useRef<Tone.PolySynth | null>(null);
  const reverbRef = useRef<Tone.Reverb | null>(null);
  const delayRef = useRef<Tone.FeedbackDelay | null>(null);
  const filterRef = useRef<Tone.Filter | null>(null);
  const pannerRef = useRef<Tone.Panner | null>(null);
  const analyserRef = useRef<Tone.Analyser | null>(null);
  const builtForRef = useRef<string>('');

  const dispose = useCallback(() => {
    polyRef.current?.dispose();
    polyRef.current = null;
    reverbRef.current?.dispose();
    reverbRef.current = null;
    delayRef.current?.dispose();
    delayRef.current = null;
    filterRef.current?.dispose();
    filterRef.current = null;
    pannerRef.current?.dispose();
    pannerRef.current = null;
    analyserRef.current?.dispose();
    analyserRef.current = null;
    builtForRef.current = '';
  }, []);

  const ensureChain = useCallback((p: SynthParameters) => {
    // Rebuild only when params meaningfully change
    const sig = JSON.stringify({
      w: p.waveform, e: p.envelope, f: p.filter,
      fx: p.effects, m: p.master,
    });
    if (builtForRef.current === sig && polyRef.current) return;
    dispose();

    const analyser = new Tone.Analyser('waveform', 256);
    analyser.toDestination();
    analyserRef.current = analyser;

    const panner = new Tone.Panner(p.master.pan).connect(analyser);
    pannerRef.current = panner;

    const reverb = new Tone.Reverb({
      decay: p.effects.reverb.decay,
      wet: p.effects.reverb.wet,
    }).connect(panner);
    reverbRef.current = reverb;

    const delay = new Tone.FeedbackDelay({
      delayTime: p.effects.delay.time,
      feedback: p.effects.delay.feedback,
      wet: p.effects.delay.wet,
    }).connect(reverb);
    delayRef.current = delay;

    const filter = new Tone.Filter({
      type: p.filter.type as Tone.FilterType,
      frequency: p.filter.frequency,
      Q: p.filter.resonance,
    }).connect(delay);
    filterRef.current = filter;

    const poly = new Tone.PolySynth(Tone.Synth, {
      maxPolyphony: 8,
      oscillator: { type: p.waveform },
      envelope: {
        attack: p.envelope.attack,
        decay: p.envelope.decay,
        sustain: p.envelope.sustain,
        release: p.envelope.release,
      },
      volume: p.master.volume,
    }).connect(filter);
    polyRef.current = poly;

    builtForRef.current = sig;
  }, [dispose]);

  const attackNote = useCallback(async (frequency: number) => {
    if (!params) return;
    await Tone.start();
    ensureChain(params);
    polyRef.current?.triggerAttack(frequency);
  }, [params, ensureChain]);

  const releaseNote = useCallback((frequency: number) => {
    polyRef.current?.triggerRelease(frequency);
  }, []);

  const getAnalyser = useCallback(() => analyserRef.current, []);

  // Dispose on unmount
  useEffect(() => () => dispose(), [dispose]);

  // Rebuild chain when params change
  useEffect(() => {
    if (params && builtForRef.current) {
      ensureChain(params);
    }
  }, [params, ensureChain]);

  return { attackNote, releaseNote, getAnalyser };
}
