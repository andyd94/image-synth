interface Props {
  isPlaying: boolean;
  onPlay: () => void;
  onStop: () => void;
  disabled: boolean;
}

export function SynthControls({ isPlaying, onPlay, onStop, disabled }: Props) {
  return (
    <div className="synth-controls">
      <button
        className={`synth-controls__btn ${isPlaying ? 'synth-controls__btn--stop' : 'synth-controls__btn--play'}`}
        onClick={isPlaying ? onStop : onPlay}
        disabled={disabled}
      >
        {isPlaying ? (
          <>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="4" width="4" height="16" />
              <rect x="14" y="4" width="4" height="16" />
            </svg>
            Stop
          </>
        ) : (
          <>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="5,3 19,12 5,21" />
            </svg>
            Play
          </>
        )}
      </button>
    </div>
  );
}
