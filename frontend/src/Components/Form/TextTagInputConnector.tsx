import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import TagShape from 'Helpers/Props/Shapes/TagShape';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import split from 'Utilities/String/split';
import TagInput from './TagInput';

function createMapStateToProps() {
  return createSelector(
    (_state: AppState, { value }: { value: string | string[] }) => value,
    (tags) => {
      const tagsArray = Array.isArray(tags) ? tags : split(tags);

      return {
        tags: tagsArray.reduce((result: TagShape[], tag) => {
          if (tag) {
            result.push({
              id: tag,
              name: tag,
            });
          }

          return result;
        }, []),
        valueArray: tagsArray,
      };
    }
  );
}

interface TextTagInputConnectorProps {
  name: string;
  tags: TagShape[];
  valueArray: string[];
  onChange(change: InputChanged): void;
}

class TextTagInputConnector extends Component<TextTagInputConnectorProps> {
  //
  // Listeners

  onTagAdd = (tag: AnyObject) => {
    const { name, valueArray, onChange } = this.props;

    // Split and trim tags before adding them to the list, this will
    // cleanse tags pasted in that had commas and spaces which leads
    // to oddities with restrictions (as an example).

    const newValue = [...valueArray];
    const newTags = tag.name.startsWith('/') ? [tag.name] : split(tag.name);

    newTags.forEach((newTag) => {
      const newTagValue = newTag.trim();

      if (newTagValue) {
        newValue.push(newTagValue);
      }
    });

    onChange({ name, value: newValue });
  };

  onTagDelete = ({ index }: { index: number }) => {
    const { name, valueArray, onChange } = this.props;

    const newValue = [...valueArray];
    newValue.splice(index, 1);

    onChange({
      name,
      value: newValue,
    });
  };

  onTagReplace = (tagToReplace: AnyObject, newTag: AnyObject) => {
    const { name, valueArray, onChange } = this.props;

    const newValue = [...valueArray];
    newValue.splice(tagToReplace.index, 1);

    const newTagValue = newTag.name.trim();

    if (newTagValue) {
      newValue.push(newTagValue);
    }

    onChange({ name, value: newValue });
  };

  //
  // Render

  render() {
    return (
      <TagInput
        delimiters={['Tab', 'Enter', ',']}
        tagList={[]}
        onTagAdd={this.onTagAdd}
        onTagDelete={this.onTagDelete}
        onTagReplace={this.onTagReplace}
        {...this.props}
      />
    );
  }
}

export default connect(createMapStateToProps, null)(TextTagInputConnector);
