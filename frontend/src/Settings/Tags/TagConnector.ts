import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import { TagDetail } from 'App/State/TagsAppState';
import { deleteTag } from 'Store/Actions/tagActions';
import createTagDetailsSelector from 'Store/Selectors/createTagDetailsSelector';
import Tag from './Tag';

function createMapStateToProps() {
  return createSelector(createTagDetailsSelector(), (tagDetails) => {
    return {
      ...(tagDetails as TagDetail),
    };
  });
}

const mapStateToProps = {
  onConfirmDeleteTag: deleteTag,
};

export default connect(createMapStateToProps, mapStateToProps)(Tag);
