import Box from '@mui/material/Box';
import React, { Component } from 'react';
import { Error } from 'App/State/AppSectionState';
import { Tag } from 'App/State/TagsAppState';
import Card from 'Components/Card';
import FieldSet from 'Components/FieldSet';
import Icon from 'Components/Icon';
import PageSectionContent from 'Components/Page/PageSectionContent';
import { icons } from 'Helpers/Props';
import { AnyObject } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import translate from 'Utilities/String/translate';
import AddNotificationModal from './AddNotificationModal';
import EditNotificationModalConnector from './EditNotificationModalConnector';
import Notification from './Notification';

interface NotificationsProps {
  isFetching: boolean;
  error?: Error | null;
  items: AnyObject[];
  tagList: Tag[];
  onConfirmDeleteNotification(id: number): void;
}

interface NotificationsState {
  isAddNotificationModalOpen: boolean;
  isEditNotificationModalOpen: boolean;
}

class Notifications extends Component<NotificationsProps, NotificationsState> {
  //
  // Lifecycle

  constructor(props: NotificationsProps, context: unknown) {
    super(props, context);

    this.state = {
      isAddNotificationModalOpen: false,
      isEditNotificationModalOpen: false,
    };
  }

  //
  // Listeners

  onAddNotificationPress = () => {
    this.setState({ isAddNotificationModalOpen: true });
  };

  onAddNotificationModalClose = ({ notificationSelected = false } = {}) => {
    this.setState({
      isAddNotificationModalOpen: false,
      isEditNotificationModalOpen: notificationSelected,
    });
  };

  onEditNotificationModalClose = () => {
    this.setState({ isEditNotificationModalOpen: false });
  };

  //
  // Render

  render() {
    const { items, tagList, onConfirmDeleteNotification, ...otherProps } =
      this.props;

    const { isAddNotificationModalOpen, isEditNotificationModalOpen } =
      this.state;

    return (
      <FieldSet legend={translate('Connections')}>
        <PageSectionContent
          errorMessage={translate('NotificationsLoadError')}
          {...otherProps}
        >
          <Box sx={{ display: 'flex', flexWrap: 'wrap' }}>
            {items.map((item) => {
              return (
                <Notification
                  key={item.id}
                  {...(item as PropsOf<typeof Notification>)}
                  tagList={tagList}
                  onConfirmDeleteNotification={onConfirmDeleteNotification}
                />
              );
            })}

            <Box
              sx={(theme) => ({
                width: 290,
                m: theme.spacing(1.25),
              })}
            >
              <Card onPress={this.onAddNotificationPress}>
                <Box
                  sx={(theme) => ({
                    p: theme.spacing(1.25),
                    bgcolor: theme.palette.action.hover,
                    color: theme.palette.text.secondary,
                    textAlign: 'center',
                  })}
                >
                  <Box
                    sx={(theme) => ({
                      display: 'inline-block',
                      pt: theme.spacing(0.625),
                      px: theme.spacing(2.5),
                      border: `1px solid ${theme.palette.divider}`,
                      borderRadius: 1,
                      bgcolor: theme.palette.background.paper,
                    })}
                  >
                    <Icon name={icons.ADD} size={45} />
                  </Box>
                </Box>
              </Card>
            </Box>
          </Box>

          <AddNotificationModal
            isOpen={isAddNotificationModalOpen}
            onModalClose={this.onAddNotificationModalClose}
          />

          <EditNotificationModalConnector
            isOpen={isEditNotificationModalOpen}
            onModalClose={this.onEditNotificationModalClose}
          />
        </PageSectionContent>
      </FieldSet>
    );
  }
}

export default Notifications;
