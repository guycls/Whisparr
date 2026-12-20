import { AnyObject } from 'typings/dynamic';
import getSectionState from 'Utilities/State/getSectionState';
import updateSectionState from 'Utilities/State/updateSectionState';

function createClearReducer(section: string, defaultState: AnyObject) {
  return (state: AnyObject) => {
    const newState = Object.assign(
      getSectionState(state, section),
      defaultState
    );

    return updateSectionState(state, section, newState);
  };
}

export default createClearReducer;
