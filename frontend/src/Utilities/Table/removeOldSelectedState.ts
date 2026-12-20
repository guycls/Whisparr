import { SelectState } from 'Helpers/Hooks/useSelectState';
import { AnyObject } from 'typings/dynamic';
import areAllSelected from './areAllSelected';

export default function removeOldSelectedState<T extends AnyObject>(
  state: SelectState,
  prevItems: T[]
) {
  const selectedState = {
    ...state.selectedState,
  };

  prevItems.forEach((item) => {
    delete selectedState[item.id];
  });

  return {
    ...areAllSelected(selectedState),
    selectedState,
  };
}
