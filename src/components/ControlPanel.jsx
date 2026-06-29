import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react'

export default function ControlPanel({
  isPlaying,
  setIsPlaying,
  stepBackward,
  stepForward,
  reset,
  stepIndex,
  totalSteps,
}) {
  return (
    <div className="mx-auto w-full max-w-fit rounded-2xl border border-slate-200/80 bg-white/95 px-2.5 py-1.5 shadow-lg shadow-slate-900/10 backdrop-blur">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <button
          className="chip inline-flex h-9 w-9 items-center justify-center p-0"
          onClick={() => setIsPlaying((value) => !value)}
          disabled={totalSteps === 0}
          aria-label={isPlaying ? 'Pause' : 'Play'}
          title={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? <Pause size={16} /> : <Play size={16} />}
        </button>

        <button
          className="chip inline-flex h-9 w-9 items-center justify-center p-0"
          onClick={stepBackward}
          disabled={stepIndex <= 0}
          aria-label="Previous step"
          title="Previous step"
        >
          <SkipBack size={16} />
        </button>

        <button
          className="chip inline-flex h-9 w-9 items-center justify-center p-0"
          onClick={stepForward}
          disabled={stepIndex >= totalSteps}
          aria-label="Next step"
          title="Next step"
        >
          <SkipForward size={16} />
        </button>

        <button
          className="chip inline-flex h-9 w-9 items-center justify-center p-0"
          onClick={reset}
          aria-label="Reset"
          title="Reset"
        >
          <RotateCcw size={16} />
        </button>

        <span className="rounded-lg bg-slate-100 px-2 py-1 text-xs text-slate-700">
          {stepIndex}/{totalSteps}
        </span>
      </div>
    </div>
  )
}
