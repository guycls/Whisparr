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
import titleCase from 'Utilities/String/titleCase';
import translate from 'Utilities/String/translate';
import AddImportListItem from './AddImportListItem';

const sxLists = {
  display: 'flex',
  justifyContent: 'center',
  flexWrap: 'wrap',
};

interface AddImportListModalContentProps {
  isSchemaFetching: boolean;
  isSchemaPopulated: boolean;
  schemaError?: Error | null;
  listGroups: AnyObject;
  onImportListSelect: AnyFunction;
  onModalClose(): void;
}

class AddImportListModalContent extends Component<AddImportListModalContentProps> {
  //
  // Render

  render() {
    const {
      isSchemaFetching,
      isSchemaPopulated,
      schemaError,
      listGroups,
      onImportListSelect,
      onModalClose,
    } = this.props;

    return (
      <ModalContent onModalClose={onModalClose}>
        <ModalHeader>{translate('AddImportList')}</ModalHeader>

        <ModalBody>
          {isSchemaFetching ? <LoadingIndicator /> : null}

          {!isSchemaFetching && !!schemaError ? (
            <div>{translate('AddListError')}</div>
          ) : null}

          {isSchemaPopulated && !schemaError ? (
            <div>
              <Alert kind={kinds.INFO}>
                <div>{translate('SupportedLists')}</div>
                <div>{translate('SupportedListsMoreInfo')}</div>
              </Alert>
              {Object.keys(listGroups).map((key) => {
                return (
                  <FieldSet
                    key={key}
                    legend={translate('TypeOfList', {
                      typeOfList: titleCase(key),
                    })}
                  >
                    <Box sx={sxLists}>
                      {listGroups[key].map((list: AnyObject) => {
                        return (
                          <AddImportListItem
                            key={list.implementation}
                            implementation={list.implementation}
                            {...(list as Omit<
                              PropsOf<typeof AddImportListItem>,
                              'implementation'
                            >)}
                            onImportListSelect={onImportListSelect}
                          />
                        );
                      })}
                    </Box>
                  </FieldSet>
                );
              })}
            </div>
          ) : null}
        </ModalBody>
        <ModalFooter>
          <Button onPress={onModalClose}>{translate('Close')}</Button>
        </ModalFooter>
      </ModalContent>
    );
  }
}

export default AddImportListModalContent;
