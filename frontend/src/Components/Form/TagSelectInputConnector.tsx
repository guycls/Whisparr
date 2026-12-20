import _ from 'lodash';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import TagShape from 'Helpers/Props/Shapes/TagShape';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import TagInput from './TagInput';

function createMapStateToProps() {
  return createSelector(
    (_state: AppState, { value }: { value: number[] }) => value,
    (_state: AppState, { values }: { values: AnyObject[] }) => values,
    (tags, tagList) => {
      const sortedTags = _.sortBy(tagList, 'value');

      return {
        tags: tags.reduce((acc: TagShape[], tag) => {
          const matchingTag = _.find(tagList, { key: tag });

          if (matchingTag) {
            acc.push({
              id: tag,
              name: matchingTag.value,
            });
          }

          return acc;
        }, []),

        tagList: sortedTags.map(({ key: id, value: name }) => {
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

interface TagSelectInputConnectorProps {
  name: string;
  value: number[];
  values: AnyObject[];
  tags: TagShape[];
  tagList: TagShape[];
  allTags: AnyObject[];
  onChange(change: InputChanged): void;
}

class TagSelectInputConnector extends Component<TagSelectInputConnectorProps> {
  //
  // Listeners

  onTagAdd = (tag: AnyObject) => {
    const { name, value, allTags } = this.props;

    const existingTag = _.some(allTags, { key: tag.id });

    const newValue = value.slice();

    if (existingTag) {
      newValue.push(tag.id);
    }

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

export default connect(createMapStateToProps)(TagSelectInputConnector);
