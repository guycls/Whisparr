import React, { ComponentProps } from 'react';
import { icons } from 'Helpers/Props';
import { IconName } from 'Helpers/Props/icons';
import IconButton from './IconButton';

interface SpinnerIconButtonProps
  extends Omit<ComponentProps<typeof IconButton>, 'size'> {
  size?: number;
  name: IconName;
  spinningName: IconName;
  isDisabled: boolean;
  isSpinning: boolean;
}

function SpinnerIconButton(props: SpinnerIconButtonProps) {
  const { name, spinningName, isDisabled, isSpinning, ...otherProps } = props;

  return (
    <IconButton
      name={isSpinning ? spinningName || name : name}
      isDisabled={isDisabled || isSpinning}
      isSpinning={isSpinning}
      {...otherProps}
    />
  );
}

SpinnerIconButton.defaultProps = {
  spinningName: icons.SPINNER,
  isDisabled: false,
  isSpinning: false,
};

export default SpinnerIconButton;
