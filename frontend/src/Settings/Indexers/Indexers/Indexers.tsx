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
import AddIndexerModal from './AddIndexerModal';
import EditIndexerModalConnector from './EditIndexerModalConnector';
import Indexer from './Indexer';

interface IndexersProps {
  isFetching: boolean;
  error?: Error | null;
  items: AnyObject[];
  tagList: Tag[];
  dispatchCloneIndexer(payload: { id: number }): void;
  onConfirmDeleteIndexer(id: number): void;
}

interface IndexersState {
  isAddIndexerModalOpen: boolean;
  isEditIndexerModalOpen: boolean;
}

class Indexers extends Component<IndexersProps, IndexersState> {
  //
  // Lifecycle

  constructor(props: IndexersProps, context: unknown) {
    super(props, context);

    this.state = {
      isAddIndexerModalOpen: false,
      isEditIndexerModalOpen: false,
    };
  }

  //
  // Listeners

  onAddIndexerPress = () => {
    this.setState({ isAddIndexerModalOpen: true });
  };

  onCloneIndexerPress = (id: number) => {
    this.props.dispatchCloneIndexer({ id });
    this.setState({ isEditIndexerModalOpen: true });
  };

  onAddIndexerModalClose = ({ indexerSelected = false } = {}) => {
    this.setState({
      isAddIndexerModalOpen: false,
      isEditIndexerModalOpen: indexerSelected,
    });
  };

  onEditIndexerModalClose = () => {
    this.setState({ isEditIndexerModalOpen: false });
  };

  //
  // Render

  render() {
    const {
      items,
      tagList,
      dispatchCloneIndexer,
      onConfirmDeleteIndexer,
      ...otherProps
    } = this.props;

    const { isAddIndexerModalOpen, isEditIndexerModalOpen } = this.state;

    const showPriority = items.some((index) => index.priority !== 25);

    return (
      <FieldSet legend={translate('Indexers')}>
        <PageSectionContent
          errorMessage={translate('IndexersLoadError')}
          {...otherProps}
        >
          <Box sx={{ display: 'flex', flexWrap: 'wrap' }}>
            {items.map((item) => {
              return (
                <Indexer
                  key={item.id}
                  {...(item as PropsOf<typeof Indexer>)}
                  tagList={tagList}
                  showPriority={showPriority}
                  onCloneIndexerPress={this.onCloneIndexerPress}
                  onConfirmDeleteIndexer={onConfirmDeleteIndexer}
                />
              );
            })}

            <Box
              sx={(theme) => ({
                width: 290,
                m: theme.spacing(1.25),
              })}
            >
              <Card onPress={this.onAddIndexerPress}>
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

          <AddIndexerModal
            isOpen={isAddIndexerModalOpen}
            onModalClose={this.onAddIndexerModalClose}
          />

          <EditIndexerModalConnector
            isOpen={isEditIndexerModalOpen}
            onModalClose={this.onEditIndexerModalClose}
          />
        </PageSectionContent>
      </FieldSet>
    );
  }
}

export default Indexers;
