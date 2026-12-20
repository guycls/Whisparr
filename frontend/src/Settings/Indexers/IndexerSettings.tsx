import React, { Component, Fragment } from 'react';
import PageContent from 'Components/Page/PageContent';
import PageContentBody from 'Components/Page/PageContentBody';
import PageToolbarButton from 'Components/Page/Toolbar/PageToolbarButton';
import PageToolbarSeparator from 'Components/Page/Toolbar/PageToolbarSeparator';
import { icons } from 'Helpers/Props';
import SettingsToolbarConnector from 'Settings/SettingsToolbarConnector';
import { AnyObject } from 'typings/dynamic';
import translate from 'Utilities/String/translate';
import IndexersConnector from './Indexers/IndexersConnector';
import ManageIndexersModal from './Indexers/Manage/ManageIndexersModal';
import IndexerOptionsConnector from './Options/IndexerOptionsConnector';

interface IndexerSettingsProps {
  isTestingAll: boolean;
  dispatchTestAllIndexers(payload?: AnyObject): void;
}

type ChildState = Pick<IndexerSettingsState, 'isSaving' | 'hasPendingChanges'>;

interface IndexerSettingsState {
  isSaving: boolean;
  hasPendingChanges: boolean;
  isManageIndexersOpen: boolean;
}

class IndexerSettings extends Component<
  IndexerSettingsProps,
  IndexerSettingsState
> {
  _saveCallback: (() => void) | null;

  //
  // Lifecycle

  constructor(props: IndexerSettingsProps, context: unknown) {
    super(props, context);

    this._saveCallback = null;

    this.state = {
      isSaving: false,
      hasPendingChanges: false,
      isManageIndexersOpen: false,
    };
  }

  //
  // Listeners

  onChildMounted = (saveCallback: (() => void) | null) => {
    this._saveCallback = saveCallback;
  };

  onChildStateChange = (payload: ChildState) => {
    this.setState(payload);
  };

  onManageIndexersPress = () => {
    this.setState({ isManageIndexersOpen: true });
  };

  onManageIndexersModalClose = () => {
    this.setState({ isManageIndexersOpen: false });
  };

  onSavePress = () => {
    if (this._saveCallback) {
      this._saveCallback();
    }
  };

  // Render
  //

  render() {
    const { isTestingAll, dispatchTestAllIndexers } = this.props;

    const { isSaving, hasPendingChanges, isManageIndexersOpen } = this.state;

    return (
      <PageContent title={translate('IndexerSettings')}>
        <SettingsToolbarConnector
          isSaving={isSaving}
          hasPendingChanges={hasPendingChanges}
          additionalButtons={
            <Fragment>
              <PageToolbarSeparator />

              <PageToolbarButton
                label={translate('TestAllIndexers')}
                iconName={icons.TEST}
                isSpinning={isTestingAll}
                onPress={dispatchTestAllIndexers}
              />

              <PageToolbarButton
                label={translate('ManageIndexers')}
                iconName={icons.MANAGE}
                onPress={this.onManageIndexersPress}
              />
            </Fragment>
          }
          onSavePress={this.onSavePress}
        />

        <PageContentBody>
          <IndexersConnector />

          <IndexerOptionsConnector
            onChildMounted={this.onChildMounted}
            onChildStateChange={this.onChildStateChange}
          />

          <ManageIndexersModal
            isOpen={isManageIndexersOpen}
            onModalClose={this.onManageIndexersModalClose}
          />
        </PageContentBody>
      </PageContent>
    );
  }
}

export default IndexerSettings;
