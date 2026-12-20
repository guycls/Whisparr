import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import { ImportSeriesItem } from 'App/State/ImportSeriesAppState';
import Series from 'Series/Series';
import {
  queueLookupSeries,
  setImportSeriesValue,
} from 'Store/Actions/importSeriesActions';
import createImportSeriesItemSelector from 'Store/Selectors/createImportSeriesItemSelector';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import ImportSeriesSelectSeries from './ImportSeriesSelectSeries';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.importSeries.isLookingUpSeries,
    createImportSeriesItemSelector(),
    (isLookingUpSeries, item) => {
      return {
        isLookingUpSeries,
        ...(item as ImportSeriesItem & typeof item),
      };
    }
  );
}

const mapDispatchToProps = {
  queueLookupSeries,
  setImportSeriesValue,
};

interface ImportSeriesSelectSeriesConnectorProps
  extends Omit<
    PropsOf<typeof ImportSeriesSelectSeries>,
    'onSearchInputChange' | 'onSeriesSelect'
  > {
  id: string;
  items: AnyObject[];
  selectedSeries?: Series;
  isSelected?: boolean;
  onInputChange(change: InputChanged): void;
  queueLookupSeries(payload: {
    name: string;
    term: string;
    topOfQueue: boolean;
  }): void;
  setImportSeriesValue(payload: {
    id: string;
    selectedSeries?: AnyObject;
  }): void;
}

class ImportSeriesSelectSeriesConnector extends Component<ImportSeriesSelectSeriesConnectorProps> {
  //
  // Listeners

  onSearchInputChange = (term: string) => {
    this.props.queueLookupSeries({
      name: this.props.id,
      term,
      topOfQueue: true,
    });
  };

  onSeriesSelect = (tvdbId: number) => {
    const { id, items } = this.props;

    const selectedSeries = items.find((item) => item.tvdbId === tvdbId);

    this.props.setImportSeriesValue({
      id,
      selectedSeries,
    });
  };

  //
  // Render

  render() {
    return (
      <ImportSeriesSelectSeries
        {...this.props}
        onSearchInputChange={this.onSearchInputChange}
        onSeriesSelect={this.onSeriesSelect}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(ImportSeriesSelectSeriesConnector);
