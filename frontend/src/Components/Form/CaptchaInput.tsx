import Box from '@mui/material/Box';
import React from 'react';
import ReCAPTCHA from 'react-google-recaptcha';
import Icon from 'Components/Icon';
import { icons } from 'Helpers/Props';
import { AnyFunction } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import FormInputButton from './FormInputButton';
import TextInput from './TextInput';

interface CaptchaInputProps {
  className?: string;
  name: string;
  value: string;
  hasError?: boolean;
  hasWarning?: boolean;
  refreshing: boolean;
  siteKey?: string | null;
  secretToken?: string | null;
  onChange(change: InputChanged): void;
  onRefreshPress(): void;
  onCaptchaChange: AnyFunction;
}

function CaptchaInput(props: CaptchaInputProps) {
  const {
    name,
    value,
    refreshing,
    siteKey,
    secretToken,
    onChange,
    onRefreshPress,
    onCaptchaChange,
  } = props;

  return (
    <div>
      <Box sx={{ display: 'flex' }}>
        <TextInput name={name} value={value} onChange={onChange} />

        <FormInputButton onPress={onRefreshPress}>
          <Icon name={icons.REFRESH} isSpinning={refreshing} />
        </FormInputButton>
      </Box>

      {!!siteKey && !!secretToken && (
        <Box sx={{ mt: '10px' }}>
          <ReCAPTCHA
            sitekey={siteKey}
            stoken={secretToken}
            onChange={onCaptchaChange}
          />
        </Box>
      )}
    </div>
  );
}

CaptchaInput.defaultProps = {
  value: '',
};

export default CaptchaInput;
