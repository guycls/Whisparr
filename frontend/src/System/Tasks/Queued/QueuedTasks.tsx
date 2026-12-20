import React from 'react';
import FieldSet from 'Components/FieldSet';
import LoadingIndicator from 'Components/Loading/LoadingIndicator';
import Table from 'Components/Table/Table';
import TableBody from 'Components/Table/TableBody';
import { AnyObject } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import translate from 'Utilities/String/translate';
import QueuedTaskRowConnector from './QueuedTaskRowConnector';

const columns = [
  {
    name: 'trigger',
    label: '',
    isVisible: true,
  },
  {
    name: 'commandName',
    label: () => translate('Name'),
    isVisible: true,
  },
  {
    name: 'queued',
    label: () => translate('Queued'),
    isVisible: true,
  },
  {
    name: 'started',
    label: () => translate('Started'),
    isVisible: true,
  },
  {
    name: 'ended',
    label: () => translate('Ended'),
    isVisible: true,
  },
  {
    name: 'duration',
    label: () => translate('Duration'),
    isVisible: true,
  },
  {
    name: 'actions',
    isVisible: true,
  },
];

interface QueuedTasksProps {
  isFetching: boolean;
  isPopulated: boolean;
  items: AnyObject[];
}

function QueuedTasks(props: QueuedTasksProps) {
  const { isFetching, isPopulated, items } = props;

  return (
    <FieldSet legend={translate('Queue')}>
      {isFetching && !isPopulated && <LoadingIndicator />}

      {isPopulated && (
        <Table columns={columns}>
          <TableBody>
            {items.map((item) => {
              return (
                <QueuedTaskRowConnector
                  key={item.id}
                  {...(item as PropsOf<typeof QueuedTaskRowConnector>)}
                />
              );
            })}
          </TableBody>
        </Table>
      )}
    </FieldSet>
  );
}

export default QueuedTasks;
