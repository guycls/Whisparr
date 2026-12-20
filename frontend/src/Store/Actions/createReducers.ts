import { connectRouter } from 'connected-react-router';
import { History } from 'history';
import { combineReducers, Reducer, ReducersMapObject } from 'redux';
import { enableBatching } from 'redux-batched-actions';
import actions from 'Store/Actions';
import { AnyObject } from 'typings/dynamic';

const defaultState: AnyObject = {};
const reducers: ReducersMapObject = {};

actions.forEach((action) => {
  const section = action.section;

  defaultState[section] = action.defaultState;
  reducers[section] = action.reducers as Reducer;
});

export { defaultState };

export default function (history: History) {
  return enableBatching(
    combineReducers({
      ...reducers,
      router: connectRouter(history),
    })
  );
}
