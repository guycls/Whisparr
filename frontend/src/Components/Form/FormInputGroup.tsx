import Box from '@mui/material/Box';
import { SxProps, Theme } from '@mui/material/styles';
import React, { ElementType, FocusEvent, ReactElement, ReactNode } from 'react';
import Link from 'Components/Link/Link';
import { inputTypes } from 'Helpers/Props';
import { Kind } from 'Helpers/Props/kinds';
import { AnyFunction, AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import translate from 'Utilities/String/translate';
import AutoCompleteInput from './AutoCompleteInput';
import CaptchaInputConnector from './CaptchaInputConnector';
import CheckInput from './CheckInput';
import DeviceInputConnector from './DeviceInputConnector';
import DownloadClientSelectInputConnector from './DownloadClientSelectInputConnector';
import EnhancedSelectInput from './EnhancedSelectInput';
import EnhancedSelectInputConnector from './EnhancedSelectInputConnector';
import FormInputHelpText from './FormInputHelpText';
import IndexerFlagsSelectInput from './IndexerFlagsSelectInput';
import IndexerSelectInputConnector from './IndexerSelectInputConnector';
import KeyValueListInput from './KeyValueListInput';
import MonitorEpisodesSelectInput from './MonitorEpisodesSelectInput';
import MonitorNewItemsSelectInput from './MonitorNewItemsSelectInput';
import NumberInput from './NumberInput';
import OAuthInputConnector from './OAuthInputConnector';
import PasswordInput from './PasswordInput';
import PathInputConnector from './PathInputConnector';
import QualityProfileSelectInputConnector from './QualityProfileSelectInputConnector';
import RootFolderSelectInputConnector from './RootFolderSelectInputConnector';
import SeriesTypeSelectInput from './SeriesTypeSelectInput';
import TagInputConnector from './TagInputConnector';
import TagSelectInputConnector from './TagSelectInputConnector';
import TextArea from './TextArea';
import TextInput from './TextInput';
import TextTagInputConnector from './TextTagInputConnector';
import UMaskInput from './UMaskInput';

function getComponent(type: string) {
  switch (type) {
    case inputTypes.AUTO_COMPLETE:
      return AutoCompleteInput;

    case inputTypes.CAPTCHA:
      return CaptchaInputConnector;

    case inputTypes.CHECK:
      return CheckInput;

    case inputTypes.DEVICE:
      return DeviceInputConnector;

    case inputTypes.KEY_VALUE_LIST:
      return KeyValueListInput;

    case inputTypes.MONITOR_EPISODES_SELECT:
      return MonitorEpisodesSelectInput;

    case inputTypes.MONITOR_NEW_ITEMS_SELECT:
      return MonitorNewItemsSelectInput;

    case inputTypes.NUMBER:
      return NumberInput;

    case inputTypes.OAUTH:
      return OAuthInputConnector;

    case inputTypes.PASSWORD:
      return PasswordInput;

    case inputTypes.PATH:
      return PathInputConnector;

    case inputTypes.QUALITY_PROFILE_SELECT:
      return QualityProfileSelectInputConnector;

    case inputTypes.INDEXER_SELECT:
      return IndexerSelectInputConnector;

    case inputTypes.INDEXER_FLAGS_SELECT:
      return IndexerFlagsSelectInput;

    case inputTypes.DOWNLOAD_CLIENT_SELECT:
      return DownloadClientSelectInputConnector;

    case inputTypes.ROOT_FOLDER_SELECT:
      return RootFolderSelectInputConnector;

    case inputTypes.SERIES_TYPE_SELECT:
      return SeriesTypeSelectInput;

    case inputTypes.SELECT:
      return EnhancedSelectInput;

    case inputTypes.DYNAMIC_SELECT:
      return EnhancedSelectInputConnector;

    case inputTypes.TAG:
      return TagInputConnector;

    case inputTypes.TEXT_AREA:
      return TextArea;

    case inputTypes.TEXT_TAG:
      return TextTagInputConnector;

    case inputTypes.TAG_SELECT:
      return TagSelectInputConnector;

    case inputTypes.UMASK:
      return UMaskInput;

    default:
      return TextInput;
  }
}

interface FormInputGroupProps {
  label?: string;
  sx?: SxProps<Theme>;
  placeholder?: string;
  readOnly?: boolean;
  step?: number;
  isFloat?: boolean;
  includeMixed?: boolean;
  includeMissingValue?: boolean;
  includeAny?: boolean;
  includeFiles?: boolean;
  hasFileBrowser?: boolean;
  isEditable?: boolean;
  protocol?: string;
  valueOptions?: AnyObject;
  checkedValue?: string | boolean;
  uncheckedValue?: string | boolean;
  delimiters?: string[];
  canEdit?: boolean;
  provider?: string;
  providerData?: AnyObject;
  section?: string;
  selectOptionsProviderAction?: string;
  onFocus?(event: FocusEvent<HTMLElement>): void;
  onBlur?(event: FocusEvent<HTMLElement>): void;
  onCopy?: AnyFunction;
  onSelectionChange?(start: number | null, end: number | null): void;
  className?: string;
  containerClassName?: string;
  inputClassName?: string;
  name: string;
  value?: unknown;
  values?: unknown[];
  isDisabled?: boolean;
  type: string;
  kind?: Kind;
  min?: number;
  max?: number;
  unit?: string;
  buttons: ReactNode;
  helpText?: string;
  helpTexts: string[];
  helpTextWarning?: string;
  helpLink?: string;
  autoFocus?: boolean;
  includeNoChange?: boolean;
  includeNoChangeDisabled?: boolean;
  selectedValueOptions?: AnyObject;
  indexerFlags?: number;
  pending?: boolean;
  errors: AnyObject[];
  warnings: AnyObject[];
  onChange(change: InputChanged): void;
}

function FormInputGroup(props: FormInputGroupProps) {
  const {
    className,
    containerClassName,
    inputClassName,
    type,
    unit,
    buttons,
    helpText,
    helpTexts,
    helpTextWarning,
    helpLink,
    pending,
    errors,
    warnings,
    ...otherProps
  } = props;

  // Each input takes different props, so they cannot be checked here
  const InputComponent = getComponent(type) as ElementType;
  const checkInput = type === inputTypes.CHECK;
  const hasError = !!errors.length;
  const hasWarning = !hasError && !!warnings.length;
  const buttonsArray = React.Children.toArray(buttons);
  const lastButtonIndex = buttonsArray.length - 1;
  const hasButton = !!buttonsArray.length;

  return (
    <Box className={containerClassName} sx={{ flex: '1 1 auto', minWidth: 0 }}>
      <Box
        className={className}
        sx={{
          display: 'flex',
          flex: '1 1 auto',
          flexWrap: 'wrap',
        }}
      >
        <Box sx={{ position: 'relative', flex: '1 1 auto', minWidth: 0 }}>
          <InputComponent
            className={inputClassName}
            helpText={helpText}
            helpTextWarning={helpTextWarning}
            hasError={hasError}
            hasWarning={hasWarning}
            hasButton={hasButton}
            unit={unit}
            {...otherProps}
          />
        </Box>

        {buttonsArray.map((button, index) => {
          return React.cloneElement(button as ReactElement, {
            isLastButton: index === lastButtonIndex,
          });
        })}
      </Box>

      {!checkInput && helpText && <FormInputHelpText text={helpText} />}

      {!checkInput && helpTexts && (
        <div>
          {helpTexts.map((text, index) => {
            return (
              <FormInputHelpText
                key={index}
                text={text}
                isCheckInput={checkInput}
              />
            );
          })}
        </div>
      )}

      {(!checkInput || helpText) && helpTextWarning && (
        <FormInputHelpText text={helpTextWarning} isWarning={true} />
      )}

      {helpLink && <Link to={helpLink}>{translate('MoreInfo')}</Link>}

      {errors.map((error, index) => {
        return (
          <FormInputHelpText
            key={index}
            text={error.message}
            link={error.link}
            tooltip={error.detailedMessage}
            isError={true}
            isCheckInput={checkInput}
          />
        );
      })}

      {warnings.map((warning, index) => {
        return (
          <FormInputHelpText
            key={index}
            text={warning.message}
            link={warning.link}
            tooltip={warning.detailedMessage}
            isWarning={true}
            isCheckInput={checkInput}
          />
        );
      })}
    </Box>
  );
}

FormInputGroup.defaultProps = {
  type: inputTypes.TEXT,
  buttons: [],
  helpTexts: [],
  errors: [],
  warnings: [],
};

export default FormInputGroup;
