import _ from 'lodash';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import Episode from 'Episode/Episode';
import episodeEntities from 'Episode/episodeEntities';

function createEpisodeSelector() {
  return createSelector(
    (_state: AppState, { episodeId }: { episodeId: number }) => episodeId,
    (
      state: AppState,
      { episodeEntity = episodeEntities.EPISODES }: { episodeEntity?: string }
    ): { items: Episode[] } => _.get(state, episodeEntity, { items: [] }),
    (episodeId, episodes) => {
      return _.find(episodes.items, { id: episodeId });
    }
  );
}

export default createEpisodeSelector;
