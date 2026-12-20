import * as signalR from '@microsoft/signalr';
import { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import { Error } from 'App/State/AppSectionState';
import AppState from 'App/State/AppState';
import { setAppValue, setVersion, showMessage } from 'Store/Actions/appActions';
import { removeItem, update, updateItem } from 'Store/Actions/baseActions';
import {
  fetchCommands,
  finishCommand,
  updateCommand,
} from 'Store/Actions/commandActions';
import { fetchQueue, fetchQueueDetails } from 'Store/Actions/queueActions';
import { fetchRootFolders } from 'Store/Actions/rootFolderActions';
import { fetchSeries } from 'Store/Actions/seriesActions';
import { fetchQualityDefinitions } from 'Store/Actions/settingsActions';
import { fetchHealth } from 'Store/Actions/systemActions';
import { fetchTagDetails, fetchTags } from 'Store/Actions/tagActions';
import { AnyObject, AnyValue } from 'typings/dynamic';
import { repopulatePage } from 'Utilities/pagePopulator';
import titleCase from 'Utilities/String/titleCase';

function getHandlerName(name: string) {
  name = titleCase(name);
  name = name.replace('/', '');

  return `handle${name}`;
}

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.app.isReconnecting,
    (state: AppState) => state.app.isDisconnected,
    (state: AppState) => state.queue.paged.isPopulated,
    (isReconnecting, isDisconnected, isQueuePopulated) => {
      return {
        isReconnecting,
        isDisconnected,
        isQueuePopulated,
      };
    }
  );
}

const mapDispatchToProps = {
  dispatchFetchCommands: fetchCommands,
  dispatchUpdateCommand: updateCommand,
  dispatchFinishCommand: finishCommand,
  dispatchSetAppValue: setAppValue,
  dispatchSetVersion: setVersion,
  dispatchUpdate: update,
  dispatchUpdateItem: updateItem,
  dispatchRemoveItem: removeItem,
  dispatchFetchHealth: fetchHealth,
  dispatchFetchQualityDefinitions: fetchQualityDefinitions,
  dispatchFetchQueue: fetchQueue,
  dispatchFetchQueueDetails: fetchQueueDetails,
  dispatchFetchRootFolders: fetchRootFolders,
  dispatchFetchSeries: fetchSeries,
  dispatchFetchTags: fetchTags,
  dispatchFetchTagDetails: fetchTagDetails,
  dispatchShowMessage: showMessage,
};

function Logger(this: AnyObject, minimumLogLevel: unknown) {
  this.minimumLogLevel = minimumLogLevel;
}

Logger.prototype.cleanse = function (message: AnyObject) {
  const apikey = new RegExp(
    `access_token=${encodeURIComponent(window.Whisparr.apiKey)}`,
    'g'
  );
  return message.replace(apikey, 'access_token=(removed)');
};

Logger.prototype.log = function (logLevel: number, message: AnyObject) {
  // see https://github.com/aspnet/AspNetCore/blob/21c9e2cc954c10719878839cd3f766aca5f57b34/src/SignalR/clients/ts/signalr/src/Utils.ts#L147
  if (logLevel >= this.minimumLogLevel) {
    switch (logLevel) {
      case signalR.LogLevel.Critical:
      case signalR.LogLevel.Error:
        console.error(
          `[signalR] ${signalR.LogLevel[logLevel]}: ${this.cleanse(message)}`
        );
        break;
      case signalR.LogLevel.Warning:
        console.warn(
          `[signalR] ${signalR.LogLevel[logLevel]}: ${this.cleanse(message)}`
        );
        break;
      case signalR.LogLevel.Information:
        console.info(
          `[signalR] ${signalR.LogLevel[logLevel]}: ${this.cleanse(message)}`
        );
        break;
      default:
        // console.debug only goes to attached debuggers in Node, so we use console.log for Trace and Debug
        console.log(
          `[signalR] ${signalR.LogLevel[logLevel]}: ${this.cleanse(message)}`
        );
        break;
    }
  }
};

interface SignalRConnectorProps {
  isReconnecting: boolean;
  isDisconnected: boolean;
  isQueuePopulated: boolean;
  dispatchFetchCommands(): void;
  dispatchUpdateCommand(resource: unknown): void;
  dispatchFinishCommand(resource: unknown): void;
  dispatchSetAppValue(payload: AnyObject): void;
  dispatchSetVersion(payload: { version: unknown }): void;
  dispatchUpdate(payload: { section: string; data: AnyObject }): void;
  dispatchUpdateItem(payload: AnyObject): void;
  dispatchRemoveItem(payload: { section: string; id: number }): void;
  dispatchFetchHealth(): void;
  dispatchFetchQualityDefinitions(): void;
  dispatchFetchQueue(): void;
  dispatchFetchQueueDetails(): void;
  dispatchFetchRootFolders(): void;
  dispatchFetchSeries(): void;
  dispatchFetchTags(): void;
  dispatchFetchTagDetails(): void;
  dispatchShowMessage(payload: {
    id: string;
    name: string;
    message: string;
    type: string;
    hideAfter: unknown;
  }): void;
}

class SignalRConnector extends Component<SignalRConnectorProps> {
  connection: AnyObject | null;

  //
  // Lifecycle

  constructor(props: SignalRConnectorProps, context: unknown) {
    super(props, context);

    this.connection = null;
  }

  componentDidMount() {
    console.log('[signalR] starting');

    const url = `${window.Whisparr.urlBase}/signalr/messages`;

    this.connection = new signalR.HubConnectionBuilder()
      .configureLogging(new (Logger as AnyValue)(signalR.LogLevel.Information))
      .withUrl(
        `${url}?access_token=${encodeURIComponent(window.Whisparr.apiKey)}`
      )
      .withAutomaticReconnect({
        nextRetryDelayInMilliseconds: (retryContext) => {
          if (retryContext.elapsedMilliseconds > 180000) {
            this.props.dispatchSetAppValue({ isDisconnected: true });
          }
          return Math.min(retryContext.previousRetryCount, 10) * 1000;
        },
      })
      .build();

    this.connection.onreconnecting(this.onReconnecting);
    this.connection.onreconnected(this.onReconnected);
    this.connection.onclose(this.onClose);

    this.connection.on('receiveMessage', this.onReceiveMessage);

    this.connection.start().then(this.onStart, this.onStartFail);
  }

  componentWillUnmount() {
    (this.connection as AnyObject).stop();
    this.connection = null;
  }

  //
  // Control
  handleMessage = (message: AnyObject) => {
    const { name, body } = message;

    const handler = (this as AnyObject)[getHandlerName(name)];

    if (handler) {
      handler(body);
      return;
    }

    console.error(`signalR: Unable to find handler for ${name}`);
  };

  handleCalendar = (body: AnyObject) => {
    if (body.action === 'updated') {
      this.props.dispatchUpdateItem({
        section: 'calendar',
        updateOnly: true,
        ...body.resource,
      });
    }
  };

  handleCommand = (body: AnyObject) => {
    if (body.action === 'sync') {
      this.props.dispatchFetchCommands();
      return;
    }

    const resource = body.resource;
    const status = resource.status;

    // Both successful and failed commands need to be
    // completed, otherwise they spin until they timeout.

    if (
      status === 'completed' ||
      status === 'failed' ||
      status === 'cancelled' ||
      status === 'aborted'
    ) {
      this.props.dispatchFinishCommand(resource);
    } else {
      this.props.dispatchUpdateCommand(resource);
    }
  };

  handleEpisode = (body: AnyObject) => {
    if (body.action === 'updated') {
      this.props.dispatchUpdateItem({
        section: 'episodes',
        updateOnly: true,
        ...body.resource,
      });

      this.props.dispatchUpdateItem({
        section: 'seriesDetails.unifiedGrid',
        updateOnly: true,
        ...body.resource,
      });
    }
  };

  handleEpisodefile = (body: AnyObject) => {
    const section = 'episodeFiles';

    if (body.action === 'updated') {
      this.props.dispatchUpdateItem({ section, ...body.resource });

      // Repopulate the page to handle recently imported file
      repopulatePage('episodeFileUpdated');
    } else if (body.action === 'deleted') {
      this.props.dispatchRemoveItem({ section, id: body.resource.id });

      repopulatePage('episodeFileDeleted');
    }
  };

  handleHealth = () => {
    this.props.dispatchFetchHealth();
  };

  handleNotification = (body: AnyObject) => {
    const type = body.type || 'error';

    this.props.dispatchShowMessage({
      id: `notification-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      name: 'Notification',
      message: body.message,
      type,
      hideAfter: type === 'error' || type === 'warning' ? 0 : 4,
    });
  };

  handleSeries = (body: AnyObject) => {
    const action = body.action;
    const section = 'series';

    if (action === 'updated') {
      this.props.dispatchUpdateItem({ section, ...body.resource });

      repopulatePage('seriesUpdated', body);
    } else if (action === 'deleted') {
      this.props.dispatchRemoveItem({ section, id: body.resource.id });
    }
  };

  handleQualitydefinition = () => {
    this.props.dispatchFetchQualityDefinitions();
  };

  handleQueue = () => {
    if (this.props.isQueuePopulated) {
      this.props.dispatchFetchQueue();
    }
  };

  handleQueueDetails = () => {
    this.props.dispatchFetchQueueDetails();
  };

  handleQueueStatus = (body: AnyObject) => {
    this.props.dispatchUpdate({ section: 'queue.status', data: body.resource });
  };

  handleVersion = (body: AnyObject) => {
    const version = body.version;

    this.props.dispatchSetVersion({ version });
  };

  handleWantedCutoff = (body: AnyObject) => {
    if (body.action === 'updated') {
      this.props.dispatchUpdateItem({
        section: 'wanted.cutoffUnmet',
        updateOnly: true,
        ...body.resource,
      });
    }
  };

  handleWantedMissing = (body: AnyObject) => {
    if (body.action === 'updated') {
      this.props.dispatchUpdateItem({
        section: 'wanted.missing',
        updateOnly: true,
        ...body.resource,
      });
    }
  };

  handleSystemTask = () => {
    this.props.dispatchFetchCommands();
  };

  handleRootfolder = () => {
    this.props.dispatchFetchRootFolders();
  };

  handleTag = (body: AnyObject) => {
    if (body.action === 'sync') {
      this.props.dispatchFetchTags();
      this.props.dispatchFetchTagDetails();
      return;
    }
  };

  //
  // Listeners

  onStartFail = (error: Error) => {
    console.error('[signalR] failed to connect');
    console.error(error);

    this.props.dispatchSetAppValue({
      isConnected: false,
      isReconnecting: false,
      isDisconnected: false,
      isRestarting: false,
    });
  };

  onStart = () => {
    console.debug('[signalR] connected');

    this.props.dispatchSetAppValue({
      isConnected: true,
      isReconnecting: false,
      isDisconnected: false,
      isRestarting: false,
    });
  };

  onReconnecting = () => {
    this.props.dispatchSetAppValue({ isReconnecting: true });
  };

  onReconnected = () => {
    const { dispatchFetchCommands, dispatchFetchSeries, dispatchSetAppValue } =
      this.props;

    dispatchSetAppValue({
      isConnected: true,
      isReconnecting: false,
      isDisconnected: false,
      isRestarting: false,
    });

    // Repopulate the page (if a repopulator is set) to ensure things
    // are in sync after reconnecting.
    dispatchFetchSeries();
    dispatchFetchCommands();
    repopulatePage();
  };

  onClose = () => {
    console.debug('[signalR] connection closed');
  };

  onReceiveMessage = (message: AnyObject) => {
    console.debug('[signalR] received', message.name, message.body);

    this.handleMessage(message);
  };

  //
  // Render

  render() {
    return null;
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(SignalRConnector);
