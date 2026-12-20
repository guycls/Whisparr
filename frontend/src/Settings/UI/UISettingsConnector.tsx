import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import { LanguageSettingsAppState } from 'App/State/SettingsAppState';
import { clearPendingChanges } from 'Store/Actions/baseActions';
import {
  fetchUISettings,
  saveUISettings,
  setUISettingsValue,
} from 'Store/Actions/settingsActions';
import createLanguagesSelector from 'Store/Selectors/createLanguagesSelector';
import createSettingsSectionSelector from 'Store/Selectors/createSettingsSectionSelector';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import UISettings from './UISettings';

const SECTION = 'ui';
const FILTER_LANGUAGES = ['Any', 'Unknown', 'Original'];

function createFilteredLanguagesSelector() {
  return createSelector(createLanguagesSelector(), (languages) => {
    if (!languages || !languages.items) {
      return [] as unknown as Omit<LanguageSettingsAppState, 'items'> & {
        items: { key: number; value: string }[];
      };
    }

    const newItems = languages.items
      .filter((lang) => !FILTER_LANGUAGES.includes(lang.name))
      .map((item) => {
        return {
          key: item.id,
          value: item.name,
        };
      });

    return {
      ...languages,
      items: newItems,
    };
  });
}

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.settings.advancedSettings,
    createSettingsSectionSelector(SECTION),
    createFilteredLanguagesSelector(),
    (advancedSettings, sectionSettings, languages) => {
      return {
        advancedSettings,
        languages: languages.items,
        isLanguagesPopulated: languages.isPopulated,
        ...sectionSettings,
        isFetching: sectionSettings.isFetching || languages.isFetching,
        error: sectionSettings.error || languages.error,
      };
    }
  );
}

const mapDispatchToProps = {
  dispatchSetUISettingsValue: setUISettingsValue,
  dispatchSaveUISettings: saveUISettings,
  dispatchFetchUISettings: fetchUISettings,
  dispatchClearPendingChanges: clearPendingChanges,
};

interface UISettingsConnectorProps
  extends Omit<PropsOf<typeof UISettings>, 'onInputChange' | 'onSavePress'> {
  isLanguagesPopulated: boolean;
  dispatchSetUISettingsValue(payload: { name: string; value: unknown }): void;
  dispatchSaveUISettings(): void;
  dispatchFetchUISettings(): void;
  dispatchClearPendingChanges(payload: { section: string }): void;
}

class UISettingsConnector extends Component<UISettingsConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    const { dispatchFetchUISettings } = this.props;

    dispatchFetchUISettings();
  }

  componentWillUnmount() {
    this.props.dispatchClearPendingChanges({ section: `settings.${SECTION}` });
  }

  //
  // Listeners

  onInputChange = ({ name, value }: InputChanged) => {
    this.props.dispatchSetUISettingsValue({ name, value });
  };

  onSavePress = () => {
    this.props.dispatchSaveUISettings();
  };

  //
  // Render

  render() {
    return (
      <UISettings
        onInputChange={this.onInputChange}
        onSavePress={this.onSavePress}
        {...this.props}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(UISettingsConnector);
