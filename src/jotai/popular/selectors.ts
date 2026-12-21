import { Atom, atom } from "jotai"
import { popularCoresAtom } from "./atoms"
import { atomFamily } from "jotai-family"
import {
  MainPlatformForCoreSelectorFamily,
  MainPlatformIdForCoreSelectorFamily,
} from "../platforms/selectors"

const rankCores = (cores: Record<string, { players: number }>) => {
  return Object.fromEntries(
    Object.entries(cores)
      .sort(([_a, a], [_b, b]) => b.players - a.players)
      .map(([coreName, data], index) => [
        coreName,
        { ...data, rank: index + 1 },
      ])
  )
}

export const RankForCoreSelectorFamily = atomFamily<
  string,
  Atom<Promise<number | null>>
>((coreName) =>
  atom<Promise<number | null>>(async (get) => {
    const cores = await get(popularCoresAtom)
    const rankedCores = rankCores(cores)
    return rankedCores[coreName]?.rank || null
  })
)

const popularCoresForPlatform = (
  cores: Record<string, { platform_id: string; players: number }>,
  platformId: string
) =>
  Object.fromEntries(
    Object.entries(cores).filter(
      ([_, { platform_id }]) => platform_id === platformId
    )
  )

export const PopularCoreCountForPlatformSelectorFamily = atomFamily<
  string,
  Atom<Promise<number>>
>((coreName) =>
  atom<Promise<number>>(async (get) => {
    const mainPlatformId = await get(
      MainPlatformIdForCoreSelectorFamily(coreName)
    )
    const cores = await get(popularCoresAtom)
    return Object.keys(popularCoresForPlatform(cores, mainPlatformId)).length
  })
)

export const RankForCoreInPlatformSelectorFamily = atomFamily<
  string,
  Atom<Promise<number | null>>
>((coreName) =>
  atom<Promise<number | null>>(async (get) => {
    const mainPlatformId = await get(
      MainPlatformIdForCoreSelectorFamily(coreName)
    )
    const cores = await get(popularCoresAtom)
    const filteredCores = popularCoresForPlatform(cores, mainPlatformId)
    const rankedCores = rankCores(filteredCores)
    return rankedCores[coreName]?.rank || null
  })
)

export const PlayerCountForCoreSelectorFamily = atomFamily<
  string,
  Atom<Promise<number | null>>
>((coreName) =>
  atom<Promise<number | null>>(async (get) => {
    const cores = await get(popularCoresAtom)
    const rankedCores = rankCores(cores)
    return rankedCores[coreName]?.players || null
  })
)
