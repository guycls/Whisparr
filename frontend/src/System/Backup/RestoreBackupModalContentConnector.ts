import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import { restart, restoreBackup } from 'Store/Actions/systemActions';
import { AnyObject, ThunkDispatch } from 'typings/dynamic';
import RestoreBackupModalContent from './RestoreBackupModalContent';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.system.backups,
    (state: AppState) => state.app.isRestarting,
    (backups, isRestarting) => {
      const { isRestoring, restoreError } = backups;

      return {
        isRestoring,
        restoreError,
        isRestarting,
      };
    }
  );
}

function createMapDispatchToProps(dispatch: ThunkDispatch, _props: AnyObject) {
  return {
    onRestorePress(payload: AnyObject) {
      dispatch(restoreBackup(payload));
    },

    dispatchRestart() {
      dispatch(restart());
    },
  };
}

export default connect(
  createMapStateToProps,
  createMapDispatchToProps
)(RestoreBackupModalContent);
