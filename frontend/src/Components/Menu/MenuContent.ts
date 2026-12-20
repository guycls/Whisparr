import { CSSProperties, ReactElement, ReactNode, Ref } from 'react';

interface MenuContentProps {
  forwardedRef?: Ref<HTMLElement>;
  className?: string;
  id?: string;
  children: ReactNode;
  style?: CSSProperties;
  isOpen?: boolean;
}

function MenuContent(props: MenuContentProps) {
  return props.children as ReactElement;
}

MenuContent.displayName = 'MenuContent';

export default MenuContent;
