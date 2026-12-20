import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import { clearPendingChanges } from 'Store/Actions/baseActions';
import {
  fetchNamingExamples,
  fetchNamingSettings,
  setNamingSettingsValue,
} from 'Store/Actions/settingsActions';
import createSettingsSectionSelector from 'Store/Selectors/createSettingsSectionSelector';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import Naming from './Naming';

const SECTION = 'naming';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.settings.advancedSettings,
    (state: AppState) => state.settings.namingExamples,
    createSettingsSectionSelector(SECTION),
    (advancedSettings, namingExamples, sectionSettings) => {
      return {
        advancedSettings,
        examples: namingExamples.item,
        examplesPopulated: namingExamples.isPopulated,
        ...sectionSettings,
      };
    }
  );
}

const mapDispatchToProps = {
  fetchNamingSettings,
  setNamingSettingsValue,
  fetchNamingExamples,
  clearPendingChanges,
};

interface NamingConnectorProps
  extends Omit<PropsOf<typeof Naming>, 'onInputChange'> {
  fetchNamingSettings(): void;
  setNamingSettingsValue(payload: { name: string; value: unknown }): void;
  fetchNamingExamples(): void;
  clearPendingChanges(payload: { section: string }): void;
}

class NamingConnector extends Component<NamingConnectorProps> {
  _namingExampleTimeout: ReturnType<typeof setTimeout> | null;

  //
  // Lifecycle

  constructor(props: NamingConnectorProps, context: unknown) {
    super(props, context);

    this._namingExampleTimeout = null;
  }

  componentDidMount() {
    this.props.fetchNamingSettings();
    this.props.fetchNamingExamples();
  }

  componentWillUnmount() {
    this.props.clearPendingChanges({ section: `settings.${SECTION}` });
  }

  //
  // Control

  _fetchNamingExamples = () => {
    this.props.fetchNamingExamples();
  };

  //
  // Listeners

  onInputChange = ({ name, value }: InputChanged) => {
    this.props.setNamingSettingsValue({ name, value });

    if (this._namingExampleTimeout) {
      clearTimeout(this._namingExampleTimeout);
    }

    this._namingExampleTimeout = setTimeout(this._fetchNamingExamples, 1000);
  };

  //
  // Render

  render() {
    return <Naming onInputChange={this.onInputChange} {...this.props} />;
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(NamingConnector);
