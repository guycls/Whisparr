import React from 'react';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import monitorNewItemsOptions from 'Utilities/Series/monitorNewItemsOptions';
import EnhancedSelectInput from './EnhancedSelectInput';

interface MonitorNewItemsSelectInputProps
  extends Omit<PropsOf<typeof EnhancedSelectInput>, 'values'> {
  includeNoChange: boolean;
  includeMixed: boolean;
  onChange(change: InputChanged): void;
}

function MonitorNewItemsSelectInput(props: MonitorNewItemsSelectInputProps) {
  const { includeNoChange, includeMixed, ...otherProps } = props;

  const values: AnyObject[] = [...monitorNewItemsOptions];

  if (includeNoChange) {
    values.unshift({
      key: 'noChange',
      value: 'No Change',
      isDisabled: true,
    });
  }

  if (includeMixed) {
    values.unshift({
      key: 'mixed',
      value: '(Mixed)',
      isDisabled: true,
    });
  }

  return <EnhancedSelectInput values={values} {...otherProps} />;
}

MonitorNewItemsSelectInput.defaultProps = {
  includeNoChange: false,
  includeMixed: false,
};

export default MonitorNewItemsSelectInput;
