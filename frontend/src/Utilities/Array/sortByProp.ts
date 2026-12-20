import { AnyObject } from 'typings/dynamic';
import { StringKey } from 'typings/Helpers/KeysMatching';

export function sortByProp<T extends Record<K, string>, K extends StringKey<T>>(
  sortKey: K
): (a: T, b: T) => number;

// For items whose type is not known where the comparer is created
export function sortByProp(
  sortKey: string
): (a: AnyObject, b: AnyObject) => number;

export function sortByProp(sortKey: string) {
  return (a: AnyObject, b: AnyObject) => {
    return a[sortKey].localeCompare(b[sortKey], undefined, { numeric: true });
  };
}

export default sortByProp;
