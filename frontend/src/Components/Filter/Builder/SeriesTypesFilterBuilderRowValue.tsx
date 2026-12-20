import React from 'react';
import translate from 'Utilities/String/translate';
import FilterBuilderRowValue from './FilterBuilderRowValue';
import FilterBuilderRowValueProps from './FilterBuilderRowValueProps';

const seriesTypesList = [
  {
    id: 'standard',
    get name() {
      return translate('Scenes');
    },
  },
  {
    id: 'jav',
    get name() {
      return translate('Jav');
    },
  },
];

function SeriesTypesFilterBuilderRowValue(props: FilterBuilderRowValueProps) {
  return <FilterBuilderRowValue tagList={seriesTypesList} {...props} />;
}

export default SeriesTypesFilterBuilderRowValue;
