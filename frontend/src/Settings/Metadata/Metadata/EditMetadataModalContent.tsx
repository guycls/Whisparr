import React from 'react';
import { Error } from 'App/State/AppSectionState';
import Form from 'Components/Form/Form';
import FormGroup from 'Components/Form/FormGroup';
import FormInputGroup from 'Components/Form/FormInputGroup';
import FormLabel from 'Components/Form/FormLabel';
import ProviderFieldFormGroup from 'Components/Form/ProviderFieldFormGroup';
import Button from 'Components/Link/Button';
import SpinnerErrorButton from 'Components/Link/SpinnerErrorButton';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import { inputTypes } from 'Helpers/Props';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import translate from 'Utilities/String/translate';

interface EditMetadataModalContentProps {
  advancedSettings: boolean;
  isSaving: boolean;
  saveError?: Error | null;
  item: AnyObject;
  onInputChange(change: InputChanged): void;
  onFieldChange(change: InputChanged): void;
  onModalClose(): void;
  onSavePress(): void;
  onDeleteMetadataPress?(): void;
}

function EditMetadataModalContent(props: EditMetadataModalContentProps) {
  const {
    advancedSettings,
    isSaving,
    saveError,
    item,
    onInputChange,
    onFieldChange,
    onModalClose,
    onSavePress,
    ...otherProps
  } = props;

  const { name, enable, fields } = item;

  return (
    <ModalContent onModalClose={onModalClose}>
      <ModalHeader>
        {translate('EditMetadata', { metadataType: name.value })}
      </ModalHeader>

      <ModalBody>
        <Form {...otherProps}>
          <FormGroup>
            <FormLabel>{translate('Enable')}</FormLabel>

            <FormInputGroup
              type={inputTypes.CHECK}
              name="enable"
              helpText={translate('EnableMetadataHelpText')}
              {...enable}
              onChange={onInputChange}
            />
          </FormGroup>

          {fields.map((field: AnyObject) => {
            return (
              <ProviderFieldFormGroup
                key={field.name}
                advancedSettings={advancedSettings}
                provider="metadata"
                {...(field as PropsOf<typeof ProviderFieldFormGroup>)}
                isDisabled={!enable.value}
                onChange={onFieldChange}
              />
            );
          })}
        </Form>
      </ModalBody>

      <ModalFooter>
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

export default EditMetadataModalContent;
