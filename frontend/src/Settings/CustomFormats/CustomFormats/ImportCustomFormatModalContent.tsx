import React, { Component } from 'react';
import { Error } from 'App/State/AppSectionState';
import Form from 'Components/Form/Form';
import FormGroup from 'Components/Form/FormGroup';
import FormInputGroup from 'Components/Form/FormInputGroup';
import FormLabel from 'Components/Form/FormLabel';
import Button from 'Components/Link/Button';
import SpinnerErrorButton from 'Components/Link/SpinnerErrorButton';
import LoadingIndicator from 'Components/Loading/LoadingIndicator';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import { inputTypes, sizes } from 'Helpers/Props';
import { InputChanged } from 'typings/inputs';
import translate from 'Utilities/String/translate';

const monoSpaceFontFamily =
  '"Ubuntu Mono", Menlo, Monaco, Consolas, "Courier New", monospace';

export interface ParseError {
  message: string;
  detailedMessage?: string;
}

interface ImportCustomFormatModalContentProps {
  isFetching: boolean;
  error?: Error | null;
  specificationsPopulated: boolean;
  onImportPress(json: string): ParseError | null;
  onContentHeightChange?(height: number): void;
  onModalClose(): void;
}

interface ImportCustomFormatModalContentState {
  json: string;
  isSpinning: boolean;
  parseError: ParseError | null;
}

class ImportCustomFormatModalContent extends Component<
  ImportCustomFormatModalContentProps,
  ImportCustomFormatModalContentState
> {
  _importTimeout: ReturnType<typeof setTimeout> | null;

  //
  // Lifecycle
  constructor(props: ImportCustomFormatModalContentProps, context: unknown) {
    super(props, context);

    this._importTimeout = null;

    this.state = {
      json: '',
      isSpinning: false,
      parseError: null,
    };
  }

  componentWillUnmount() {
    if (this._importTimeout) {
      clearTimeout(this._importTimeout);
    }
  }

  //
  // Control

  onChange = (event: InputChanged<string>) => {
    this.setState({ json: event.value });
  };

  onImportPress = () => {
    this.setState({ isSpinning: true });
    // this is a bodge as we need to register a isSpinning: true to get the spinner button to update
    this._importTimeout = setTimeout(this.doImport, 250);
  };

  doImport = () => {
    const parseError = this.props.onImportPress(this.state.json);
    this.setState({
      parseError,
      isSpinning: false,
    });

    if (!parseError) {
      this.props.onModalClose();
    }
  };

  //
  // Render

  render() {
    const { isFetching, error, specificationsPopulated, onModalClose } =
      this.props;

    const { json, isSpinning, parseError } = this.state;

    return (
      <ModalContent onModalClose={onModalClose}>
        <ModalHeader>{translate('ImportCustomFormat')}</ModalHeader>

        <ModalBody>
          <div>
            {isFetching && <LoadingIndicator />}

            {!isFetching && !!error && (
              <div>{translate('CustomFormatsLoadError')}</div>
            )}

            {!isFetching && !error && specificationsPopulated && (
              <Form>
                <FormGroup size={sizes.MEDIUM}>
                  <FormLabel>{translate('CustomFormatJson')}</FormLabel>
                  <FormInputGroup
                    key={0}
                    type={inputTypes.TEXT_AREA}
                    name="customFormatJson"
                    sx={{ fontFamily: monoSpaceFontFamily }}
                    value={json}
                    onChange={this.onChange}
                    placeholder={'{\n  "name": "Custom Format"\n}'}
                    errors={parseError ? [parseError] : []}
                  />
                </FormGroup>
              </Form>
            )}
          </div>
        </ModalBody>
        <ModalFooter>
          <Button onPress={onModalClose}>{translate('Cancel')}</Button>
          <SpinnerErrorButton
            onPress={this.onImportPress}
            isSpinning={isSpinning}
            error={parseError as unknown as Error | null}
          >
            {translate('Import')}
          </SpinnerErrorButton>
        </ModalFooter>
      </ModalContent>
    );
  }
}

export default ImportCustomFormatModalContent;
