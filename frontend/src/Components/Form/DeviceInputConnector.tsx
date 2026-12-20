import React, { Component, ComponentProps } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import TagShape from 'Helpers/Props/Shapes/TagShape';
import {
  clearOptions,
  defaultState,
  fetchOptions,
} from 'Store/Actions/providerOptionActions';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import DeviceInput from './DeviceInput';

function createMapStateToProps() {
  return createSelector(
    (_state: AppState, { value }: { value: (number | string)[] }) => value,
    (state: AppState) => state.providerOptions.devices || defaultState,
    (value, devices) => {
      return {
        ...devices,
        items: devices.items as TagShape[],
        selectedDevices: value.map((valueDevice): TagShape => {
          // Disable equality ESLint rule so we don't need to worry about
          // a type mismatch between the value items and the device ID.
          // eslint-disable-next-line eqeqeq
          const device = devices.items.find((d) => d.id == valueDevice);

          if (device) {
            return {
              id: device.id,
              name: `${device.name} (${device.id})`,
            };
          }

          return {
            id: valueDevice,
            name: `Unknown (${valueDevice})`,
          };
        }),
      };
    }
  );
}

const mapDispatchToProps = {
  dispatchFetchOptions: fetchOptions,
  dispatchClearOptions: clearOptions,
};

interface DeviceInputConnectorProps
  extends Omit<ComponentProps<typeof DeviceInput>, 'onRefreshPress'> {
  provider: string;
  providerData: AnyObject;
  name: string;
  onChange(change: InputChanged): void;
  dispatchFetchOptions(payload: {
    section: string;
    action: string;
    provider: string;
    providerData: AnyObject;
  }): void;
  dispatchClearOptions(payload: { section: string }): void;
}

class DeviceInputConnector extends Component<DeviceInputConnectorProps> {
  //
  // Lifecycle

  componentDidMount = () => {
    this._populate();
  };

  componentWillUnmount = () => {
    this.props.dispatchClearOptions({ section: 'devices' });
  };

  //
  // Control

  _populate() {
    const { provider, providerData, dispatchFetchOptions } = this.props;

    dispatchFetchOptions({
      section: 'devices',
      action: 'getDevices',
      provider,
      providerData,
    });
  }

  //
  // Listeners

  onRefreshPress = () => {
    this._populate();
  };

  //
  // Render

  render() {
    return <DeviceInput {...this.props} onRefreshPress={this.onRefreshPress} />;
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(DeviceInputConnector);
