import React from 'react';
import FieldSet from 'Components/FieldSet';
import FormGroup from 'Components/Form/FormGroup';
import FormInputGroup from 'Components/Form/FormInputGroup';
import FormLabel from 'Components/Form/FormLabel';
import { inputTypes, sizes } from 'Helpers/Props';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import translate from 'Utilities/String/translate';

interface SearchSettingsProps {
  settings: AnyObject;
  onInputChange(change: InputChanged): void;
}

function SearchSettings(props: SearchSettingsProps) {
  const { settings, onInputChange } = props;

  const { cleanFileFormatWhileSearchingScene } = settings;

  return (
    <FieldSet legend={translate('Search')}>
      <FormGroup size={sizes.MEDIUM}>
        <FormLabel>{translate('CleanFileFormatWhileSearchingScene')}</FormLabel>

        <FormInputGroup
          type={inputTypes.CHECK}
          name="cleanFileFormatWhileSearchingScene"
          helpText={translate('CleanFileFormatWhileSearchingSceneHelpText')}
          onChange={onInputChange}
          {...cleanFileFormatWhileSearchingScene}
        />
      </FormGroup>
    </FieldSet>
  );
}

export default SearchSettings;
