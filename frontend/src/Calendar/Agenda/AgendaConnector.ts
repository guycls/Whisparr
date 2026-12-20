import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import Agenda from './Agenda';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.calendar,
    (calendar) => {
      return calendar;
    }
  );
}

export default connect(createMapStateToProps)(Agenda);
