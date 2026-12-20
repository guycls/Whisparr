import React, { SyntheticEvent } from 'react';
import { Error } from 'App/State/AppSectionState';
import SpinnerErrorButton from 'Components/Link/SpinnerErrorButton';
import { kinds } from 'Helpers/Props';

interface OAuthInputProps {
  label: string;
  authorizing: boolean;
  error?: Error | null;
  onPress(event: SyntheticEvent): void;
}

function OAuthInput(props: OAuthInputProps) {
  const { label, authorizing, error, onPress } = props;

  return (
    <div>
      <SpinnerErrorButton
        kind={kinds.PRIMARY}
        isSpinning={authorizing}
        error={error}
        onPress={onPress}
      >
        {label}
      </SpinnerErrorButton>
    </div>
  );
}

OAuthInput.defaultProps = {
  label: 'Start OAuth',
};

export default OAuthInput;
