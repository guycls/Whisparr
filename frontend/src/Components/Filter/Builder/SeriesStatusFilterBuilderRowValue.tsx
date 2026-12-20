import React from 'react';
import translate from 'Utilities/String/translate';
import FilterBuilderRowValue from './FilterBuilderRowValue';
import FilterBuilderRowValueProps from './FilterBuilderRowValueProps';

const seriesStatusList = [
  {
    id: 'continuing',
    get name() {
      return translate('Continuing');
    },
  },
  {
    id: 'upcoming',
    get name() {
      return translate('Upcoming');
    },
  },
  {
    id: 'ended',
    get name() {
      return translate('Ended');
    },
  },
  {
    id: 'deleted',
    get name() {
      return translate('Deleted');
    },
  },
];

function SeriesStatusFilterBuilderRowValue(props: FilterBuilderRowValueProps) {
  return <FilterBuilderRowValue tagList={seriesStatusList} {...props} />;
}

export default SeriesStatusFilterBuilderRowValue;
