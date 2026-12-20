import Box from '@mui/material/Box';
import moment from 'moment';
import React, { Component, CSSProperties } from 'react';
import calendarStatusSx from 'Calendar/calendarStatusSx';
import getStatusStyle from 'Calendar/getStatusStyle';
import Icon from 'Components/Icon';
import Link from 'Components/Link/Link';
import EpisodeDetailsModal from 'Episode/EpisodeDetailsModal';
import episodeEntities from 'Episode/episodeEntities';
import { EpisodeFile } from 'EpisodeFile/EpisodeFile';
import { icons, kinds } from 'Helpers/Props';
import Series from 'Series/Series';
import { AnyObject } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import translate from 'Utilities/String/translate';
import CalendarEventQueueDetails from './CalendarEventQueueDetails';

interface CalendarEventProps {
  id: number;
  episodeId: number;
  series: Series;
  episodeFile?: EpisodeFile;
  title: string;
  absoluteEpisodeNumber?: number;
  releaseDate: string;
  monitored: boolean;
  unverifiedSceneNumbering?: boolean;
  hasFile: boolean;
  grabbed?: boolean;
  queueItem?: AnyObject | null;
  showEpisodeInformation: boolean;
  showFinaleIcon: boolean;
  showSpecialIcon: boolean;
  showCutoffUnmetIcon: boolean;
  fullColorEvents: boolean;
  timeFormat: string;
  colorImpairedMode: boolean;
  onEventModalOpenToggle(value: boolean): void;
}

interface CalendarEventState {
  isDetailsModalOpen: boolean;
}

class CalendarEvent extends Component<CalendarEventProps, CalendarEventState> {
  //
  // Lifecycle

  constructor(props: CalendarEventProps, context: unknown) {
    super(props, context);

    this.state = {
      isDetailsModalOpen: false,
    };
  }

  //
  // Listeners

  onPress = () => {
    this.setState({ isDetailsModalOpen: true }, () => {
      this.props.onEventModalOpenToggle(true);
    });
  };

  onDetailsModalClose = () => {
    this.setState({ isDetailsModalOpen: false }, () => {
      this.props.onEventModalOpenToggle(false);
    });
  };

  //
  // Render

  render() {
    const {
      id,
      series,
      episodeFile,
      title,
      releaseDate,
      monitored,
      unverifiedSceneNumbering,
      hasFile,
      grabbed,
      queueItem,
      showEpisodeInformation,
      showCutoffUnmetIcon,
      fullColorEvents,
      colorImpairedMode,
    } = this.props;

    if (!series) {
      return null;
    }

    const startTime = moment(releaseDate);
    const endTime = moment(releaseDate).add(series.runtime, 'minutes');
    const isDownloading = !!(queueItem || grabbed);
    const isMonitored = series.monitored && monitored;
    const statusStyle = getStatusStyle(
      hasFile,
      isDownloading,
      startTime,
      endTime,
      isMonitored
    );

    const statusIconStyle: CSSProperties = {
      marginLeft: '3px',
      cursor: 'default',
      pointerEvents: 'all',
    };

    return (
      <Box
        sx={{
          position: 'relative',
          m: '4px 2px',
          p: '5px',
          borderBottom: '1px solid var(--calendarBorderColor)',
          borderLeft: '4px solid var(--calendarBorderColor)',
          ...calendarStatusSx(statusStyle, fullColorEvents, colorImpairedMode),
        }}
      >
        <Box
          component={Link}
          onPress={this.onPress}
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            display: 'block',
            width: '100%',
            height: '100%',
            p: 0,
            minWidth: 0,
          }}
        />

        <Box
          sx={{
            position: 'relative',
            overflowX: 'hidden',
            fontSize: 12,
            pointerEvents: 'none',
            userSelect: 'none',
            '& a, & button': {
              pointerEvents: 'all',
            },
          }}
        >
          <Box sx={{ display: 'flex' }}>
            <Box
              sx={{
                overflow: 'hidden',
                maxWidth: '100%',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                flex: '1 0 1px',
                mr: '10px',
                color: 'var(--calendarTextDimAlternate)',
                fontSize: 14,
              }}
            >
              {series.title}
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              {unverifiedSceneNumbering ? (
                <Icon
                  style={statusIconStyle}
                  name={icons.WARNING}
                  title={translate('SceneNumberNotVerified')}
                />
              ) : null}

              {queueItem ? (
                <Box component="span" style={statusIconStyle}>
                  <CalendarEventQueueDetails
                    {...(queueItem as PropsOf<
                      typeof CalendarEventQueueDetails
                    >)}
                  />
                </Box>
              ) : null}

              {!queueItem && grabbed ? (
                <Icon
                  style={statusIconStyle}
                  name={icons.DOWNLOADING}
                  title={translate('EpisodeIsDownloading')}
                />
              ) : null}

              {showCutoffUnmetIcon &&
              !!episodeFile &&
              episodeFile.qualityCutoffNotMet ? (
                <Icon
                  style={statusIconStyle}
                  name={icons.EPISODE_FILE}
                  kind={fullColorEvents ? kinds.DEFAULT : kinds.WARNING}
                  title={translate('QualityCutoffNotMet')}
                />
              ) : null}
            </Box>
          </Box>

          {showEpisodeInformation ? (
            <Box sx={{ display: 'flex', color: 'var(--calendarTextDim)' }}>
              <Box
                sx={{
                  overflow: 'hidden',
                  maxWidth: '100%',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  flex: '1 0 1px',
                  mr: '10px',
                }}
              >
                {title}
              </Box>

              <div>{releaseDate}</div>
            </Box>
          ) : null}
        </Box>

        <EpisodeDetailsModal
          isOpen={this.state.isDetailsModalOpen}
          episodeId={id}
          episodeEntity={episodeEntities.CALENDAR}
          seriesId={series.id}
          episodeTitle={title}
          showOpenSeriesButton={true}
          onModalClose={this.onDetailsModalClose}
        />
      </Box>
    );
  }
}

export default CalendarEvent;
