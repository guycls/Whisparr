import React, { Component, ComponentProps } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import {
  getCaptchaCookie,
  refreshCaptcha,
  resetCaptcha,
} from 'Store/Actions/captchaActions';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import CaptchaInput from './CaptchaInput';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.captcha,
    (captcha) => {
      return captcha;
    }
  );
}

const mapDispatchToProps = {
  refreshCaptcha,
  getCaptchaCookie,
  resetCaptcha,
};

interface CaptchaInputConnectorProps
  extends Omit<
    ComponentProps<typeof CaptchaInput>,
    'onRefreshPress' | 'onCaptchaChange'
  > {
  provider: string;
  providerData: AnyObject;
  name: string;
  token?: string | null;
  onChange(change: InputChanged): void;
  refreshCaptcha(payload: { provider: string; providerData: AnyObject }): void;
  getCaptchaCookie(payload: {
    provider: string;
    providerData: AnyObject;
    captchaResponse: unknown;
  }): void;
  resetCaptcha(): void;
}

class CaptchaInputConnector extends Component<CaptchaInputConnectorProps> {
  //
  // Lifecycle

  componentDidUpdate(prevProps: CaptchaInputConnectorProps) {
    const { name, token, onChange } = this.props;

    if (token && token !== prevProps.token) {
      onChange({ name, value: token });
    }
  }

  componentWillUnmount = () => {
    this.props.resetCaptcha();
  };

  //
  // Listeners

  onRefreshPress = () => {
    const { provider, providerData } = this.props;

    this.props.refreshCaptcha({ provider, providerData });
  };

  onCaptchaChange = (captchaResponse: string) => {
    // If the captcha has expired `captchaResponse` will be null.
    // In the event it's null don't try to get the captchaCookie.
    // TODO: Should we clear the cookie? or reset the captcha?

    if (!captchaResponse) {
      return;
    }

    const { provider, providerData } = this.props;

    this.props.getCaptchaCookie({ provider, providerData, captchaResponse });
  };

  //
  // Render

  render() {
    return (
      <CaptchaInput
        {...this.props}
        onRefreshPress={this.onRefreshPress}
        onCaptchaChange={this.onCaptchaChange}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(CaptchaInputConnector);
