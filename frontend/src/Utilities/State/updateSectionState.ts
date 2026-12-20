import { AnyObject } from 'typings/dynamic';

function updateSectionState(
  state: AnyObject,
  section: string,
  newState: AnyObject
): AnyObject {
  const [, subSection] = section.split('.');

  if (subSection) {
    return Object.assign({}, state, { [subSection]: newState });
  }

  // TODO: Remove in favour of using subSection
  if (state.hasOwnProperty(section)) {
    return Object.assign({}, state, { [section]: newState });
  }

  return Object.assign({}, state, newState);
}

export default updateSectionState;
