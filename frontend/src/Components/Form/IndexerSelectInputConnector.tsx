import _ from 'lodash';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import { fetchIndexers } from 'Store/Actions/settingsActions';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import sortByProp from 'Utilities/Array/sortByProp';
import translate from 'Utilities/String/translate';
import EnhancedSelectInput from './EnhancedSelectInput';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.settings.indexers,
    (_state: AppState, { includeAny }: { includeAny: boolean }) => includeAny,
    (indexers, includeAny) => {
      const { isFetching, isPopulated, error, items } = indexers;

      const values = _.map(items.sort(sortByProp('name')), (indexer) => {
        return {
          key: indexer.id,
          value: indexer.name,
        };
      });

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
  dispatchFetchIndexers: fetchIndexers,
};

interface IndexerSelectInputConnectorProps {
  isFetching: boolean;
  isPopulated: boolean;
  name: string;
  value: number | string;
  values: AnyObject[];
  includeAny: boolean;
  onChange(change: InputChanged): void;
  dispatchFetchIndexers(): void;
}

class IndexerSelectInputConnector extends Component<IndexerSelectInputConnectorProps> {
  static defaultProps = {
    includeAny: false,
  };

  //
  // Lifecycle

  componentDidMount() {
    if (!this.props.isPopulated) {
      this.props.dispatchFetchIndexers();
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
)(IndexerSelectInputConnector);
