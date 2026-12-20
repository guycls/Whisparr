import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import * as commandNames from 'Commands/commandNames';
import { executeCommand } from 'Store/Actions/commandActions';
import { fetchLogFiles } from 'Store/Actions/systemActions';
import createCommandExecutingSelector from 'Store/Selectors/createCommandExecutingSelector';
import { PropsOf } from 'typings/props';
import combinePath from 'Utilities/String/combinePath';
import translate from 'Utilities/String/translate';
import LogFiles from './LogFiles';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.system.logFiles,
    (state: AppState) => state.system.status.item,
    createCommandExecutingSelector(commandNames.DELETE_LOG_FILES),
    (logFiles, status, deleteFilesExecuting) => {
      const { isFetching, items } = logFiles;

      const { appData, isWindows } = status;

      return {
        isFetching,
        items,
        deleteFilesExecuting,
        currentLogView: translate('LogFiles'),
        location: combinePath(isWindows, appData, ['logs']),
      };
    }
  );
}

const mapDispatchToProps = {
  fetchLogFiles,
  executeCommand,
};

interface LogFilesConnectorProps
  extends Omit<
    PropsOf<typeof LogFiles>,
    'onRefreshPress' | 'onDeleteFilesPress'
  > {
  deleteFilesExecuting: boolean;
  fetchLogFiles(): void;
  executeCommand(payload: { name: string; commandFinished: unknown }): void;
}

class LogFilesConnector extends Component<LogFilesConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    this.props.fetchLogFiles();
  }

  //
  // Listeners

  onRefreshPress = () => {
    this.props.fetchLogFiles();
  };

  onDeleteFilesPress = () => {
    this.props.executeCommand({
      name: commandNames.DELETE_LOG_FILES,
      commandFinished: this.onCommandFinished,
    });
  };

  onCommandFinished = () => {
    this.props.fetchLogFiles();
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
)(LogFilesConnector);
