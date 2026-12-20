import _ from 'lodash';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import {
  clearOptions,
  defaultState,
  fetchOptions,
} from 'Store/Actions/providerOptionActions';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import EnhancedSelectInput from './EnhancedSelectInput';

const importantFieldNames = ['baseUrl', 'apiPath', 'apiKey'];

function getProviderDataKey(providerData: AnyObject) {
  if (!providerData || !providerData.fields) {
    return null;
  }

  const fields = providerData.fields
    .filter((f: AnyObject) => importantFieldNames.includes(f.name))
    .map((f: AnyObject) => f.value);

  return fields;
}

function getSelectOptions(items: AnyObject[]) {
  if (!items) {
    return [];
  }

  return items.map((option) => {
    return {
      key: option.value,
      value: option.name,
      hint: option.hint,
      parentKey: option.parentValue,
    };
  });
}

function createMapStateToProps() {
  return createSelector(
    (
      state: AppState,
      { selectOptionsProviderAction }: { selectOptionsProviderAction: string }
    ) => state.providerOptions[selectOptionsProviderAction] || defaultState,
    (options: AnyObject) => {
      if (options) {
        return {
          isFetching: options.isFetching,
          values: getSelectOptions(options.items),
        };
      }

      return undefined;
    }
  );
}

const mapDispatchToProps = {
  dispatchFetchOptions: fetchOptions,
  dispatchClearOptions: clearOptions,
};

interface EnhancedSelectInputConnectorProps {
  provider: string;
  providerData: AnyObject;
  name: string;
  value: (number | string)[];
  values: AnyObject[];
  selectOptionsProviderAction?: string;
  onChange(change: InputChanged): void;
  isFetching: boolean;
  dispatchFetchOptions(payload: {
    section: string;
    action: unknown;
    provider: string;
    providerData: AnyObject;
  }): void;
  dispatchClearOptions(payload: { section: string }): void;
}

interface EnhancedSelectInputConnectorState {
  refetchRequired: boolean;
}

class EnhancedSelectInputConnector extends Component<
  EnhancedSelectInputConnectorProps,
  EnhancedSelectInputConnectorState
> {
  //
  // Lifecycle

  constructor(props: EnhancedSelectInputConnectorProps, context: unknown) {
    super(props, context);

    this.state = {
      refetchRequired: false,
    };
  }

  componentDidMount = () => {
    this._populate();
  };

  componentDidUpdate = (prevProps: AnyObject) => {
    const prevKey = getProviderDataKey(prevProps.providerData);
    const nextKey = getProviderDataKey(this.props.providerData);

    if (!_.isEqual(prevKey, nextKey)) {
      this.setState({ refetchRequired: true });
    }
  };

  componentWillUnmount = () => {
    this._cleanup();
  };

  //
  // Listeners

  onOpen = () => {
    if (this.state.refetchRequired) {
      this._populate();
    }
  };

  //
  // Control

  _populate() {
    const {
      provider,
      providerData,
      selectOptionsProviderAction,
      dispatchFetchOptions,
    } = this.props;

    if (selectOptionsProviderAction) {
      this.setState({ refetchRequired: false });
      dispatchFetchOptions({
        section: selectOptionsProviderAction,
        action: selectOptionsProviderAction,
        provider,
        providerData,
      });
    }
  }

  _cleanup() {
    const { selectOptionsProviderAction, dispatchClearOptions } = this.props;

    if (selectOptionsProviderAction) {
      dispatchClearOptions({ section: selectOptionsProviderAction });
    }
  }

  //
  // Render

  render() {
    return <EnhancedSelectInput {...this.props} onOpen={this.onOpen} />;
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(EnhancedSelectInputConnector);
