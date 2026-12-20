import Box from '@mui/material/Box';
import { Theme } from '@mui/material/styles';
import React, { Component } from 'react';
import { Error } from 'App/State/AppSectionState';
import Alert from 'Components/Alert';
import Card from 'Components/Card';
import FieldSet from 'Components/FieldSet';
import Form from 'Components/Form/Form';
import FormGroup from 'Components/Form/FormGroup';
import FormInputGroup from 'Components/Form/FormInputGroup';
import FormLabel from 'Components/Form/FormLabel';
import Icon from 'Components/Icon';
import Button from 'Components/Link/Button';
import SpinnerErrorButton from 'Components/Link/SpinnerErrorButton';
import LoadingIndicator from 'Components/Loading/LoadingIndicator';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import { icons, inputTypes, kinds } from 'Helpers/Props';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import translate from 'Utilities/String/translate';
import ImportCustomFormatModal from './ImportCustomFormatModal';
import AddSpecificationModal from './Specifications/AddSpecificationModal';
import EditSpecificationModalConnector from './Specifications/EditSpecificationModalConnector';
import Specification from './Specifications/Specification';

const sxDeleteButton = {
  mr: 'auto',
};

const sxRightButtons = {
  justifyContent: 'flex-end',
  mr: 'auto',
};

const sxAddSpecification = (theme: Theme) => ({
  width: 300,
  m: theme.spacing(1.25),
});

const sxAddSpecificationContent = (theme: Theme) => ({
  p: theme.spacing(1.25),
  bgcolor: theme.palette.action.hover,
  color: theme.palette.text.secondary,
  textAlign: 'center',
  fontSize: 45,
});

const sxCenter = (theme: Theme) => ({
  display: 'inline-block',
  pt: theme.spacing(0.625),
  px: theme.spacing(2.5),
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: 1,
  bgcolor: theme.palette.background.paper,
});

const sxCustomFormats = {
  display: 'flex',
  flexWrap: 'wrap',
};

interface EditCustomFormatModalContentProps {
  isFetching: boolean;
  error?: Error | null;
  isSaving: boolean;
  saveError?: Error | null;
  item: AnyObject;
  specificationsPopulated: boolean;
  specifications: AnyObject[];
  onInputChange(change: InputChanged): void;
  onSavePress(): void;
  onContentHeightChange(height: number): void;
  onModalClose(): void;
  onDeleteCustomFormatPress?(): void;
  onCloneSpecificationPress(id: number): void;
  onConfirmDeleteSpecification(id: number): void;
}

interface EditCustomFormatModalContentState {
  isAddSpecificationModalOpen: boolean;
  isEditSpecificationModalOpen: boolean;
  isImportCustomFormatModalOpen: boolean;
}

class EditCustomFormatModalContent extends Component<
  EditCustomFormatModalContentProps,
  EditCustomFormatModalContentState
> {
  //
  // Lifecycle

  constructor(props: EditCustomFormatModalContentProps, context: unknown) {
    super(props, context);

    this.state = {
      isAddSpecificationModalOpen: false,
      isEditSpecificationModalOpen: false,
      isImportCustomFormatModalOpen: false,
    };
  }

  //
  // Listeners

  onAddSpecificationPress = () => {
    this.setState({ isAddSpecificationModalOpen: true });
  };

  onAddSpecificationModalClose = ({ specificationSelected = false } = {}) => {
    this.setState({
      isAddSpecificationModalOpen: false,
      isEditSpecificationModalOpen: specificationSelected,
    });
  };

  onEditSpecificationModalClose = () => {
    this.setState({ isEditSpecificationModalOpen: false });
  };

  onImportPress = () => {
    this.setState({ isImportCustomFormatModalOpen: true });
  };

  onImportCustomFormatModalClose = () => {
    this.setState({ isImportCustomFormatModalOpen: false });
  };

  //
  // Render

  render() {
    const {
      isFetching,
      error,
      isSaving,
      saveError,
      item,
      specificationsPopulated,
      specifications,
      onInputChange,
      onSavePress,
      onModalClose,
      onDeleteCustomFormatPress,
      onCloneSpecificationPress,
      onConfirmDeleteSpecification,
      ...otherProps
    } = this.props;

    const {
      isAddSpecificationModalOpen,
      isEditSpecificationModalOpen,
      isImportCustomFormatModalOpen,
    } = this.state;

    const { id, name, includeCustomFormatWhenRenaming } = item;

    return (
      <ModalContent onModalClose={onModalClose}>
        <ModalHeader>
          {id ? translate('EditCustomFormat') : translate('AddCustomFormat')}
        </ModalHeader>

        <ModalBody>
          <div>
            {isFetching && <LoadingIndicator />}

            {!isFetching && !!error && (
              <div>{translate('AddCustomFormatError')}</div>
            )}

            {!isFetching && !error && specificationsPopulated && (
              <div>
                <Form {...otherProps}>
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
                    <FormLabel>
                      {translate('IncludeCustomFormatWhenRenaming')}
                    </FormLabel>

                    <FormInputGroup
                      type={inputTypes.CHECK}
                      name="includeCustomFormatWhenRenaming"
                      helpText={translate(
                        'IncludeCustomFormatWhenRenamingHelpText'
                      )}
                      {...includeCustomFormatWhenRenaming}
                      onChange={onInputChange}
                    />
                  </FormGroup>
                </Form>

                <FieldSet legend={translate('Conditions')}>
                  <Alert kind={kinds.INFO}>
                    <div>{translate('CustomFormatsSettingsTriggerInfo')}</div>
                  </Alert>
                  <Box sx={sxCustomFormats}>
                    {specifications.map((tag) => {
                      return (
                        <Specification
                          key={tag.id}
                          {...(tag as PropsOf<typeof Specification>)}
                          onCloneSpecificationPress={onCloneSpecificationPress}
                          onConfirmDeleteSpecification={
                            onConfirmDeleteSpecification
                          }
                        />
                      );
                    })}

                    <Box sx={sxAddSpecification}>
                      <Card onPress={this.onAddSpecificationPress}>
                        <Box sx={sxAddSpecificationContent}>
                          <Box sx={sxCenter}>
                            <Icon name={icons.ADD} size={45} />
                          </Box>
                        </Box>
                      </Card>
                    </Box>
                  </Box>
                </FieldSet>

                <AddSpecificationModal
                  isOpen={isAddSpecificationModalOpen}
                  onModalClose={this.onAddSpecificationModalClose}
                />

                <EditSpecificationModalConnector
                  isOpen={isEditSpecificationModalOpen}
                  onModalClose={this.onEditSpecificationModalClose}
                />

                <ImportCustomFormatModal
                  isOpen={isImportCustomFormatModalOpen}
                  onModalClose={this.onImportCustomFormatModalClose}
                />
              </div>
            )}
          </div>
        </ModalBody>
        <ModalFooter>
          <Box sx={sxRightButtons}>
            {id && (
              <Box sx={sxDeleteButton}>
                <Button kind={kinds.DANGER} onPress={onDeleteCustomFormatPress}>
                  {translate('Delete')}
                </Button>
              </Box>
            )}

            <Box sx={sxDeleteButton}>
              <Button onPress={this.onImportPress}>
                {translate('Import')}
              </Button>
            </Box>
          </Box>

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

export default EditCustomFormatModalContent;
