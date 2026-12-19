import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AppState from 'App/State/AppState';
import { fetchSiteRipScenes } from 'Store/Actions/siteRipActions';

export function useSiteRipSeriesEpisodes(seriesId: number) {
  const dispatch = useDispatch();
  const allEpisodes = useSelector((state: AppState) => state.episodes.items);
  const scenes = useSelector((state: AppState) => state.siteRip.scenes);

  // The list and grid views of a site have all of its scenes loaded already
  const loadedEpisodes = useMemo(() => {
    return allEpisodes.filter((episode) => episode.seriesId === seriesId);
  }, [allEpisodes, seriesId]);

  const hasLoadedEpisodes = loadedEpisodes.length > 0;
  const shouldFetch = !hasLoadedEpisodes && scenes.seriesId !== seriesId;

  useEffect(() => {
    if (shouldFetch) {
      dispatch(fetchSiteRipScenes({ seriesId }));
    }
  }, [dispatch, shouldFetch, seriesId]);

  return {
    episodes: hasLoadedEpisodes ? loadedEpisodes : scenes.items,
    isLoading: !hasLoadedEpisodes && !scenes.isPopulated && !scenes.error,
    loadedCount: scenes.loadedCount,
    totalCount: scenes.totalCount,
    loadError: hasLoadedEpisodes ? null : scenes.error,
  };
}
