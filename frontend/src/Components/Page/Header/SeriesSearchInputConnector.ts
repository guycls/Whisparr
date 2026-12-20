import { push } from 'connected-react-router';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import { Tag } from 'App/State/TagsAppState';
import createAllSeriesSelector from 'Store/Selectors/createAllSeriesSelector';
import createDeepEqualSelector from 'Store/Selectors/createDeepEqualSelector';
import createTagsSelector from 'Store/Selectors/createTagsSelector';
import { AnyObject, ThunkDispatch } from 'typings/dynamic';
import SeriesSearchInput from './SeriesSearchInput';

function createCleanSeriesSelector() {
  return createSelector(
    createAllSeriesSelector(),
    createTagsSelector(),
    (state: AppState) => state.settings.safeForWorkMode,
    (allSeries, allTags, safeForWorkMode) => {
      return allSeries.map((series) => {
        const {
          title,
          titleSlug,
          sortTitle,
          images,
          alternateTitles = [],
          tags = [],
        } = series;

        return {
          title,
          titleSlug,
          sortTitle,
          images,
          alternateTitles,
          safeForWorkMode,
          firstCharacter: title.charAt(0).toLowerCase(),
          tags: tags.reduce((acc: Tag[], id: number) => {
            const matchingTag = allTags.find((tag) => tag.id === id);

            if (matchingTag) {
              acc.push(matchingTag);
            }

            return acc;
          }, []),
        };
      });
    }
  );
}

function createMapStateToProps() {
  return createDeepEqualSelector(createCleanSeriesSelector(), (series) => {
    return {
      series,
    };
  });
}

function createMapDispatchToProps(dispatch: ThunkDispatch, _props: AnyObject) {
  return {
    onGoToSeries(titleSlug: string) {
      dispatch(push(`${window.Whisparr.urlBase}/site/${titleSlug}`));
    },

    onGoToAddNewSeries(query: string) {
      dispatch(
        push(
          `${window.Whisparr.urlBase}/add/new?term=${encodeURIComponent(query)}`
        )
      );
    },
  };
}

export default connect(
  createMapStateToProps,
  createMapDispatchToProps
)(SeriesSearchInput);
