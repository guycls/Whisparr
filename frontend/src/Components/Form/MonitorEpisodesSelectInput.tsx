import React from 'react';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import monitorOptions from 'Utilities/Series/monitorOptions';
import translate from 'Utilities/String/translate';
import EnhancedSelectInput from './EnhancedSelectInput';

interface MonitorEpisodesSelectInputProps
  extends Omit<PropsOf<typeof EnhancedSelectInput>, 'values'> {
  includeNoChange: boolean;
  includeMixed: boolean;
  onChange(change: InputChanged): void;
}

function MonitorEpisodesSelectInput(props: MonitorEpisodesSelectInputProps) {
  const { includeNoChange, includeMixed, ...otherProps } = props;

  const values: AnyObject[] = [...monitorOptions];

  if (includeNoChange) {
    values.unshift({
      key: 'noChange',
      get value() {
        return translate('NoChange');
      },
      isDisabled: true,
    });
  }

  if (includeMixed) {
    values.unshift({
      key: 'mixed',
      get value() {
        return `(${translate('Mixed')})`;
      },
      isDisabled: true,
    });
  }

  return <EnhancedSelectInput values={values} {...otherProps} />;
}

MonitorEpisodesSelectInput.defaultProps = {
  includeNoChange: false,
  includeMixed: false,
};

export default MonitorEpisodesSelectInput;
