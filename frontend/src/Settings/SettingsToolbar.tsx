import React, { Component, ReactNode } from 'react';
import keyboardShortcuts, { shortcuts } from 'Components/keyboardShortcuts';
import PageToolbar from 'Components/Page/Toolbar/PageToolbar';
import PageToolbarButton from 'Components/Page/Toolbar/PageToolbarButton';
import PageToolbarSection from 'Components/Page/Toolbar/PageToolbarSection';
import { icons } from 'Helpers/Props';
import { AnyFunction } from 'typings/dynamic';
import translate from 'Utilities/String/translate';
import AdvancedSettingsButton from './AdvancedSettingsButton';
import PendingChangesModal from './PendingChangesModal';

interface SettingsToolbarProps {
  advancedSettings: boolean;
  showSave: boolean;
  isSaving?: boolean;
  hasPendingLocation: boolean;
  hasPendingChanges?: boolean;
  additionalButtons?: ReactNode;
  onSavePress?(): void;
  onAdvancedSettingsPress(): void;
  onConfirmNavigation: AnyFunction;
  onCancelNavigation: AnyFunction;
  bindShortcut(
    key: string,
    callback: (event: KeyboardEvent) => void,
    options?: { isGlobal?: boolean }
  ): void;
}

class SettingsToolbar extends Component<SettingsToolbarProps> {
  static defaultProps = {
    showSave: true,
  };

  //
  // Lifecycle

  componentDidMount() {
    this.props.bindShortcut(shortcuts.SAVE_SETTINGS.key, this.saveSettings, {
      isGlobal: true,
    });
  }

  //
  // Control

  saveSettings = (event: KeyboardEvent) => {
    event.preventDefault();

    const { hasPendingChanges, onSavePress } = this.props;

    if (hasPendingChanges) {
      (onSavePress as () => void)();
    }
  };

  //
  // Render

  render() {
    const {
      advancedSettings,
      showSave,
      isSaving,
      hasPendingChanges,
      hasPendingLocation,
      additionalButtons,
      onSavePress,
      onConfirmNavigation,
      onCancelNavigation,
      onAdvancedSettingsPress,
    } = this.props;

    return (
      <PageToolbar>
        <PageToolbarSection>
          <AdvancedSettingsButton
            advancedSettings={advancedSettings}
            onAdvancedSettingsPress={onAdvancedSettingsPress}
          />

          {showSave && (
            <PageToolbarButton
              label={
                hasPendingChanges
                  ? translate('SaveChanges')
                  : translate('NoChanges')
              }
              iconName={icons.SAVE}
              isSpinning={isSaving}
              isDisabled={!hasPendingChanges}
              onPress={onSavePress}
            />
          )}

          {additionalButtons}
        </PageToolbarSection>

        <PendingChangesModal
          isOpen={hasPendingLocation}
          onConfirm={onConfirmNavigation}
          onCancel={onCancelNavigation}
        />
      </PageToolbar>
    );
  }
}

export default keyboardShortcuts(SettingsToolbar);
