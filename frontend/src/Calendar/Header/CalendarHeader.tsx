import Box from '@mui/material/Box';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import moment, { MomentInput } from 'moment';
import React, { Component } from 'react';
import * as calendarViews from 'Calendar/calendarViews';
import Icon from 'Components/Icon';
import Button from 'Components/Link/Button';
import LoadingIndicator from 'Components/Loading/LoadingIndicator';
import Menu from 'Components/Menu/Menu';
import MenuButton from 'Components/Menu/MenuButton';
import MenuContent from 'Components/Menu/MenuContent';
import ViewMenuItem from 'Components/Menu/ViewMenuItem';
import { align, icons } from 'Helpers/Props';
import translate from 'Utilities/String/translate';
import CalendarHeaderViewButton from './CalendarHeaderViewButton';

function getTitle(
  time: MomentInput,
  start: MomentInput,
  end: MomentInput,
  view: string,
  longDateFormat: string
) {
  const timeMoment = moment(time);
  const startMoment = moment(start);
  const endMoment = moment(end);

  if (view === 'day') {
    return timeMoment.format(longDateFormat);
  } else if (view === 'month') {
    return timeMoment.format('MMMM YYYY');
  } else if (view === 'agenda') {
    return translate('Agenda');
  }

  let startFormat = 'MMM D YYYY';
  let endFormat = 'MMM D YYYY';

  if (startMoment.isSame(endMoment, 'month')) {
    startFormat = 'MMM D';
    endFormat = 'D YYYY';
  } else if (startMoment.isSame(endMoment, 'year')) {
    startFormat = 'MMM D';
    endFormat = 'MMM D YYYY';
  }

  return `${startMoment.format(startFormat)} \u2014 ${endMoment.format(
    endFormat
  )}`;
}

// TODO Convert to a stateful Component so we can track view internally when changed

interface CalendarHeaderProps {
  isFetching: boolean;
  time: string;
  start: string;
  end: string;
  view: string;
  isSmallScreen: boolean;
  collapseViewButtons: boolean;
  longDateFormat: string;
  onViewChange(view: string): void;
  onTodayPress(): void;
  onPreviousPress(): void;
  onNextPress(): void;
}

interface CalendarHeaderState {
  view: string;
}

class CalendarHeader extends Component<
  CalendarHeaderProps,
  CalendarHeaderState
> {
  //
  // Lifecycle

  constructor(props: CalendarHeaderProps, context: unknown) {
    super(props, context);

    this.state = {
      view: props.view,
    };
  }

  componentDidUpdate(prevProps: CalendarHeaderProps) {
    const view = this.props.view;

    if (prevProps.view !== view) {
      this.setState({ view });
    }
  }

  //
  // Listeners

  onViewChange = (view: string) => {
    this.setState({ view }, () => {
      this.props.onViewChange(view);
    });
  };

  //
  // Render

  render() {
    const {
      isFetching,
      time,
      start,
      end,
      longDateFormat,
      isSmallScreen,
      collapseViewButtons,
      onTodayPress,
      onPreviousPress,
      onNextPress,
    } = this.props;

    const view = this.state.view;

    const title = getTitle(time, start, end, view, longDateFormat);

    return (
      <div>
        {isSmallScreen && (
          <Box
            sx={{
              mb: '5px',
              textAlign: 'center',
              fontSize: 18,
            }}
          >
            {title}
          </Box>
        )}

        <Box sx={{ display: 'flex' }}>
          <Box
            sx={{
              flex: { xs: '1 0 50%', md: '1 1 33%' },
              textAlign: 'left',
            }}
          >
            <Button
              buttonGroupPosition={align.LEFT}
              isDisabled={view === calendarViews.AGENDA}
              onPress={onPreviousPress}
            >
              <Icon name={icons.PAGE_PREVIOUS} />
            </Button>

            <Button
              buttonGroupPosition={align.RIGHT}
              isDisabled={view === calendarViews.AGENDA}
              onPress={onNextPress}
            >
              <Icon name={icons.PAGE_NEXT} />
            </Button>

            <Box component="span" sx={{ ml: '5px' }}>
              <Button
                isDisabled={view === calendarViews.AGENDA}
                onPress={onTodayPress}
              >
                {translate('Today')}
              </Button>
            </Box>
          </Box>

          {!isSmallScreen && (
            <Box
              sx={{
                textAlign: 'center',
                fontSize: 18,
              }}
            >
              {title}
            </Box>
          )}

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              flex: { xs: '0 0 100px', md: '1 1 33%' },
            }}
          >
            {isFetching && (
              <Box sx={{ mt: '5px', mr: '10px' }}>
                <LoadingIndicator size={20} />
              </Box>
            )}

            {collapseViewButtons ? (
              <Box sx={{ lineHeight: '31px' }}>
                <Menu alignMenu={align.RIGHT}>
                  <MenuButton>
                    <Icon name={icons.VIEW} size={22} />
                  </MenuButton>

                  <MenuContent>
                    {isSmallScreen ? null : (
                      <ViewMenuItem
                        name={calendarViews.MONTH}
                        selectedView={view}
                        onPress={this.onViewChange}
                      >
                        {translate('Month')}
                      </ViewMenuItem>
                    )}

                    <ViewMenuItem
                      name={calendarViews.WEEK}
                      selectedView={view}
                      onPress={this.onViewChange}
                    >
                      {translate('Week')}
                    </ViewMenuItem>

                    <ViewMenuItem
                      name={calendarViews.FORECAST}
                      selectedView={view}
                      onPress={this.onViewChange}
                    >
                      {translate('Forecast')}
                    </ViewMenuItem>

                    <ViewMenuItem
                      name={calendarViews.DAY}
                      selectedView={view}
                      onPress={this.onViewChange}
                    >
                      {translate('Day')}
                    </ViewMenuItem>

                    <ViewMenuItem
                      name={calendarViews.AGENDA}
                      selectedView={view}
                      onPress={this.onViewChange}
                    >
                      {translate('Agenda')}
                    </ViewMenuItem>
                  </MenuContent>
                </Menu>
              </Box>
            ) : (
              <ToggleButtonGroup
                exclusive={true}
                size="small"
                value={view}
                onChange={(_event, nextView) => {
                  if (nextView) {
                    this.onViewChange(nextView);
                  }
                }}
              >
                <CalendarHeaderViewButton
                  view={calendarViews.MONTH}
                  selectedView={view}
                  onPress={this.onViewChange}
                />

                <CalendarHeaderViewButton
                  view={calendarViews.WEEK}
                  selectedView={view}
                  onPress={this.onViewChange}
                />

                <CalendarHeaderViewButton
                  view={calendarViews.FORECAST}
                  selectedView={view}
                  onPress={this.onViewChange}
                />

                <CalendarHeaderViewButton
                  view={calendarViews.DAY}
                  selectedView={view}
                  onPress={this.onViewChange}
                />

                <CalendarHeaderViewButton
                  view={calendarViews.AGENDA}
                  selectedView={view}
                  onPress={this.onViewChange}
                />
              </ToggleButtonGroup>
            )}
          </Box>
        </Box>
      </div>
    );
  }
}

export default CalendarHeader;
