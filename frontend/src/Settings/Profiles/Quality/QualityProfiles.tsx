import Box from '@mui/material/Box';
import { Theme } from '@mui/material/styles';
import React, { Component } from 'react';
import { Error } from 'App/State/AppSectionState';
import Card from 'Components/Card';
import FieldSet from 'Components/FieldSet';
import Icon from 'Components/Icon';
import PageSectionContent from 'Components/Page/PageSectionContent';
import { icons } from 'Helpers/Props';
import { AnyObject } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import translate from 'Utilities/String/translate';
import EditQualityProfileModalConnector from './EditQualityProfileModalConnector';
import QualityProfile from './QualityProfile';

const sxQualityProfiles = {
  display: 'flex',
  flexWrap: 'wrap',
};

const sxAddQualityProfile = (theme: Theme) => ({
  width: 300,
  m: theme.spacing(1.25),
});

const sxAddQualityProfileContent = (theme: Theme) => ({
  p: theme.spacing(1.25),
  bgcolor: theme.palette.action.hover,
  color: theme.palette.text.secondary,
  textAlign: 'center',
  fontSize: 45,
});

const sxCenter = (theme: Theme) => ({
  display: 'inline-block',
  pt: theme.spacing(0.625),
  px: theme.spacing(2.5),
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: 1,
  bgcolor: theme.palette.background.paper,
});

interface QualityProfilesProps {
  isFetching: boolean;
  error?: Error | null;
  isDeleting: boolean;
  items: AnyObject[];
  onConfirmDeleteQualityProfile(id: number): void;
  onCloneQualityProfilePress(id: number): void;
}

interface QualityProfilesState {
  isQualityProfileModalOpen: boolean;
}

class QualityProfiles extends Component<
  QualityProfilesProps,
  QualityProfilesState
> {
  //
  // Lifecycle

  constructor(props: QualityProfilesProps, context: unknown) {
    super(props, context);

    this.state = {
      isQualityProfileModalOpen: false,
    };
  }

  //
  // Listeners

  onCloneQualityProfilePress = (id: number) => {
    this.props.onCloneQualityProfilePress(id);
    this.setState({ isQualityProfileModalOpen: true });
  };

  onEditQualityProfilePress = () => {
    this.setState({ isQualityProfileModalOpen: true });
  };

  onModalClose = () => {
    this.setState({ isQualityProfileModalOpen: false });
  };

  //
  // Render

  render() {
    const {
      items,
      isDeleting,
      onConfirmDeleteQualityProfile,
      onCloneQualityProfilePress,
      ...otherProps
    } = this.props;

    return (
      <FieldSet legend={translate('QualityProfiles')}>
        <PageSectionContent
          errorMessage={translate('QualityProfilesLoadError')}
          {...otherProps}
        >
          <Box sx={sxQualityProfiles}>
            {items.map((item) => {
              return (
                <QualityProfile
                  key={item.id}
                  {...(item as PropsOf<typeof QualityProfile>)}
                  isDeleting={isDeleting}
                  onConfirmDeleteQualityProfile={onConfirmDeleteQualityProfile}
                  onCloneQualityProfilePress={this.onCloneQualityProfilePress}
                />
              );
            })}

            <Box sx={sxAddQualityProfile}>
              <Card onPress={this.onEditQualityProfilePress}>
                <Box sx={sxAddQualityProfileContent}>
                  <Box sx={sxCenter}>
                    <Icon name={icons.ADD} size={45} />
                  </Box>
                </Box>
              </Card>
            </Box>
          </Box>

          <EditQualityProfileModalConnector
            isOpen={this.state.isQualityProfileModalOpen}
            onModalClose={this.onModalClose}
          />
        </PageSectionContent>
      </FieldSet>
    );
  }
}

export default QualityProfiles;
