import { useState, useCallback } from 'react';
import { uploadAndAnalyze } from './api/imageApi';
import { useSynthEngine } from './hooks/useSynthEngine';
import { useKeyboardSynth } from './hooks/useKeyboardSynth';
import { ImageUploader } from './components/ImageUploader';
import { ImagePreview } from './components/ImagePreview';
import { SynthControls } from './components/SynthControls';
import { ParameterPanel } from './components/ParameterPanel';
import { Visualizer } from './components/Visualizer';
import { Keyboard } from './components/Keyboard';
import type { SynthParameters, WaveformType } from './types/synth';
import './App.css';

function App() {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [params, setParams] = useState<SynthParameters | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { isPlaying, play, stop, updateParameter, getAnalyser } = useSynthEngine();
  const keyboard = useKeyboardSynth(params);

  const handleUpload = useCallback(async (file: File) => {
    setIsLoading(true);
    setError(null);

    // Show image preview immediately
    const url = URL.createObjectURL(file);
    setImageUrl(url);

    try {
      const result = await uploadAndAnalyze(file);
      setParams({ ...result.synth_parameters, waveform: 'sine' });
    } catch (err) {
      setError('Failed to analyze image. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handlePlay = useCallback(() => {
    if (params) play(params);
  }, [params, play]);

  const handleParamChange = useCallback((path: string, value: number) => {
    if (!params) return;

    // Update local state
    setParams((prev) => {
      if (!prev) return prev;
      const updated = JSON.parse(JSON.stringify(prev)) as SynthParameters;
      const keys = path.split('.');
      let obj: Record<string, unknown> = updated as unknown as Record<string, unknown>;
      for (let i = 0; i < keys.length - 1; i++) {
        obj = obj[keys[i]] as Record<string, unknown>;
      }
      obj[keys[keys.length - 1]] = value;
      return updated;
    });

    // Update live audio
    if (isPlaying) {
      updateParameter(path, value);
    }
  }, [params, isPlaying, updateParameter]);

  const handleWaveformChange = useCallback((waveform: WaveformType) => {
    setParams((prev) => {
      if (!prev) return prev;
      return { ...prev, waveform };
    });
  }, []);

  return (
    <div className="app">
      <header className="app__header">
        <h1>image-synth</h1>
        <p className="app__subtitle">Turn images into sound</p>
      </header>

      <main className="app__main">
        <div className="app__left">
          {!imageUrl ? (
            <ImageUploader onUpload={handleUpload} isLoading={isLoading} />
          ) : (
            <>
              <ImagePreview imageUrl={imageUrl} params={params} />
              <button
                className="app__new-upload"
                onClick={() => {
                  if (isPlaying) stop();
                  setImageUrl(null);
                  setParams(null);
                  setError(null);
                }}
              >
                Upload new image
              </button>
            </>
          )}
          {isLoading && imageUrl && (
            <div className="app__loading">Analyzing image...</div>
          )}
          {error && <div className="app__error">{error}</div>}
        </div>

        <div className="app__right">
          {params ? (
            <>
              <ParameterPanel
                params={params}
                onChange={handleParamChange}
                onWaveformChange={handleWaveformChange}
              />
              <SynthControls
                isPlaying={isPlaying}
                onPlay={handlePlay}
                onStop={stop}
                disabled={!params}
              />
              <Visualizer
                getAnalyser={isPlaying ? getAnalyser : keyboard.getAnalyser}
                isPlaying={true}
              />
            </>
          ) : (
            <div className="app__placeholder">
              <p>Upload an image to generate synth parameters</p>
            </div>
          )}
        </div>
      </main>

      {params && (
        <footer className="app__keyboard">
          <Keyboard
            onAttack={keyboard.attackNote}
            onRelease={keyboard.releaseNote}
          />
        </footer>
      )}
    </div>
  );
}

export default App;
