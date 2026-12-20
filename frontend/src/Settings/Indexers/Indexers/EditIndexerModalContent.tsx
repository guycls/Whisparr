import Box from '@mui/material/Box';
import React from 'react';
import { Error } from 'App/State/AppSectionState';
import Form from 'Components/Form/Form';
import FormGroup from 'Components/Form/FormGroup';
import FormInputGroup from 'Components/Form/FormInputGroup';
import FormLabel from 'Components/Form/FormLabel';
import ProviderFieldFormGroup from 'Components/Form/ProviderFieldFormGroup';
import Button from 'Components/Link/Button';
import SpinnerErrorButton from 'Components/Link/SpinnerErrorButton';
import LoadingIndicator from 'Components/Loading/LoadingIndicator';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import { inputTypes, kinds } from 'Helpers/Props';
import AdvancedSettingsButton from 'Settings/AdvancedSettingsButton';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import translate from 'Utilities/String/translate';

interface EditIndexerModalContentProps {
  advancedSettings: boolean;
  isFetching: boolean;
  error?: Error | null;
  isSaving: boolean;
  isTesting: boolean;
  saveError?: Error | null;
  item: AnyObject;
  onInputChange(change: InputChanged): void;
  onFieldChange(change: InputChanged): void;
  onModalClose(): void;
  onSavePress(): void;
  onTestPress(): void;
  onAdvancedSettingsPress(): void;
  onDeleteIndexerPress?(): void;
}

function EditIndexerModalContent(props: EditIndexerModalContentProps) {
  const {
    advancedSettings,
    isFetching,
    error,
    isSaving,
    isTesting,
    saveError,
    item,
    onInputChange,
    onFieldChange,
    onModalClose,
    onSavePress,
    onTestPress,
    onDeleteIndexerPress,
    onAdvancedSettingsPress,
    ...otherProps
  } = props;

  const {
    id,
    implementationName,
    name,
    enableRss,
    enableAutomaticSearch,
    enableInteractiveSearch,
    supportsRss,
    supportsSearch,
    tags,
    fields,
    priority,
    seasonSearchMaximumSingleEpisodeAge,
    protocol,
    downloadClientId,
  } = item;

  return (
    <ModalContent onModalClose={onModalClose}>
      <ModalHeader>
        {id
          ? translate('EditIndexerImplementation', { implementationName })
          : translate('AddIndexerImplementation', { implementationName })}
      </ModalHeader>

      <ModalBody>
        {isFetching && <LoadingIndicator />}

        {!isFetching && !!error && <div>{translate('AddIndexerError')}</div>}

        {!isFetching && !error && (
          <Form {...otherProps}>
            <FormGroup>
              <FormLabel>{translate('Name')}</FormLabel>

              <FormInputGroup
                type={inputTypes.TEXT}
                name="name"
                {...name}
                onChange={onInputChange}
              />
            </FormGroup>

            <FormGroup>
              <FormLabel>{translate('EnableRss')}</FormLabel>

              <FormInputGroup
                type={inputTypes.CHECK}
                name="enableRss"
                helpText={
                  supportsRss.value ? translate('EnableRssHelpText') : undefined
                }
                helpTextWarning={
                  supportsRss.value
                    ? undefined
                    : translate('RssIsNotSupportedWithThisIndexer')
                }
                isDisabled={!supportsRss.value}
                {...enableRss}
                onChange={onInputChange}
              />
            </FormGroup>

            <FormGroup>
              <FormLabel>{translate('EnableAutomaticSearch')}</FormLabel>

              <FormInputGroup
                type={inputTypes.CHECK}
                name="enableAutomaticSearch"
                helpText={
                  supportsSearch.value
                    ? translate('EnableAutomaticSearchHelpText')
                    : undefined
                }
                helpTextWarning={
                  supportsSearch.value
                    ? undefined
                    : translate('SearchIsNotSupportedWithThisIndexer')
                }
                isDisabled={!supportsSearch.value}
                {...enableAutomaticSearch}
                onChange={onInputChange}
              />
            </FormGroup>

            <FormGroup>
              <FormLabel>{translate('EnableInteractiveSearch')}</FormLabel>

              <FormInputGroup
                type={inputTypes.CHECK}
                name="enableInteractiveSearch"
                helpText={
                  supportsSearch.value
                    ? translate('EnableInteractiveSearchHelpText')
                    : undefined
                }
                helpTextWarning={
                  supportsSearch.value
                    ? undefined
                    : translate('SearchIsNotSupportedWithThisIndexer')
                }
                isDisabled={!supportsSearch.value}
                {...enableInteractiveSearch}
                onChange={onInputChange}
              />
            </FormGroup>

            {fields.map((field: AnyObject) => {
              return (
                <ProviderFieldFormGroup
                  key={field.name}
                  advancedSettings={advancedSettings}
                  provider="indexer"
                  providerData={item}
                  {...(field as PropsOf<typeof ProviderFieldFormGroup>)}
                  onChange={onFieldChange}
                />
              );
            })}

            <FormGroup advancedSettings={advancedSettings} isAdvanced={true}>
              <FormLabel>{translate('IndexerPriority')}</FormLabel>

              <FormInputGroup
                type={inputTypes.NUMBER}
                name="priority"
                helpText={translate('IndexerPriorityHelpText')}
                min={1}
                max={50}
                {...priority}
                onChange={onInputChange}
              />
            </FormGroup>

            <FormGroup advancedSettings={advancedSettings} isAdvanced={true}>
              <FormLabel>{translate('MaximumSingleEpisodeAge')}</FormLabel>

              <FormInputGroup
                type={inputTypes.NUMBER}
                name="seasonSearchMaximumSingleEpisodeAge"
                helpText={translate('MaximumSingleEpisodeAgeHelpText')}
                min={0}
                unit="days"
                {...seasonSearchMaximumSingleEpisodeAge}
                onChange={onInputChange}
              />
            </FormGroup>

            <FormGroup advancedSettings={advancedSettings} isAdvanced={true}>
              <FormLabel>{translate('DownloadClient')}</FormLabel>

              <FormInputGroup
                type={inputTypes.DOWNLOAD_CLIENT_SELECT}
                name="downloadClientId"
                helpText={translate('IndexerDownloadClientHelpText')}
                {...downloadClientId}
                includeAny={true}
                protocol={protocol.value}
                onChange={onInputChange}
              />
            </FormGroup>

            <FormGroup>
              <FormLabel>{translate('Tags')}</FormLabel>

              <FormInputGroup
                type={inputTypes.TAG}
                name="tags"
                helpText={translate('IndexerTagHelpText')}
                {...tags}
                onChange={onInputChange}
              />
            </FormGroup>
          </Form>
        )}
      </ModalBody>
      <ModalFooter>
        {id && (
          <Box sx={{ mr: 'auto' }}>
            <Button kind={kinds.DANGER} onPress={onDeleteIndexerPress}>
              {translate('Delete')}
            </Button>
          </Box>
        )}

        <AdvancedSettingsButton
          advancedSettings={advancedSettings}
          onAdvancedSettingsPress={onAdvancedSettingsPress}
          showLabel={false}
        />

        <SpinnerErrorButton
          isSpinning={isTesting}
          error={saveError}
          onPress={onTestPress}
        >
          {translate('Test')}
        </SpinnerErrorButton>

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

export default EditIndexerModalContent;
