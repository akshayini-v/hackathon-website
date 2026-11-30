import React from 'react';

interface WaveformProps {
  active: boolean;
  bars?: number;
}

/** Bars shown while text-to-speech plays. Decorative; the status text carries the meaning. */
const Waveform: React.FC<WaveformProps> = ({ active, bars = 12 }) => (
  <div className="flex h-6 items-end gap-[3px]" aria-hidden="true">
    {Array.from({ length: bars }, (_, i) => (
      <span
        key={i}
        className={`h-full w-[3px] origin-bottom rounded-full bg-electric-blue ${
          active ? 'animate-waveform' : 'scale-y-[0.25] opacity-30'
        }`}
        style={{ animationDelay: `${(i * 70) % 420}ms`, animationDuration: '900ms' }}
      />
    ))}
  </div>
);

export default Waveform;
