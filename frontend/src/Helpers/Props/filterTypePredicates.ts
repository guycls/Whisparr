import { AnyValue } from 'typings/dynamic';
import * as filterTypes from './filterTypes';

const filterTypePredicates: Record<
  string,
  (itemValue: AnyValue, filterValue: AnyValue) => boolean
> = {
  [filterTypes.CONTAINS]: function (
    itemValue: AnyValue,
    filterValue: AnyValue
  ) {
    if (Array.isArray(itemValue)) {
      return itemValue.some((v) => v === filterValue);
    }

    return itemValue.toLowerCase().contains(filterValue.toLowerCase());
  },

  [filterTypes.EQUAL]: function (itemValue: AnyValue, filterValue: AnyValue) {
    return itemValue === filterValue;
  },

  [filterTypes.GREATER_THAN]: function (
    itemValue: AnyValue,
    filterValue: AnyValue
  ) {
    return itemValue > filterValue;
  },

  [filterTypes.GREATER_THAN_OR_EQUAL]: function (
    itemValue: AnyValue,
    filterValue: AnyValue
  ) {
    return itemValue >= filterValue;
  },

  [filterTypes.LESS_THAN]: function (
    itemValue: AnyValue,
    filterValue: AnyValue
  ) {
    return itemValue < filterValue;
  },

  [filterTypes.LESS_THAN_OR_EQUAL]: function (
    itemValue: AnyValue,
    filterValue: AnyValue
  ) {
    return itemValue <= filterValue;
  },

  [filterTypes.NOT_CONTAINS]: function (
    itemValue: AnyValue,
    filterValue: AnyValue
  ) {
    if (Array.isArray(itemValue)) {
      return !itemValue.some((v) => v === filterValue);
    }

    return !itemValue.toLowerCase().contains(filterValue.toLowerCase());
  },

  [filterTypes.NOT_EQUAL]: function (
    itemValue: AnyValue,
    filterValue: AnyValue
  ) {
    return itemValue !== filterValue;
  },

  [filterTypes.STARTS_WITH]: function (
    itemValue: AnyValue,
    filterValue: AnyValue
  ) {
    return itemValue.toLowerCase().startsWith(filterValue.toLowerCase());
  },

  [filterTypes.NOT_STARTS_WITH]: function (
    itemValue: AnyValue,
    filterValue: AnyValue
  ) {
    return !itemValue.toLowerCase().startsWith(filterValue.toLowerCase());
  },

  [filterTypes.ENDS_WITH]: function (
    itemValue: AnyValue,
    filterValue: AnyValue
  ) {
    return itemValue.toLowerCase().endsWith(filterValue.toLowerCase());
  },

  [filterTypes.NOT_ENDS_WITH]: function (
    itemValue: AnyValue,
    filterValue: AnyValue
  ) {
    return !itemValue.toLowerCase().endsWith(filterValue.toLowerCase());
  },
};

export default filterTypePredicates;
