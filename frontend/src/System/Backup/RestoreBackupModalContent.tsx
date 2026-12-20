import Box from '@mui/material/Box';
import React, { Component } from 'react';
import { Error } from 'App/State/AppSectionState';
import TextInput from 'Components/Form/TextInput';
import Icon, { IconProps } from 'Components/Icon';
import Button from 'Components/Link/Button';
import SpinnerButton from 'Components/Link/SpinnerButton';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import { icons, kinds } from 'Helpers/Props';
import { Kind } from 'Helpers/Props/kinds';
import { InputChanged } from 'typings/inputs';
import translate from 'Utilities/String/translate';

function getErrorMessage(error: Error) {
  if (!error || !error.responseJSON || !error.responseJSON.message) {
    return translate('ErrorRestoringBackup');
  }

  return error.responseJSON.message;
}

interface StepIconProps extends IconProps {
  kinds?: Kind;
}

function getStepIconProps(
  isExecuting: boolean,
  hasExecuted: boolean,
  error?: Error | null
): StepIconProps {
  if (isExecuting) {
    return {
      name: icons.SPINNER,
      isSpinning: true,
    };
  }

  if (hasExecuted) {
    return {
      name: icons.CHECK,
      kind: kinds.SUCCESS,
    };
  }

  if (error) {
    return {
      name: icons.FATAL,
      kinds: kinds.DANGER,
      title: getErrorMessage(error),
    };
  }

  return {
    name: icons.PENDING,
  };
}

interface RestoreBackupModalContentProps {
  id?: number;
  name?: string;
  path?: string;
  isRestoring: boolean;
  restoreError?: Error | null;
  isRestarting: boolean;
  dispatchRestart(): void;
  onRestorePress(payload: { id?: number; file: File | null }): void;
  onModalClose(): void;
}

interface RestoreBackupModalContentState {
  file: File | null;
  path: string;
  isRestored: boolean;
  isRestarted: boolean;
  isReloading: boolean;
}

class RestoreBackupModalContent extends Component<
  RestoreBackupModalContentProps,
  RestoreBackupModalContentState
> {
  //
  // Lifecycle

  constructor(props: RestoreBackupModalContentProps, context: unknown) {
    super(props, context);

    this.state = {
      file: null,
      path: '',
      isRestored: false,
      isRestarted: false,
      isReloading: false,
    };
  }

  componentDidUpdate(prevProps: RestoreBackupModalContentProps) {
    const { isRestoring, restoreError, isRestarting, dispatchRestart } =
      this.props;

    if (prevProps.isRestoring && !isRestoring && !restoreError) {
      this.setState({ isRestored: true }, () => {
        dispatchRestart();
      });
    }

    if (prevProps.isRestarting && !isRestarting) {
      this.setState(
        {
          isRestarted: true,
          isReloading: true,
        },
        () => {
          location.reload();
        }
      );
    }
  }

  //
  // Listeners

  onPathChange = ({ value, files }: InputChanged<string>) => {
    this.setState({
      file: (files as FileList)[0],
      path: value,
    });
  };

  onRestorePress = () => {
    const { id, onRestorePress } = this.props;

    onRestorePress({
      id,
      file: this.state.file,
    });
  };

  //
  // Render

  render() {
    const { id, name, isRestoring, restoreError, isRestarting, onModalClose } =
      this.props;

    const { path, isRestored, isRestarted, isReloading } = this.state;

    const isRestoreDisabled =
      (!id && !path) || isRestoring || isRestarting || isReloading;

    return (
      <ModalContent onModalClose={onModalClose}>
        <ModalHeader>Restore Backup</ModalHeader>

        <ModalBody>
          {!!id &&
            translate('WouldYouLikeToRestoreBackup', {
              name,
            })}

          {!id && (
            <TextInput
              type="file"
              name="path"
              value={path}
              onChange={this.onPathChange}
            />
          )}

          <Box sx={{ mt: '20px' }}>
            <Box sx={{ display: 'flex', fontSize: 16, lineHeight: '20px' }}>
              <Box sx={{ mr: '8px' }}>
                <Icon
                  size={20}
                  {...getStepIconProps(isRestoring, isRestored, restoreError)}
                />
              </Box>

              <div>{translate('Restore')}</div>
            </Box>

            <Box sx={{ display: 'flex', fontSize: 16, lineHeight: '20px' }}>
              <Box sx={{ mr: '8px' }}>
                <Icon
                  size={20}
                  {...getStepIconProps(isRestarting, isRestarted)}
                />
              </Box>

              <div>{translate('Restart')}</div>
            </Box>

            <Box sx={{ display: 'flex', fontSize: 16, lineHeight: '20px' }}>
              <Box sx={{ mr: '8px' }}>
                <Icon size={20} {...getStepIconProps(isReloading, false)} />
              </Box>

              <div>{translate('Reload')}</div>
            </Box>
          </Box>
        </ModalBody>

        <ModalFooter>
          <Box sx={{ flexGrow: 1, color: '#777' }}>
            {translate('RestartReloadNote')}
          </Box>

          <Button onPress={onModalClose}>{translate('Cancel')}</Button>

          <SpinnerButton
            kind={kinds.WARNING}
            isDisabled={isRestoreDisabled}
            isSpinning={isRestoring}
            onPress={this.onRestorePress}
          >
            {translate('Restore')}
          </SpinnerButton>
        </ModalFooter>
      </ModalContent>
    );
  }
}

export default RestoreBackupModalContent;
