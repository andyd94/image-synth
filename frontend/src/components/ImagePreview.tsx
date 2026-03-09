import type { SynthParameters } from '../types/synth';

interface Props {
  imageUrl: string;
  params: SynthParameters | null;
}

export function ImagePreview({ imageUrl, params }: Props) {
  const colors = (params?.metadata?.color_analysis as { dominant_colors?: Array<{ rgb: number[]; percentage: number }> })?.dominant_colors;

  return (
    <div className="preview">
      <img src={imageUrl} alt="Uploaded" className="preview__image" />
      {colors && (
        <div className="preview__colors">
          {colors.map((color, i) => (
            <div
              key={i}
              className="preview__swatch"
              style={{
                backgroundColor: `rgb(${color.rgb.join(',')})`,
                flex: color.percentage,
              }}
              title={`RGB(${color.rgb.join(', ')}) - ${Math.round(color.percentage * 100)}%`}
            />
          ))}
        </div>
      )}
      {params && (
        <div className="preview__info">
          <span>Waveform: {params.waveform}</span>
          <span>Oscillators: {params.oscillators.length}</span>
          <span>Arpeggio: {params.arpeggiator.enabled ? 'On' : 'Off'}</span>
        </div>
      )}
    </div>
  );
}
