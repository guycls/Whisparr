import _ from 'lodash';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import { Tag } from 'App/State/TagsAppState';
import TagShape from 'Helpers/Props/Shapes/TagShape';
import { addTag } from 'Store/Actions/tagActions';
import createTagsSelector from 'Store/Selectors/createTagsSelector';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import TagInput from './TagInput';

const validTagRegex = new RegExp('[^-_a-z0-9]', 'i');

function isValidTag(tagName: string) {
  try {
    return !validTagRegex.test(tagName);
  } catch (e) {
    return false;
  }
}

function createMapStateToProps() {
  return createSelector(
    (_state: AppState, { value }: { value: number[] }) => value,
    createTagsSelector(),
    (tags, tagList) => {
      const sortedTags = _.sortBy(tagList, 'label');
      const filteredTagList = _.filter(
        sortedTags,
        (tag) => _.indexOf(tags, tag.id) === -1
      );

      return {
        tags: tags.reduce((acc: TagShape[], tag) => {
          const matchingTag = _.find(tagList, { id: tag }) as Tag | undefined;

          if (matchingTag) {
            acc.push({
              id: tag,
              name: matchingTag.label,
            });
          }

          return acc;
        }, []),

        tagList: filteredTagList.map(({ id, label: name }) => {
          return {
            id,
            name,
          };
        }),

        allTags: sortedTags,
      };
    }
  );
}

const mapDispatchToProps = {
  addTag,
};

interface TagInputConnectorProps {
  name: string;
  value: number[];
  tags: TagShape[];
  tagList: TagShape[];
  allTags: AnyObject[];
  onChange(change: InputChanged): void;
  addTag(payload: { tag: { label: string }; onTagCreated: unknown }): void;
}

class TagInputConnector extends Component<TagInputConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    const { name, value, tags, onChange } = this.props;

    if (value.length !== tags.length) {
      onChange({ name, value: tags.map((tag) => tag.id) });
    }
  }

  //
  // Listeners

  onTagAdd = (tag: AnyObject) => {
    const { name, value, allTags } = this.props;

    if (!tag.id) {
      const existingTag = _.some(allTags, { label: tag.name });

      if (isValidTag(tag.name) && !existingTag) {
        this.props.addTag({
          tag: { label: tag.name },
          onTagCreated: this.onTagCreated,
        });
      }

      return;
    }

    const newValue = value.slice();
    newValue.push(tag.id);

    this.props.onChange({ name, value: newValue });
  };

  onTagDelete = ({ index }: { index: number }) => {
    const { name, value } = this.props;

    const newValue = value.slice();
    newValue.splice(index, 1);

    this.props.onChange({
      name,
      value: newValue,
    });
  };

  onTagCreated = (tag: AnyObject) => {
    const { name, value } = this.props;

    const newValue = value.slice();
    newValue.push(tag.id);

    this.props.onChange({ name, value: newValue });
  };

  //
  // Render

  render() {
    return (
      <TagInput
        onTagAdd={this.onTagAdd}
        onTagDelete={this.onTagDelete}
        {...this.props}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(TagInputConnector);
