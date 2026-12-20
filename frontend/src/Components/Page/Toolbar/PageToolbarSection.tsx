import Box from '@mui/material/Box';
import React, { Component, ReactElement, ReactNode } from 'react';
import Measure from 'Components/Measure';
import Menu from 'Components/Menu/Menu';
import MenuContent from 'Components/Menu/MenuContent';
import ToolbarMenuButton from 'Components/Menu/ToolbarMenuButton';
import { forEach } from 'Helpers/elementChildren';
import { align, icons } from 'Helpers/Props';
import { Align } from 'Helpers/Props/align';
import translate from 'Utilities/String/translate';
import PageToolbarOverflowMenuItem from './PageToolbarOverflowMenuItem';
import {
  TOOLBAR_BUTTON_WIDTH,
  ToolbarOverflowContext,
} from './ToolbarIconSlot';

const BUTTON_WIDTH = TOOLBAR_BUTTON_WIDTH + 4;
const SEPARATOR_WIDTH = 17;

function calculateOverflowItems(
  children: ReactNode,
  isMeasured: boolean,
  width: number,
  collapseButtons: unknown
) {
  let buttonCount = 0;
  let separatorCount = 0;
  const validChildren: ReactElement[] = [];

  forEach(children, (child: ReactElement) => {
    if (Object.keys(child.props).length === 0) {
      separatorCount++;
    } else {
      buttonCount++;
    }

    validChildren.push(child);
  });

  const buttonsWidth = buttonCount * BUTTON_WIDTH;
  const separatorsWidth = separatorCount + SEPARATOR_WIDTH;
  const totalWidth = buttonsWidth + separatorsWidth;

  // If the width of buttons and separators is less than
  // the available width return all valid children.

  if (!isMeasured || !collapseButtons || totalWidth < width) {
    return {
      buttons: validChildren,
      buttonCount,
      overflowItems: [],
    };
  }

  const maxButtons = Math.max(
    Math.floor((width - separatorsWidth) / BUTTON_WIDTH),
    1
  );
  const buttons: ReactElement[] = [];
  const overflowItems: ReactElement[] = [];
  let actualButtons = 0;

  // Return all buttons if only one is being pushed to the overflow menu.
  if (buttonCount - 1 === maxButtons) {
    return {
      buttons: validChildren,
      buttonCount,
      overflowItems: [],
    };
  }

  validChildren.forEach((child, _index) => {
    const isSeparator = Object.keys(child.props).length === 0;

    if (actualButtons < maxButtons) {
      if (!isSeparator) {
        buttons.push(child);
        actualButtons++;
      }
    } else if (!isSeparator) {
      overflowItems.push(child);
    }
  });

  return {
    buttons,
    buttonCount,
    overflowItems,
  };
}

interface PageToolbarSectionProps {
  children?: ReactNode;
  alignContent: Align;
  collapseButtons: boolean;
}

interface PageToolbarSectionState {
  isMeasured: boolean;
  width: number;
  buttons: ReactElement[];
  overflowItems: ReactElement[];
}

class PageToolbarSection extends Component<
  PageToolbarSectionProps,
  PageToolbarSectionState
> {
  static defaultProps = {
    alignContent: align.LEFT,
    collapseButtons: true,
  };

  //
  // Lifecycle

  constructor(props: PageToolbarSectionProps, context: unknown) {
    super(props, context);

    this.state = {
      isMeasured: false,
      width: 0,
      buttons: [],
      overflowItems: [],
    };
  }

  //
  // Listeners

  onMeasure = ({ width }: { width: number }) => {
    this.setState({
      isMeasured: true,
      width,
    });
  };

  //
  // Render

  render() {
    const { children, alignContent, collapseButtons } = this.props;

    const { isMeasured, width } = this.state;

    const { buttons, buttonCount, overflowItems } = calculateOverflowItems(
      children,
      isMeasured,
      width,
      collapseButtons
    );

    return (
      <Measure whitelist={['width']} onMeasure={this.onMeasure}>
        <Box
          sx={{
            flexGrow: buttonCount,
            display: 'flex',
            justifyContent:
              alignContent === align.RIGHT
                ? 'flex-end'
                : alignContent === align.CENTER
                ? 'center'
                : 'flex-start',
            alignItems: 'center',
            minWidth: 0,
          }}
        >
          {isMeasured ? (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              {buttons.map((button) => {
                return button;
              })}

              {!!overflowItems.length && (
                <Menu openOnHover={true}>
                  <ToolbarMenuButton
                    iconName={icons.OVERFLOW}
                    text={translate('More')}
                  />

                  <MenuContent>
                    <ToolbarOverflowContext.Provider value={true}>
                      {overflowItems.map((child, index) => {
                        const item = child.props || {};

                        if (!item.iconName) {
                          return React.cloneElement(child, {
                            key: child.key || index,
                          });
                        }

                        const {
                          label,
                          overflowComponent:
                            OverflowComponent = PageToolbarOverflowMenuItem,
                        } = item;

                        return (
                          <OverflowComponent
                            key={label || child.key || index}
                            {...item}
                          />
                        );
                      })}
                    </ToolbarOverflowContext.Provider>
                  </MenuContent>
                </Menu>
              )}
            </Box>
          ) : null}
        </Box>
      </Measure>
    );
  }
}

export default PageToolbarSection;
