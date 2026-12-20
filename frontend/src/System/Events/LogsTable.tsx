import React from 'react';
import { Error } from 'App/State/AppSectionState';
import { Filter } from 'App/State/AppState';
import Alert from 'Components/Alert';
import LoadingIndicator from 'Components/Loading/LoadingIndicator';
import FilterMenu from 'Components/Menu/FilterMenu';
import PageContent from 'Components/Page/PageContent';
import PageContentBody from 'Components/Page/PageContentBody';
import PageToolbar from 'Components/Page/Toolbar/PageToolbar';
import PageToolbarButton from 'Components/Page/Toolbar/PageToolbarButton';
import PageToolbarSection from 'Components/Page/Toolbar/PageToolbarSection';
import Column from 'Components/Table/Column';
import Table, { SortProps } from 'Components/Table/Table';
import TableBody from 'Components/Table/TableBody';
import TableOptionsModalWrapper from 'Components/Table/TableOptions/TableOptionsModalWrapper';
import TablePager from 'Components/Table/TablePager';
import { align, icons, kinds } from 'Helpers/Props';
import { AnyObject } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import translate from 'Utilities/String/translate';
import LogsTableRow from './LogsTableRow';

interface LogsTableProps
  extends Omit<
      PropsOf<typeof TableOptionsModalWrapper>,
      'columns' | 'canModifyColumns'
    >,
    Omit<PropsOf<typeof TablePager>, 'totalRecords' | 'isFetching'>,
    SortProps {
  isFetching: boolean;
  isPopulated: boolean;
  error?: Error | null;
  items: AnyObject[];
  columns: Column[];
  selectedFilterKey: string;
  filters: Filter[];
  totalRecords?: number;
  clearLogExecuting: boolean;
  onFilterSelect(filterKey: string | number): void;
  onRefreshPress(): void;
  onClearLogsPress(): void;
}

function LogsTable(props: LogsTableProps) {
  const {
    isFetching,
    isPopulated,
    error,
    items,
    columns,
    selectedFilterKey,
    filters,
    totalRecords,
    clearLogExecuting,
    onRefreshPress,
    onClearLogsPress,
    onFilterSelect,
    ...otherProps
  } = props;

  return (
    <PageContent title={translate('Logs')}>
      <PageToolbar>
        <PageToolbarSection>
          <PageToolbarButton
            label={translate('Refresh')}
            iconName={icons.REFRESH}
            spinningName={icons.REFRESH}
            isSpinning={isFetching}
            onPress={onRefreshPress}
          />

          <PageToolbarButton
            label={translate('Clear')}
            iconName={icons.CLEAR}
            isSpinning={clearLogExecuting}
            onPress={onClearLogsPress}
          />
        </PageToolbarSection>

        <PageToolbarSection alignContent={align.RIGHT}>
          <TableOptionsModalWrapper
            {...otherProps}
            columns={columns}
            canModifyColumns={false}
          >
            <PageToolbarButton
              label={translate('Options')}
              iconName={icons.TABLE}
            />
          </TableOptionsModalWrapper>

          <FilterMenu
            alignMenu={align.RIGHT}
            selectedFilterKey={selectedFilterKey}
            filters={filters}
            customFilters={[]}
            onFilterSelect={onFilterSelect}
          />
        </PageToolbarSection>
      </PageToolbar>

      <PageContentBody>
        {isFetching && !isPopulated && <LoadingIndicator />}

        {isPopulated && !error && !items.length && (
          <Alert kind={kinds.INFO}>{translate('NoEventsFound')}</Alert>
        )}

        {isPopulated && !error && !!items.length && (
          <div>
            <Table columns={columns} canModifyColumns={false} {...otherProps}>
              <TableBody>
                {items.map((item) => {
                  return (
                    <LogsTableRow
                      key={item.id}
                      columns={columns}
                      {...(item as Omit<
                        PropsOf<typeof LogsTableRow>,
                        'columns'
                      >)}
                    />
                  );
                })}
              </TableBody>
            </Table>

            <TablePager
              totalRecords={totalRecords}
              isFetching={isFetching}
              {...otherProps}
            />
          </div>
        )}
      </PageContentBody>
    </PageContent>
  );
}

export default LogsTable;
