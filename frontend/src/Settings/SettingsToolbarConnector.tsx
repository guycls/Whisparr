import { Action, Location, TransitionPromptHook } from 'history';
import React, { Component, ReactNode } from 'react';
import { connect } from 'react-redux';
import { RouteComponentProps, withRouter } from 'react-router-dom';
import AppState from 'App/State/AppState';
import { toggleAdvancedSettings } from 'Store/Actions/settingsActions';
import SettingsToolbar from './SettingsToolbar';

function mapStateToProps(state: AppState) {
  return {
    advancedSettings: state.settings.advancedSettings,
  };
}

const mapDispatchToProps = {
  toggleAdvancedSettings,
};

interface SettingsToolbarConnectorProps extends RouteComponentProps {
  advancedSettings: boolean;
  showSave?: boolean;
  isSaving?: boolean;
  additionalButtons?: ReactNode;
  hasPendingChanges: boolean;
  onSavePress?(): void;
  toggleAdvancedSettings(): void;
}

interface SettingsToolbarConnectorState {
  nextLocation: Location | null;
  nextLocationAction: Action | null;
  confirmed: boolean;
}

class SettingsToolbarConnector extends Component<
  SettingsToolbarConnectorProps,
  SettingsToolbarConnectorState
> {
  static defaultProps = {
    hasPendingChanges: false,
  };

  _unblock: (() => void) | null;

  //
  // Lifecycle

  constructor(props: SettingsToolbarConnectorProps, context: unknown) {
    super(props, context);

    this.state = {
      nextLocation: null,
      nextLocationAction: null,
      confirmed: false,
    };

    this._unblock = null;
  }

  componentDidMount() {
    // Returning true allows the navigation, which the types leave out
    this._unblock = this.props.history.block(
      this.routerWillLeave as TransitionPromptHook
    );
  }

  componentWillUnmount() {
    if (this._unblock) {
      this._unblock();
    }
  }

  //
  // Control

  routerWillLeave = (nextLocation: Location, nextLocationAction: Action) => {
    if (this.state.confirmed) {
      this.setState({
        nextLocation: null,
        nextLocationAction: null,
        confirmed: false,
      });

      return true;
    }

    if (this.props.hasPendingChanges) {
      this.setState({
        nextLocation,
        nextLocationAction,
      });

      return false;
    }

    return true;
  };

  //
  // Listeners

  onAdvancedSettingsPress = () => {
    this.props.toggleAdvancedSettings();
  };

  onConfirmNavigation = () => {
    const { nextLocation, nextLocationAction } = this.state;

    const history = this.props.history;

    const path = `${(nextLocation as Location).pathname}${
      (nextLocation as Location).search
    }`;

    this.setState(
      {
        confirmed: true,
      },
      () => {
        if (nextLocationAction === 'PUSH') {
          history.push(path);
        } else {
          // Unfortunately back and forward both use POP,
          // which means we don't actually know which direction
          // the user wanted to go, assuming back.

          history.goBack();
        }
      }
    );
  };

  onCancelNavigation = () => {
    this.setState({
      nextLocation: null,
      nextLocationAction: null,
      confirmed: false,
    });
  };

  //
  // Render

  render() {
    const hasPendingLocation = this.state.nextLocation !== null;

    return (
      <SettingsToolbar
        hasPendingLocation={hasPendingLocation}
        onSavePress={this.props.onSavePress}
        onAdvancedSettingsPress={this.onAdvancedSettingsPress}
        onConfirmNavigation={this.onConfirmNavigation}
        onCancelNavigation={this.onCancelNavigation}
        {...this.props}
      />
    );
  }
}

export default withRouter(
  connect(mapStateToProps, mapDispatchToProps)(SettingsToolbarConnector)
);
