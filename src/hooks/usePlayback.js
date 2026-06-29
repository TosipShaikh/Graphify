import { useEffect, useMemo, useRef, useState } from 'react'
import { derivePlaybackState } from '../lib/stepState'

export function usePlayback(steps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [stepIndex, setStepIndex] = useState(0)
  const intervalRef = useRef(null)

  const totalSteps = steps.length

  useEffect(() => {
    setStepIndex(0)
    setIsPlaying(false)
  }, [steps])

  useEffect(() => {
    if (!isPlaying || totalSteps === 0) {
      return undefined
    }

    if (stepIndex >= totalSteps) {
      setIsPlaying(false)
      return undefined
    }

    intervalRef.current = window.setInterval(() => {
      setStepIndex((prev) => {
        const next = prev + 1
        if (next >= totalSteps) {
          setIsPlaying(false)
          return totalSteps
        }
        return next
      })
    }, Math.max(80, 700 / speed))

    return () => {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current)
      }
    }
  }, [isPlaying, speed, stepIndex, totalSteps])

  const playbackState = useMemo(
    () => derivePlaybackState(steps, stepIndex),
    [steps, stepIndex],
  )

  return {
    isPlaying,
    setIsPlaying,
    speed,
    setSpeed,
    stepIndex,
    setStepIndex,
    totalSteps,
    playbackState,
    stepForward: () => setStepIndex((prev) => Math.min(totalSteps, prev + 1)),
    stepBackward: () => setStepIndex((prev) => Math.max(0, prev - 1)),
    reset: () => {
      setIsPlaying(false)
      setStepIndex(0)
    },
  }
}
