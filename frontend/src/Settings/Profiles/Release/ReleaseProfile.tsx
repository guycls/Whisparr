import Box from '@mui/material/Box';
import { Theme } from '@mui/material/styles';
import _ from 'lodash';
import React, { Component } from 'react';
import MiddleTruncate from 'react-middle-truncate';
import { Tag } from 'App/State/TagsAppState';
import Card from 'Components/Card';
import Label from 'Components/Label';
import ConfirmModal from 'Components/Modal/ConfirmModal';
import TagList from 'Components/TagList';
import { kinds } from 'Helpers/Props';
import { AnyObject } from 'typings/dynamic';
import translate from 'Utilities/String/translate';
import EditReleaseProfileModalConnector from './EditReleaseProfileModalConnector';

const sxReleaseProfile = (theme: Theme) => ({
  width: 290,
  m: theme.spacing(1.25),
});

const sxName = (theme: Theme) => ({
  mb: theme.spacing(2.5),
  fontWeight: 300,
  fontSize: 24,
  overflow: 'hidden',
  maxWidth: '100%',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

const sxLabel = {
  maxWidth: '100%',
};

interface ReleaseProfileProps {
  id: number;
  name?: string;
  enabled: boolean;
  required: string[];
  ignored: string[];
  tags: number[];
  excludedTags?: number[];
  indexerId: number;
  tagList: Tag[];
  indexerList: AnyObject[];
  onConfirmDeleteReleaseProfile(id: number): void;
}

interface ReleaseProfileState {
  isEditReleaseProfileModalOpen: boolean;
  isDeleteReleaseProfileModalOpen: boolean;
}

class ReleaseProfile extends Component<
  ReleaseProfileProps,
  ReleaseProfileState
> {
  static defaultProps = {
    enabled: true,
    required: [],
    ignored: [],
    indexerId: 0,
  };

  //
  // Lifecycle

  constructor(props: ReleaseProfileProps, context: unknown) {
    super(props, context);

    this.state = {
      isEditReleaseProfileModalOpen: false,
      isDeleteReleaseProfileModalOpen: false,
    };
  }

  //
  // Listeners

  onEditReleaseProfilePress = () => {
    this.setState({ isEditReleaseProfileModalOpen: true });
  };

  onEditReleaseProfileModalClose = () => {
    this.setState({ isEditReleaseProfileModalOpen: false });
  };

  onDeleteReleaseProfilePress = () => {
    this.setState({
      isEditReleaseProfileModalOpen: false,
      isDeleteReleaseProfileModalOpen: true,
    });
  };

  onDeleteReleaseProfileModalClose = () => {
    this.setState({ isDeleteReleaseProfileModalOpen: false });
  };

  onConfirmDeleteReleaseProfile = () => {
    this.props.onConfirmDeleteReleaseProfile(this.props.id);
  };

  //
  // Render

  render() {
    const {
      id,
      name,
      enabled,
      required,
      ignored,
      tags,
      excludedTags = [],
      indexerId,
      tagList,
      indexerList,
    } = this.props;

    const { isEditReleaseProfileModalOpen, isDeleteReleaseProfileModalOpen } =
      this.state;

    const indexer = indexerId !== 0 && _.find(indexerList, { id: indexerId });

    return (
      <Box sx={sxReleaseProfile}>
        <Card overlayContent={true} onPress={this.onEditReleaseProfilePress}>
          {name ? <Box sx={sxName}>{name}</Box> : null}

          <div>
            {required.map((item) => {
              if (!item) {
                return null;
              }

              return (
                <Box sx={sxLabel}>
                  <Label key={item} kind={kinds.SUCCESS}>
                    <MiddleTruncate text={item} start={10} end={10} />
                  </Label>
                </Box>
              );
            })}
          </div>

          <div>
            {ignored.map((item) => {
              if (!item) {
                return null;
              }

              return (
                <Box sx={sxLabel}>
                  <Label key={item} kind={kinds.DANGER}>
                    <MiddleTruncate text={item} start={10} end={10} />
                  </Label>
                </Box>
              );
            })}
          </div>

          <TagList tags={tags} tagList={tagList} />

          {excludedTags.length ? (
            <TagList
              tags={excludedTags}
              tagList={tagList}
              kind={kinds.DANGER}
            />
          ) : null}

          <div>
            {!enabled && (
              <Label kind={kinds.DISABLED} outline={true}>
                {translate('Disabled')}
              </Label>
            )}

            {indexer && (
              <Label kind={kinds.INFO} outline={true}>
                {indexer.name}
              </Label>
            )}
          </div>

          <EditReleaseProfileModalConnector
            id={id}
            isOpen={isEditReleaseProfileModalOpen}
            onModalClose={this.onEditReleaseProfileModalClose}
            onDeleteReleaseProfilePress={this.onDeleteReleaseProfilePress}
          />

          <ConfirmModal
            isOpen={isDeleteReleaseProfileModalOpen}
            kind={kinds.DANGER}
            title={translate('DeleteReleaseProfile')}
            message={translate('DeleteReleaseProfileMessageText', {
              name: name as string,
            })}
            confirmLabel={translate('Delete')}
            onConfirm={this.onConfirmDeleteReleaseProfile}
            onCancel={this.onDeleteReleaseProfileModalClose}
          />
        </Card>
      </Box>
    );
  }
}

export default ReleaseProfile;
