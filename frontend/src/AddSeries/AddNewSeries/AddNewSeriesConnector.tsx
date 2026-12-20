import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import {
  clearAddSeries,
  lookupSeries,
  setAddSeriesDefault,
} from 'Store/Actions/addSeriesActions';
import { fetchRootFolders } from 'Store/Actions/rootFolderActions';
import { AnyObject } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import parseUrl from 'Utilities/String/parseUrl';
import AddNewSeries from './AddNewSeries';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.addSeries,
    (state: AppState) => state.series.items.length,
    (state: AppState) => state.router.location,
    (addSeries, existingSeriesCount, location) => {
      const { params } = parseUrl(location.search);

      return {
        ...addSeries,
        term: (params as AnyObject).term,
        hasExistingSeries: existingSeriesCount > 0,
      };
    }
  );
}

const mapDispatchToProps = {
  lookupSeries,
  clearAddSeries,
  setAddSeriesDefault,
  fetchRootFolders,
};

interface AddNewSeriesConnectorProps
  extends Omit<
    PropsOf<typeof AddNewSeries>,
    'term' | 'onSeriesLookupChange' | 'onClearSeriesLookup'
  > {
  term?: string;
  defaultSeriesType?: string;
  lookupSeries(payload: { term: string }): void;
  clearAddSeries(): void;
  setAddSeriesDefault(payload: { seriesType: string }): void;
  fetchRootFolders(): void;
}

class AddNewSeriesConnector extends Component<AddNewSeriesConnectorProps> {
  _seriesLookupTimeout: ReturnType<typeof setTimeout> | null;

  //
  // Lifecycle

  constructor(props: AddNewSeriesConnectorProps, context: unknown) {
    super(props, context);

    this._seriesLookupTimeout = null;
  }

  componentDidMount() {
    this.props.fetchRootFolders();

    if (this.props.defaultSeriesType) {
      this.props.setAddSeriesDefault({
        seriesType: this.props.defaultSeriesType,
      });
    }
  }

  componentWillUnmount() {
    if (this._seriesLookupTimeout) {
      clearTimeout(this._seriesLookupTimeout);
    }

    this.props.clearAddSeries();
  }

  //
  // Listeners

  onSeriesLookupChange = (term: string) => {
    if (this._seriesLookupTimeout) {
      clearTimeout(this._seriesLookupTimeout);
    }

    if (term.trim() === '') {
      this.props.clearAddSeries();
    } else {
      this._seriesLookupTimeout = setTimeout(() => {
        this.props.lookupSeries({ term });
      }, 300);
    }
  };

  onClearSeriesLookup = () => {
    this.props.clearAddSeries();
  };

  //
  // Render

  render() {
    const { term, ...otherProps } = this.props;

    return (
      <AddNewSeries
        term={term}
        {...otherProps}
        onSeriesLookupChange={this.onSeriesLookupChange}
        onClearSeriesLookup={this.onClearSeriesLookup}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(AddNewSeriesConnector);
