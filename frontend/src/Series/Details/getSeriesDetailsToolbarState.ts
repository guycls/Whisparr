import Episode from 'Episode/Episode';
import { Statistics } from 'Series/Series';
import { AnyObject } from 'typings/dynamic';

export function getSeriesDetailsToolbarState({
  episodeItems,
  episodeFileItems,
  statistics = {},
}: {
  episodeItems: AnyObject;
  episodeFileItems: AnyObject;
  statistics?: Partial<Statistics>;
}) {
  const {
    totalEpisodeCount = 0,
    episodeCount = 0,
    episodeFileCount = 0,
  } = statistics;

  const hasEpisodesFromState = !!episodeItems.length;
  const hasMonitoredEpisodesFromState = episodeItems.some(
    (episode: Episode) => episode.monitored
  );
  const hasEpisodeFilesFromState = !!episodeFileItems.length;

  return {
    hasEpisodes: hasEpisodesFromState || totalEpisodeCount > 0,
    hasMonitoredEpisodes: hasMonitoredEpisodesFromState || episodeCount > 0,
    hasEpisodeFiles: hasEpisodeFilesFromState || episodeFileCount > 0,
  };
}
