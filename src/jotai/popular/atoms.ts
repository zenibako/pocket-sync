import { withAtomEffect } from "jotai-effect"
import { atomWithRefresh } from "jotai/utils"
import { startTransition } from "react"

const INTERVAL_MINS = 30
// Core lists wait on this data, so a stalled service must not hold them for long.
const REQUEST_TIMEOUT_MS = 10 * 1000

// https://openfpga-cores.mattpannella.workers.dev/usage/cores

const getPopularCores = async () => {
  // AbortSignal.timeout() needs Safari 16; macOS 12's WebView is Safari 15.
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  try {
    const response = await fetch(
      `https://openfpga-cores.mattpannella.workers.dev/usage/cores`,
      { signal: controller.signal }
    )
    if (!response.ok) return {}
    const { data } = (await response.json()) as {
      data: Record<
        string,
        { platform_id: string; players: number; share: number }
      >
    }
    return data
  } catch (err) {
    return {}
  } finally {
    clearTimeout(timer)
  }
}

const basePopularCoresAtom = atomWithRefresh(
  async (_get) => await getPopularCores()
)

export const popularCoresAtom = withAtomEffect(
  basePopularCoresAtom,
  (_get, set) => {
    const interval = setInterval(
      async () => {
        startTransition(() => set(basePopularCoresAtom))
      },
      INTERVAL_MINS * 60 * 1000
    )

    return () => clearInterval(interval)
  }
)
