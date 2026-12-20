import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import FilterModal from 'Components/Filter/FilterModal';
import {
  setEpisodeReleasesFilter,
  setSeasonReleasesFilter,
} from 'Store/Actions/releaseActions';
import { AnyObject, ThunkDispatch } from 'typings/dynamic';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.releases.items,
    (state: AppState) => state.releases.filterBuilderProps,
    (sectionItems, filterBuilderProps) => {
      return {
        sectionItems,
        filterBuilderProps,
        customFilterType: 'releases',
      };
    }
  );
}

function createMapDispatchToProps(dispatch: ThunkDispatch, props: AnyObject) {
  return {
    dispatchSetFilter(payload: AnyObject) {
      const action =
        props.type === 'episode'
          ? setEpisodeReleasesFilter
          : setSeasonReleasesFilter;

      dispatch(action(payload));
    },
  };
}

export default connect(
  createMapStateToProps,
  createMapDispatchToProps
)(FilterModal);
