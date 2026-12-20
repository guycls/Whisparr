import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import { testAllIndexers } from 'Store/Actions/settingsActions';
import IndexerSettings from './IndexerSettings';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.settings.indexers.isTestingAll,
    (isTestingAll) => {
      return {
        isTestingAll,
      };
    }
  );
}

const mapDispatchToProps = {
  dispatchTestAllIndexers: testAllIndexers,
};

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(IndexerSettings);
