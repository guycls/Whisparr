import { AnyObject } from 'typings/dynamic';

export default function getDisplayName(Component: AnyObject) {
  return Component.displayName || Component.name || 'Component';
}
