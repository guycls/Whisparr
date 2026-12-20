import Box from '@mui/material/Box';
import React, { Component } from 'react';
import { Error } from 'App/State/AppSectionState';
import Button from 'Components/Link/Button';
import LoadingIndicator from 'Components/Loading/LoadingIndicator';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import { AnyFunction, AnyObject } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import translate from 'Utilities/String/translate';
import AddNotificationItem from './AddNotificationItem';

const sxNotifications = {
  display: 'flex',
  justifyContent: 'center',
  flexWrap: 'wrap',
};

interface AddNotificationModalContentProps {
  isSchemaFetching: boolean;
  isSchemaPopulated: boolean;
  schemaError?: Error | null;
  schema: AnyObject[];
  onNotificationSelect: AnyFunction;
  onModalClose(): void;
}

class AddNotificationModalContent extends Component<AddNotificationModalContentProps> {
  //
  // Render

  render() {
    const {
      isSchemaFetching,
      isSchemaPopulated,
      schemaError,
      schema,
      onNotificationSelect,
      onModalClose,
    } = this.props;

    return (
      <ModalContent onModalClose={onModalClose}>
        <ModalHeader>{translate('AddConnection')}</ModalHeader>

        <ModalBody>
          {isSchemaFetching && <LoadingIndicator />}

          {!isSchemaFetching && !!schemaError && (
            <div>{translate('AddNotificationError')}</div>
          )}

          {isSchemaPopulated && !schemaError && (
            <div>
              <Box sx={sxNotifications}>
                {schema.map((notification) => {
                  return (
                    <AddNotificationItem
                      key={notification.implementation}
                      implementation={notification.implementation}
                      {...(notification as Omit<
                        PropsOf<typeof AddNotificationItem>,
                        'implementation'
                      >)}
                      onNotificationSelect={onNotificationSelect}
                    />
                  );
                })}
              </Box>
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

export default AddNotificationModalContent;
