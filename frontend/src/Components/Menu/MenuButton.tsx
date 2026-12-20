import Button, { ButtonProps } from '@mui/material/Button';
import React, { ReactNode, SyntheticEvent } from 'react';

export interface MenuButtonProps extends Omit<ButtonProps, 'onClick'> {
  className?: string;
  children: ReactNode;
  isDisabled: boolean;
  onPress?(event: SyntheticEvent): void;
}

function MenuButton(props: MenuButtonProps) {
  const { className, children, isDisabled, onPress, ...otherProps } = props;

  return (
    <Button
      className={className}
      color="inherit"
      disabled={isDisabled}
      onClick={onPress}
      {...otherProps}
    >
      {children}
    </Button>
  );
}

MenuButton.defaultProps = {
  isDisabled: false,
};

export default MenuButton;
