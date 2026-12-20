import Box from '@mui/material/Box';
import { Theme } from '@mui/material/styles';
import React, { Component } from 'react';
import { Error } from 'App/State/AppSectionState';
import Alert from 'Components/Alert';
import FieldSet from 'Components/FieldSet';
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
import { inputTypes, kinds, sizes } from 'Helpers/Props';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import translate from 'Utilities/String/translate';

const sxDeleteButton = {
  mr: 'auto',
};

const sxMessage = (theme: Theme) => ({
  mb: theme.spacing(3.75),
});

interface EditDownloadClientModalContentProps {
  advancedSettings: boolean;
  isFetching: boolean;
  error?: Error | null;
  isSaving: boolean;
  saveError?: Error | null;
  isTesting: boolean;
  item: AnyObject;
  onInputChange(change: InputChanged): void;
  onFieldChange(change: InputChanged): void;
  onModalClose(): void;
  onSavePress(): void;
  onTestPress(): void;
  onDeleteDownloadClientPress?(): void;
}

class EditDownloadClientModalContent extends Component<EditDownloadClientModalContentProps> {
  //
  // Render

  render() {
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
      onDeleteDownloadClientPress,
      ...otherProps
    } = this.props;

    const {
      id,
      implementationName,
      name,
      enable,
      protocol,
      priority,
      removeCompletedDownloads,
      removeFailedDownloads,
      fields,
      tags,
      message,
    } = item;

    return (
      <ModalContent onModalClose={onModalClose}>
        <ModalHeader>
          {id
            ? translate('EditDownloadClientImplementation', {
                implementationName,
              })
            : translate('AddDownloadClientImplementation', {
                implementationName,
              })}
        </ModalHeader>

        <ModalBody>
          {isFetching && <LoadingIndicator />}

          {!isFetching && !!error && (
            <div>{translate('AddDownloadClientError')}</div>
          )}

          {!isFetching && !error && (
            <Form {...otherProps}>
              {!!message && (
                <Box sx={sxMessage}>
                  <Alert kind={message.value.type}>
                    {message.value.message}
                  </Alert>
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

              <FormGroup>
                <FormLabel>{translate('Enable')}</FormLabel>

                <FormInputGroup
                  type={inputTypes.CHECK}
                  name="enable"
                  {...enable}
                  onChange={onInputChange}
                />
              </FormGroup>

              {fields.map((field: AnyObject) => {
                return (
                  <ProviderFieldFormGroup
                    key={field.name}
                    advancedSettings={advancedSettings}
                    provider="downloadClient"
                    providerData={item}
                    {...(field as PropsOf<typeof ProviderFieldFormGroup>)}
                    onChange={onFieldChange}
                  />
                );
              })}

              <FormGroup advancedSettings={advancedSettings} isAdvanced={true}>
                <FormLabel>{translate('ClientPriority')}</FormLabel>

                <FormInputGroup
                  type={inputTypes.NUMBER}
                  name="priority"
                  helpText={translate('PriorityHelpText')}
                  min={1}
                  max={50}
                  {...priority}
                  onChange={onInputChange}
                />
              </FormGroup>

              <FormGroup>
                <FormLabel>{translate('Tags')}</FormLabel>

                <FormInputGroup
                  type={inputTypes.TAG}
                  name="tags"
                  helpText={translate('DownloadClientTagHelpText')}
                  {...tags}
                  onChange={onInputChange}
                />
              </FormGroup>

              <FieldSet
                size={sizes.SMALL}
                legend={translate('CompletedDownloadHandling')}
              >
                <FormGroup>
                  <FormLabel>{translate('RemoveCompleted')}</FormLabel>

                  <FormInputGroup
                    type={inputTypes.CHECK}
                    name="removeCompletedDownloads"
                    helpText={translate('RemoveCompletedDownloadsHelpText')}
                    {...removeCompletedDownloads}
                    onChange={onInputChange}
                  />
                </FormGroup>

                {protocol.value !== 'torrent' && (
                  <FormGroup>
                    <FormLabel>{translate('RemoveFailed')}</FormLabel>

                    <FormInputGroup
                      type={inputTypes.CHECK}
                      name="removeFailedDownloads"
                      helpText={translate('RemoveFailedDownloadsHelpText')}
                      {...removeFailedDownloads}
                      onChange={onInputChange}
                    />
                  </FormGroup>
                )}
              </FieldSet>
            </Form>
          )}
        </ModalBody>
        <ModalFooter>
          {id && (
            <Box sx={sxDeleteButton}>
              <Button kind={kinds.DANGER} onPress={onDeleteDownloadClientPress}>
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
}

export default EditDownloadClientModalContent;
