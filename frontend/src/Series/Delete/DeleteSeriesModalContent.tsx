import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import React, { Component } from 'react';
import FormGroup from 'Components/Form/FormGroup';
import FormInputGroup from 'Components/Form/FormInputGroup';
import FormLabel from 'Components/Form/FormLabel';
import Icon from 'Components/Icon';
import Button from 'Components/Link/Button';
import InlineMarkdown from 'Components/Markdown/InlineMarkdown';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import { icons, inputTypes, kinds } from 'Helpers/Props';
import { Statistics } from 'Series/Series';
import { AnyFunction, AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import formatBytes from 'Utilities/Number/formatBytes';
import translate from 'Utilities/String/translate';

interface DeleteSeriesModalContentProps {
  title: string;
  path: string;
  statistics: Statistics;
  deleteOptions: AnyObject;
  onDeleteOptionChange: AnyFunction;
  onDeletePress(deleteFiles: unknown, addImportListExclusion: unknown): void;
  onModalClose(): void;
}

interface DeleteSeriesModalContentState {
  deleteFiles: boolean;
}

class DeleteSeriesModalContent extends Component<
  DeleteSeriesModalContentProps,
  DeleteSeriesModalContentState
> {
  static defaultProps = {
    statistics: {
      episodeFileCount: 0,
    },
  };

  //
  // Lifecycle

  constructor(props: DeleteSeriesModalContentProps, context: unknown) {
    super(props, context);

    this.state = {
      deleteFiles: false,
    };
  }

  //
  // Listeners

  onDeleteFilesChange = ({ value }: InputChanged) => {
    this.setState({ deleteFiles: value });
  };

  onDeleteSeriesConfirmed = () => {
    const deleteFiles = this.state.deleteFiles;
    const addImportListExclusion =
      this.props.deleteOptions.addImportListExclusion;

    this.setState({ deleteFiles: false });
    this.props.onDeletePress(deleteFiles, addImportListExclusion);
  };

  //
  // Render

  render() {
    const {
      title,
      path,
      statistics = {} as Statistics,
      deleteOptions,
      onModalClose,
      onDeleteOptionChange,
    } = this.props;

    const { episodeFileCount = 0, sizeOnDisk = 0 } = statistics;

    const deleteFiles = this.state.deleteFiles;
    const addImportListExclusion = deleteOptions.addImportListExclusion;

    return (
      <ModalContent onModalClose={onModalClose}>
        <ModalHeader>
          {translate('DeleteSiteModalHeader', { title })}
        </ModalHeader>

        <ModalBody>
          <Box sx={{ mb: '20px' }}>
            <Box component="span" sx={{ mr: 1, display: 'inline-flex' }}>
              <Icon name={icons.FOLDER} />
            </Box>

            {path}
          </Box>

          <FormGroup>
            <FormLabel>{translate('AddListExclusion')}</FormLabel>

            <FormInputGroup
              type={inputTypes.CHECK}
              name="addImportListExclusion"
              value={addImportListExclusion}
              helpText={translate('AddListExclusionHelpText')}
              onChange={onDeleteOptionChange}
            />
          </FormGroup>

          <FormGroup>
            <FormLabel>
              {episodeFileCount === 0
                ? translate('DeleteSiteFolder')
                : translate('DeleteEpisodesFiles', { episodeFileCount })}
            </FormLabel>

            <FormInputGroup
              type={inputTypes.CHECK}
              name="deleteFiles"
              value={deleteFiles}
              helpText={
                episodeFileCount === 0
                  ? translate('DeleteSiteFolderHelpText')
                  : translate('DeleteEpisodesFilesHelpText')
              }
              kind={kinds.DANGER}
              onChange={this.onDeleteFilesChange}
            />
          </FormGroup>

          {deleteFiles ? (
            <Box sx={{ mt: '20px', color: 'error.main' }}>
              <Box
                sx={{ '& code': { fontWeight: 'bold', fontFamily: 'inherit' } }}
              >
                <InlineMarkdown
                  data={translate('DeleteSiteFolderConfirmation', { path })}
                />
              </Box>

              {episodeFileCount ? (
                <Typography sx={{ mt: '20px', color: 'warning.main' }}>
                  {translate('DeleteSiteFolderEpisodeCount', {
                    episodeFileCount,
                    size: formatBytes(sizeOnDisk),
                  })}
                </Typography>
              ) : null}
            </Box>
          ) : null}
        </ModalBody>

        <ModalFooter>
          <Button onPress={onModalClose}>{translate('Close')}</Button>

          <Button kind={kinds.DANGER} onPress={this.onDeleteSeriesConfirmed}>
            {translate('Delete')}
          </Button>
        </ModalFooter>
      </ModalContent>
    );
  }
}

export default DeleteSeriesModalContent;
