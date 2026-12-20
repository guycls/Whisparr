import Box from '@mui/material/Box';
import React, { Component } from 'react';
import { Error } from 'App/State/AppSectionState';
import Alert from 'Components/Alert';
import FieldSet from 'Components/FieldSet';
import Button from 'Components/Link/Button';
import LoadingIndicator from 'Components/Loading/LoadingIndicator';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import { kinds } from 'Helpers/Props';
import { AnyFunction, AnyObject } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import translate from 'Utilities/String/translate';
import AddDownloadClientItem from './AddDownloadClientItem';

const sxDownloadClients = {
  display: 'flex',
  justifyContent: 'center',
  flexWrap: 'wrap',
};

interface AddDownloadClientModalContentProps {
  isSchemaFetching: boolean;
  isSchemaPopulated: boolean;
  schemaError?: Error | null;
  usenetDownloadClients: AnyObject[];
  torrentDownloadClients: AnyObject[];
  onDownloadClientSelect: AnyFunction;
  onModalClose(): void;
}

class AddDownloadClientModalContent extends Component<AddDownloadClientModalContentProps> {
  //
  // Render

  render() {
    const {
      isSchemaFetching,
      isSchemaPopulated,
      schemaError,
      usenetDownloadClients,
      torrentDownloadClients,
      onDownloadClientSelect,
      onModalClose,
    } = this.props;

    return (
      <ModalContent onModalClose={onModalClose}>
        <ModalHeader>{translate('AddDownloadClient')}</ModalHeader>

        <ModalBody>
          {isSchemaFetching && <LoadingIndicator />}

          {!isSchemaFetching && !!schemaError && (
            <div>{translate('AddDownloadClientError')}</div>
          )}

          {isSchemaPopulated && !schemaError && (
            <div>
              <Alert kind={kinds.INFO}>
                <div>{translate('SupportedDownloadClients')}</div>
                <div>{translate('SupportedDownloadClientsMoreInfo')}</div>
              </Alert>

              <FieldSet legend={translate('Usenet')}>
                <Box sx={sxDownloadClients}>
                  {usenetDownloadClients.map((downloadClient) => {
                    return (
                      <AddDownloadClientItem
                        key={downloadClient.implementation}
                        implementation={downloadClient.implementation}
                        {...(downloadClient as Omit<
                          PropsOf<typeof AddDownloadClientItem>,
                          'implementation'
                        >)}
                        onDownloadClientSelect={onDownloadClientSelect}
                      />
                    );
                  })}
                </Box>
              </FieldSet>

              <FieldSet legend={translate('Torrents')}>
                <Box sx={sxDownloadClients}>
                  {torrentDownloadClients.map((downloadClient) => {
                    return (
                      <AddDownloadClientItem
                        key={downloadClient.implementation}
                        implementation={downloadClient.implementation}
                        {...(downloadClient as Omit<
                          PropsOf<typeof AddDownloadClientItem>,
                          'implementation'
                        >)}
                        onDownloadClientSelect={onDownloadClientSelect}
                      />
                    );
                  })}
                </Box>
              </FieldSet>
            </div>
          )}
        </ModalBody>
        <ModalFooter>
          <Button onPress={onModalClose}>{translate('Close')}</Button>
        </ModalFooter>
      </ModalContent>
    );
  }
}

export default AddDownloadClientModalContent;
