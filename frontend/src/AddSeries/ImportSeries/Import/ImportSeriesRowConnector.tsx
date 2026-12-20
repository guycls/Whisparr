import _ from 'lodash';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import { ImportSeriesItem } from 'App/State/ImportSeriesAppState';
import { setImportSeriesValue } from 'Store/Actions/importSeriesActions';
import createAllSeriesSelector from 'Store/Selectors/createAllSeriesSelector';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import ImportSeriesRow from './ImportSeriesRow';

function createImportSeriesItemSelector() {
  return createSelector(
    (_state: AppState, { id }: { id: string }) => id,
    (state: AppState) => state.importSeries.items,
    (id, items) => {
      return _.find(items, { id }) || ({} as Partial<ImportSeriesItem>);
    }
  );
}

function createMapStateToProps() {
  return createSelector(
    createImportSeriesItemSelector(),
    createAllSeriesSelector(),
    (item, series) => {
      const selectedSeries = item && item.selectedSeries;
      const isExistingSeries =
        !!selectedSeries && _.some(series, { tvdbId: selectedSeries.tvdbId });

      return {
        ...(item as ImportSeriesItem),
        isExistingSeries,
      };
    }
  );
}

const mapDispatchToProps = {
  setImportSeriesValue,
};

interface ImportSeriesRowConnectorProps
  extends Omit<
    PropsOf<typeof ImportSeriesRow>,
    'onInputChange' | 'monitor' | 'items'
  > {
  rootFolderId: number;
  id: string;
  monitor?: string;
  items?: AnyObject[];
  setImportSeriesValue(payload: AnyObject): void;
}

class ImportSeriesRowConnector extends Component<ImportSeriesRowConnectorProps> {
  //
  // Listeners

  onInputChange = ({ name, value }: InputChanged) => {
    this.props.setImportSeriesValue({
      id: this.props.id,
      [name]: value,
    });
  };

  //
  // Render

  render() {
    // Don't show the row until we have the information we require for it.

    const { items, monitor } = this.props;

    if (!items || !monitor) {
      return null;
    }

    return (
      <ImportSeriesRow
        {...(this.props as Omit<
          PropsOf<typeof ImportSeriesRow>,
          'onInputChange'
        >)}
        onInputChange={this.onInputChange}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(ImportSeriesRowConnector);
