import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import { resetOAuth, startOAuth } from 'Store/Actions/oAuthActions';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import OAuthInput from './OAuthInput';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.oAuth,
    (oAuth) => {
      return oAuth;
    }
  );
}

const mapDispatchToProps = {
  startOAuth,
  resetOAuth,
};

interface OAuthInputConnectorProps
  extends Omit<PropsOf<typeof OAuthInput>, 'onPress'> {
  name: string;
  result?: AnyObject | null;
  provider: string;
  providerData: AnyObject;
  section: string;
  onChange(change: InputChanged): void;
  startOAuth(payload: {
    name: string;
    provider: string;
    providerData: AnyObject;
    section: string;
  }): void;
  resetOAuth(): void;
}

class OAuthInputConnector extends Component<OAuthInputConnectorProps> {
  //
  // Lifecycle

  componentDidUpdate(prevProps: OAuthInputConnectorProps) {
    const { result, onChange } = this.props;

    if (!result || result === prevProps.result) {
      return;
    }

    Object.keys(result).forEach((key) => {
      onChange({ name: key, value: result[key] });
    });
  }

  componentWillUnmount = () => {
    this.props.resetOAuth();
  };

  //
  // Listeners

  onPress = () => {
    const { name, provider, providerData, section } = this.props;

    this.props.startOAuth({
      name,
      provider,
      providerData,
      section,
    });
  };

  //
  // Render

  render() {
    return <OAuthInput {...this.props} onPress={this.onPress} />;
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(OAuthInputConnector);
