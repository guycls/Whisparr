import Box from '@mui/material/Box';
import { Theme } from '@mui/material/styles';
import React from 'react';
import { Error } from 'App/State/AppSectionState';
import Alert from 'Components/Alert';
import Form from 'Components/Form/Form';
import FormGroup from 'Components/Form/FormGroup';
import FormInputGroup from 'Components/Form/FormInputGroup';
import FormLabel from 'Components/Form/FormLabel';
import ProviderFieldFormGroup from 'Components/Form/ProviderFieldFormGroup';
import Button from 'Components/Link/Button';
import SpinnerErrorButton from 'Components/Link/SpinnerErrorButton';
import LoadingIndicator from 'Components/Loading/LoadingIndicator';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import { inputTypes, kinds } from 'Helpers/Props';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import translate from 'Utilities/String/translate';
import NotificationEventItems from './NotificationEventItems';

const sxDeleteButton = {
  mr: 'auto',
};

const sxMessage = (theme: Theme) => ({
  mb: theme.spacing(3.75),
});

interface EditNotificationModalContentProps {
  advancedSettings: boolean;
  isFetching: boolean;
  error?: Error | null;
  isSaving: boolean;
  isTesting: boolean;
  saveError?: Error | null;
  item: AnyObject;
  onInputChange(change: InputChanged): void;
  onFieldChange(change: InputChanged): void;
  onModalClose(): void;
  onSavePress(): void;
  onTestPress(): void;
  onDeleteNotificationPress?(): void;
}

function EditNotificationModalContent(
  props: EditNotificationModalContentProps
) {
  const {
    advancedSettings,
    isFetching,
    error,
    isSaving,
    isTesting,
    saveError,
    item,
    onInputChange,
    onFieldChange,
    onModalClose,
    onSavePress,
    onTestPress,
    onDeleteNotificationPress,
    ...otherProps
  } = props;

  const { id, implementationName, name, tags, fields, message } = item;

  return (
    <ModalContent onModalClose={onModalClose}>
      <ModalHeader>
        {id
          ? translate('EditConnectionImplementation', { implementationName })
          : translate('AddConnectionImplementation', { implementationName })}
      </ModalHeader>

      <ModalBody>
        {isFetching && <LoadingIndicator />}

        {!isFetching && !!error && (
          <div>{translate('AddNotificationError')}</div>
        )}

        {!isFetching && !error && (
          <Form {...otherProps}>
            {!!message && (
              <Box sx={sxMessage}>
                <Alert kind={message.value.type}>{message.value.message}</Alert>
              </Box>
            )}

            <FormGroup>
              <FormLabel>{translate('Name')}</FormLabel>

              <FormInputGroup
                type={inputTypes.TEXT}
                name="name"
                {...name}
                onChange={onInputChange}
              />
            </FormGroup>

            <NotificationEventItems item={item} onInputChange={onInputChange} />

            <FormGroup>
              <FormLabel>{translate('Tags')}</FormLabel>

              <FormInputGroup
                type={inputTypes.TAG}
                name="tags"
                helpText={translate('NotificationsTagsHelpText')}
                {...tags}
                onChange={onInputChange}
              />
            </FormGroup>

            {fields.map((field: AnyObject) => {
              return (
                <ProviderFieldFormGroup
                  key={field.name}
                  advancedSettings={advancedSettings}
                  provider="notification"
                  providerData={item}
                  section="settings.notifications"
                  {...(field as PropsOf<typeof ProviderFieldFormGroup>)}
                  onChange={onFieldChange}
                />
              );
            })}
          </Form>
        )}
      </ModalBody>
      <ModalFooter>
        {id && (
          <Box sx={sxDeleteButton}>
            <Button kind={kinds.DANGER} onPress={onDeleteNotificationPress}>
              {translate('Delete')}
            </Button>
          </Box>
        )}

        <SpinnerErrorButton
          isSpinning={isTesting}
          error={saveError}
          onPress={onTestPress}
        >
          {translate('Test')}
        </SpinnerErrorButton>

        <Button onPress={onModalClose}>{translate('Cancel')}</Button>

        <SpinnerErrorButton
          isSpinning={isSaving}
          error={saveError}
          onPress={onSavePress}
        >
          {translate('Save')}
        </SpinnerErrorButton>
      </ModalFooter>
    </ModalContent>
  );
}

export default EditNotificationModalContent;
