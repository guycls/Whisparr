import PropTypes from 'prop-types';
import React, { Suspense } from 'react';
import { Redirect, Route } from 'react-router-dom';
import LoadingIndicator from 'Components/Loading/LoadingIndicator';
import NotFound from 'Components/NotFound';
import Switch from 'Components/Router/Switch';
import SeriesDetailsPageConnector from 'Series/Details/SeriesDetailsPageConnector';
import SeriesIndex from 'Series/Index/SeriesIndex';
import getPathWithUrlBase from 'Utilities/getPathWithUrlBase';
import lazyPage from './lazyPage';

// Pages in the same chunk are downloaded together, the first time one of them is opened
const Blocklist = lazyPage(
  () =>
    import(/* webpackChunkName: "activity" */ 'Activity/Blocklist/Blocklist')
);
const History = lazyPage(
  () => import(/* webpackChunkName: "activity" */ 'Activity/History/History')
);
const Queue = lazyPage(
  () => import(/* webpackChunkName: "activity" */ 'Activity/Queue/Queue')
);
const AddNewSeriesConnector = lazyPage(
  () =>
    import(
      /* webpackChunkName: "add" */ 'AddSeries/AddNewSeries/AddNewSeriesConnector'
    )
);
const ImportSeries = lazyPage(
  () =>
    import(/* webpackChunkName: "add" */ 'AddSeries/ImportSeries/ImportSeries')
);
const CalendarPageConnector = lazyPage(
  () =>
    import(/* webpackChunkName: "calendar" */ 'Calendar/CalendarPageConnector')
);
const CustomFormatSettingsPage = lazyPage(
  () =>
    import(
      /* webpackChunkName: "settings" */ 'Settings/CustomFormats/CustomFormatSettingsPage'
    )
);
const DownloadClientSettingsConnector = lazyPage(
  () =>
    import(
      /* webpackChunkName: "settings" */ 'Settings/DownloadClients/DownloadClientSettingsConnector'
    )
);
const GeneralSettingsConnector = lazyPage(
  () =>
    import(
      /* webpackChunkName: "settings" */ 'Settings/General/GeneralSettingsConnector'
    )
);
const ImportListSettingsConnector = lazyPage(
  () =>
    import(
      /* webpackChunkName: "settings" */ 'Settings/ImportLists/ImportListSettingsConnector'
    )
);
const IndexerSettingsConnector = lazyPage(
  () =>
    import(
      /* webpackChunkName: "settings" */ 'Settings/Indexers/IndexerSettingsConnector'
    )
);
const MediaManagementConnector = lazyPage(
  () =>
    import(
      /* webpackChunkName: "settings" */ 'Settings/MediaManagement/MediaManagementConnector'
    )
);
const MetadataSettings = lazyPage(
  () =>
    import(
      /* webpackChunkName: "settings" */ 'Settings/Metadata/MetadataSettings'
    )
);
const MetadataSourceSettingsConnector = lazyPage(
  () =>
    import(
      /* webpackChunkName: "settings" */ 'Settings/MetadataSource/MetadataSourceSettingsConnector'
    )
);
const NotificationSettings = lazyPage(
  () =>
    import(
      /* webpackChunkName: "settings" */ 'Settings/Notifications/NotificationSettingsConnector'
    )
);
const Profiles = lazyPage(
  () => import(/* webpackChunkName: "settings" */ 'Settings/Profiles/Profiles')
);
const QualityConnector = lazyPage(
  () =>
    import(
      /* webpackChunkName: "settings" */ 'Settings/Quality/QualityConnector'
    )
);
const Settings = lazyPage(
  () => import(/* webpackChunkName: "settings" */ 'Settings/Settings')
);
const TagSettings = lazyPage(
  () => import(/* webpackChunkName: "settings" */ 'Settings/Tags/TagSettings')
);
const UISettingsConnector = lazyPage(
  () =>
    import(/* webpackChunkName: "settings" */ 'Settings/UI/UISettingsConnector')
);
const BackupsConnector = lazyPage(
  () =>
    import(/* webpackChunkName: "system" */ 'System/Backup/BackupsConnector')
);
const LogsTableConnector = lazyPage(
  () =>
    import(/* webpackChunkName: "system" */ 'System/Events/LogsTableConnector')
);
const Logs = lazyPage(
  () => import(/* webpackChunkName: "system" */ 'System/Logs/Logs')
);
const Status = lazyPage(
  () => import(/* webpackChunkName: "system" */ 'System/Status/Status')
);
const Tasks = lazyPage(
  () => import(/* webpackChunkName: "system" */ 'System/Tasks/Tasks')
);
const Updates = lazyPage(
  () => import(/* webpackChunkName: "system" */ 'System/Updates/Updates')
);
const CutoffUnmetConnector = lazyPage(
  () =>
    import(
      /* webpackChunkName: "activity" */ 'Wanted/CutoffUnmet/CutoffUnmetConnector'
    )
);
const MissingConnector = lazyPage(
  () =>
    import(/* webpackChunkName: "activity" */ 'Wanted/Missing/MissingConnector')
);

function AppRoutes() {
  return (
    <Suspense fallback={<LoadingIndicator />}>
      <Switch>
        {/*
            Series
          */}

        <Route
          exact={true}
          path="/"
          render={(routeProps) => (
            <SeriesIndex {...routeProps} seriesType="standard" />
          )}
        />

        {window.Whisparr.urlBase && (
          <Route
            exact={true}
            path="/"
            // eslint-disable-next-line @typescript-eslint/ban-ts-comment
            // @ts-ignore
            addUrlBase={false}
            render={() => {
              return <Redirect to={getPathWithUrlBase('/')} />;
            }}
          />
        )}

        <Route path="/add/new" component={AddNewSeriesConnector} />

        <Route path="/add/import" component={ImportSeries} />

        <Route
          exact={true}
          path="/jav"
          render={(routeProps) => (
            <SeriesIndex {...routeProps} seriesType="jav" />
          )}
        />

        <Route
          path="/jav/add/new"
          render={(routeProps) => (
            <AddNewSeriesConnector {...routeProps} defaultSeriesType="jav" />
          )}
        />

        <Route
          path="/serieseditor"
          exact={true}
          render={() => {
            return <Redirect to={getPathWithUrlBase('/')} />;
          }}
        />

        <Route
          path="/seasonpass"
          exact={true}
          render={() => {
            return <Redirect to={getPathWithUrlBase('/')} />;
          }}
        />

        <Route path="/site/:titleSlug" component={SeriesDetailsPageConnector} />

        {/*
            Calendar
          */}

        <Route path="/calendar" component={CalendarPageConnector} />

        {/*
            Activity
          */}

        <Route path="/activity/history" component={History} />

        <Route path="/activity/queue" component={Queue} />

        <Route path="/activity/blocklist" component={Blocklist} />

        {/*
            Wanted
          */}

        <Route path="/wanted/missing" component={MissingConnector} />

        <Route path="/wanted/cutoffunmet" component={CutoffUnmetConnector} />

        {/*
            Settings
          */}

        <Route exact={true} path="/settings" component={Settings} />

        <Route
          path="/settings/mediamanagement"
          component={MediaManagementConnector}
        />

        <Route path="/settings/profiles" component={Profiles} />

        <Route path="/settings/quality" component={QualityConnector} />

        <Route
          path="/settings/customformats"
          component={CustomFormatSettingsPage}
        />

        <Route path="/settings/indexers" component={IndexerSettingsConnector} />

        <Route
          path="/settings/downloadclients"
          component={DownloadClientSettingsConnector}
        />

        <Route
          path="/settings/importlists"
          component={ImportListSettingsConnector}
        />

        <Route path="/settings/connect" component={NotificationSettings} />

        <Route path="/settings/metadata" component={MetadataSettings} />

        <Route
          path="/settings/metadatasource"
          component={MetadataSourceSettingsConnector}
        />

        <Route path="/settings/tags" component={TagSettings} />

        <Route path="/settings/general" component={GeneralSettingsConnector} />

        <Route path="/settings/ui" component={UISettingsConnector} />

        {/*
            System
          */}

        <Route path="/system/status" component={Status} />

        <Route path="/system/tasks" component={Tasks} />

        <Route path="/system/backup" component={BackupsConnector} />

        <Route path="/system/updates" component={Updates} />

        <Route path="/system/events" component={LogsTableConnector} />

        <Route path="/system/logs/files" component={Logs} />

        {/*
            Not Found
          */}

        <Route path="*" component={NotFound} />
      </Switch>
    </Suspense>
  );
}

AppRoutes.propTypes = {
  app: PropTypes.func.isRequired,
};

export default AppRoutes;
