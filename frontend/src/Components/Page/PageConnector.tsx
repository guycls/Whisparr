import React, {
  Component,
  ComponentProps,
  ComponentType,
  ReactNode,
} from 'react';
import { connect } from 'react-redux';
import { RouteComponentProps, withRouter } from 'react-router-dom';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import {
  fetchTranslations,
  saveDimensions,
  setIsSidebarVisible,
} from 'Store/Actions/appActions';
import { fetchCustomFilters } from 'Store/Actions/customFilterActions';
import { fetchSeries } from 'Store/Actions/seriesActions';
import {
  fetchImportLists,
  fetchIndexerFlags,
  fetchLanguages,
  fetchQualityProfiles,
  fetchUISettings,
} from 'Store/Actions/settingsActions';
import { fetchStatus } from 'Store/Actions/systemActions';
import { fetchTags } from 'Store/Actions/tagActions';
import createDimensionsSelector from 'Store/Selectors/createDimensionsSelector';
import createSystemStatusSelector from 'Store/Selectors/createSystemStatusSelector';
import { AnyObject, ThunkDispatch } from 'typings/dynamic';
import ErrorPage from './ErrorPage';
import LoadingPage from './LoadingPage';
import Page from './Page';

function testLocalStorage() {
  const key = 'whisparrTest';

  try {
    localStorage.setItem(key, key);
    localStorage.removeItem(key);

    return true;
  } catch (e) {
    return false;
  }
}

const selectAppProps = createSelector(
  (state: AppState) => state.app.isSidebarVisible,
  (state: AppState) => state.app.version,
  (state: AppState) => state.app.isUpdated,
  (state: AppState) => state.app.isDisconnected,
  (isSidebarVisible, version, isUpdated, isDisconnected) => {
    return {
      isSidebarVisible,
      version,
      isUpdated,
      isDisconnected,
    };
  }
);

const selectIsPopulated = createSelector(
  (state: AppState) => state.series.isPopulated,
  (state: AppState) => state.customFilters.isPopulated,
  (state: AppState) => state.tags.isPopulated,
  (state: AppState) => state.settings.ui.isPopulated,
  (state: AppState) => state.settings.qualityProfiles.isPopulated,
  (state: AppState) => state.settings.languages.isPopulated,
  (state: AppState) => state.settings.importLists.isPopulated,
  (state: AppState) => state.settings.indexerFlags.isPopulated,
  (state: AppState) => state.system.status.isPopulated,
  (state: AppState) => state.app.translations.isPopulated,
  (
    seriesIsPopulated,
    customFiltersIsPopulated,
    tagsIsPopulated,
    uiSettingsIsPopulated,
    qualityProfilesIsPopulated,
    languagesIsPopulated,
    importListsIsPopulated,
    indexerFlagsIsPopulated,
    systemStatusIsPopulated,
    translationsIsPopulated
  ) => {
    return (
      seriesIsPopulated &&
      customFiltersIsPopulated &&
      tagsIsPopulated &&
      uiSettingsIsPopulated &&
      qualityProfilesIsPopulated &&
      languagesIsPopulated &&
      importListsIsPopulated &&
      indexerFlagsIsPopulated &&
      systemStatusIsPopulated &&
      translationsIsPopulated
    );
  }
);

const selectErrors = createSelector(
  (state: AppState) => state.series.error,
  (state: AppState) => state.customFilters.error,
  (state: AppState) => state.tags.error,
  (state: AppState) => state.settings.ui.error,
  (state: AppState) => state.settings.qualityProfiles.error,
  (state: AppState) => state.settings.languages.error,
  (state: AppState) => state.settings.importLists.error,
  (state: AppState) => state.settings.indexerFlags.error,
  (state: AppState) => state.system.status.error,
  (state: AppState) => state.app.translations.error,
  (
    seriesError,
    customFiltersError,
    tagsError,
    uiSettingsError,
    qualityProfilesError,
    languagesError,
    importListsError,
    indexerFlagsError,
    systemStatusError,
    translationsError
  ) => {
    const hasError = !!(
      seriesError ||
      customFiltersError ||
      tagsError ||
      uiSettingsError ||
      qualityProfilesError ||
      languagesError ||
      importListsError ||
      indexerFlagsError ||
      systemStatusError ||
      translationsError
    );

    return {
      hasError,
      seriesError,
      customFiltersError,
      tagsError,
      uiSettingsError,
      qualityProfilesError,
      languagesError,
      importListsError,
      indexerFlagsError,
      systemStatusError,
      translationsError,
    };
  }
);

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.settings.ui.item.enableColorImpairedMode,
    selectIsPopulated,
    selectErrors,
    selectAppProps,
    createDimensionsSelector(),
    createSystemStatusSelector(),
    (
      enableColorImpairedMode,
      isPopulated,
      errors,
      app,
      dimensions,
      systemStatus
    ) => {
      return {
        ...app,
        ...errors,
        isPopulated,
        isSmallScreen: dimensions.isSmallScreen,
        authenticationEnabled: systemStatus.authentication !== 'none',
        enableColorImpairedMode,
      };
    }
  );
}

function createMapDispatchToProps(dispatch: ThunkDispatch, _props: AnyObject) {
  return {
    dispatchFetchSeries() {
      dispatch(fetchSeries());
    },
    dispatchFetchCustomFilters() {
      dispatch(fetchCustomFilters());
    },
    dispatchFetchTags() {
      dispatch(fetchTags());
    },
    dispatchFetchQualityProfiles() {
      dispatch(fetchQualityProfiles());
    },
    dispatchFetchLanguages() {
      dispatch(fetchLanguages());
    },
    dispatchFetchImportLists() {
      dispatch(fetchImportLists());
    },
    dispatchFetchIndexerFlags() {
      dispatch(fetchIndexerFlags());
    },
    dispatchFetchUISettings() {
      dispatch(fetchUISettings());
    },
    dispatchFetchStatus() {
      dispatch(fetchStatus());
    },
    dispatchFetchTranslations() {
      dispatch(fetchTranslations());
    },
    onResize(dimensions: AppState['app']['dimensions']) {
      dispatch(saveDimensions(dimensions));
    },
    onSidebarVisibleChange(isSidebarVisible: boolean) {
      dispatch(setIsSidebarVisible({ isSidebarVisible }));
    },
  };
}

interface PageConnectorProps
  extends Omit<ComponentProps<typeof Page>, 'onSidebarToggle' | 'className'>,
    Omit<ComponentProps<typeof ErrorPage>, 'isLocalStorageSupported'> {
  isPopulated: boolean;
  hasError: boolean;
  isSidebarVisible: boolean;
  dispatchFetchSeries(): void;
  dispatchFetchCustomFilters(): void;
  dispatchFetchTags(): void;
  dispatchFetchQualityProfiles(): void;
  dispatchFetchLanguages(): void;
  dispatchFetchImportLists(): void;
  dispatchFetchIndexerFlags(): void;
  dispatchFetchUISettings(): void;
  dispatchFetchStatus(): void;
  dispatchFetchTranslations(): void;
  onSidebarVisibleChange(value: boolean): void;
}

interface PageConnectorState {
  isLocalStorageSupported: boolean;
}

class PageConnector extends Component<PageConnectorProps, PageConnectorState> {
  //
  // Lifecycle

  constructor(props: PageConnectorProps, context: unknown) {
    super(props, context);

    this.state = {
      isLocalStorageSupported: testLocalStorage(),
    };
  }

  componentDidMount() {
    if (!this.props.isPopulated) {
      this.props.dispatchFetchSeries();
      this.props.dispatchFetchCustomFilters();
      this.props.dispatchFetchTags();
      this.props.dispatchFetchQualityProfiles();
      this.props.dispatchFetchLanguages();
      this.props.dispatchFetchImportLists();
      this.props.dispatchFetchIndexerFlags();
      this.props.dispatchFetchUISettings();
      this.props.dispatchFetchStatus();
      this.props.dispatchFetchTranslations();
    }
  }

  //
  // Listeners

  onSidebarToggle = () => {
    this.props.onSidebarVisibleChange(!this.props.isSidebarVisible);
  };

  //
  // Render

  render() {
    const {
      isPopulated,
      hasError,
      dispatchFetchSeries,
      dispatchFetchTags,
      dispatchFetchQualityProfiles,
      dispatchFetchLanguages,
      dispatchFetchImportLists,
      dispatchFetchIndexerFlags,
      dispatchFetchUISettings,
      dispatchFetchStatus,
      dispatchFetchTranslations,
      ...otherProps
    } = this.props;

    if (hasError || !this.state.isLocalStorageSupported) {
      return <ErrorPage {...this.state} {...otherProps} />;
    }

    if (isPopulated) {
      return <Page {...otherProps} onSidebarToggle={this.onSidebarToggle} />;
    }

    return <LoadingPage />;
  }
}

export default withRouter(
  connect(
    createMapStateToProps,
    createMapDispatchToProps
  )(PageConnector) as ComponentType<
    RouteComponentProps & { children?: ReactNode }
  >
);
