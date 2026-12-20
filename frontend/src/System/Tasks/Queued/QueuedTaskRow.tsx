import Box from '@mui/material/Box';
import moment from 'moment';
import React, { Component } from 'react';
import Icon, { IconProps } from 'Components/Icon';
import IconButton from 'Components/Link/IconButton';
import ConfirmModal from 'Components/Modal/ConfirmModal';
import TableRowCell from 'Components/Table/Cells/TableRowCell';
import TableRow from 'Components/Table/TableRow';
import { icons, kinds } from 'Helpers/Props';
import { AnyObject } from 'typings/dynamic';
import formatCommandDisplayName from 'Utilities/Command/formatCommandDisplayName';
import formatDate from 'Utilities/Date/formatDate';
import formatDateTime from 'Utilities/Date/formatDateTime';
import formatTimeSpan from 'Utilities/Date/formatTimeSpan';
import titleCase from 'Utilities/String/titleCase';
import translate from 'Utilities/String/translate';

function getStatusIconProps(status: string, message?: string): IconProps {
  const title = titleCase(status);

  switch (status) {
    case 'queued':
      return {
        name: icons.PENDING,
        title,
      };

    case 'started':
      return {
        name: icons.REFRESH,
        isSpinning: true,
        title,
      };

    case 'completed':
      return {
        name: icons.CHECK,
        kind: kinds.SUCCESS,
        title: message === 'Completed' ? title : `${title}: ${message}`,
      };

    case 'failed':
      return {
        name: icons.FATAL,
        kind: kinds.DANGER,
        title: `${title}: ${message}`,
      };

    case 'cancelled':
      return {
        name: icons.WARNING,
        kind: kinds.WARNING,
        title: message === 'Cancelled' ? title : `${title}: ${message}`,
      };

    case 'aborted':
      return {
        name: icons.BLOCKLIST,
        kind: kinds.DANGER,
        title: message === 'Aborted' ? title : `${title}: ${message}`,
      };

    default:
      return {
        name: icons.UNKNOWN,
        title,
      };
  }
}

function getFormattedDates(props: AnyObject) {
  const { queued, started, ended, showRelativeDates, shortDateFormat } = props;

  if (showRelativeDates) {
    return {
      queuedAt: moment(queued).fromNow(),
      startedAt: started ? moment(started).fromNow() : '-',
      endedAt: ended ? moment(ended).fromNow() : '-',
    };
  }

  return {
    queuedAt: formatDate(queued, shortDateFormat),
    startedAt: started ? formatDate(started, shortDateFormat) : '-',
    endedAt: ended ? formatDate(ended, shortDateFormat) : '-',
  };
}

interface QueuedTaskRowProps {
  trigger: string;
  name: string;
  commandName: string;
  queued: string;
  started?: string;
  ended?: string;
  status: string;
  duration?: string;
  message?: string;
  progressStudio?: string;
  progressPercent?: number;
  isCancelling?: boolean;
  clientUserAgent?: string;
  showRelativeDates: boolean;
  shortDateFormat: string;
  longDateFormat: string;
  timeFormat: string;
  onCancelPress(): { done(callback: () => void): unknown };
}

interface QueuedTaskRowState extends ReturnType<typeof getFormattedDates> {
  isCancelConfirmModalOpen: boolean;
}

class QueuedTaskRow extends Component<QueuedTaskRowProps, QueuedTaskRowState> {
  _updateTimeoutId: void | ReturnType<typeof setTimeout> | null;

  //
  // Lifecycle

  constructor(props: QueuedTaskRowProps, context: unknown) {
    super(props, context);

    this.state = {
      ...getFormattedDates(props),
      isCancelConfirmModalOpen: false,
    };

    this._updateTimeoutId = null;
  }

  componentDidMount() {
    this.setUpdateTimer();
  }

  componentDidUpdate(prevProps: QueuedTaskRowProps) {
    const { queued, started, ended } = this.props;

    if (
      queued !== prevProps.queued ||
      started !== prevProps.started ||
      ended !== prevProps.ended
    ) {
      this.setState(getFormattedDates(this.props));
    }
  }

  componentWillUnmount() {
    if (this._updateTimeoutId) {
      this._updateTimeoutId = clearTimeout(this._updateTimeoutId);
    }
  }

  //
  // Control

  setUpdateTimer() {
    this._updateTimeoutId = setTimeout(() => {
      this.setState(getFormattedDates(this.props));
      this.setUpdateTimer();
    }, 30000);
  }

  //
  // Listeners

  onCancelPress = () => {
    this.setState({
      isCancelConfirmModalOpen: true,
    });
  };

  onConfirmCancel = () => {
    const { onCancelPress } = this.props;

    onCancelPress().done(() => {
      this.setState({
        isCancelConfirmModalOpen: false,
      });
    });
  };

  onAbortCancel = () => {
    this.setState({
      isCancelConfirmModalOpen: false,
    });
  };

  //
  // Render

  render() {
    const {
      trigger,
      name,
      commandName,
      queued,
      started,
      ended,
      status,
      duration,
      message,
      progressStudio,
      progressPercent,
      isCancelling,
      clientUserAgent,
      longDateFormat,
      timeFormat,
    } = this.props;

    const { queuedAt, startedAt, endedAt, isCancelConfirmModalOpen } =
      this.state;

    let triggerIcon = icons.QUICK;

    if (trigger === 'manual') {
      triggerIcon = icons.INTERACTIVE;
    } else if (trigger === 'scheduled') {
      triggerIcon = icons.SCHEDULED;
    }

    return (
      <TableRow>
        <TableRowCell sx={{ width: 50 }}>
          <Box
            component="span"
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              width: '100%',
            }}
          >
            <Icon name={triggerIcon} title={titleCase(trigger)} />

            <Icon {...getStatusIconProps(status, message)} />
          </Box>
        </TableRowCell>

        <TableRowCell>
          <Box component="span" sx={{ display: 'inline-block', minWidth: 220 }}>
            {formatCommandDisplayName({
              name,
              commandName,
              status,
              progressStudio,
              progressPercent,
              isCancelling,
            })}
          </Box>
          {clientUserAgent ? (
            <Box
              component="span"
              title={translate('TaskUserAgentTooltip')}
              sx={{ color: '#b0b0b0' }}
            >
              {translate('From')}: {clientUserAgent}
            </Box>
          ) : null}
        </TableRowCell>

        <TableRowCell
          sx={{ width: 180 }}
          title={formatDateTime(queued, longDateFormat, timeFormat)}
        >
          {queuedAt}
        </TableRowCell>

        <TableRowCell
          sx={{ width: 180 }}
          title={formatDateTime(started, longDateFormat, timeFormat)}
        >
          {startedAt}
        </TableRowCell>

        <TableRowCell
          sx={{ width: 180 }}
          title={formatDateTime(ended, longDateFormat, timeFormat)}
        >
          {endedAt}
        </TableRowCell>

        <TableRowCell sx={{ width: 100 }}>
          {formatTimeSpan(duration)}
        </TableRowCell>

        <TableRowCell sx={{ width: 60 }}>
          {(status === 'queued' || status === 'started') && !isCancelling && (
            <IconButton
              title={
                status === 'started'
                  ? translate('CancelTask')
                  : translate('RemovedFromTaskQueue')
              }
              name={icons.REMOVE}
              onPress={this.onCancelPress}
            />
          )}
        </TableRowCell>

        <ConfirmModal
          isOpen={isCancelConfirmModalOpen}
          kind={kinds.DANGER}
          title={translate('Cancel')}
          message={
            status === 'started'
              ? translate('CancelRunningTask')
              : translate('CancelPendingTask')
          }
          confirmLabel={translate('YesCancel')}
          cancelLabel={translate('NoLeaveIt')}
          onConfirm={this.onConfirmCancel}
          onCancel={this.onAbortCancel}
        />
      </TableRow>
    );
  }
}

export default QueuedTaskRow;
