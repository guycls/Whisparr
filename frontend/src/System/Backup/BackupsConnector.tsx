import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import * as commandNames from 'Commands/commandNames';
import { executeCommand } from 'Store/Actions/commandActions';
import { deleteBackup, fetchBackups } from 'Store/Actions/systemActions';
import createCommandExecutingSelector from 'Store/Selectors/createCommandExecutingSelector';
import { AnyObject, ThunkDispatch } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import Backups from './Backups';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.system.backups,
    createCommandExecutingSelector(commandNames.BACKUP),
    (backups, backupExecuting) => {
      const { isFetching, isPopulated, error, items } = backups;

      return {
        isFetching,
        isPopulated,
        error,
        items,
        backupExecuting,
      };
    }
  );
}

function createMapDispatchToProps(dispatch: ThunkDispatch, _props: AnyObject) {
  return {
    dispatchFetchBackups() {
      dispatch(fetchBackups());
    },

    onDeleteBackupPress(id: number) {
      dispatch(deleteBackup({ id }));
    },

    onBackupPress() {
      dispatch(
        executeCommand({
          name: commandNames.BACKUP,
        })
      );
    },
  };
}

interface BackupsConnectorProps extends PropsOf<typeof Backups> {
  backupExecuting: boolean;
  dispatchFetchBackups(): void;
}

class BackupsConnector extends Component<BackupsConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    this.props.dispatchFetchBackups();
  }

  componentDidUpdate(prevProps: BackupsConnectorProps) {
    if (prevProps.backupExecuting && !this.props.backupExecuting) {
      this.props.dispatchFetchBackups();
    }
  }

  //
  // Render

  render() {
    return <Backups {...this.props} />;
  }
}

export default connect(
  createMapStateToProps,
  createMapDispatchToProps
)(BackupsConnector);
