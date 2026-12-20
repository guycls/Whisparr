import Box from '@mui/material/Box';
import React, { Component, ComponentType } from 'react';
import { CustomFilter, Filter } from 'App/State/AppState';
import Measure from 'Components/Measure';
import FilterMenu from 'Components/Menu/FilterMenu';
import PageContent from 'Components/Page/PageContent';
import PageContentBody from 'Components/Page/PageContentBody';
import PageToolbar from 'Components/Page/Toolbar/PageToolbar';
import PageToolbarButton from 'Components/Page/Toolbar/PageToolbarButton';
import PageToolbarSection from 'Components/Page/Toolbar/PageToolbarSection';
import PageToolbarSeparator from 'Components/Page/Toolbar/PageToolbarSeparator';
import { align, icons } from 'Helpers/Props';
import NoSeries from 'Series/NoSeries';
import translate from 'Utilities/String/translate';
import CalendarConnector from './CalendarConnector';
import CalendarFilterModal from './CalendarFilterModal';
import CalendarLinkModal from './iCal/CalendarLinkModal';
import LegendConnector from './Legend/LegendConnector';
import CalendarOptionsModal from './Options/CalendarOptionsModal';

const MINIMUM_DAY_WIDTH = 120;

interface CalendarPageProps {
  selectedFilterKey: string;
  filters: Filter[];
  customFilters: CustomFilter[];
  hasSeries: boolean;
  missingEpisodeIds: number[];
  isRssSyncExecuting: boolean;
  isSearchingForMissing: boolean;
  useCurrentPage: boolean;
  onSearchMissingPress(missingEpisodeIds: number[]): void;
  onDaysCountChange(days: unknown): void;
  onRssSyncPress(): void;
  onFilterSelect(filterKey: string | number): void;
}

interface CalendarPageState {
  isCalendarLinkModalOpen: boolean;
  isOptionsModalOpen: boolean;
  width: number;
}

class CalendarPage extends Component<CalendarPageProps, CalendarPageState> {
  //
  // Lifecycle

  constructor(props: CalendarPageProps, context: unknown) {
    super(props, context);

    this.state = {
      isCalendarLinkModalOpen: false,
      isOptionsModalOpen: false,
      width: 0,
    };
  }

  //
  // Listeners

  onMeasure = ({ width }: { width: number }) => {
    this.setState({ width });
    const days = Math.max(
      3,
      Math.min(7, Math.floor(width / MINIMUM_DAY_WIDTH))
    );

    this.props.onDaysCountChange(days);
  };

  onGetCalendarLinkPress = () => {
    this.setState({ isCalendarLinkModalOpen: true });
  };

  onGetCalendarLinkModalClose = () => {
    this.setState({ isCalendarLinkModalOpen: false });
  };

  onOptionsPress = () => {
    this.setState({ isOptionsModalOpen: true });
  };

  onOptionsModalClose = () => {
    this.setState({ isOptionsModalOpen: false });
  };

  onSearchMissingPress = () => {
    const { missingEpisodeIds, onSearchMissingPress } = this.props;

    onSearchMissingPress(missingEpisodeIds);
  };

  //
  // Render

  render() {
    const {
      selectedFilterKey,
      filters,
      customFilters,
      hasSeries,
      missingEpisodeIds,
      isRssSyncExecuting,
      isSearchingForMissing,
      useCurrentPage,
      onRssSyncPress,
      onFilterSelect,
    } = this.props;

    const { isCalendarLinkModalOpen, isOptionsModalOpen } = this.state;

    const isMeasured = this.state.width > 0;
    const PageComponent = (
      hasSeries ? CalendarConnector : NoSeries
    ) as ComponentType<{ useCurrentPage: boolean }>;

    return (
      <PageContent title={translate('Calendar')}>
        <PageToolbar>
          <PageToolbarSection>
            <PageToolbarButton
              label={translate('ICalLink')}
              iconName={icons.CALENDAR}
              onPress={this.onGetCalendarLinkPress}
            />

            <PageToolbarSeparator />

            <PageToolbarButton
              label={translate('RssSync')}
              iconName={icons.RSS}
              isSpinning={isRssSyncExecuting}
              onPress={onRssSyncPress}
            />

            <PageToolbarButton
              label={translate('SearchForMissing')}
              iconName={icons.SEARCH}
              isDisabled={!missingEpisodeIds.length}
              isSpinning={isSearchingForMissing}
              onPress={this.onSearchMissingPress}
            />
          </PageToolbarSection>

          <PageToolbarSection alignContent={align.RIGHT}>
            <PageToolbarButton
              label={translate('Options')}
              iconName={icons.POSTER}
              onPress={this.onOptionsPress}
            />

            <FilterMenu
              alignMenu={align.RIGHT}
              isDisabled={!hasSeries}
              selectedFilterKey={selectedFilterKey}
              filters={filters}
              customFilters={customFilters}
              filterModalConnectorComponent={CalendarFilterModal}
              onFilterSelect={onFilterSelect}
            />
          </PageToolbarSection>
        </PageToolbar>

        <Box
          component={PageContentBody}
          sx={{
            display: 'flex',
            flex: '1 0 1px',
            flexDirection: 'column',
            minHeight: 0,
            '@media (max-width: 767.95px)': {
              flexBasis: 'auto',
              overflowY: 'hidden',
            },
            '& > .MuiBox-root': {
              display: 'flex',
              flexDirection: 'column',
              flexGrow: 1,
              width: '100%',
              minHeight: 0,
            },
          }}
        >
          <Measure whitelist={['width']} onMeasure={this.onMeasure}>
            {isMeasured ? (
              <PageComponent useCurrentPage={useCurrentPage} />
            ) : (
              <div />
            )}
          </Measure>

          {hasSeries && <LegendConnector />}
        </Box>

        <CalendarLinkModal
          isOpen={isCalendarLinkModalOpen}
          onModalClose={this.onGetCalendarLinkModalClose}
        />

        <CalendarOptionsModal
          isOpen={isOptionsModalOpen}
          onModalClose={this.onOptionsModalClose}
        />
      </PageContent>
    );
  }
}

export default CalendarPage;
