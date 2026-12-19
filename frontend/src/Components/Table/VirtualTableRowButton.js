import PropTypes from 'prop-types';
import React from 'react';
import getPressableProps, { pressableSx } from './getPressableProps';
import VirtualTableRow from './VirtualTableRow';

function VirtualTableRowButton(props) {
  const {
    onPress,
    ...otherProps
  } = props;

  return (
    <VirtualTableRow
      sx={pressableSx}
      {...otherProps}
      {...getPressableProps(onPress)}
    />
  );
}

VirtualTableRowButton.propTypes = {
  className: PropTypes.string,
  style: PropTypes.object,
  children: PropTypes.node,
  onPress: PropTypes.func.isRequired
};

export default VirtualTableRowButton;
