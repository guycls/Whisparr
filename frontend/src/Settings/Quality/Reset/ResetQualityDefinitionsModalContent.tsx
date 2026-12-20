import Box from '@mui/material/Box';
import { Theme } from '@mui/material/styles';
import React, { Component } from 'react';
import FormGroup from 'Components/Form/FormGroup';
import FormInputGroup from 'Components/Form/FormInputGroup';
import FormLabel from 'Components/Form/FormLabel';
import Button from 'Components/Link/Button';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import { inputTypes, kinds } from 'Helpers/Props';
import { InputChanged } from 'typings/inputs';
import translate from 'Utilities/String/translate';

const sxMessageContainer = (theme: Theme) => ({
  mb: theme.spacing(2.5),
});

interface ResetQualityDefinitionsModalContentProps {
  onResetQualityDefinitions(resetDefinitionTitles: unknown): void;
  isResettingQualityDefinitions: boolean;
  onModalClose(): void;
}

interface ResetQualityDefinitionsModalContentState {
  resetDefinitionTitles: boolean;
}

class ResetQualityDefinitionsModalContent extends Component<
  ResetQualityDefinitionsModalContentProps,
  ResetQualityDefinitionsModalContentState
> {
  //
  // Lifecycle

  constructor(
    props: ResetQualityDefinitionsModalContentProps,
    context: unknown
  ) {
    super(props, context);

    this.state = {
      resetDefinitionTitles: false,
    };
  }

  //
  // Listeners

  onResetDefinitionTitlesChange = ({ value }: InputChanged) => {
    this.setState({ resetDefinitionTitles: value });
  };

  onResetQualityDefinitionsConfirmed = () => {
    const resetDefinitionTitles = this.state.resetDefinitionTitles;

    this.setState({ resetDefinitionTitles: false });
    this.props.onResetQualityDefinitions(resetDefinitionTitles);
  };

  //
  // Render

  render() {
    const { onModalClose, isResettingQualityDefinitions } = this.props;

    const resetDefinitionTitles = this.state.resetDefinitionTitles;

    return (
      <ModalContent onModalClose={onModalClose}>
        <ModalHeader>{translate('ResetQualityDefinitions')}</ModalHeader>

        <ModalBody>
          <Box sx={sxMessageContainer}>
            {translate('ResetQualityDefinitionsMessageText')}
          </Box>

          <FormGroup>
            <FormLabel>{translate('ResetTitles')}</FormLabel>

            <FormInputGroup
              type={inputTypes.CHECK}
              name="resetDefinitionTitles"
              value={resetDefinitionTitles}
              helpText={translate('ResetDefinitionTitlesHelpText')}
              onChange={this.onResetDefinitionTitlesChange}
            />
          </FormGroup>
        </ModalBody>

        <ModalFooter>
          <Button onPress={onModalClose}>{translate('Cancel')}</Button>

          <Button
            kind={kinds.DANGER}
            onPress={this.onResetQualityDefinitionsConfirmed}
            isDisabled={isResettingQualityDefinitions}
          >
            {translate('Reset')}
          </Button>
        </ModalFooter>
      </ModalContent>
    );
  }
}

export default ResetQualityDefinitionsModalContent;
