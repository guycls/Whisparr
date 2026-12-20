import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import * as commandNames from 'Commands/commandNames';
import * as calendarActions from 'Store/Actions/calendarActions';
import {
  clearEpisodeFiles,
  fetchEpisodeFiles,
} from 'Store/Actions/episodeFileActions';
import {
  clearQueueDetails,
  fetchQueueDetails,
} from 'Store/Actions/queueActions';
import createCommandExecutingSelector from 'Store/Selectors/createCommandExecutingSelector';
import { AnyObject } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import hasDifferentItems from 'Utilities/Object/hasDifferentItems';
import selectUniqueIds from 'Utilities/Object/selectUniqueIds';
import {
  registerPagePopulator,
  unregisterPagePopulator,
} from 'Utilities/pagePopulator';
import Calendar from './Calendar';

const UPDATE_DELAY = 3600000; // 1 hour

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.calendar,
    (state: AppState) => state.settings.ui.item.firstDayOfWeek,
    createCommandExecutingSelector(commandNames.REFRESH_SERIES),
    (calendar, firstDayOfWeek, isRefreshingSeries) => {
      return {
        ...calendar,
        isRefreshingSeries,
        firstDayOfWeek,
      };
    }
  );
}

const mapDispatchToProps = {
  ...calendarActions,
  fetchEpisodeFiles,
  clearEpisodeFiles,
  fetchQueueDetails,
  clearQueueDetails,
};

interface CalendarConnectorProps
  extends Omit<
    PropsOf<typeof Calendar>,
    'onCalendarViewChange' | 'onTodayPress' | 'onPreviousPress' | 'onNextPress'
  > {
  useCurrentPage: boolean;
  time?: string;
  view: string;
  firstDayOfWeek: number;
  items: AnyObject[];
  isRefreshingSeries: boolean;
  setCalendarView(payload: { view: string }): void;
  gotoCalendarToday(): void;
  gotoCalendarPreviousRange(): void;
  gotoCalendarNextRange(): void;
  clearCalendar(): void;
  fetchCalendar(payload?: { time: unknown; view: string }): void;
  fetchEpisodeFiles(payload: { episodeFileIds: number[] }): void;
  clearEpisodeFiles(): void;
  fetchQueueDetails(payload: AnyObject): void;
  clearQueueDetails(): void;
}

class CalendarConnector extends Component<CalendarConnectorProps> {
  updateTimeoutId: ReturnType<typeof setTimeout> | null;

  //
  // Lifecycle

  constructor(props: CalendarConnectorProps, context: unknown) {
    super(props, context);

    this.updateTimeoutId = null;
  }

  componentDidMount() {
    const { useCurrentPage, fetchCalendar, gotoCalendarToday } = this.props;

    registerPagePopulator(this.repopulate, [
      'episodeFileUpdated',
      'episodeFileDeleted',
    ]);

    if (useCurrentPage) {
      fetchCalendar();
    } else {
      gotoCalendarToday();
    }

    this.scheduleUpdate();
  }

  componentDidUpdate(prevProps: CalendarConnectorProps) {
    const { items, time, view, isRefreshingSeries, firstDayOfWeek } =
      this.props;

    if (hasDifferentItems(prevProps.items, items)) {
      const episodeIds = selectUniqueIds<AnyObject, number>(items, 'id');
      const episodeFileIds = selectUniqueIds<AnyObject, number>(
        items,
        'episodeFileId'
      );

      if (items.length) {
        this.props.fetchQueueDetails({ episodeIds });
      }

      if (episodeFileIds.length) {
        this.props.fetchEpisodeFiles({ episodeFileIds });
      }
    }

    if (prevProps.time !== time) {
      this.scheduleUpdate();
    }

    if (prevProps.firstDayOfWeek !== firstDayOfWeek) {
      this.props.fetchCalendar({ time, view });
    }

    if (prevProps.isRefreshingSeries && !isRefreshingSeries) {
      this.props.fetchCalendar({ time, view });
    }
  }

  componentWillUnmount() {
    unregisterPagePopulator(this.repopulate);
    this.props.clearCalendar();
    this.props.clearQueueDetails();
    this.props.clearEpisodeFiles();
    this.clearUpdateTimeout();
  }

  //
  // Control

  repopulate = () => {
    const { time, view } = this.props;

    this.props.fetchQueueDetails({ time, view });
    this.props.fetchCalendar({ time, view });
  };

  scheduleUpdate = () => {
    this.clearUpdateTimeout();

    this.updateTimeoutId = setTimeout(this.updateCalendar, UPDATE_DELAY);
  };

  clearUpdateTimeout = () => {
    if (this.updateTimeoutId) {
      clearTimeout(this.updateTimeoutId);
    }
  };

  updateCalendar = () => {
    this.props.gotoCalendarToday();
    this.scheduleUpdate();
  };

  //
  // Listeners

  onCalendarViewChange = (view: string) => {
    this.props.setCalendarView({ view });
  };

  onTodayPress = () => {
    this.props.gotoCalendarToday();
  };

  onPreviousPress = () => {
    this.props.gotoCalendarPreviousRange();
  };

  onNextPress = () => {
    this.props.gotoCalendarNextRange();
  };

  //
  // Render

  render() {
    return (
      <Calendar
        {...this.props}
        onCalendarViewChange={this.onCalendarViewChange}
        onTodayPress={this.onTodayPress}
        onPreviousPress={this.onPreviousPress}
        onNextPress={this.onNextPress}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(CalendarConnector);
