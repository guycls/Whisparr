import _ from 'lodash';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import { fetchDownloadClients } from 'Store/Actions/settingsActions';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import sortByProp from 'Utilities/Array/sortByProp';
import translate from 'Utilities/String/translate';
import EnhancedSelectInput from './EnhancedSelectInput';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.settings.downloadClients,
    (_state: AppState, { includeAny }: { includeAny: boolean }) => includeAny,
    (_state: AppState, { protocol }: { protocol: unknown }) => protocol,
    (downloadClients, includeAny, protocolFilter) => {
      const { isFetching, isPopulated, error, items } = downloadClients;

      const filteredItems = items.filter(
        (item) => item.protocol === protocolFilter
      );

      const values = _.map(
        filteredItems.sort(sortByProp('name')),
        (downloadClient): AnyObject => {
          return {
            key: downloadClient.id,
            value: downloadClient.name,
            hint: `(${downloadClient.id})`,
          };
        }
      );

      if (includeAny) {
        values.unshift({
          key: 0,
          value: `(${translate('Any')})`,
        });
      }

      return {
        isFetching,
        isPopulated,
        error,
        values,
      };
    }
  );
}

const mapDispatchToProps = {
  dispatchFetchDownloadClients: fetchDownloadClients,
};

interface DownloadClientSelectInputConnectorProps {
  isFetching: boolean;
  isPopulated: boolean;
  name: string;
  value: number | string;
  values: AnyObject[];
  includeAny: boolean;
  onChange(change: InputChanged): void;
  dispatchFetchDownloadClients(): void;
  protocol: unknown;
}

class DownloadClientSelectInputConnector extends Component<DownloadClientSelectInputConnectorProps> {
  static defaultProps = {
    includeAny: false,
    protocol: 'torrent',
  };

  //
  // Lifecycle

  componentDidMount() {
    if (!this.props.isPopulated) {
      this.props.dispatchFetchDownloadClients();
    }
  }

  //
  // Listeners

  onChange = ({ name, value }: InputChanged) => {
    this.props.onChange({ name, value: parseInt(value) });
  };

  //
  // Render

  render() {
    return <EnhancedSelectInput {...this.props} onChange={this.onChange} />;
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(DownloadClientSelectInputConnector);
