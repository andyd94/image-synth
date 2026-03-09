import { useRef, useCallback, useState } from 'react';
import * as Tone from 'tone';
import type { SynthParameters } from '../types/synth';

export function useSynthEngine() {
  const [isPlaying, setIsPlaying] = useState(false);
  const synthsRef = useRef<Tone.Synth[]>([]);
  const reverbRef = useRef<Tone.Reverb | null>(null);
  const delayRef = useRef<Tone.FeedbackDelay | null>(null);
  const filterRef = useRef<Tone.Filter | null>(null);
  const pannerRef = useRef<Tone.Panner | null>(null);
  const sequenceRef = useRef<Tone.Sequence | null>(null);
  const analyserRef = useRef<Tone.Analyser | null>(null);

  const dispose = useCallback(() => {
    sequenceRef.current?.dispose();
    sequenceRef.current = null;
    synthsRef.current.forEach((s) => s.dispose());
    synthsRef.current = [];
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
  }, []);

  const buildChain = useCallback((params: SynthParameters) => {
    dispose();

    // Build effects chain: synths -> filter -> delay -> reverb -> panner -> analyser -> out
    const analyser = new Tone.Analyser('waveform', 256);
    analyser.toDestination();
    analyserRef.current = analyser;

    const panner = new Tone.Panner(params.master.pan).connect(analyser);
    pannerRef.current = panner;

    const reverb = new Tone.Reverb({
      decay: params.effects.reverb.decay,
      wet: params.effects.reverb.wet,
    }).connect(panner);
    reverbRef.current = reverb;

    const delay = new Tone.FeedbackDelay({
      delayTime: params.effects.delay.time,
      feedback: params.effects.delay.feedback,
      wet: params.effects.delay.wet,
    }).connect(reverb);
    delayRef.current = delay;

    const filter = new Tone.Filter({
      type: params.filter.type as Tone.FilterType,
      frequency: params.filter.frequency,
      Q: params.filter.resonance,
    }).connect(delay);
    filterRef.current = filter;

    const synths = params.oscillators.map((osc) => {
      const synth = new Tone.Synth({
        oscillator: { type: params.waveform },
        envelope: {
          attack: params.envelope.attack,
          decay: params.envelope.decay,
          sustain: params.envelope.sustain,
          release: params.envelope.release,
        },
        volume: params.master.volume,
      }).connect(filter);
      synth.detune.value = osc.detune;
      return synth;
    });

    synthsRef.current = synths;
    return synths;
  }, [dispose]);

  const play = useCallback(async (params: SynthParameters) => {
    await Tone.start();
    const synths = buildChain(params);

    if (params.arpeggiator.enabled) {
      const frequencies = params.oscillators.map((o) => o.frequency);
      const seq = new Tone.Sequence(
        (time, freq) => {
          synths[0]?.triggerAttackRelease(freq, '8n', time);
        },
        frequencies,
        params.arpeggiator.rate,
      );
      sequenceRef.current = seq;
      seq.start(0);
      Tone.getTransport().start();
    } else {
      synths.forEach((synth, i) => {
        synth.triggerAttack(params.oscillators[i].frequency);
      });
    }

    setIsPlaying(true);
  }, [buildChain]);

  const stop = useCallback(() => {
    Tone.getTransport().stop();
    Tone.getTransport().cancel();
    synthsRef.current.forEach((s) => {
      try { s.triggerRelease(); } catch { /* already released */ }
    });
    setTimeout(() => {
      dispose();
      setIsPlaying(false);
    }, 500); // Allow release envelope to finish
  }, [dispose]);

  const updateParameter = useCallback((path: string, value: number) => {
    if (path === 'filter.frequency' && filterRef.current) {
      filterRef.current.frequency.rampTo(value, 0.1);
    } else if (path === 'filter.resonance' && filterRef.current) {
      filterRef.current.Q.rampTo(value, 0.1);
    } else if (path === 'master.volume') {
      synthsRef.current.forEach((s) => s.volume.rampTo(value, 0.1));
    } else if (path === 'master.pan' && pannerRef.current) {
      pannerRef.current.pan.rampTo(value, 0.1);
    } else if (path === 'effects.reverb.wet' && reverbRef.current) {
      reverbRef.current.wet.rampTo(value, 0.1);
    } else if (path === 'effects.delay.feedback' && delayRef.current) {
      delayRef.current.feedback.rampTo(value, 0.1);
    } else if (path === 'effects.delay.wet' && delayRef.current) {
      delayRef.current.wet.rampTo(value, 0.1);
    }
  }, []);

  const getAnalyser = useCallback(() => analyserRef.current, []);

  return { isPlaying, play, stop, dispose, updateParameter, getAnalyser };
}
