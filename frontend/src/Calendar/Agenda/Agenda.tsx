import Box from '@mui/material/Box';
import moment from 'moment';
import React from 'react';
import { AnyObject } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import AgendaEventConnector from './AgendaEventConnector';

interface AgendaProps {
  items: AnyObject[];
}

function Agenda(props: AgendaProps) {
  const { items } = props;

  return (
    <Box sx={{ mt: '10px' }}>
      {items.map((item, index) => {
        const momentDate = moment(item.releaseDate);
        const showDate =
          index === 0 ||
          !moment(items[index - 1].releaseDate).isSame(momentDate, 'day');

        return (
          <AgendaEventConnector
            key={item.id}
            episodeId={item.id}
            showDate={showDate}
            {...(item as Omit<
              PropsOf<typeof AgendaEventConnector>,
              'episodeId' | 'showDate'
            >)}
          />
        );
      })}
    </Box>
  );
}

export default Agenda;
