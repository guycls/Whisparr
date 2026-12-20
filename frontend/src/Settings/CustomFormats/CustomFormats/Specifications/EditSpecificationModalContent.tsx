import Box from '@mui/material/Box';
import React from 'react';
import Alert from 'Components/Alert';
import Form from 'Components/Form/Form';
import FormGroup from 'Components/Form/FormGroup';
import FormInputGroup from 'Components/Form/FormInputGroup';
import FormLabel from 'Components/Form/FormLabel';
import ProviderFieldFormGroup from 'Components/Form/ProviderFieldFormGroup';
import Button from 'Components/Link/Button';
import SpinnerErrorButton from 'Components/Link/SpinnerErrorButton';
import InlineMarkdown from 'Components/Markdown/InlineMarkdown';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import { inputTypes, kinds } from 'Helpers/Props';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import translate from 'Utilities/String/translate';

const sxDeleteButton = {
  mr: 'auto',
};

interface EditSpecificationModalContentProps {
  advancedSettings: boolean;
  item: AnyObject;
  onInputChange(change: InputChanged): void;
  onFieldChange(change: InputChanged): void;
  onCancelPress(): void;
  onSavePress(): void;
  onDeleteSpecificationPress?(): void;
}

function EditSpecificationModalContent(
  props: EditSpecificationModalContentProps
) {
  const {
    advancedSettings,
    item,
    onInputChange,
    onFieldChange,
    onCancelPress,
    onSavePress,
    onDeleteSpecificationPress,
    ...otherProps
  } = props;

  const { id, implementationName, name, negate, required, fields } = item;

  return (
    <ModalContent onModalClose={onCancelPress}>
      <ModalHeader>
        {id
          ? translate('EditConditionImplementation', { implementationName })
          : translate('AddConditionImplementation', { implementationName })}
      </ModalHeader>

      <ModalBody>
        <Form {...otherProps}>
          {fields &&
            fields.some(
              (x: AnyObject) => x.label === translate('RegularExpression')
            ) && (
              <Alert kind={kinds.INFO}>
                <div>
                  <InlineMarkdown
                    data={translate('ConditionUsingRegularExpressions')}
                  />
                </div>
                <div>
                  <InlineMarkdown
                    data={translate('RegularExpressionsTutorialLink')}
                  />
                </div>
                <div>
                  <InlineMarkdown
                    data={translate('RegularExpressionsCanBeTested')}
                  />
                </div>
              </Alert>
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

          {fields &&
            fields.map((field: AnyObject) => {
              return (
                <ProviderFieldFormGroup
                  key={field.name}
                  advancedSettings={advancedSettings}
                  provider="specifications"
                  providerData={item}
                  {...(field as PropsOf<typeof ProviderFieldFormGroup>)}
                  onChange={onFieldChange}
                />
              );
            })}

          <FormGroup>
            <FormLabel>{translate('Negate')}</FormLabel>

            <FormInputGroup
              type={inputTypes.CHECK}
              name="negate"
              {...negate}
              helpText={translate('NegateHelpText', { implementationName })}
              onChange={onInputChange}
            />
          </FormGroup>

          <FormGroup>
            <FormLabel>{translate('Required')}</FormLabel>

            <FormInputGroup
              type={inputTypes.CHECK}
              name="required"
              {...required}
              helpText={translate('RequiredHelpText', { implementationName })}
              onChange={onInputChange}
            />
          </FormGroup>
        </Form>
      </ModalBody>
      <ModalFooter>
        {id && (
          <Box sx={sxDeleteButton}>
            <Button kind={kinds.DANGER} onPress={onDeleteSpecificationPress}>
              {translate('Delete')}
            </Button>
          </Box>
        )}

        <Button onPress={onCancelPress}>{translate('Cancel')}</Button>

        <SpinnerErrorButton isSpinning={false} onPress={onSavePress}>
          {translate('Save')}
        </SpinnerErrorButton>
      </ModalFooter>
    </ModalContent>
  );
}

export default EditSpecificationModalContent;
