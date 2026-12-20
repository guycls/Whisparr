import _ from 'lodash';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import { Error } from 'App/State/AppSectionState';
import AppState from 'App/State/AppState';
import {
  saveRemotePathMapping,
  setRemotePathMappingValue,
} from 'Store/Actions/settingsActions';
import selectSettings from 'Store/Selectors/selectSettings';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import EditRemotePathMappingModalContent from './EditRemotePathMappingModalContent';

const newRemotePathMapping: AnyObject = {
  host: '',
  remotePath: '',
  localPath: '',
};

const selectDownloadClientHosts = createSelector(
  (state: AppState) => state.settings.downloadClients.items,
  (downloadClients) => {
    const hosts = downloadClients.reduce(
      (acc: Record<string, string[]>, downloadClient) => {
        const name = downloadClient.name;
        const host = downloadClient.fields.find((field) => {
          return field.name === 'host';
        });

        if (host) {
          const group = (acc[host.value as string] =
            acc[host.value as string] || []);
          group.push(name);
        }

        return acc;
      },
      {}
    );

    return Object.keys(hosts).map((host) => {
      return {
        key: host,
        value: host,
        hint: `${hosts[host].join(', ')}`,
      };
    });
  }
);

function createRemotePathMappingSelector() {
  return createSelector(
    (_state: AppState, { id }: { id?: number }) => id,
    (state: AppState) => state.settings.remotePathMappings,
    selectDownloadClientHosts,
    (id, remotePathMappings, downloadClientHosts) => {
      const { isFetching, error, isSaving, saveError, pendingChanges, items } =
        remotePathMappings;

      const mapping = id ? _.find(items, { id }) : newRemotePathMapping;
      const settings = selectSettings(mapping, pendingChanges, saveError);

      return {
        id,
        isFetching,
        error,
        isSaving,
        saveError,
        item: settings.settings,
        ...settings,
        downloadClientHosts,
      };
    }
  );
}

function createMapStateToProps() {
  return createSelector(
    createRemotePathMappingSelector(),
    (remotePathMapping) => {
      return {
        ...remotePathMapping,
        item: remotePathMapping.item as PropsOf<
          typeof EditRemotePathMappingModalContent
        >['item'],
      };
    }
  );
}

const mapDispatchToProps = {
  dispatchSetRemotePathMappingValue: setRemotePathMappingValue,
  dispatchSaveRemotePathMapping: saveRemotePathMapping,
};

interface EditRemotePathMappingModalContentConnectorProps
  extends Omit<
    PropsOf<typeof EditRemotePathMappingModalContent>,
    'onSavePress' | 'onInputChange' | 'item'
  > {
  id?: number;
  isSaving: boolean;
  saveError?: Error | null;
  item: PropsOf<typeof EditRemotePathMappingModalContent>['item'];
  dispatchSetRemotePathMappingValue(payload: {
    name: string;
    value: unknown;
  }): void;
  dispatchSaveRemotePathMapping(payload: { id?: number }): void;
  onModalClose(): void;
}

class EditRemotePathMappingModalContentConnector extends Component<EditRemotePathMappingModalContentConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    if (!this.props.id) {
      Object.keys(newRemotePathMapping).forEach((name) => {
        this.props.dispatchSetRemotePathMappingValue({
          name,
          value: newRemotePathMapping[name],
        });
      });
    }
  }

  componentDidUpdate(
    prevProps: EditRemotePathMappingModalContentConnectorProps
  ) {
    if (prevProps.isSaving && !this.props.isSaving && !this.props.saveError) {
      this.props.onModalClose();
    }
  }

  //
  // Listeners

  onInputChange = ({ name, value }: InputChanged) => {
    this.props.dispatchSetRemotePathMappingValue({ name, value });
  };

  onSavePress = () => {
    this.props.dispatchSaveRemotePathMapping({ id: this.props.id });
  };

  //
  // Render

  render() {
    return (
      <EditRemotePathMappingModalContent
        {...this.props}
        onSavePress={this.onSavePress}
        onInputChange={this.onInputChange}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(EditRemotePathMappingModalContentConnector);
