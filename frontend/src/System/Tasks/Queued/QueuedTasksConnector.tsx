import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import { fetchCommands } from 'Store/Actions/commandActions';
import { PropsOf } from 'typings/props';
import QueuedTasks from './QueuedTasks';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.commands,
    (commands) => {
      return commands;
    }
  );
}

const mapDispatchToProps = {
  dispatchFetchCommands: fetchCommands,
};

interface QueuedTasksConnectorProps extends PropsOf<typeof QueuedTasks> {
  dispatchFetchCommands(): void;
}

class QueuedTasksConnector extends Component<QueuedTasksConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    this.props.dispatchFetchCommands();
  }

  //
  // Render

  render() {
    return <QueuedTasks {...this.props} />;
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(QueuedTasksConnector);
