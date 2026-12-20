import _ from 'lodash';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import { filterBuilderTypes } from 'Helpers/Props';
import * as filterTypes from 'Helpers/Props/filterTypes';
import { AnyObject } from 'typings/dynamic';
import sortByProp from 'Utilities/Array/sortByProp';
import FilterBuilderRowValue from './FilterBuilderRowValue';
import FilterBuilderRowValueProps from './FilterBuilderRowValueProps';

interface NamedTag {
  id: string;
  name: string;
}

type RowValueOwnProps = Pick<
  FilterBuilderRowValueProps,
  'filterType' | 'sectionItems' | 'selectedFilterBuilderProp'
>;

function createTagListSelector() {
  return createSelector(
    (_state: AppState, { filterType }: RowValueOwnProps) => filterType,
    (_state: AppState, { sectionItems }: RowValueOwnProps) =>
      sectionItems as AnyObject[],
    (_state: AppState, { selectedFilterBuilderProp }: RowValueOwnProps) =>
      selectedFilterBuilderProp,
    (filterType, sectionItems, selectedFilterBuilderProp) => {
      if (
        ((selectedFilterBuilderProp.type === filterBuilderTypes.NUMBER ||
          selectedFilterBuilderProp.type === filterBuilderTypes.STRING) &&
          filterType !== filterTypes.EQUAL &&
          filterType !== filterTypes.NOT_EQUAL) ||
        !selectedFilterBuilderProp.optionsSelector
      ) {
        return [];
      }

      let items = [];

      if (selectedFilterBuilderProp.optionsSelector) {
        items = selectedFilterBuilderProp.optionsSelector(sectionItems);
      } else {
        items = sectionItems
          .reduce((acc: AnyObject[], item: AnyObject) => {
            const name = item[selectedFilterBuilderProp.name];

            if (name) {
              acc.push({
                id: name,
                name,
              });
            }

            return acc;
          }, [])
          .sort(sortByProp('name') as (a: AnyObject, b: AnyObject) => number);
      }

      return _.uniqBy(items, 'id');
    }
  );
}

function createMapStateToProps() {
  return createSelector(createTagListSelector(), (tagList) => {
    return {
      tagList: tagList as NamedTag[],
    };
  });
}

export default connect(createMapStateToProps)(FilterBuilderRowValue);
