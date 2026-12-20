import MuiIconButton from '@mui/material/IconButton';
import React, { ReactNode } from 'react';
import Icon from 'Components/Icon';
import { icons } from 'Helpers/Props';
import translate from 'Utilities/String/translate';

interface ModalContentProps {
  className?: string;
  children?: ReactNode;
  showCloseButton: boolean;
  onModalClose(): void;
}

function ModalContent(props: ModalContentProps) {
  const { children, showCloseButton, onModalClose } = props;

  return (
    <>
      {showCloseButton && (
        <MuiIconButton
          aria-label={translate('Close')}
          onClick={onModalClose}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            zIndex: 1,
          }}
        >
          <Icon name={icons.CLOSE} size={18} title={translate('Close')} />
        </MuiIconButton>
      )}

      {children}
    </>
  );
}

ModalContent.defaultProps = {
  showCloseButton: true,
};

export default ModalContent;
