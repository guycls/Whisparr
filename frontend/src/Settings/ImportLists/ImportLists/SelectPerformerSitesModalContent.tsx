import Box from '@mui/material/Box';
import { Theme } from '@mui/material/styles';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Alert from 'Components/Alert';
import TextInput from 'Components/Form/TextInput';
import Icon from 'Components/Icon';
import Button from 'Components/Link/Button';
import SpinnerButton from 'Components/Link/SpinnerButton';
import LoadingIndicator from 'Components/Loading/LoadingIndicator';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import Scroller from 'Components/Scroller/Scroller';
import Table from 'Components/Table/Table';
import TableBody from 'Components/Table/TableBody';
import { icons, kinds, scrollDirections } from 'Helpers/Props';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { AjaxError } from 'Utilities/createAjaxRequest';
import requestAction from 'Utilities/requestAction';
import translate from 'Utilities/String/translate';
import SelectPerformerSitesRow from './SelectPerformerSitesRow';

const sxModalBody = {
  display: 'flex',
  flex: '1 1 auto',
  flexDirection: 'column',
};

const sxFilterInput = (theme: Theme) => ({
  flex: '0 0 auto',
  mb: theme.spacing(1.25),
});

const sxScroller = {
  flex: '1 1 auto',
};

const sxFooter = (theme: Theme) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  overflow: 'hidden',
  [theme.breakpoints.down('md')]: {
    flexDirection: 'column',
    gap: theme.spacing(1.25),
  },
});

const sxPageInfo = (theme: Theme) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(2.5),
  [theme.breakpoints.down('md')]: {
    justifyContent: 'space-between',
    width: '100%',
  },
});

const sxPagination = (theme: Theme) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1.25),
});

const sxPageText = {
  whiteSpace: 'nowrap',
};

const sxSelectionInfo = (theme: Theme) => ({
  color: theme.palette.text.disabled,
  whiteSpace: 'nowrap',
});

const sxButtons = (theme: Theme) => ({
  display: 'flex',
  gap: theme.spacing(1.25),
  [theme.breakpoints.down('md')]: {
    justifyContent: 'flex-end',
    width: '100%',
  },
});

const PAGE_SIZE = 25;

const columns = [
  {
    name: 'title',
    label: () => translate('Site'),
    isVisible: true,
  },
  {
    name: 'sceneCount',
    label: () => translate('Scenes'),
    isVisible: true,
  },
  {
    name: 'exists',
    label: () => translate('InLibrary'),
    isVisible: true,
  },
];

interface PerformerSite {
  tvdbId: number;
  title: string;
  sceneCount: number;
  exists: boolean;
}

interface SelectPerformerSitesModalContentProps {
  providerData: AnyObject;
  onSitesSelected(excludedSiteIds: number[]): void;
  onModalClose(): void;
}

function SelectPerformerSitesModalContent(
  props: SelectPerformerSitesModalContentProps
) {
  const { providerData, onSitesSelected, onModalClose } = props;

  const [isFetching, setIsFetching] = useState(true);
  const [error, setError] = useState<AjaxError | null>(null);
  const [sites, setSites] = useState<PerformerSite[]>([]);
  const [filter, setFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedState, setSelectedState] = useState<Record<number, boolean>>(
    {}
  );

  const performerId = useMemo(() => {
    const field = providerData.fields?.find(
      (f: AnyObject) => f.name === 'performerId'
    );
    return field?.value || '';
  }, [providerData.fields]);

  // Check if this is a new import list (no ID) vs editing existing
  const isNewList = !providerData.id;

  const filteredSites = useMemo(() => {
    if (!filter) {
      return sites;
    }

    const lowerFilter = filter.toLowerCase();

    return sites.filter((site) =>
      site.title.toLowerCase().includes(lowerFilter)
    );
  }, [sites, filter]);

  const totalSites = sites.length;
  const filteredCount = filteredSites.length;
  const totalPages = Math.ceil(filteredCount / PAGE_SIZE);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const endIndex = Math.min(startIndex + PAGE_SIZE, filteredCount);
  const currentPageSites = filteredSites.slice(startIndex, endIndex);

  const selectedSiteIds = useMemo(() => {
    return Object.entries(selectedState)
      .filter(([, isSelected]) => isSelected)
      .map(([id]) => parseInt(id));
  }, [selectedState]);

  const excludedSiteIds = useMemo(() => {
    return sites.filter((s) => !selectedState[s.tvdbId]).map((s) => s.tvdbId);
  }, [sites, selectedState]);

  // Compute allSelected/allUnselected for current page only
  const allSelected = useMemo(() => {
    return (
      currentPageSites.length > 0 &&
      currentPageSites.every((s) => selectedState[s.tvdbId])
    );
  }, [currentPageSites, selectedState]);

  const allUnselected = useMemo(() => {
    return (
      currentPageSites.length === 0 ||
      currentPageSites.every((s) => !selectedState[s.tvdbId])
    );
  }, [currentPageSites, selectedState]);

  // Only fetch once when performerId is available
  useEffect(() => {
    if (!performerId) {
      return;
    }

    setIsFetching(true);
    setError(null);

    const promise = requestAction({
      provider: 'importlist',
      action: 'previewPerformer',
      providerData,
      queryParams: { performerId },
    });

    promise.done((data) => {
      const sitesWithId = (data.sites || []).map((site: AnyObject) => ({
        ...site,
        id: site.tvdbId,
      }));

      setSites(sitesWithId);

      // Set initial selection state directly
      const excludedIds = new Set(
        providerData.fields?.find(
          (f: AnyObject) => f.name === 'excludedSiteIds'
        )?.value || []
      );

      const initialState = sitesWithId.reduce(
        (acc: AnyObject, site: AnyObject) => {
          if (isNewList) {
            // New list: all sites start unselected
            acc[site.tvdbId] = false;
          } else {
            // Existing list: excluded sites are unselected, others are selected
            acc[site.tvdbId] = !excludedIds.has(site.tvdbId);
          }
          return acc;
        },
        {}
      );

      setSelectedState(initialState);
      setIsFetching(false);
    });

    promise.fail((xhr) => {
      setError(xhr);
      setIsFetching(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [performerId]);

  // Select all only affects current page
  const onSelectAllChange = useCallback(
    ({ value }: InputChanged) => {
      setSelectedState((prev) => {
        const next: AnyObject = { ...prev };
        currentPageSites.forEach((site) => {
          next[site.tvdbId] = value;
        });
        return next;
      });
    },
    [currentPageSites]
  );

  const onSelectedChange = useCallback(
    ({ id, value }: { id: number; value: boolean | null }) => {
      // Ignore null/undefined values - these come from TableSelectCell unmounting
      if (value === null || value === undefined) {
        return;
      }

      setSelectedState((prev) => ({
        ...prev,
        [id]: value,
      }));
    },
    []
  );

  const onFilterChange = useCallback(({ value }: InputChanged) => {
    setFilter(value);
    setCurrentPage(1);
  }, []);

  const onPreviousPagePress = useCallback(() => {
    setCurrentPage((prev) => Math.max(1, prev - 1));
  }, []);

  const onNextPagePress = useCallback(() => {
    setCurrentPage((prev) => Math.min(totalPages, prev + 1));
  }, [totalPages]);

  const onConfirmPress = useCallback(() => {
    onSitesSelected(excludedSiteIds);
    onModalClose();
  }, [excludedSiteIds, onSitesSelected, onModalClose]);

  return (
    <ModalContent onModalClose={onModalClose}>
      <ModalHeader>
        {translate('SelectSitesToImport')} ({totalSites}{' '}
        {totalSites === 1 ? 'site' : 'sites'})
      </ModalHeader>

      <Box sx={sxModalBody}>
        <ModalBody scrollDirection={scrollDirections.NONE}>
          {isFetching ? <LoadingIndicator /> : null}

          {!isFetching && error ? (
            <Alert kind={kinds.DANGER}>{translate('ErrorLoadingSites')}</Alert>
          ) : null}

          {!isFetching && !error && sites.length === 0 ? (
            <Alert kind={kinds.INFO}>{translate('NoSitesFound')}</Alert>
          ) : null}

          {!isFetching && !error && sites.length > 0 ? (
            <>
              <Box sx={sxFilterInput}>
                <TextInput
                  name="filter"
                  value={filter}
                  placeholder={translate('SearchSite')}
                  autoFocus={true}
                  onChange={onFilterChange}
                />
              </Box>
              <Box sx={sxScroller}>
                <Scroller autoFocus={false}>
                  <Table
                    columns={columns}
                    selectAll={true}
                    allSelected={allSelected}
                    allUnselected={allUnselected}
                    onSelectAllChange={onSelectAllChange}
                  >
                    <TableBody>
                      {currentPageSites.map((site) => (
                        <SelectPerformerSitesRow
                          key={site.tvdbId}
                          id={site.tvdbId}
                          title={site.title}
                          sceneCount={site.sceneCount}
                          exists={site.exists}
                          isSelected={selectedState[site.tvdbId]}
                          onSelectedChange={onSelectedChange}
                        />
                      ))}
                    </TableBody>
                  </Table>
                </Scroller>
              </Box>
            </>
          ) : null}
        </ModalBody>
      </Box>

      <ModalFooter sx={sxFooter}>
        <Box sx={sxPageInfo}>
          {totalPages > 1 ? (
            <Box sx={sxPagination}>
              <Button
                isDisabled={currentPage === 1}
                onPress={onPreviousPagePress}
              >
                <Icon name={icons.PAGE_PREVIOUS} />
              </Button>
              <Box component="span" sx={sxPageText}>
                Page {currentPage} of {totalPages}
              </Box>
              <Button
                isDisabled={currentPage === totalPages}
                onPress={onNextPagePress}
              >
                <Icon name={icons.PAGE_NEXT} />
              </Button>
            </Box>
          ) : null}
          <Box component="span" sx={sxSelectionInfo}>
            {selectedSiteIds.length} of {totalSites} selected
          </Box>
        </Box>

        <Box sx={sxButtons}>
          <Button onPress={onModalClose}>{translate('Cancel')}</Button>

          <SpinnerButton
            kind={kinds.SUCCESS}
            isDisabled={selectedSiteIds.length === 0}
            onPress={onConfirmPress}
          >
            {translate('Confirm')}
          </SpinnerButton>
        </Box>
      </ModalFooter>
    </ModalContent>
  );
}

export default SelectPerformerSitesModalContent;
