import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import { clearPendingChanges } from 'Store/Actions/baseActions';
import {
  fetchIndexerOptions,
  saveIndexerOptions,
  setIndexerOptionsValue,
} from 'Store/Actions/settingsActions';
import createSettingsSectionSelector from 'Store/Selectors/createSettingsSectionSelector';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import IndexerOptions from './IndexerOptions';

const SECTION = 'indexerOptions';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.settings.advancedSettings,
    createSettingsSectionSelector(SECTION),
    (advancedSettings, sectionSettings) => {
      return {
        advancedSettings,
        ...sectionSettings,
      };
    }
  );
}

const mapDispatchToProps = {
  dispatchFetchIndexerOptions: fetchIndexerOptions,
  dispatchSetIndexerOptionsValue: setIndexerOptionsValue,
  dispatchSaveIndexerOptions: saveIndexerOptions,
  dispatchClearPendingChanges: clearPendingChanges,
};

interface IndexerOptionsConnectorProps
  extends Omit<PropsOf<typeof IndexerOptions>, 'onInputChange'> {
  isSaving: boolean;
  hasPendingChanges: boolean;
  dispatchFetchIndexerOptions(): void;
  dispatchSetIndexerOptionsValue(payload: {
    name: string;
    value: unknown;
  }): void;
  dispatchSaveIndexerOptions(payload?: AnyObject): void;
  dispatchClearPendingChanges(payload: { section: string }): void;
  onChildMounted(saveCallback: () => void): void;
  onChildStateChange(payload: {
    isSaving: boolean;
    hasPendingChanges: boolean;
  }): void;
}

class IndexerOptionsConnector extends Component<IndexerOptionsConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    const {
      dispatchFetchIndexerOptions,
      dispatchSaveIndexerOptions,
      onChildMounted,
    } = this.props;

    dispatchFetchIndexerOptions();
    onChildMounted(dispatchSaveIndexerOptions);
  }

  componentDidUpdate(prevProps: IndexerOptionsConnectorProps) {
    const { hasPendingChanges, isSaving, onChildStateChange } = this.props;

    if (
      prevProps.isSaving !== isSaving ||
      prevProps.hasPendingChanges !== hasPendingChanges
    ) {
      onChildStateChange({
        isSaving,
        hasPendingChanges,
      });
    }
  }

  componentWillUnmount() {
    this.props.dispatchClearPendingChanges({ section: `settings.${SECTION}` });
  }

  //
  // Listeners

  onInputChange = ({ name, value }: InputChanged) => {
    this.props.dispatchSetIndexerOptionsValue({ name, value });
  };

  //
  // Render

  render() {
    return (
      <IndexerOptions onInputChange={this.onInputChange} {...this.props} />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(IndexerOptionsConnector);
