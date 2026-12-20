import Box from '@mui/material/Box';
import React from 'react';
import { Error } from 'App/State/AppSectionState';
import Form from 'Components/Form/Form';
import FormGroup from 'Components/Form/FormGroup';
import FormInputGroup from 'Components/Form/FormInputGroup';
import FormLabel from 'Components/Form/FormLabel';
import Button from 'Components/Link/Button';
import SpinnerErrorButton from 'Components/Link/SpinnerErrorButton';
import LoadingIndicator from 'Components/Loading/LoadingIndicator';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import { inputTypes, kinds } from 'Helpers/Props';
import { SettingShape } from 'Helpers/Props/Shapes/SettingShape';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import translate from 'Utilities/String/translate';

const sxBody = {
  flex: '1 1 430px',
};

const sxDeleteButton = {
  mr: 'auto',
};

interface EditRemotePathMappingModalContentProps {
  id?: number;
  isFetching: boolean;
  error?: Error | null;
  isSaving: boolean;
  saveError?: Error | null;
  item: RemotePathMappingShape;
  downloadClientHosts: AnyObject[];
  onInputChange(change: InputChanged): void;
  onSavePress(): void;
  onModalClose(): void;
  onDeleteRemotePathMappingPress?(): void;
}

function EditRemotePathMappingModalContent(
  props: EditRemotePathMappingModalContentProps
) {
  const {
    id,
    isFetching,
    error,
    isSaving,
    saveError,
    item,
    downloadClientHosts,
    onInputChange,
    onSavePress,
    onModalClose,
    onDeleteRemotePathMappingPress,
    ...otherProps
  } = props;

  const { host, remotePath, localPath } = item;

  return (
    <ModalContent onModalClose={onModalClose}>
      <ModalHeader>
        {id
          ? translate('EditRemotePathMapping')
          : translate('AddRemotePathMapping')}
      </ModalHeader>

      <Box sx={sxBody}>
        <ModalBody>
          {isFetching && <LoadingIndicator />}

          {!isFetching && !!error && (
            <div>{translate('AddRemotePathMappingError')}</div>
          )}

          {!isFetching && !error && (
            <Form {...otherProps}>
              <FormGroup>
                <FormLabel>{translate('Host')}</FormLabel>

                <FormInputGroup
                  type={inputTypes.SELECT}
                  name="host"
                  helpText={translate('RemotePathMappingHostHelpText')}
                  {...host}
                  values={downloadClientHosts}
                  onChange={onInputChange}
                />
              </FormGroup>

              <FormGroup>
                <FormLabel>{translate('RemotePath')}</FormLabel>

                <FormInputGroup
                  type={inputTypes.TEXT}
                  name="remotePath"
                  helpText={translate('RemotePathMappingRemotePathHelpText')}
                  {...remotePath}
                  onChange={onInputChange}
                />
              </FormGroup>

              <FormGroup>
                <FormLabel>{translate('LocalPath')}</FormLabel>

                <FormInputGroup
                  type={inputTypes.PATH}
                  name="localPath"
                  helpText={translate('RemotePathMappingLocalPathHelpText')}
                  {...localPath}
                  onChange={onInputChange}
                />
              </FormGroup>
            </Form>
          )}
        </ModalBody>
      </Box>

      <ModalFooter>
        {id && (
          <Box sx={sxDeleteButton}>
            <Button
              kind={kinds.DANGER}
              onPress={onDeleteRemotePathMappingPress}
            >
              {translate('Delete')}
            </Button>
          </Box>
        )}

        <Button onPress={onModalClose}>{translate('Cancel')}</Button>

        <SpinnerErrorButton
          isSpinning={isSaving}
          error={saveError}
          onPress={onSavePress}
        >
          {translate('Save')}
        </SpinnerErrorButton>
      </ModalFooter>
    </ModalContent>
  );
}

interface RemotePathMappingShape {
  host: SettingShape<string>;
  remotePath: SettingShape<string>;
  localPath: SettingShape<string>;
}

export default EditRemotePathMappingModalContent;
