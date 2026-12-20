import Autocomplete from '@mui/material/Autocomplete';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import _, { DebouncedFunc } from 'lodash';
import React, { Component, ElementType, Key, SyntheticEvent } from 'react';
import { kinds } from 'Helpers/Props';
import { Kind } from 'Helpers/Props/kinds';
import TagShape from 'Helpers/Props/Shapes/TagShape';
import { AnyFunction } from 'typings/dynamic';

function tagName(option: TagShape | string) {
  if (typeof option === 'string') {
    return option;
  }

  return option.name as string;
}

interface TagInputProps {
  className?: string;
  name?: string;
  maxSuggestionsLength?: number;
  inputContainerClassName?: string;
  tags: TagShape[];
  tagList: TagShape[];
  allowNew: boolean;
  kind: Kind;
  placeholder: string;
  delimiters: string[];
  minQueryLength: number;
  canEdit: boolean;
  hasError?: boolean;
  hasWarning?: boolean;
  tagComponent?: ElementType;
  onTagAdd(tag: Partial<TagShape>): void;
  onTagDelete(payload: { index: number; id: TagShape['id'] }): void;
  onTagReplace?: AnyFunction;
}

class TagInput extends Component<TagInputProps> {
  static defaultProps = {
    allowNew: true,
    kind: kinds.INFO,
    placeholder: '',
    delimiters: ['Tab', 'Enter', ' ', ','],
    minQueryLength: 1,
    canEdit: false,
  };

  addTag: DebouncedFunc<(tag: Partial<TagShape>) => void>;

  constructor(props: TagInputProps, context: unknown) {
    super(props, context);

    this.addTag = _.debounce(
      (tag) => {
        this.props.onTagAdd(tag);
      },
      250,
      { leading: true, trailing: false }
    );
  }

  componentWillUnmount() {
    this.addTag.cancel();
  }

  onChange = (
    _event: SyntheticEvent,
    nextValue: (TagShape | string)[],
    reason: string
  ) => {
    const { tags, allowNew, onTagDelete } = this.props;

    if (reason === 'removeOption' || reason === 'clear') {
      const removed = tags.filter((tag) => {
        return !nextValue.some((option) => tagName(option) === tag.name);
      });

      removed.forEach((tag) => {
        const index = tags.findIndex((item) => item.id === tag.id);
        onTagDelete({ index, id: tag.id });
      });

      return;
    }

    const added = nextValue[nextValue.length - 1];

    if (!added) {
      return;
    }

    if (typeof added === 'string') {
      if (allowNew) {
        this.addTag({ name: added });
      }

      return;
    }

    this.addTag(added);
  };

  render() {
    const {
      tags,
      tagList,
      allowNew,
      kind,
      placeholder,
      minQueryLength,
      hasError,
      hasWarning,
      onTagDelete,
    } = this.props;

    const options = tagList.filter((tag) => {
      return !tags.some((selected) => selected.id === tag.id);
    });

    return (
      <Autocomplete
        multiple={true}
        freeSolo={allowNew}
        fullWidth={true}
        size="small"
        options={options}
        value={tags}
        filterSelectedOptions={true}
        getOptionLabel={tagName}
        isOptionEqualToValue={(option, selected: TagShape | string) => {
          if (
            !option ||
            !selected ||
            typeof option === 'string' ||
            typeof selected === 'string'
          ) {
            return tagName(option) === tagName(selected);
          }

          return option.id === selected.id;
        }}
        filterOptions={(candidates, state) => {
          const query = state.inputValue.toLowerCase();

          if (query.length < minQueryLength) {
            return [];
          }

          return candidates.filter((tag) =>
            (tag.name as string).toLowerCase().includes(query)
          );
        }}
        onChange={this.onChange}
        // @ts-expect-error MUI 9 replaced this with renderValue, so it is not used
        renderTags={(value: TagShape[], getTagProps: AnyFunction) => {
          return value.map((tag, index) => {
            const tagProps = getTagProps({ index });

            return (
              <Chip
                {...tagProps}
                key={(tag.id || tag.name) as Key}
                label={tag.name}
                size="small"
                color={kind === kinds.DEFAULT ? 'default' : 'primary'}
                onDelete={() => onTagDelete({ index, id: tag.id })}
              />
            );
          });
        }}
        renderInput={(params) => {
          return (
            <TextField
              {...params}
              placeholder={placeholder}
              error={!!hasError}
              color={hasWarning ? 'warning' : 'primary'}
            />
          );
        }}
      />
    );
  }
}

export default TagInput;
