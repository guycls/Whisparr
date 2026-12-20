import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import * as commandNames from 'Commands/commandNames';
import { executeCommand } from 'Store/Actions/commandActions';
import { fetchUpdateLogFiles } from 'Store/Actions/systemActions';
import createCommandExecutingSelector from 'Store/Selectors/createCommandExecutingSelector';
import { PropsOf } from 'typings/props';
import combinePath from 'Utilities/String/combinePath';
import LogFiles from '../Files/LogFiles';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.system.updateLogFiles,
    (state: AppState) => state.system.status.item,
    createCommandExecutingSelector(commandNames.DELETE_UPDATE_LOG_FILES),
    (updateLogFiles, status, deleteFilesExecuting) => {
      const { isFetching, items } = updateLogFiles;

      const { appData, isWindows } = status;

      return {
        isFetching,
        items,
        deleteFilesExecuting,
        currentLogView: 'Updater Log Files',
        location: combinePath(isWindows, appData, ['UpdateLogs']),
      };
    }
  );
}

const mapDispatchToProps = {
  fetchUpdateLogFiles,
  executeCommand,
};

interface UpdateLogFilesConnectorProps
  extends Omit<
    PropsOf<typeof LogFiles>,
    'onRefreshPress' | 'onDeleteFilesPress'
  > {
  deleteFilesExecuting: boolean;
  fetchUpdateLogFiles(): void;
  executeCommand(payload: { name: string }): void;
}

class UpdateLogFilesConnector extends Component<UpdateLogFilesConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    this.props.fetchUpdateLogFiles();
  }

  componentDidUpdate(prevProps: UpdateLogFilesConnectorProps) {
    if (prevProps.deleteFilesExecuting && !this.props.deleteFilesExecuting) {
      this.props.fetchUpdateLogFiles();
    }
  }

  //
  // Listeners

  onRefreshPress = () => {
    this.props.fetchUpdateLogFiles();
  };

  onDeleteFilesPress = () => {
    this.props.executeCommand({ name: commandNames.DELETE_UPDATE_LOG_FILES });
  };

  //
  // Render

  render() {
    return (
      <LogFiles
        onRefreshPress={this.onRefreshPress}
        onDeleteFilesPress={this.onDeleteFilesPress}
        {...this.props}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(UpdateLogFilesConnector);
