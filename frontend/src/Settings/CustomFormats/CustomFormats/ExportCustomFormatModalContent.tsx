import Box from '@mui/material/Box';
import React, { Component } from 'react';
import { Error } from 'App/State/AppSectionState';
import Button from 'Components/Link/Button';
import ClipboardButton from 'Components/Link/ClipboardButton';
import LoadingIndicator from 'Components/Loading/LoadingIndicator';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import { kinds } from 'Helpers/Props';
import translate from 'Utilities/String/translate';

const sxButton = {
  position: 'relative',
};

interface ExportCustomFormatModalContentProps {
  isFetching: boolean;
  error?: Error | null;
  json: string;
  onContentHeightChange?(height: number): void;
  specificationsPopulated: boolean;
  onModalClose(): void;
}

class ExportCustomFormatModalContent extends Component<ExportCustomFormatModalContentProps> {
  //
  // Render

  render() {
    const { isFetching, error, json, specificationsPopulated, onModalClose } =
      this.props;

    return (
      <ModalContent onModalClose={onModalClose}>
        <ModalHeader>{translate('ExportCustomFormat')}</ModalHeader>

        <ModalBody>
          <div>
            {isFetching && <LoadingIndicator />}

            {!isFetching && !!error && (
              <div>{translate('CustomFormatsLoadError')}</div>
            )}

            {!isFetching && !error && specificationsPopulated && (
              <div>
                <pre>{json}</pre>
              </div>
            )}
          </div>
        </ModalBody>
        <ModalFooter>
          <Box sx={sxButton}>
            <ClipboardButton
              value={json}
              title={translate('CopyToClipboard')}
              kind={kinds.DEFAULT}
            />
          </Box>
          <Button onPress={onModalClose}>{translate('Close')}</Button>
        </ModalFooter>
      </ModalContent>
    );
  }
}

export default ExportCustomFormatModalContent;
