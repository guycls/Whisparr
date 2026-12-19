import { useSelector } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import Episode from 'Episode/Episode';

export type EpisodeEntities =
  | 'calendar'
  | 'episodes'
  | 'interactiveImport.episodes'
  | 'seriesDetails.unifiedGrid'
  | 'wanted.cutoffUnmet'
  | 'wanted.missing';

function createEpisodeSelector(episodeId?: number) {
  return createSelector(
    (state: AppState) => state.episodes.items,
    (episodes) => {
      return episodes.find(({ id }) => id === episodeId);
    }
  );
}

function createCalendarEpisodeSelector(episodeId?: number) {
  return createSelector(
    (state: AppState) => state.calendar.items,
    (episodes) => {
      return episodes.find(({ id }) => id === episodeId);
    }
  );
}

function createWantedCutoffUnmetEpisodeSelector(episodeId?: number) {
  return createSelector(
    (state: AppState) => state.wanted.cutoffUnmet.items,
    (episodes) => {
      return episodes.find(({ id }) => id === episodeId);
    }
  );
}

function createWantedMissingEpisodeSelector(episodeId?: number) {
  return createSelector(
    (state: AppState) => state.wanted.missing.items,
    (episodes) => {
      return episodes.find(({ id }) => id === episodeId);
    }
  );
}

export function findUnifiedGridEpisode(
  windowPages: Record<number, Episode[]> | undefined,
  episodeId?: number
) {
  return Object.values(windowPages || {})
    .flat()
    .find(({ id }) => id === episodeId);
}

function createUnifiedGridEpisodeSelector(episodeId?: number) {
  return createSelector(
    (state: AppState) => state.seriesDetails.unifiedGrid.windowPages,
    (windowPages) => findUnifiedGridEpisode(windowPages, episodeId)
  );
}

function useEpisode(
  episodeId: number | undefined,
  episodeEntity: EpisodeEntities
) {
  let selector = createEpisodeSelector;

  switch (episodeEntity) {
    case 'calendar':
      selector = createCalendarEpisodeSelector;
      break;
    case 'wanted.cutoffUnmet':
      selector = createWantedCutoffUnmetEpisodeSelector;
      break;
    case 'wanted.missing':
      selector = createWantedMissingEpisodeSelector;
      break;
    default:
      break;
  }

  const episodeSelector =
    episodeEntity === 'seriesDetails.unifiedGrid'
      ? createUnifiedGridEpisodeSelector(episodeId)
      : selector(episodeId);

  return useSelector(episodeSelector);
}

export default useEpisode;
