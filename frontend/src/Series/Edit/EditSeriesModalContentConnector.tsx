import _ from 'lodash';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import { Error } from 'App/State/AppSectionState';
import AppState from 'App/State/AppState';
import { saveSeries, setSeriesValue } from 'Store/Actions/seriesActions';
import createSeriesSelector from 'Store/Selectors/createSeriesSelector';
import selectSettings from 'Store/Selectors/selectSettings';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import EditSeriesModalContent from './EditSeriesModalContent';

function createIsPathChangingSelector() {
  return createSelector(
    (state: AppState) => state.series.pendingChanges,
    createSeriesSelector(),
    (pendingChanges, series) => {
      const path = pendingChanges.path;

      if (path == null) {
        return false;
      }

      return series.path !== path;
    }
  );
}

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.series,
    createSeriesSelector(),
    createIsPathChangingSelector(),
    (seriesState, series, isPathChanging) => {
      const { isSaving, saveError, pendingChanges } = seriesState;

      const seriesSettings = _.pick(series, [
        'monitored',
        'monitorNewItems',
        'seriesType',
        'qualityProfileId',
        'path',
        'tags',
        'studioSearchPrefix',
        'studioSiteripSuffix',
      ]);

      const settings = selectSettings(
        seriesSettings,
        pendingChanges,
        saveError
      );

      return {
        title: series.title,
        isSaving,
        saveError,
        isPathChanging,
        originalPath: series.path,
        item: settings.settings,
        ...settings,
      };
    }
  );
}

const mapDispatchToProps = {
  dispatchSetSeriesValue: setSeriesValue,
  dispatchSaveSeries: saveSeries,
};

interface EditSeriesModalContentConnectorProps
  extends Omit<
    PropsOf<typeof EditSeriesModalContent>,
    'onInputChange' | 'onSavePress'
  > {
  seriesId: number;
  isSaving: boolean;
  saveError?: Error | null;
  dispatchSetSeriesValue(payload: { name: string; value: unknown }): void;
  dispatchSaveSeries(payload: { id: number; moveFiles: unknown }): void;
  onModalClose(): void;
}

class EditSeriesModalContentConnector extends Component<EditSeriesModalContentConnectorProps> {
  //
  // Lifecycle

  componentDidUpdate(prevProps: EditSeriesModalContentConnectorProps) {
    if (prevProps.isSaving && !this.props.isSaving && !this.props.saveError) {
      this.props.onModalClose();
    }
  }

  //
  // Listeners

  onInputChange = ({ name, value }: InputChanged) => {
    this.props.dispatchSetSeriesValue({ name, value });
  };

  onSavePress = (moveFiles: boolean) => {
    this.props.dispatchSaveSeries({
      id: this.props.seriesId,
      moveFiles,
    });
  };

  //
  // Render

  render() {
    return (
      <EditSeriesModalContent
        {...this.props}
        onInputChange={this.onInputChange}
        onSavePress={this.onSavePress}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(EditSeriesModalContentConnector);
