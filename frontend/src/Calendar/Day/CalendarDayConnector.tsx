import _ from 'lodash';
import moment, { MomentInput } from 'moment';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import { AnyObject } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import CalendarDay from './CalendarDay';

function sort(items: AnyObject[]) {
  return _.sortBy(items, (item) => {
    if (item.isGroup) {
      return moment(item.events[0].releaseDate).unix();
    }

    return moment(item.releaseDate).unix();
  });
}

function createCalendarEventsConnector() {
  return createSelector(
    (_state: AppState, { date }: { date: MomentInput }) => date,
    (state: AppState) => state.calendar.items,
    (state: AppState) => state.calendar.options.collapseMultipleEpisodes,
    (date, items, collapseMultipleEpisodes) => {
      const filtered = _.filter(items, (item) => {
        return moment(date).isSame(moment(item.releaseDate), 'day');
      });

      if (!collapseMultipleEpisodes) {
        return sort(filtered);
      }

      const groupedObject = _.groupBy(
        filtered,
        (item) => `${item.seriesId}-${item.seasonNumber}`
      );
      const grouped: AnyObject[] = [];

      Object.keys(groupedObject).forEach((key) => {
        const events = groupedObject[key];

        if (events.length === 1) {
          grouped.push(events[0]);
        } else {
          grouped.push({
            isGroup: true,
            seriesId: events[0].seriesId,
            seasonNumber: events[0].seasonNumber,
            episodeIds: events.map((event) => event.id),
            events: _.sortBy(events, (item) => moment(item.releaseDate).unix()),
          });
        }
      });

      const sorted = sort(grouped);

      return sorted;
    }
  );
}

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.calendar,
    createCalendarEventsConnector(),
    (calendar, events) => {
      return {
        time: calendar.time,
        view: calendar.view,
        events: events as PropsOf<typeof CalendarDay>['events'],
      };
    }
  );
}

interface CalendarDayConnectorProps extends PropsOf<typeof CalendarDay> {
  date: string;
}

class CalendarDayConnector extends Component<CalendarDayConnectorProps> {
  //
  // Render

  render() {
    return <CalendarDay {...this.props} />;
  }
}

export default connect(createMapStateToProps)(CalendarDayConnector);
