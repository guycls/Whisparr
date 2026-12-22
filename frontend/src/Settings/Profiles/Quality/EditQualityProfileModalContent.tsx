import Box from '@mui/material/Box';
import { Theme } from '@mui/material/styles';
import React, { Component } from 'react';
import { Error } from 'App/State/AppSectionState';
import Form from 'Components/Form/Form';
import FormGroup from 'Components/Form/FormGroup';
import FormInputGroup from 'Components/Form/FormInputGroup';
import FormLabel from 'Components/Form/FormLabel';
import Button from 'Components/Link/Button';
import SpinnerErrorButton from 'Components/Link/SpinnerErrorButton';
import LoadingIndicator from 'Components/Loading/LoadingIndicator';
import Measure from 'Components/Measure';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import { inputTypes, kinds, sizes } from 'Helpers/Props';
import { AnyFunction, AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import translate from 'Utilities/String/translate';
import QualityProfileFormatItems from './QualityProfileFormatItems';
import QualityProfileItems from './QualityProfileItems';

const sxFormGroupsContainer = (theme: Theme) => ({
  display: 'flex',
  flexWrap: 'wrap',
  [`@media (max-width: ${theme.breakpoints.values.lg + 100}px)`]: {
    display: 'block',
  },
});

const sxFormGroupWrapper = {
  flex: '0 0 550px',
};

const sxFormatItemLarge = (theme: Theme) => ({
  flex: '0 0 550px',
  [`@media (max-width: ${theme.breakpoints.values.lg + 100}px)`]: {
    display: 'none',
  },
});

const sxDeleteButtonContainer = {
  mr: 'auto',
};

const sxFormatItemSmall = (theme: Theme) => ({
  display: 'none',
  [`@media (max-width: ${theme.breakpoints.values.lg + 100}px)`]: {
    display: 'block',
  },
});

const MODAL_BODY_PADDING = parseInt('30px');

function getCustomFormatRender(
  formatItems: AnyObject,
  otherProps: Pick<
    EditQualityProfileModalContentProps,
    'onQualityProfileFormatItemScoreChange'
  >
) {
  return (
    <QualityProfileFormatItems
      profileFormatItems={formatItems.value}
      errors={formatItems.errors}
      warnings={formatItems.warnings}
      {...otherProps}
    />
  );
}

interface EditQualityProfileModalContentProps
  extends Omit<
    PropsOf<typeof QualityProfileItems>,
    'editGroups' | 'editSizes' | 'qualityProfileItems' | 'errors' | 'warnings'
  > {
  editGroups: boolean;
  editSizes: boolean;
  isFetching: boolean;
  error?: Error | null;
  isSaving: boolean;
  saveError?: Error | null;
  qualities: AnyObject[];
  customFormats: AnyObject[];
  item: AnyObject;
  isInUse: boolean;
  onInputChange(change: InputChanged): void;
  onCutoffChange: AnyFunction;
  onSavePress(): void;
  onQualityProfileFormatItemScoreChange(formatId: number, value: unknown): void;
  onContentHeightChange(height: number): void;
  onModalClose(): void;
  onDeleteQualityProfilePress?(): void;
}

interface EditQualityProfileModalContentState {
  headerHeight: number;
  bodyHeight: number;
  footerHeight: number;
}

class EditQualityProfileModalContent extends Component<
  EditQualityProfileModalContentProps,
  EditQualityProfileModalContentState
> {
  //
  // Lifecycle

  constructor(props: EditQualityProfileModalContentProps, context: unknown) {
    super(props, context);

    this.state = {
      headerHeight: 0,
      bodyHeight: 0,
      footerHeight: 0,
    };
  }

  componentDidUpdate(
    _prevProps: EditQualityProfileModalContentProps,
    prevState: EditQualityProfileModalContentState
  ) {
    const { headerHeight, bodyHeight, footerHeight } = this.state;

    if (
      headerHeight > 0 &&
      bodyHeight > 0 &&
      footerHeight > 0 &&
      (headerHeight !== prevState.headerHeight ||
        bodyHeight !== prevState.bodyHeight ||
        footerHeight !== prevState.footerHeight)
    ) {
      const padding = MODAL_BODY_PADDING * 2;

      this.props.onContentHeightChange(
        headerHeight + bodyHeight + footerHeight + padding
      );
    }
  }

  //
  // Listeners

  onHeaderMeasure = ({ height }: { height: number }) => {
    if (height > this.state.headerHeight) {
      this.setState({ headerHeight: height });
    }
  };

  onBodyMeasure = ({ height }: { height: number }) => {
    if (height > this.state.bodyHeight) {
      this.setState({ bodyHeight: height });
    }
  };

  onFooterMeasure = ({ height }: { height: number }) => {
    if (height > this.state.footerHeight) {
      this.setState({ footerHeight: height });
    }
  };

  //
  // Render

  render() {
    const {
      editGroups,
      editSizes,
      isFetching,
      error,
      isSaving,
      saveError,
      qualities,
      customFormats,
      item,
      isInUse,
      onInputChange,
      onCutoffChange,
      onSavePress,
      onModalClose,
      onDeleteQualityProfilePress,
      ...otherProps
    } = this.props;

    const {
      id,
      name,
      upgradeAllowed,
      cutoff,
      minFormatScore,
      minUpgradeFormatScore,
      cutoffFormatScore,
      items,
      formatItems,
    } = item;

    return (
      <ModalContent onModalClose={onModalClose}>
        <Measure
          whitelist={['height']}
          includeMargin={false}
          onMeasure={this.onHeaderMeasure}
        >
          <ModalHeader>
            {id
              ? translate('EditQualityProfile')
              : translate('AddQualityProfile')}
          </ModalHeader>
        </Measure>

        <ModalBody>
          <Measure whitelist={['height']} onMeasure={this.onBodyMeasure}>
            <div>
              {isFetching && <LoadingIndicator />}

              {!isFetching && !!error && (
                <div>{translate('AddQualityProfileError')}</div>
              )}

              {!isFetching && !error && (
                <Form {...otherProps}>
                  <Box sx={sxFormGroupsContainer}>
                    <Box sx={sxFormGroupWrapper}>
                      <FormGroup size={sizes.EXTRA_SMALL}>
                        <FormLabel size={sizes.SMALL}>
                          {translate('Name')}
                        </FormLabel>

                        <FormInputGroup
                          type={inputTypes.TEXT}
                          name="name"
                          {...name}
                          onChange={onInputChange}
                        />
                      </FormGroup>

                      <FormGroup size={sizes.EXTRA_SMALL}>
                        <FormLabel size={sizes.SMALL}>
                          {translate('UpgradesAllowed')}
                        </FormLabel>

                        <FormInputGroup
                          type={inputTypes.CHECK}
                          name="upgradeAllowed"
                          {...upgradeAllowed}
                          helpText={translate('UpgradesAllowedHelpText')}
                          onChange={onInputChange}
                        />
                      </FormGroup>

                      {upgradeAllowed.value && (
                        <FormGroup size={sizes.EXTRA_SMALL}>
                          <FormLabel size={sizes.SMALL}>
                            {translate('UpgradeUntil')}
                          </FormLabel>

                          <FormInputGroup
                            type={inputTypes.SELECT}
                            name="cutoff"
                            {...cutoff}
                            values={qualities}
                            helpText={translate('UpgradeUntilHelpText')}
                            onChange={onCutoffChange}
                          />
                        </FormGroup>
                      )}

                      {formatItems.value.length > 0 && (
                        <FormGroup size={sizes.EXTRA_SMALL}>
                          <FormLabel size={sizes.SMALL}>
                            {translate('MinimumCustomFormatScore')}
                          </FormLabel>

                          <FormInputGroup
                            type={inputTypes.NUMBER}
                            name="minFormatScore"
                            {...minFormatScore}
                            helpText={translate(
                              'MinimumCustomFormatScoreHelpText'
                            )}
                            onChange={onInputChange}
                          />
                        </FormGroup>
                      )}

                      {upgradeAllowed.value && formatItems.value.length > 0 && (
                        <FormGroup size={sizes.EXTRA_SMALL}>
                          <FormLabel size={sizes.SMALL}>
                            {translate('UpgradeUntilCustomFormatScore')}
                          </FormLabel>

                          <FormInputGroup
                            type={inputTypes.NUMBER}
                            name="cutoffFormatScore"
                            {...cutoffFormatScore}
                            helpText={translate(
                              'UpgradeUntilCustomFormatScoreHelpText'
                            )}
                            onChange={onInputChange}
                          />
                        </FormGroup>
                      )}

                      {upgradeAllowed.value && formatItems.value.length > 0 ? (
                        <FormGroup size={sizes.EXTRA_SMALL}>
                          <FormLabel size={sizes.SMALL}>
                            {translate('MinimumCustomFormatScoreIncrement')}
                          </FormLabel>

                          <FormInputGroup
                            type={inputTypes.NUMBER}
                            name="minUpgradeFormatScore"
                            min={1}
                            {...minUpgradeFormatScore}
                            helpText={translate(
                              'MinimumCustomFormatScoreIncrementHelpText'
                            )}
                            onChange={onInputChange}
                          />
                        </FormGroup>
                      ) : null}

                      <Box sx={sxFormatItemLarge}>
                        {getCustomFormatRender(formatItems, otherProps)}
                      </Box>
                    </Box>

                    <Box sx={sxFormGroupWrapper}>
                      <QualityProfileItems
                        editGroups={editGroups}
                        editSizes={editSizes}
                        qualityProfileItems={items.value}
                        errors={items.errors}
                        warnings={items.warnings}
                        {...otherProps}
                      />
                    </Box>

                    <Box sx={sxFormatItemSmall}>
                      {getCustomFormatRender(formatItems, otherProps)}
                    </Box>
                  </Box>
                </Form>
              )}
            </div>
          </Measure>
        </ModalBody>

        <Measure
          whitelist={['height']}
          includeMargin={false}
          onMeasure={this.onFooterMeasure}
        >
          <ModalFooter>
            {id ? (
              <Box
                title={isInUse ? translate('QualityProfileInUse') : undefined}
                sx={sxDeleteButtonContainer}
              >
                <Button
                  kind={kinds.DANGER}
                  isDisabled={isInUse}
                  onPress={onDeleteQualityProfilePress}
                >
                  {translate('Delete')}
                </Button>
              </Box>
            ) : null}

            <Button onPress={onModalClose}>{translate('Cancel')}</Button>

            <SpinnerErrorButton
              isSpinning={isSaving}
              error={saveError}
              onPress={onSavePress}
            >
              {translate('Save')}
            </SpinnerErrorButton>
          </ModalFooter>
        </Measure>
      </ModalContent>
    );
  }
}

export default EditQualityProfileModalContent;
