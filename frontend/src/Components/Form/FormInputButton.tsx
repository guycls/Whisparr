import React, { ReactNode, SyntheticEvent } from 'react';
import Button from 'Components/Link/Button';
import { LinkProps } from 'Components/Link/Link';
import SpinnerButton from 'Components/Link/SpinnerButton';
import { kinds } from 'Helpers/Props';
import { Kind } from 'Helpers/Props/kinds';
import { AnyFunction } from 'typings/dynamic';

interface FormInputButtonProps extends Omit<LinkProps, 'onClick'> {
  className?: string;
  isLastButton: boolean;
  canSpin: boolean;
  children?: ReactNode;
  id?: string;
  kind?: Kind;
  isSpinning?: boolean;
  spinnerIcon?: object;
  onClick?: AnyFunction;
  onPress?(event: SyntheticEvent): void;
}

function FormInputButton(props: FormInputButtonProps) {
  const { canSpin, ...otherProps } = props;

  if (canSpin) {
    return <SpinnerButton kind={kinds.PRIMARY} {...otherProps} />;
  }

  return <Button kind={kinds.PRIMARY} {...otherProps} />;
}

FormInputButton.defaultProps = {
  isLastButton: true,
  canSpin: false,
};

export default FormInputButton;
