import _ from 'lodash';
import { AnyObject } from 'typings/dynamic';
import getSectionState from 'Utilities/State/getSectionState';
import updateSectionState from 'Utilities/State/updateSectionState';

const whitelistedProperties = ['pageSize', 'columns', 'tableOptions'];

function createSetTableOptionReducer(section: string) {
  return (state: AnyObject, { payload }: { payload: AnyObject }) => {
    const newState = Object.assign(
      getSectionState(state, section),
      _.pick(payload, whitelistedProperties)
    );

    return updateSectionState(state, section, newState);
  };
}

export default createSetTableOptionReducer;
