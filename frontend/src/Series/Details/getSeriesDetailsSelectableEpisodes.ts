import _ from 'lodash';
import Episode from 'Episode/Episode';
import { EpisodeFile } from 'EpisodeFile/EpisodeFile';
import { Season } from 'Series/Series';
import { AnyObject } from 'typings/dynamic';
import { filterEpisodesByRuntimeRange } from 'Utilities/Number/runtimeFilterUtils';
import { filterEpisodesByQualityRange } from 'Utilities/Quality/qualityFilterTiers';

export function filterEpisodesByMonitorStatus(
  episodes: Episode[],
  monitorStatusFilter: string
) {
  if (monitorStatusFilter === 'monitored') {
    return episodes.filter((episode) => episode.monitored);
  }

  if (monitorStatusFilter === 'unmonitored') {
    return episodes.filter((episode) => !episode.monitored);
  }

  if (monitorStatusFilter === 'downloaded') {
    return episodes.filter((episode) => episode.hasFile);
  }

  if (monitorStatusFilter === 'missing') {
    return episodes.filter((episode) => episode.monitored && !episode.hasFile);
  }

  return episodes;
}

function getSeriesDetailsSelectableEpisodes({
  view,
  sceneOrder,
  episodes,
  episodeFiles,
  seasons,
  monitorStatusFilter,
  qualityFilter,
  runtimeFilter,
  maxEpisodeRuntime,
}: {
  view: string;
  sceneOrder: AnyObject;
  episodes: Episode[];
  episodeFiles: EpisodeFile[];
  seasons: Season[];
  monitorStatusFilter: string;
  qualityFilter: AnyObject;
  runtimeFilter: AnyObject;
  maxEpisodeRuntime: number;
}) {
  if (view === 'unifiedGrid') {
    return sceneOrder || [];
  }

  const monitorFiltered = filterEpisodesByMonitorStatus(
    episodes || [],
    monitorStatusFilter
  );
  const qualityFiltered = filterEpisodesByQualityRange(
    monitorFiltered,
    episodeFiles || [],
    qualityFilter.minIndex,
    qualityFilter.maxIndex
  );
  const items = filterEpisodesByRuntimeRange(
    qualityFiltered,
    runtimeFilter.minMinutes,
    runtimeFilter.maxMinutes,
    maxEpisodeRuntime
  );
  const seasonNumbers = _.uniq([
    ...(seasons || []).map((season: Season) => season.seasonNumber),
    ...items.map((episode) => episode.seasonNumber),
  ]).sort((left, right) => right - left);
  const grouped = _.groupBy(items, 'seasonNumber');

  return seasonNumbers.reduce((acc: Episode[], seasonNumber) => {
    if (grouped[seasonNumber]) {
      acc.push(...grouped[seasonNumber]);
    }

    return acc;
  }, []);
}

export default getSeriesDetailsSelectableEpisodes;
