import Box from '@mui/material/Box';
import React, { Component } from 'react';
import Icon from 'Components/Icon';
import RelativeDateCell from 'Components/Table/Cells/RelativeDateCell';
import TableRowCell from 'Components/Table/Cells/TableRowCell';
import Column from 'Components/Table/Column';
import TableRowButton from 'Components/Table/TableRowButton';
import { icons } from 'Helpers/Props';
import { AnyObject } from 'typings/dynamic';
import LogsTableDetailsModal from './LogsTableDetailsModal';

const levelColors: AnyObject = {
  info: '#1e90ff',
  debug: '#808080',
  trace: '#d3d3d3',
  warn: 'var(--warningColor)',
  error: 'var(--dangerColor)',
  fatal: 'var(--purple)',
};

function getIconName(level: unknown) {
  switch (level) {
    case 'trace':
    case 'debug':
    case 'info':
      return icons.INFO;
    case 'warn':
      return icons.DANGER;
    case 'error':
      return icons.BUG;
    case 'fatal':
      return icons.FATAL;
    default:
      return icons.UNKNOWN;
  }
}

interface LogsTableRowProps {
  level: string;
  time: string;
  logger: string;
  message: string;
  exception?: string;
  columns: Column[];
}

interface LogsTableRowState {
  isDetailsModalOpen: boolean;
}

class LogsTableRow extends Component<LogsTableRowProps, LogsTableRowState> {
  //
  // Lifecycle

  constructor(props: LogsTableRowProps, context: unknown) {
    super(props, context);

    this.state = {
      isDetailsModalOpen: false,
    };
  }

  //
  // Listeners

  onPress = () => {
    // Don't re-open the modal if it's already open
    if (!this.state.isDetailsModalOpen) {
      this.setState({ isDetailsModalOpen: true });
    }
  };

  onModalClose = () => {
    this.setState({ isDetailsModalOpen: false });
  };

  //
  // Render

  render() {
    const { level, time, logger, message, exception, columns } = this.props;

    return (
      <TableRowButton overlayContent={true} onPress={this.onPress}>
        {columns.map((column) => {
          const { name, isVisible } = column;

          if (!isVisible) {
            return null;
          }

          if (name === 'level') {
            return (
              <TableRowCell key={name} sx={{ width: 20 }}>
                <Box
                  component="span"
                  sx={{ color: levelColors[level], display: 'inline-flex' }}
                >
                  <Icon name={getIconName(level)} title={level} />
                </Box>
              </TableRowCell>
            );
          }

          if (name === 'time') {
            return <RelativeDateCell key={name} date={time} />;
          }

          if (name === 'logger') {
            return <TableRowCell key={name}>{logger}</TableRowCell>;
          }

          if (name === 'message') {
            return <TableRowCell key={name}>{message}</TableRowCell>;
          }

          if (name === 'actions') {
            return <TableRowCell key={name} sx={{ width: 45 }} />;
          }

          return null;
        })}

        <LogsTableDetailsModal
          isOpen={this.state.isDetailsModalOpen}
          message={message}
          exception={exception}
          onModalClose={this.onModalClose}
        />
      </TableRowButton>
    );
  }
}

export default LogsTableRow;
