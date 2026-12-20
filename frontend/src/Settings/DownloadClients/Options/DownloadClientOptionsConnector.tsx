import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import { clearPendingChanges } from 'Store/Actions/baseActions';
import {
  fetchDownloadClientOptions,
  saveDownloadClientOptions,
  setDownloadClientOptionsValue,
} from 'Store/Actions/settingsActions';
import createSettingsSectionSelector from 'Store/Selectors/createSettingsSectionSelector';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import DownloadClientOptions from './DownloadClientOptions';

const SECTION = 'downloadClientOptions';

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
  dispatchFetchDownloadClientOptions: fetchDownloadClientOptions,
  dispatchSetDownloadClientOptionsValue: setDownloadClientOptionsValue,
  dispatchSaveDownloadClientOptions: saveDownloadClientOptions,
  dispatchClearPendingChanges: clearPendingChanges,
};

interface DownloadClientOptionsConnectorProps
  extends Omit<PropsOf<typeof DownloadClientOptions>, 'onInputChange'> {
  isSaving: boolean;
  hasPendingChanges: boolean;
  dispatchFetchDownloadClientOptions(): void;
  dispatchSetDownloadClientOptionsValue(payload: {
    name: string;
    value: unknown;
  }): void;
  dispatchSaveDownloadClientOptions(payload?: AnyObject): void;
  dispatchClearPendingChanges(payload: { section: string }): void;
  onChildMounted(saveCallback: () => void): void;
  onChildStateChange(payload: {
    isSaving: boolean;
    hasPendingChanges: boolean;
  }): void;
}

class DownloadClientOptionsConnector extends Component<DownloadClientOptionsConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    const {
      dispatchFetchDownloadClientOptions,
      dispatchSaveDownloadClientOptions,
      onChildMounted,
    } = this.props;

    dispatchFetchDownloadClientOptions();
    onChildMounted(dispatchSaveDownloadClientOptions);
  }

  componentDidUpdate(prevProps: DownloadClientOptionsConnectorProps) {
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
    this.props.dispatchSetDownloadClientOptionsValue({ name, value });
  };

  //
  // Render

  render() {
    return (
      <DownloadClientOptions
        onInputChange={this.onInputChange}
        {...this.props}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(DownloadClientOptionsConnector);
