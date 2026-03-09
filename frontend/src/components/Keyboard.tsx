import { useState, useEffect, useCallback, useRef } from 'react';

interface KeyDef {
  note: string;
  frequency: number;
  black: boolean;
  keyBind: string;
}

const KEYS: KeyDef[] = [
  { note: 'C3',  frequency: 130.81, black: false, keyBind: 'a' },
  { note: 'C#3', frequency: 138.59, black: true,  keyBind: 'w' },
  { note: 'D3',  frequency: 146.83, black: false, keyBind: 's' },
  { note: 'D#3', frequency: 155.56, black: true,  keyBind: 'e' },
  { note: 'E3',  frequency: 164.81, black: false, keyBind: 'd' },
  { note: 'F3',  frequency: 174.61, black: false, keyBind: 'f' },
  { note: 'F#3', frequency: 185.00, black: true,  keyBind: 't' },
  { note: 'G3',  frequency: 196.00, black: false, keyBind: 'g' },
  { note: 'G#3', frequency: 207.65, black: true,  keyBind: 'y' },
  { note: 'A3',  frequency: 220.00, black: false, keyBind: 'h' },
  { note: 'A#3', frequency: 233.08, black: true,  keyBind: 'u' },
  { note: 'B3',  frequency: 246.94, black: false, keyBind: 'j' },
  { note: 'C4',  frequency: 261.63, black: false, keyBind: 'k' },
  { note: 'C#4', frequency: 277.18, black: true,  keyBind: 'o' },
  { note: 'D4',  frequency: 293.66, black: false, keyBind: 'l' },
  { note: 'D#4', frequency: 311.13, black: true,  keyBind: 'p' },
  { note: 'E4',  frequency: 329.63, black: false, keyBind: ';' },
];

interface Props {
  onAttack: (frequency: number) => void;
  onRelease: (frequency: number) => void;
}

export function Keyboard({ onAttack, onRelease }: Props) {
  const [activeKeys, setActiveKeys] = useState<Set<string>>(new Set());
  const activeRef = useRef<Set<string>>(new Set());

  const press = useCallback((key: KeyDef) => {
    if (activeRef.current.has(key.note)) return;
    activeRef.current.add(key.note);
    setActiveKeys(new Set(activeRef.current));
    onAttack(key.frequency);
  }, [onAttack]);

  const release = useCallback((key: KeyDef) => {
    if (!activeRef.current.has(key.note)) return;
    activeRef.current.delete(key.note);
    setActiveKeys(new Set(activeRef.current));
    onRelease(key.frequency);
  }, [onRelease]);

  // Computer keyboard bindings
  useEffect(() => {
    const keyMap = new Map(KEYS.map((k) => [k.keyBind, k]));

    const handleDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const key = keyMap.get(e.key.toLowerCase());
      if (key) {
        e.preventDefault();
        press(key);
      }
    };

    const handleUp = (e: KeyboardEvent) => {
      const key = keyMap.get(e.key.toLowerCase());
      if (key) {
        e.preventDefault();
        release(key);
      }
    };

    window.addEventListener('keydown', handleDown);
    window.addEventListener('keyup', handleUp);
    return () => {
      window.removeEventListener('keydown', handleDown);
      window.removeEventListener('keyup', handleUp);
    };
  }, [press, release]);

  const whiteKeys = KEYS.filter((k) => !k.black);
  const blackKeys = KEYS.filter((k) => k.black);

  // Position black keys relative to white key layout
  const whiteWidth = 100 / whiteKeys.length;

  const getBlackKeyPosition = (bk: KeyDef): number => {
    const idx = KEYS.indexOf(bk);
    // Count white keys before this black key
    let whitesBefore = 0;
    for (let i = 0; i < idx; i++) {
      if (!KEYS[i].black) whitesBefore++;
    }
    return whitesBefore * whiteWidth - whiteWidth * 0.15;
  };

  return (
    <div className="keyboard">
      <div className="keyboard__hint">
        Use keys <kbd>A</kbd>-<kbd>;</kbd> (white) and <kbd>W</kbd><kbd>E</kbd><kbd>T</kbd><kbd>Y</kbd><kbd>U</kbd><kbd>O</kbd><kbd>P</kbd> (black)
      </div>
      <div className="keyboard__keys">
        {/* White keys */}
        {whiteKeys.map((key) => (
          <button
            key={key.note}
            className={`keyboard__white ${activeKeys.has(key.note) ? 'keyboard__white--active' : ''}`}
            onMouseDown={() => press(key)}
            onMouseUp={() => release(key)}
            onMouseLeave={() => release(key)}
          >
            <span className="keyboard__label">{key.note}</span>
            <span className="keyboard__bind">{key.keyBind.toUpperCase()}</span>
          </button>
        ))}
        {/* Black keys (absolute positioned) */}
        {blackKeys.map((key) => (
          <button
            key={key.note}
            className={`keyboard__black ${activeKeys.has(key.note) ? 'keyboard__black--active' : ''}`}
            style={{ left: `${getBlackKeyPosition(key)}%`, width: `${whiteWidth * 0.6}%` }}
            onMouseDown={(e) => { e.stopPropagation(); press(key); }}
            onMouseUp={() => release(key)}
            onMouseLeave={() => release(key)}
          >
            <span className="keyboard__bind keyboard__bind--black">{key.keyBind.toUpperCase()}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
