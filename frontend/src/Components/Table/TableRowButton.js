import PropTypes from 'prop-types';
import React from 'react';
import getPressableProps, { pressableSx } from './getPressableProps';
import TableRow from './TableRow';

function TableRowButton(props) {
  const {
    sx,
    onPress,
    ...otherProps
  } = props;

  return (
    <TableRow
      sx={[
        pressableSx,
        {
          transition: 'background-color 500ms',
          '&:hover': {
            backgroundColor: 'var(--tableRowHoverBackgroundColor)'
          }
        },
        ...(Array.isArray(sx) ? sx : [sx])
      ]}
      {...otherProps}
      {...getPressableProps(onPress)}
    />
  );
}

TableRowButton.propTypes = {
  className: PropTypes.string,
  children: PropTypes.node,
  sx: PropTypes.any,
  onPress: PropTypes.func.isRequired
};

export default TableRowButton;
