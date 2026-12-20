import { AnyObject } from 'typings/dynamic';

function getToggledRange<T extends AnyObject>(
  items: T[],
  id: number,
  lastToggled: number
) {
  const lastToggledIndex = items.findIndex((item) => item.id === lastToggled);
  const changedIndex = items.findIndex((item) => item.id === id);
  let lower = 0;
  let upper = 0;

  if (lastToggledIndex > changedIndex) {
    lower = changedIndex;
    upper = lastToggledIndex + 1;
  } else {
    lower = lastToggledIndex;
    upper = changedIndex;
  }

  return {
    lower,
    upper,
  };
}

export default getToggledRange;
