import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import { clearPendingChanges } from 'Store/Actions/baseActions';
import {
  fetchMetadataSourceSettings,
  saveMetadataSourceSettings,
  setMetadataSourceSettingsValue,
} from 'Store/Actions/settingsActions';
import createSettingsSectionSelector from 'Store/Selectors/createSettingsSectionSelector';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import MetadataSourceSettings from './MetadataSourceSettings';

const SECTION = 'metadataSource';

function createMapStateToProps() {
  return createSelector(
    createSettingsSectionSelector(SECTION),
    (sectionSettings) => {
      return {
        ...sectionSettings,
      };
    }
  );
}

const mapDispatchToProps = {
  dispatchSetMetadataSourceSettingsValue: setMetadataSourceSettingsValue,
  dispatchSaveMetadataSourceSettings: saveMetadataSourceSettings,
  dispatchFetchMetadataSourceSettings: fetchMetadataSourceSettings,
  dispatchClearPendingChanges: clearPendingChanges,
};

interface MetadataSourceSettingsConnectorProps
  extends Omit<
    PropsOf<typeof MetadataSourceSettings>,
    'onInputChange' | 'onClearTpdbApiKeyPress' | 'onSavePress'
  > {
  dispatchSetMetadataSourceSettingsValue(payload: AnyObject): void;
  dispatchSaveMetadataSourceSettings(): void;
  dispatchFetchMetadataSourceSettings(): void;
  dispatchClearPendingChanges(payload: { section: string }): void;
}

class MetadataSourceSettingsConnector extends Component<MetadataSourceSettingsConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    this.props.dispatchFetchMetadataSourceSettings();
  }

  componentWillUnmount() {
    this.props.dispatchClearPendingChanges({ section: `settings.${SECTION}` });
  }

  //
  // Listeners

  onInputChange = ({ name, value }: InputChanged) => {
    this.props.dispatchSetMetadataSourceSettingsValue({ name, value });
  };

  onClearTpdbApiKeyPress = () => {
    this.props.dispatchSetMetadataSourceSettingsValue({
      name: 'clearTpdbApiKey',
      value: true,
    });
    this.props.dispatchSetMetadataSourceSettingsValue({
      name: 'tpdbApiKey',
      value: '',
    });
  };

  onSavePress = () => {
    this.props.dispatchSaveMetadataSourceSettings();
  };

  //
  // Render

  render() {
    return (
      <MetadataSourceSettings
        onInputChange={this.onInputChange}
        onClearTpdbApiKeyPress={this.onClearTpdbApiKeyPress}
        onSavePress={this.onSavePress}
        {...this.props}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(MetadataSourceSettingsConnector);
