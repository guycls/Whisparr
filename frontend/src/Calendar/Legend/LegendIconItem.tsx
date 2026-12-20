import Box from '@mui/material/Box';
import React from 'react';
import Icon from 'Components/Icon';
import { IconName } from 'Helpers/Props/icons';
import { Kind } from 'Helpers/Props/kinds';

interface LegendIconItemProps {
  name: string;
  icon: IconName;
  kind: Kind;
  darken: boolean;
  tooltip: string;
}

function LegendIconItem(props: LegendIconItemProps) {
  const { name, icon, kind, darken, tooltip } = props;

  return (
    <Box
      title={tooltip}
      sx={{
        my: '3px',
        mr: '6px',
        width: 150,
        cursor: 'default',
      }}
    >
      <Icon
        name={icon}
        darken={darken}
        kind={kind}
        style={{ marginRight: 5 }}
      />

      {name}
    </Box>
  );
}

LegendIconItem.defaultProps = {
  darken: false,
};

export default LegendIconItem;
