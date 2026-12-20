import React from 'react';
import Label from 'Components/Label';
import { kinds, sizes } from 'Helpers/Props';
import { Kind } from 'Helpers/Props/kinds';

interface PageSidebarStatusProps {
  count?: number;
  errors?: boolean;
  warnings?: boolean;
}

function PageSidebarStatus({
  count,
  errors,
  warnings,
}: PageSidebarStatusProps) {
  if (!count) {
    return null;
  }

  let kind: Kind = kinds.INFO;

  if (errors) {
    kind = kinds.DANGER;
  } else if (warnings) {
    kind = kinds.WARNING;
  }

  return (
    <Label kind={kind} size={sizes.MEDIUM}>
      {count}
    </Label>
  );
}

export default PageSidebarStatus;
