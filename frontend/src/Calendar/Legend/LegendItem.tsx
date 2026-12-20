import Box from '@mui/material/Box';
import React from 'react';
import calendarStatusSx from 'Calendar/calendarStatusSx';
import titleCase from 'Utilities/String/titleCase';

interface LegendItemProps {
  name?: string;
  status: string;
  tooltip: string;
  isAgendaView: boolean;
  fullColorEvents: boolean;
  colorImpairedMode: boolean;
}

function LegendItem(props: LegendItemProps) {
  const {
    name,
    status,
    tooltip,
    isAgendaView,
    fullColorEvents,
    colorImpairedMode,
  } = props;

  return (
    <Box
      title={tooltip}
      sx={{
        my: '3px',
        mr: '6px',
        pl: '5px',
        width: 150,
        borderLeftWidth: 4,
        borderLeftStyle: 'solid',
        cursor: 'default',
        ...calendarStatusSx(
          status,
          fullColorEvents && !isAgendaView,
          colorImpairedMode
        ),
      }}
    >
      {name ? name : titleCase(status)}
    </Box>
  );
}

export default LegendItem;
