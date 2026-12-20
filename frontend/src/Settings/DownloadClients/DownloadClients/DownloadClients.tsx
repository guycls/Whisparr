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
import AddDownloadClientModal from './AddDownloadClientModal';
import DownloadClient from './DownloadClient';
import EditDownloadClientModalConnector from './EditDownloadClientModalConnector';

interface DownloadClientsProps {
  isFetching: boolean;
  error?: Error | null;
  items: AnyObject[];
  tagList: Tag[];
  onConfirmDeleteDownloadClient(id: number): void;
}

interface DownloadClientsState {
  isAddDownloadClientModalOpen: boolean;
  isEditDownloadClientModalOpen: boolean;
}

class DownloadClients extends Component<
  DownloadClientsProps,
  DownloadClientsState
> {
  //
  // Lifecycle

  constructor(props: DownloadClientsProps, context: unknown) {
    super(props, context);

    this.state = {
      isAddDownloadClientModalOpen: false,
      isEditDownloadClientModalOpen: false,
    };
  }

  //
  // Listeners

  onAddDownloadClientPress = () => {
    this.setState({ isAddDownloadClientModalOpen: true });
  };

  onAddDownloadClientModalClose = ({ downloadClientSelected = false } = {}) => {
    this.setState({
      isAddDownloadClientModalOpen: false,
      isEditDownloadClientModalOpen: downloadClientSelected,
    });
  };

  onEditDownloadClientModalClose = () => {
    this.setState({ isEditDownloadClientModalOpen: false });
  };

  //
  // Render

  render() {
    const { items, onConfirmDeleteDownloadClient, tagList, ...otherProps } =
      this.props;

    const { isAddDownloadClientModalOpen, isEditDownloadClientModalOpen } =
      this.state;

    return (
      <FieldSet legend={translate('DownloadClients')}>
        <PageSectionContent
          errorMessage={translate('DownloadClientsLoadError')}
          {...otherProps}
        >
          <Box sx={{ display: 'flex', flexWrap: 'wrap' }}>
            {items.map((item) => {
              return (
                <DownloadClient
                  key={item.id}
                  {...(item as PropsOf<typeof DownloadClient>)}
                  tagList={tagList}
                  onConfirmDeleteDownloadClient={onConfirmDeleteDownloadClient}
                />
              );
            })}

            <Box
              sx={(theme) => ({
                width: 290,
                m: theme.spacing(1.25),
              })}
            >
              <Card onPress={this.onAddDownloadClientPress}>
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

          <AddDownloadClientModal
            isOpen={isAddDownloadClientModalOpen}
            onModalClose={this.onAddDownloadClientModalClose}
          />

          <EditDownloadClientModalConnector
            isOpen={isEditDownloadClientModalOpen}
            onModalClose={this.onEditDownloadClientModalClose}
          />
        </PageSectionContent>
      </FieldSet>
    );
  }
}

export default DownloadClients;
