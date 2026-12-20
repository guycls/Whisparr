import Box from '@mui/material/Box';
import _ from 'lodash';
import React, { Component, ComponentProps, ReactNode } from 'react';
import { Error } from 'App/State/AppSectionState';
import Icon from 'Components/Icon';
import SpinnerButton from 'Components/Link/SpinnerButton';
import { icons, kinds } from 'Helpers/Props';
import { IconName } from 'Helpers/Props/icons';
import { Kind } from 'Helpers/Props/kinds';

function getTestResult(error?: Error | null) {
  if (!error) {
    return {
      wasSuccessful: true,
      hasWarning: false,
      hasError: false,
    };
  }

  if (error.status !== 400) {
    return {
      wasSuccessful: false,
      hasWarning: false,
      hasError: true,
    };
  }

  const failures = error.responseJSON as unknown as { isWarning?: boolean }[];

  const hasWarning = _.some(failures, { isWarning: true });
  const hasError = _.some(failures, (failure) => !failure.isWarning);

  return {
    wasSuccessful: false,
    hasWarning,
    hasError,
  };
}

interface SpinnerErrorButtonProps extends ComponentProps<typeof SpinnerButton> {
  kind?: Kind;
  isSpinning: boolean;
  error?: Error | null;
  children: ReactNode;
}

interface SpinnerErrorButtonState {
  wasSuccessful: boolean;
  hasWarning: boolean;
  hasError: boolean;
}

class SpinnerErrorButton extends Component<
  SpinnerErrorButtonProps,
  SpinnerErrorButtonState
> {
  _testResultTimeout: ReturnType<typeof setTimeout> | null;

  //
  // Lifecycle

  constructor(props: SpinnerErrorButtonProps, context: unknown) {
    super(props, context);

    this._testResultTimeout = null;

    this.state = {
      wasSuccessful: false,
      hasWarning: false,
      hasError: false,
    };
  }

  componentDidUpdate(prevProps: SpinnerErrorButtonProps) {
    const { isSpinning, error } = this.props;

    if (prevProps.isSpinning && !isSpinning) {
      const testResult = getTestResult(error);

      this.setState(testResult, () => {
        const { wasSuccessful, hasWarning, hasError } = testResult;

        if (wasSuccessful || hasWarning || hasError) {
          this._testResultTimeout = setTimeout(this.resetState, 3000);
        }
      });
    }
  }

  componentWillUnmount() {
    if (this._testResultTimeout) {
      clearTimeout(this._testResultTimeout);
    }
  }

  //
  // Control

  resetState = () => {
    this.setState({
      wasSuccessful: false,
      hasWarning: false,
      hasError: false,
    });
  };

  //
  // Render

  render() {
    const { kind, isSpinning, error, children, ...otherProps } = this.props;

    const { wasSuccessful, hasWarning, hasError } = this.state;

    const showIcon = wasSuccessful || hasWarning || hasError;

    let iconName: IconName = icons.CHECK;
    let iconKind: Kind = kind === kinds.PRIMARY ? kinds.DEFAULT : kinds.SUCCESS;

    if (hasWarning) {
      iconName = icons.WARNING;
      iconKind = kinds.WARNING;
    }

    if (hasError) {
      iconName = icons.DANGER;
      iconKind = kinds.DANGER;
    }

    return (
      <SpinnerButton kind={kind} isSpinning={isSpinning} {...otherProps}>
        <Box
          component="span"
          sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}
        >
          {showIcon && <Icon name={iconName} kind={iconKind} />}

          <span>{children}</span>
        </Box>
      </SpinnerButton>
    );
  }
}

export default SpinnerErrorButton;
