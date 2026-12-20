import React, { Component, Fragment } from 'react';
import PageContent from 'Components/Page/PageContent';
import PageContentBody from 'Components/Page/PageContentBody';
import PageToolbarButton from 'Components/Page/Toolbar/PageToolbarButton';
import PageToolbarSeparator from 'Components/Page/Toolbar/PageToolbarSeparator';
import { icons } from 'Helpers/Props';
import SettingsToolbarConnector from 'Settings/SettingsToolbarConnector';
import { AnyObject } from 'typings/dynamic';
import translate from 'Utilities/String/translate';
import ImportListsExclusions from './ImportListExclusions/ImportListExclusions';
import ImportListsConnector from './ImportLists/ImportListsConnector';
import ManageImportListsModal from './ImportLists/Manage/ManageImportListsModal';

interface ImportListSettingsProps {
  isTestingAll: boolean;
  dispatchTestAllImportLists(payload?: AnyObject): void;
}

interface ImportListSettingsState {
  isManageImportListsOpen: boolean;
}

class ImportListSettings extends Component<
  ImportListSettingsProps,
  ImportListSettingsState
> {
  //
  // Lifecycle

  constructor(props: ImportListSettingsProps, context: unknown) {
    super(props, context);

    this.state = {
      isManageImportListsOpen: false,
    };
  }

  //
  // Listeners

  onManageImportListsPress = () => {
    this.setState({ isManageImportListsOpen: true });
  };

  onManageImportListsModalClose = () => {
    this.setState({ isManageImportListsOpen: false });
  };

  //
  // Render

  render() {
    const { isTestingAll, dispatchTestAllImportLists } = this.props;

    const { isManageImportListsOpen } = this.state;

    return (
      <PageContent title={translate('ImportListSettings')}>
        <SettingsToolbarConnector
          showSave={false}
          additionalButtons={
            <Fragment>
              <PageToolbarSeparator />

              <PageToolbarButton
                label={translate('TestAllLists')}
                iconName={icons.TEST}
                isSpinning={isTestingAll}
                onPress={dispatchTestAllImportLists}
              />

              <PageToolbarButton
                label={translate('ManageLists')}
                iconName={icons.MANAGE}
                onPress={this.onManageImportListsPress}
              />
            </Fragment>
          }
        />

        <PageContentBody>
          <ImportListsConnector />

          <ImportListsExclusions />

          <ManageImportListsModal
            isOpen={isManageImportListsOpen}
            onModalClose={this.onManageImportListsModalClose}
          />
        </PageContentBody>
      </PageContent>
    );
  }
}

export default ImportListSettings;
