import React, { ComponentProps } from 'react';
import ErrorBoundaryError from 'Components/Error/ErrorBoundaryError';
import Button from 'Components/Link/Button';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import translate from 'Utilities/String/translate';

interface ModalErrorProps extends ComponentProps<typeof ErrorBoundaryError> {
  onModalClose(): void;
}

function ModalError(props: ModalErrorProps) {
  const { onModalClose, ...otherProps } = props;

  return (
    <ModalContent onModalClose={onModalClose}>
      <ModalHeader>{translate('Error')}</ModalHeader>

      <ModalBody>
        <ErrorBoundaryError
          messageSx={{
            m: 0,
            mb: '30px',
            fontWeight: 'normal',
            fontSize: 26,
          }}
          detailsSx={{
            m: 0,
            mt: '20px',
          }}
          {...otherProps}
          message={translate('ErrorLoadingItem')}
        />
      </ModalBody>

      <ModalFooter>
        <Button onPress={onModalClose}>{translate('Close')}</Button>
      </ModalFooter>
    </ModalContent>
  );
}

export default ModalError;
