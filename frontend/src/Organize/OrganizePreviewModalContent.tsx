import Box from '@mui/material/Box';
import React, { Component } from 'react';
import { Error } from 'App/State/AppSectionState';
import Alert from 'Components/Alert';
import CheckInput from 'Components/Form/CheckInput';
import Button from 'Components/Link/Button';
import LoadingIndicator from 'Components/Loading/LoadingIndicator';
import InlineMarkdown from 'Components/Markdown/InlineMarkdown';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import { kinds } from 'Helpers/Props';
import formatSeason from 'Season/formatSeason';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { SelectStateInputProps } from 'typings/props';
import translate from 'Utilities/String/translate';
import getSelectedIds from 'Utilities/Table/getSelectedIds';
import selectAll from 'Utilities/Table/selectAll';
import toggleSelected from 'Utilities/Table/toggleSelected';
import OrganizePreviewRow from './OrganizePreviewRow';

function getValue(allSelected: boolean, allUnselected: boolean) {
  if (allSelected) {
    return true;
  } else if (allUnselected) {
    return false;
  }

  return null;
}

interface OrganizePreviewModalContentProps {
  isFetching: boolean;
  isPopulated: boolean;
  error?: Error | null;
  items: AnyObject[];
  seasonNumber?: number;
  path: string;
  renameEpisodes?: boolean;
  episodeFormat?: string;
  onOrganizePress(value: unknown): void;
  onModalClose(): void;
}

interface OrganizePreviewModalContentState {
  allSelected: boolean;
  allUnselected: boolean;
  lastToggled: number | null;
  selectedState: Record<number, boolean>;
}

class OrganizePreviewModalContent extends Component<
  OrganizePreviewModalContentProps,
  OrganizePreviewModalContentState
> {
  //
  // Lifecycle

  constructor(props: OrganizePreviewModalContentProps, context: unknown) {
    super(props, context);

    this.state = {
      allSelected: false,
      allUnselected: false,
      lastToggled: null,
      selectedState: {},
    };
  }

  //
  // Control

  getSelectedIds = () => {
    return getSelectedIds(this.state.selectedState);
  };

  //
  // Listeners

  onSelectAllChange = ({ value }: InputChanged) => {
    this.setState(selectAll(this.state.selectedState, value));
  };

  onSelectedChange = ({
    id,
    value,
    shiftKey = false,
  }: SelectStateInputProps) => {
    this.setState((state) => {
      return toggleSelected(state, this.props.items, id, value, shiftKey);
    });
  };

  onOrganizePress = () => {
    this.props.onOrganizePress(this.getSelectedIds());
  };

  //
  // Render

  render() {
    const {
      isFetching,
      isPopulated,
      error,
      items,
      seasonNumber,
      renameEpisodes,
      episodeFormat,
      path,
      onModalClose,
    } = this.props;

    const { allSelected, allUnselected, selectedState } = this.state;

    const selectAllValue = getValue(allSelected, allUnselected);

    return (
      <ModalContent onModalClose={onModalClose}>
        <ModalHeader>
          {seasonNumber == null
            ? translate('OrganizeModalHeader')
            : translate('OrganizeModalHeaderSeason', {
                season: formatSeason(seasonNumber),
              })}
        </ModalHeader>

        <ModalBody>
          {isFetching && <LoadingIndicator />}

          {!isFetching && error && <div>{translate('OrganizeLoadError')}</div>}

          {!isFetching && isPopulated && !items.length && (
            <div>
              {renameEpisodes ? (
                <div>{translate('OrganizeNothingToRename')}</div>
              ) : (
                <div>{translate('OrganizeRenamingDisabled')}</div>
              )}
            </div>
          )}

          {!isFetching && isPopulated && !!items.length && (
            <div>
              <Alert>
                <Box sx={{ '& code': { ml: '5px', fontWeight: 'bold' } }}>
                  <InlineMarkdown
                    data={translate('OrganizeRelativePaths', { path })}
                  />
                </Box>

                <Box
                  sx={{
                    '& code': {
                      ml: '5px',
                      fontFamily:
                        '"Ubuntu Mono", Menlo, Monaco, Consolas, "Courier New", monospace',
                    },
                  }}
                >
                  <InlineMarkdown
                    data={translate('OrganizeNamingPattern', { episodeFormat })}
                  />
                </Box>
              </Alert>

              <Box sx={{ mt: '10px' }}>
                {items.map((item) => {
                  return (
                    <OrganizePreviewRow
                      key={item.episodeFileId}
                      id={item.episodeFileId}
                      existingPath={item.existingPath}
                      newPath={item.newPath}
                      isSelected={selectedState[item.episodeFileId]}
                      onSelectedChange={this.onSelectedChange}
                    />
                  );
                })}
              </Box>
            </div>
          )}
        </ModalBody>

        <ModalFooter>
          {isPopulated && !!items.length && (
            <Box sx={{ mr: 'auto', lineHeight: '30px' }}>
              <CheckInput
                name="selectAll"
                value={selectAllValue}
                onChange={this.onSelectAllChange}
              />
            </Box>
          )}

          <Button onPress={onModalClose}>{translate('Cancel')}</Button>

          <Button kind={kinds.PRIMARY} onPress={this.onOrganizePress}>
            {translate('Organize')}
          </Button>
        </ModalFooter>
      </ModalContent>
    );
  }
}

export default OrganizePreviewModalContent;
