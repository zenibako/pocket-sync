import { useAtomValue } from "jotai"
import { useTranslation } from "react-i18next"
import {
  PlayerCountForCoreSelectorFamily,
  PopularCoreCountForPlatformSelectorFamily,
  RankForCoreInPlatformSelectorFamily,
  RankForCoreSelectorFamily,
} from "../../../../jotai/popular/selectors"
import { inventoryCoreCountAtom } from "../../../../jotai/inventory/selectors"
import {
  MainPlatformIdForCoreSelectorFamily,
  PlatformExistsSelectorFamily,
  PlatformInfoSelectorFamily,
} from "../../../../jotai/platforms/selectors"

export const Popular = ({ coreName }: { coreName: string }) => {
  const { t } = useTranslation("popular")
  const rank = useAtomValue(RankForCoreSelectorFamily(coreName))
  const totalCores = useAtomValue(inventoryCoreCountAtom)
  const playerCount = useAtomValue(PlayerCountForCoreSelectorFamily(coreName))
  const rankInPlatform = useAtomValue(
    RankForCoreInPlatformSelectorFamily(coreName)
  )
  const platformId = useAtomValue(MainPlatformIdForCoreSelectorFamily(coreName))
  const platformExists = useAtomValue(PlatformExistsSelectorFamily(platformId))
  const platformCount = useAtomValue(
    PopularCoreCountForPlatformSelectorFamily(coreName)
  )

  if (!rank) return null

  return (
    <div className="core-info__info-row">
      <strong>
        {t("title")}
        {":"}
      </strong>
      <div>
        {`${t("player_count", { count: playerCount })}, ${t("overall_rank", { rank: rank, total: totalCores })}`}
        {rankInPlatform &&
          (platformExists ? (
            <PlatformRank
              platformId={platformId}
              rank={rankInPlatform}
              count={platformCount}
            />
          ) : (
            `, ${t("platform_rank", { rank: rankInPlatform, count: platformCount, platform: platformId })}`
          ))}
      </div>
    </div>
  )
}

// Only mounted when the platform file exists: PlatformInfoSelectorFamily throws otherwise.
const PlatformRank = ({
  platformId,
  rank,
  count,
}: {
  platformId: string
  rank: number
  count: number
}) => {
  const { t } = useTranslation("popular")
  const platformInfo = useAtomValue(PlatformInfoSelectorFamily(platformId))
  return (
    <>{`, ${t("platform_rank", { rank, count, platform: platformInfo.platform.name })}`}</>
  )
}
