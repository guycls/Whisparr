import { createSelector } from 'reselect';
import BaseAppSectionState, { Error } from 'App/State/AppSectionState';
import AppState from 'App/State/AppState';
import { AnyObject } from 'typings/dynamic';
import getSectionState from 'Utilities/State/getSectionState';

// The settings of most sections can be saved and deleted
type SortedSection<T> = BaseAppSectionState<T> & {
  isDeleting: boolean;
  deleteError: Error | null;
  isSaving: boolean;
  saveError: Error | null;
};

function createSortedSectionSelector<T = AnyObject>(
  section: string,
  comparer: (a: T, b: T) => number
) {
  return createSelector(
    (state: AppState) => state,
    (state: AppState): SortedSection<T> => {
      // The type of the section depends on the name that is passed in
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const sectionState: any = getSectionState(state, section, true);

      return {
        ...sectionState,
        items: [...sectionState.items].sort(comparer),
      };
    }
  );
}

export default createSortedSectionSelector;
