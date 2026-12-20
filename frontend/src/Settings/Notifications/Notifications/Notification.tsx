import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import React, { Component } from 'react';
import { Tag } from 'App/State/TagsAppState';
import Card from 'Components/Card';
import Label from 'Components/Label';
import ConfirmModal from 'Components/Modal/ConfirmModal';
import TagList from 'Components/TagList';
import { kinds } from 'Helpers/Props';
import translate from 'Utilities/String/translate';
import EditNotificationModalConnector from './EditNotificationModalConnector';

interface NotificationProps {
  id: number;
  name: string;
  onGrab: boolean;
  onDownload: boolean;
  onUpgrade: boolean;
  onImportComplete: boolean;
  onRename: boolean;
  onSeriesAdd: boolean;
  onSeriesDelete: boolean;
  onEpisodeFileDelete: boolean;
  onEpisodeFileDeleteForUpgrade: boolean;
  onHealthIssue: boolean;
  onHealthRestored: boolean;
  onApplicationUpdate: boolean;
  onManualInteractionRequired: boolean;
  supportsOnGrab: boolean;
  supportsOnDownload: boolean;
  supportsOnImportComplete: boolean;
  supportsOnSeriesAdd: boolean;
  supportsOnSeriesDelete: boolean;
  supportsOnEpisodeFileDelete: boolean;
  supportsOnEpisodeFileDeleteForUpgrade: boolean;
  supportsOnUpgrade: boolean;
  supportsOnRename: boolean;
  supportsOnHealthIssue: boolean;
  supportsOnHealthRestored: boolean;
  supportsOnApplicationUpdate: boolean;
  supportsOnManualInteractionRequired: boolean;
  tags: number[];
  tagList: Tag[];
  onConfirmDeleteNotification(id: number): void;
}

interface NotificationState {
  isEditNotificationModalOpen: boolean;
  isDeleteNotificationModalOpen: boolean;
}

class Notification extends Component<NotificationProps, NotificationState> {
  //
  // Lifecycle

  constructor(props: NotificationProps, context: unknown) {
    super(props, context);

    this.state = {
      isEditNotificationModalOpen: false,
      isDeleteNotificationModalOpen: false,
    };
  }

  //
  // Listeners

  onEditNotificationPress = () => {
    this.setState({ isEditNotificationModalOpen: true });
  };

  onEditNotificationModalClose = () => {
    this.setState({ isEditNotificationModalOpen: false });
  };

  onDeleteNotificationPress = () => {
    this.setState({
      isEditNotificationModalOpen: false,
      isDeleteNotificationModalOpen: true,
    });
  };

  onDeleteNotificationModalClose = () => {
    this.setState({ isDeleteNotificationModalOpen: false });
  };

  onConfirmDeleteNotification = () => {
    this.props.onConfirmDeleteNotification(this.props.id);
  };

  //
  // Render

  render() {
    const {
      id,
      name,
      onGrab,
      onDownload,
      onUpgrade,
      onImportComplete,
      onRename,
      onSeriesAdd,
      onSeriesDelete,
      onEpisodeFileDelete,
      onEpisodeFileDeleteForUpgrade,
      onHealthIssue,
      onHealthRestored,
      onApplicationUpdate,
      onManualInteractionRequired,
      supportsOnGrab,
      supportsOnDownload,
      supportsOnUpgrade,
      supportsOnImportComplete,
      supportsOnRename,
      supportsOnSeriesAdd,
      supportsOnSeriesDelete,
      supportsOnEpisodeFileDelete,
      supportsOnEpisodeFileDeleteForUpgrade,
      supportsOnHealthIssue,
      supportsOnHealthRestored,
      supportsOnApplicationUpdate,
      supportsOnManualInteractionRequired,
      tags,
      tagList,
    } = this.props;

    return (
      <Box
        sx={(theme) => ({
          width: 290,
          m: theme.spacing(1.25),
        })}
      >
        <Card overlayContent={true} onPress={this.onEditNotificationPress}>
          <Box sx={(theme) => ({ p: theme.spacing(1.25) })}>
            <Typography
              sx={(theme) => ({
                mb: theme.spacing(2.5),
                fontWeight: 300,
                fontSize: 24,
                overflow: 'hidden',
                maxWidth: '100%',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              })}
            >
              {name}
            </Typography>

            {supportsOnGrab && onGrab ? (
              <Label kind={kinds.SUCCESS}>{translate('OnGrab')}</Label>
            ) : null}

            {supportsOnDownload && onDownload ? (
              <Label kind={kinds.SUCCESS}>{translate('OnFileImport')}</Label>
            ) : null}

            {supportsOnUpgrade && onDownload && onUpgrade ? (
              <Label kind={kinds.SUCCESS}>{translate('OnUpgrade')}</Label>
            ) : null}

            {supportsOnImportComplete && onImportComplete ? (
              <Label kind={kinds.SUCCESS}>
                {translate('OnImportComplete')}
              </Label>
            ) : null}

            {supportsOnRename && onRename ? (
              <Label kind={kinds.SUCCESS}>{translate('OnRename')}</Label>
            ) : null}

            {supportsOnHealthIssue && onHealthIssue ? (
              <Label kind={kinds.SUCCESS}>{translate('OnHealthIssue')}</Label>
            ) : null}

            {supportsOnHealthRestored && onHealthRestored ? (
              <Label kind={kinds.SUCCESS}>
                {translate('OnHealthRestored')}
              </Label>
            ) : null}

            {supportsOnApplicationUpdate && onApplicationUpdate ? (
              <Label kind={kinds.SUCCESS}>
                {translate('OnApplicationUpdate')}
              </Label>
            ) : null}

            {supportsOnSeriesAdd && onSeriesAdd ? (
              <Label kind={kinds.SUCCESS}>{translate('OnSiteAdd')}</Label>
            ) : null}

            {supportsOnSeriesDelete && onSeriesDelete ? (
              <Label kind={kinds.SUCCESS}>{translate('OnSiteDelete')}</Label>
            ) : null}

            {supportsOnEpisodeFileDelete && onEpisodeFileDelete ? (
              <Label kind={kinds.SUCCESS}>
                {translate('OnEpisodeFileDelete')}
              </Label>
            ) : null}

            {supportsOnEpisodeFileDeleteForUpgrade &&
            onEpisodeFileDelete &&
            onEpisodeFileDeleteForUpgrade ? (
              <Label kind={kinds.SUCCESS}>
                {translate('OnEpisodeFileDeleteForUpgrade')}
              </Label>
            ) : null}

            {supportsOnManualInteractionRequired &&
            onManualInteractionRequired ? (
              <Label kind={kinds.SUCCESS}>
                {translate('OnManualInteractionRequired')}
              </Label>
            ) : null}

            {!onGrab &&
            !onDownload &&
            !onRename &&
            !onImportComplete &&
            !onHealthIssue &&
            !onHealthRestored &&
            !onApplicationUpdate &&
            !onSeriesAdd &&
            !onSeriesDelete &&
            !onEpisodeFileDelete &&
            !onManualInteractionRequired ? (
              <Label kind={kinds.DISABLED} outline={true}>
                {translate('Disabled')}
              </Label>
            ) : null}

            <TagList tags={tags} tagList={tagList} />

            <EditNotificationModalConnector
              id={id}
              isOpen={this.state.isEditNotificationModalOpen}
              onModalClose={this.onEditNotificationModalClose}
              onDeleteNotificationPress={this.onDeleteNotificationPress}
            />

            <ConfirmModal
              isOpen={this.state.isDeleteNotificationModalOpen}
              kind={kinds.DANGER}
              title={translate('DeleteNotification')}
              message={translate('DeleteNotificationMessageText', { name })}
              confirmLabel={translate('Delete')}
              onConfirm={this.onConfirmDeleteNotification}
              onCancel={this.onDeleteNotificationModalClose}
            />
          </Box>
        </Card>
      </Box>
    );
  }
}

export default Notification;
