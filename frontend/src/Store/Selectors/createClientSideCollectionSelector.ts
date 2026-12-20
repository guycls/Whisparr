import _ from 'lodash';
import { createSelector } from 'reselect';
import AppState, { CustomFilter } from 'App/State/AppState';
import {
  filterTypePredicates,
  filterTypes,
  sortDirections,
} from 'Helpers/Props';
import { SortDirection } from 'Helpers/Props/sortDirections';
import { AnyObject } from 'typings/dynamic';
import findSelectedFilters from 'Utilities/Filter/findSelectedFilters';

type SortPredicates = Record<
  string,
  (item: AnyObject, direction: SortDirection) => unknown
>;

function getSortClause(
  sortKey: string,
  sortDirection: SortDirection,
  sortPredicates?: SortPredicates
) {
  if (sortPredicates && sortPredicates.hasOwnProperty(sortKey)) {
    return function (item: AnyObject) {
      return sortPredicates[sortKey](item, sortDirection);
    };
  }

  return function (item: AnyObject) {
    return item[sortKey];
  };
}

function filter(items: AnyObject[], state: AnyObject) {
  const { selectedFilterKey, filters, customFilters, filterPredicates } = state;

  if (!selectedFilterKey) {
    return items;
  }

  const selectedFilters = findSelectedFilters(
    selectedFilterKey,
    filters,
    customFilters
  );

  return _.filter(items, (item) => {
    let i = 0;
    let accepted = true;

    while (accepted && i < selectedFilters.length) {
      const {
        key,
        value,
        type = filterTypes.EQUAL,
      } = selectedFilters[i] as { key: string; value: unknown; type?: string };

      if (filterPredicates && filterPredicates.hasOwnProperty(key)) {
        const predicate = filterPredicates[key];

        if (Array.isArray(value)) {
          if (
            type === filterTypes.NOT_CONTAINS ||
            type === filterTypes.NOT_EQUAL
          ) {
            accepted = value.every((v: unknown) => predicate(item, v, type));
          } else {
            accepted = value.some((v) => predicate(item, v, type));
          }
        } else {
          accepted = predicate(item, value, type);
        }
      } else if (item.hasOwnProperty(key)) {
        const predicate = filterTypePredicates[type];

        if (Array.isArray(value)) {
          if (
            type === filterTypes.NOT_CONTAINS ||
            type === filterTypes.NOT_EQUAL
          ) {
            accepted = value.every((v: unknown) => predicate(item[key], v));
          } else {
            accepted = value.some((v) => predicate(item[key], v));
          }
        } else {
          accepted = predicate(item[key], value);
        }
      } else {
        // Default to false if the filter can't be tested
        accepted = false;
      }

      i++;
    }

    return accepted;
  });
}

function sort(items: AnyObject[], state: AnyObject) {
  const {
    sortKey,
    sortDirection,
    sortPredicates,
    secondarySortKey,
    secondarySortDirection,
  } = state;

  const clauses: ((item: AnyObject) => unknown)[] = [];
  const orders: ('asc' | 'desc')[] = [];

  clauses.push(getSortClause(sortKey, sortDirection, sortPredicates));
  orders.push(sortDirection === sortDirections.ASCENDING ? 'asc' : 'desc');

  if (
    secondarySortKey &&
    secondarySortDirection &&
    (sortKey !== secondarySortKey || sortDirection !== secondarySortDirection)
  ) {
    clauses.push(
      getSortClause(secondarySortKey, secondarySortDirection, sortPredicates)
    );
    orders.push(
      secondarySortDirection === sortDirections.ASCENDING ? 'asc' : 'desc'
    );
  }

  return _.orderBy(items, clauses, orders);
}

export function createCustomFiltersSelector(
  type: string,
  alternateType?: string
) {
  return createSelector(
    (state: AppState) => state.customFilters.items,
    (customFilters) => {
      return customFilters.filter((customFilter: CustomFilter) => {
        return (
          customFilter.type === type || customFilter.type === alternateType
        );
      });
    }
  );
}

interface ClientSideCollection extends AnyObject {
  customFilters: CustomFilter[];
  items: AnyObject[];
  totalItems: number;
}

function createClientSideCollectionSelector<T = ClientSideCollection>(
  section: string,
  uiSection?: string,
  preFilter?: (item: AnyObject) => boolean
) {
  return createSelector(
    (state: AppState): AnyObject => _.get(state, section),
    (state: AppState): AnyObject | undefined =>
      _.get(state, uiSection as string),
    createCustomFiltersSelector(section, uiSection),
    (sectionState, uiSectionState = {}, customFilters) => {
      const state: AnyObject = Object.assign({}, sectionState, uiSectionState, {
        customFilters,
      });

      const items = preFilter ? state.items.filter(preFilter) : state.items;
      const filtered = filter(items, state);
      const sorted = sort(filtered, state);

      return {
        ...sectionState,
        ...uiSectionState,
        customFilters,
        items: sorted,
        totalItems: items.length,
      } as unknown as T;
    }
  );
}

export default createClientSideCollectionSelector;
