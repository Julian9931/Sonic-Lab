import { EQ_BANDS } from '../lib/audioEngine';

const PRESETS = {
  Flat: [0, 0, 0, 0, 0, 0, 0, 0],
  Warm: [3, 2, 1, 0, -1, -1, 0, 0],
  'Vocal clarity': [-2, -1, 0, 2, 3, 2, 1, 0],
  'Podcast/Speech': [-3, -1, 1, 3, 3, 1, 0, -1],
};

function formatFreq(freq) {
  return freq >= 1000 ? `${freq / 1000}k` : `${freq}`;
}

export default function EqualizerPanel({ eqValues, onEqChange, bassBoost, onBassBoostChange }) {
  const applyPreset = (name) => {
    PRESETS[name].forEach((db, i) => onEqChange(i, db));
  };

  return (
    <div className="rounded-3xl bg-glass backdrop-blur-md border border-white/50 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display text-xl text-ink">Equalizer</h3>
        <div className="flex gap-2 flex-wrap justify-end">
          {Object.keys(PRESETS).map((name) => (
            <button
              key={name}
              onClick={() => applyPreset(name)}
              className="text-[11px] px-3 py-1 rounded-full bg-white/70 hover:bg-white text-ink/70 transition-colors"
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between text-xs text-ink/60 mb-2">
          <span>Bass boost</span>
          <span>{bassBoost > 0 ? '+' : ''}{bassBoost} dB</span>
        </div>
        <input
          type="range"
          className="h-slider w-full"
          min={-6}
          max={12}
          step={0.5}
          value={bassBoost}
          onChange={(e) => onBassBoostChange(Number(e.target.value))}
        />
        <p className="text-[11px] text-ink/40 mt-1">
          Lifts low frequencies without touching mids/highs — cleaner than
          just turning the volume up on tracks that already feel thin.
        </p>
      </div>

      <div className="flex justify-between gap-3 px-2">
        {EQ_BANDS.map((freq, i) => (
          <div key={freq} className="flex flex-col items-center gap-2">
            <span className="text-[10px] text-ink/50 w-8 text-center">
              {eqValues[i] > 0 ? '+' : ''}{eqValues[i]}
            </span>
            <input
              type="range"
              className="eq-slider"
              min={-12}
              max={12}
              step={0.5}
              value={eqValues[i]}
              onChange={(e) => onEqChange(i, Number(e.target.value))}
            />
            <span className="text-[10px] text-ink/50">{formatFreq(freq)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
