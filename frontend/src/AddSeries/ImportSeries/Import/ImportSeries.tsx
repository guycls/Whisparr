import { reduce } from 'lodash';
import React, { Component } from 'react';
import { Error } from 'App/State/AppSectionState';
import Alert from 'Components/Alert';
import LoadingIndicator from 'Components/Loading/LoadingIndicator';
import PageContent from 'Components/Page/PageContent';
import PageContentBody from 'Components/Page/PageContentBody';
import { kinds } from 'Helpers/Props';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { SelectStateInputProps } from 'typings/props';
import translate from 'Utilities/String/translate';
import selectAll from 'Utilities/Table/selectAll';
import toggleSelected from 'Utilities/Table/toggleSelected';
import ImportSeriesFooterConnector from './ImportSeriesFooterConnector';
import ImportSeriesTableConnector from './ImportSeriesTableConnector';

interface ImportSeriesProps {
  rootFolderId: number;
  path?: string;
  rootFoldersFetching: boolean;
  rootFoldersPopulated: boolean;
  rootFoldersError?: Error | null;
  unmappedFolders: AnyObject[];
  items?: AnyObject[];
  onInputChange(ids: string[], name: string, value: unknown): void;
  onImportPress(ids: string[]): void;
}

interface ImportSeriesState {
  allSelected: boolean;
  allUnselected: boolean;
  lastToggled: number | null;
  selectedState: Record<number, boolean>;
}

class ImportSeries extends Component<ImportSeriesProps, ImportSeriesState> {
  static defaultProps = {
    unmappedFolders: [],
  };

  scrollerRef: React.RefObject<HTMLDivElement>;

  //
  // Lifecycle

  constructor(props: ImportSeriesProps, context: unknown) {
    super(props, context);

    this.scrollerRef = React.createRef();

    this.state = {
      allSelected: false,
      allUnselected: false,
      lastToggled: null,
      selectedState: {},
    };
  }

  //
  // Listeners

  getSelectedIds = () => {
    return reduce(
      this.state.selectedState,
      (result, value, id) => {
        if (value) {
          result.push(id);
        }

        return result;
      },
      [] as string[]
    );
  };

  onSelectAllChange = ({ value }: InputChanged) => {
    // Only select non-dupes
    this.setState(selectAll(this.state.selectedState, value));
  };

  onSelectedChange = ({
    id,
    value,
    shiftKey = false,
  }: SelectStateInputProps) => {
    this.setState((state) => {
      return toggleSelected(
        state,
        this.props.items as AnyObject[],
        id,
        value,
        shiftKey
      );
    });
  };

  onRemoveSelectedStateItem = (id: number) => {
    this.setState((state) => {
      const selectedState = Object.assign({}, state.selectedState);
      delete selectedState[id];

      return {
        ...state,
        selectedState,
      };
    });
  };

  onInputChange = ({ name, value }: InputChanged) => {
    this.props.onInputChange(this.getSelectedIds(), name, value);
  };

  onImportPress = () => {
    this.props.onImportPress(this.getSelectedIds());
  };

  //
  // Render

  render() {
    const {
      rootFolderId,
      path,
      rootFoldersFetching,
      rootFoldersPopulated,
      rootFoldersError,
      unmappedFolders,
    } = this.props;

    const { allSelected, allUnselected, selectedState } = this.state;

    return (
      <PageContent title={translate('ImportSites')}>
        <PageContentBody ref={this.scrollerRef}>
          {rootFoldersFetching ? <LoadingIndicator /> : null}

          {!rootFoldersFetching && !!rootFoldersError ? (
            <Alert kind={kinds.DANGER}>
              {translate('RootFoldersLoadError')}
            </Alert>
          ) : null}

          {!rootFoldersError &&
          !rootFoldersFetching &&
          rootFoldersPopulated &&
          !unmappedFolders.length ? (
            <Alert kind={kinds.INFO}>
              {translate('AllSitesInRootFolderHaveBeenImported', { path })}
            </Alert>
          ) : null}

          {!rootFoldersError &&
          !rootFoldersFetching &&
          rootFoldersPopulated &&
          !!unmappedFolders.length &&
          this.scrollerRef.current ? (
            <ImportSeriesTableConnector
              rootFolderId={rootFolderId}
              unmappedFolders={unmappedFolders}
              allSelected={allSelected}
              allUnselected={allUnselected}
              selectedState={selectedState}
              scroller={this.scrollerRef.current}
              onSelectAllChange={this.onSelectAllChange}
              onSelectedChange={this.onSelectedChange}
              onRemoveSelectedStateItem={this.onRemoveSelectedStateItem}
            />
          ) : null}
        </PageContentBody>

        {!rootFoldersError &&
        !rootFoldersFetching &&
        !!unmappedFolders.length ? (
          <ImportSeriesFooterConnector
            selectedIds={this.getSelectedIds()}
            onInputChange={this.onInputChange}
            onImportPress={this.onImportPress}
          />
        ) : null}
      </PageContent>
    );
  }
}

export default ImportSeries;
