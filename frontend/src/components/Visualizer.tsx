import { useRef, useEffect } from 'react';
import type { Analyser } from 'tone';

interface Props {
  getAnalyser: () => Analyser | null;
  isPlaying: boolean;
}

export function Visualizer({ getAnalyser, isPlaying }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      const analyser = getAnalyser();
      const width = canvas.width;
      const height = canvas.height;

      ctx.fillStyle = '#1a1a2e';
      ctx.fillRect(0, 0, width, height);

      if (!analyser || !isPlaying) {
        // Draw flat line when not playing
        ctx.strokeStyle = '#4a4a6a';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, height / 2);
        ctx.lineTo(width, height / 2);
        ctx.stroke();
        rafRef.current = requestAnimationFrame(draw);
        return;
      }

      const values = analyser.getValue() as Float32Array;
      const sliceWidth = width / values.length;

      // Waveform
      ctx.strokeStyle = '#00d4ff';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#00d4ff';
      ctx.shadowBlur = 10;
      ctx.beginPath();

      for (let i = 0; i < values.length; i++) {
        const x = i * sliceWidth;
        const y = ((values[i] + 1) / 2) * height;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      ctx.stroke();
      ctx.shadowBlur = 0;

      rafRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, [getAnalyser, isPlaying]);

  return (
    <canvas
      ref={canvasRef}
      className="visualizer"
      width={600}
      height={120}
    />
  );
}
