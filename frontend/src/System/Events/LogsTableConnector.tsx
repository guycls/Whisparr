import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import * as commandNames from 'Commands/commandNames';
import withCurrentPage from 'Components/withCurrentPage';
import { executeCommand } from 'Store/Actions/commandActions';
import * as systemActions from 'Store/Actions/systemActions';
import createCommandExecutingSelector from 'Store/Selectors/createCommandExecutingSelector';
import { AnyObject } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import LogsTable from './LogsTable';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.system.logs,
    createCommandExecutingSelector(commandNames.CLEAR_LOGS),
    (logs, clearLogExecuting) => {
      return {
        clearLogExecuting,
        ...logs,
      };
    }
  );
}

const mapDispatchToProps = {
  executeCommand,
  ...systemActions,
};

interface LogsTableConnectorProps
  extends Omit<
    PropsOf<typeof LogsTable>,
    | 'onFirstPagePress'
    | 'onPreviousPagePress'
    | 'onNextPagePress'
    | 'onLastPagePress'
    | 'onPageSelect'
    | 'onSortPress'
    | 'onFilterSelect'
    | 'onTableOptionChange'
    | 'onRefreshPress'
    | 'onClearLogsPress'
  > {
  useCurrentPage: boolean;
  clearLogExecuting: boolean;
  fetchLogs(): void;
  gotoLogsFirstPage(): void;
  gotoLogsPreviousPage(): void;
  gotoLogsNextPage(): void;
  gotoLogsLastPage(): void;
  gotoLogsPage(payload: { page: number }): void;
  setLogsSort(payload: { sortKey: string }): void;
  setLogsFilter(payload: { selectedFilterKey: string | number }): void;
  setLogsTableOption(payload: AnyObject): void;
  executeCommand(payload: { name: string; commandFinished: unknown }): void;
}

class LogsTableConnector extends Component<LogsTableConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    const { useCurrentPage, fetchLogs, gotoLogsFirstPage } = this.props;

    if (useCurrentPage) {
      fetchLogs();
    } else {
      gotoLogsFirstPage();
    }
  }

  componentDidUpdate(prevProps: LogsTableConnectorProps) {
    if (prevProps.clearLogExecuting && !this.props.clearLogExecuting) {
      this.props.gotoLogsFirstPage();
    }
  }

  //
  // Listeners

  onFirstPagePress = () => {
    this.props.gotoLogsFirstPage();
  };

  onPreviousPagePress = () => {
    this.props.gotoLogsPreviousPage();
  };

  onNextPagePress = () => {
    this.props.gotoLogsNextPage();
  };

  onLastPagePress = () => {
    this.props.gotoLogsLastPage();
  };

  onPageSelect = (page: number) => {
    this.props.gotoLogsPage({ page });
  };

  onSortPress = (sortKey: string) => {
    this.props.setLogsSort({ sortKey });
  };

  onFilterSelect = (selectedFilterKey: string | number) => {
    this.props.setLogsFilter({ selectedFilterKey });
  };

  onTableOptionChange = (payload: AnyObject) => {
    this.props.setLogsTableOption(payload);

    if (payload.pageSize) {
      this.props.gotoLogsFirstPage();
    }
  };

  onRefreshPress = () => {
    this.props.gotoLogsFirstPage();
  };

  onClearLogsPress = () => {
    this.props.executeCommand({
      name: commandNames.CLEAR_LOGS,
      commandFinished: this.onCommandFinished,
    });
  };

  onCommandFinished = () => {
    this.props.gotoLogsFirstPage();
  };

  //
  // Render

  render() {
    return (
      <LogsTable
        onFirstPagePress={this.onFirstPagePress}
        onPreviousPagePress={this.onPreviousPagePress}
        onNextPagePress={this.onNextPagePress}
        onLastPagePress={this.onLastPagePress}
        onPageSelect={this.onPageSelect}
        onSortPress={this.onSortPress}
        onFilterSelect={this.onFilterSelect}
        onTableOptionChange={this.onTableOptionChange}
        onRefreshPress={this.onRefreshPress}
        onClearLogsPress={this.onClearLogsPress}
        {...this.props}
      />
    );
  }
}

export default withCurrentPage(
  connect(createMapStateToProps, mapDispatchToProps)(LogsTableConnector)
);
