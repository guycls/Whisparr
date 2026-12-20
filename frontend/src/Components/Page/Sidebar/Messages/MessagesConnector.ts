import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import Messages from './Messages';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.app.messages.items,
    (messages) => {
      return {
        messages: messages.slice().reverse(),
      };
    }
  );
}

export default connect(createMapStateToProps)(Messages);
