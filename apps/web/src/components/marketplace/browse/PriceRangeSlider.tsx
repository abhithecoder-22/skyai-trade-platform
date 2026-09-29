"use client";

interface PriceRangeSliderProps {
  min: number;
  max: number;
  step: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
  currencyLabel: string;
}

/** A real dual-thumb range slider — two overlaid native `<input type="range">`
 *  elements, the standard lightweight technique (no charting/slider library
 *  needed). Each thumb clamps against the other so they can't cross. */
export function PriceRangeSlider({ min, max, step, value, onChange, currencyLabel }: PriceRangeSliderProps) {
  const [low, high] = value;
  const pctLow = ((low - min) / (max - min)) * 100;
  const pctHigh = ((high - min) / (max - min)) * 100;

  const handleLow = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = Math.min(Number(e.target.value), high - step);
    onChange([next, high]);
  };
  const handleHigh = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = Math.max(Number(e.target.value), low + step);
    onChange([low, next]);
  };

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600">
        {currencyLabel} {low.toLocaleString("en-US")} – {currencyLabel} {high.toLocaleString("en-US")}
      </p>
      <div className="relative h-5">
        {/* Track */}
        <div className="absolute top-1/2 h-1 w-full -translate-y-1/2 rounded-full bg-slate-200" />
        {/* Active range fill */}
        <div
          className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-brand-600"
          style={{ left: `${pctLow}%`, right: `${100 - pctHigh}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={low}
          onChange={handleLow}
          className="range-thumb pointer-events-none absolute top-1/2 h-5 w-full -translate-y-1/2 appearance-none bg-transparent"
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={high}
          onChange={handleHigh}
          className="range-thumb pointer-events-none absolute top-1/2 h-5 w-full -translate-y-1/2 appearance-none bg-transparent"
        />
      </div>
    </div>
  );
}
