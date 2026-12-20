import React, { Component, Fragment } from 'react';
import PageContent from 'Components/Page/PageContent';
import PageContentBody from 'Components/Page/PageContentBody';
import PageToolbarButton from 'Components/Page/Toolbar/PageToolbarButton';
import PageToolbarSeparator from 'Components/Page/Toolbar/PageToolbarSeparator';
import { icons } from 'Helpers/Props';
import SettingsToolbarConnector from 'Settings/SettingsToolbarConnector';
import { AnyFunction } from 'typings/dynamic';
import translate from 'Utilities/String/translate';
import QualityDefinitionsConnector from './Definition/QualityDefinitionsConnector';
import ResetQualityDefinitionsModal from './Reset/ResetQualityDefinitionsModal';

interface QualityState {
  isSaving: boolean;
  hasPendingChanges: boolean;
  isResettingQualityDefinitions?: boolean;
  isConfirmQualityDefinitionResetModalOpen: boolean;
}

interface QualityProps {
  isResettingQualityDefinitions: boolean;
}

class Quality extends Component<QualityProps, QualityState> {
  _saveCallback: AnyFunction | null;

  //
  // Lifecycle

  constructor(props: QualityProps, context: unknown) {
    super(props, context);

    this._saveCallback = null;

    this.state = {
      isSaving: false,
      hasPendingChanges: false,
      isConfirmQualityDefinitionResetModalOpen: false,
    };
  }

  //
  // Listeners

  onChildMounted = (saveCallback: AnyFunction) => {
    this._saveCallback = saveCallback;
  };

  onChildStateChange = (
    payload: Pick<QualityState, 'isSaving' | 'hasPendingChanges'>
  ) => {
    this.setState(payload);
  };

  onResetQualityDefinitionsPress = () => {
    this.setState({ isConfirmQualityDefinitionResetModalOpen: true });
  };

  onCloseResetQualityDefinitionsModal = () => {
    this.setState({ isConfirmQualityDefinitionResetModalOpen: false });
  };

  onSavePress = () => {
    if (this._saveCallback) {
      this._saveCallback();
    }
  };

  //
  // Render

  render() {
    const { isSaving, isResettingQualityDefinitions, hasPendingChanges } =
      this.state;

    return (
      <PageContent title={translate('QualitySettings')}>
        <SettingsToolbarConnector
          isSaving={isSaving}
          hasPendingChanges={hasPendingChanges}
          additionalButtons={
            <Fragment>
              <PageToolbarSeparator />

              <PageToolbarButton
                label={translate('ResetDefinitions')}
                iconName={icons.REFRESH}
                isSpinning={isResettingQualityDefinitions}
                onPress={this.onResetQualityDefinitionsPress}
              />
            </Fragment>
          }
          onSavePress={this.onSavePress}
        />

        <PageContentBody>
          <QualityDefinitionsConnector
            onChildMounted={this.onChildMounted}
            onChildStateChange={this.onChildStateChange}
          />
        </PageContentBody>

        <ResetQualityDefinitionsModal
          isOpen={this.state.isConfirmQualityDefinitionResetModalOpen}
          onModalClose={this.onCloseResetQualityDefinitionsModal}
        />
      </PageContent>
    );
  }
}

export default Quality;
