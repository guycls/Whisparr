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
import AddIndexerItem from './AddIndexerItem';

interface AddIndexerModalContentProps {
  isSchemaFetching: boolean;
  isSchemaPopulated: boolean;
  schemaError?: Error | null;
  usenetIndexers: AnyObject[];
  torrentIndexers: AnyObject[];
  onIndexerSelect: AnyFunction;
  onModalClose(): void;
}

class AddIndexerModalContent extends Component<AddIndexerModalContentProps> {
  //
  // Render

  render() {
    const {
      isSchemaFetching,
      isSchemaPopulated,
      schemaError,
      usenetIndexers,
      torrentIndexers,
      onIndexerSelect,
      onModalClose,
    } = this.props;

    return (
      <ModalContent onModalClose={onModalClose}>
        <ModalHeader>{translate('AddIndexer')}</ModalHeader>

        <ModalBody>
          {isSchemaFetching && <LoadingIndicator />}

          {!isSchemaFetching && !!schemaError && (
            <div>{translate('AddIndexerError')}</div>
          )}

          {isSchemaPopulated && !schemaError && (
            <div>
              <Alert kind={kinds.INFO}>
                <div>{translate('SupportedIndexers')}</div>
                <div>{translate('SupportedIndexersMoreInfo')}</div>
              </Alert>

              <FieldSet legend={translate('Usenet')}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                  }}
                >
                  {usenetIndexers.map((indexer) => {
                    return (
                      <AddIndexerItem
                        key={indexer.implementation}
                        implementation={indexer.implementation}
                        {...(indexer as Omit<
                          PropsOf<typeof AddIndexerItem>,
                          'implementation'
                        >)}
                        onIndexerSelect={onIndexerSelect}
                      />
                    );
                  })}
                </Box>
              </FieldSet>

              <FieldSet legend={translate('Torrents')}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                  }}
                >
                  {torrentIndexers.map((indexer) => {
                    return (
                      <AddIndexerItem
                        key={indexer.implementation}
                        implementation={indexer.implementation}
                        {...(indexer as Omit<
                          PropsOf<typeof AddIndexerItem>,
                          'implementation'
                        >)}
                        onIndexerSelect={onIndexerSelect}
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

export default AddIndexerModalContent;
