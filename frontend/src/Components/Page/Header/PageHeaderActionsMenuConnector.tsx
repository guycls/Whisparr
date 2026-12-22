import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import { restart, shutdown } from 'Store/Actions/systemActions';
import PageHeaderActionsMenu from './PageHeaderActionsMenu';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.system.status,
    (status) => {
      return {
        showSignOut:
          status.item.authentication === 'forms' ||
          status.item.authentication === 'oidc',
        isDocker: status.item.isDocker,
      };
    }
  );
}

const mapDispatchToProps = {
  restart,
  shutdown,
};

interface PageHeaderActionsMenuConnectorProps {
  showSignOut: boolean;
  isDocker: boolean;
  onKeyboardShortcutsPress(): void;
  restart(): void;
  shutdown(): void;
}

class PageHeaderActionsMenuConnector extends Component<PageHeaderActionsMenuConnectorProps> {
  //
  // Listeners

  onRestartPress = () => {
    this.props.restart();
  };

  onShutdownPress = () => {
    this.props.shutdown();
  };

  //
  // Render

  render() {
    return (
      <PageHeaderActionsMenu
        {...this.props}
        onRestartPress={this.onRestartPress}
        onShutdownPress={this.onShutdownPress}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(PageHeaderActionsMenuConnector);
