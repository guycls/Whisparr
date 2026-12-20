import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import { alpha } from '@mui/material/styles';
import Toolbar from '@mui/material/Toolbar';
import { Location } from 'history';
import _ from 'lodash';
import React, {
  ElementType,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useDispatch, useSelector } from 'react-redux';
import QueueStatus from 'Activity/Queue/Status/QueueStatus';
import AppState from 'App/State/AppState';
import { icons } from 'Helpers/Props';
import { IconName } from 'Helpers/Props/icons';
import { set } from 'Store/Actions/baseActions';
import HealthStatus from 'System/Status/Health/HealthStatus';
import translate from 'Utilities/String/translate';
import PageSidebarItem from './PageSidebarItem';

const DEFAULT_SIDEBAR_WIDTH = 196;
const MAX_SIDEBAR_WIDTH = 480;
const BADGE_WIDTH = 44;
const HANDLE_WIDTH = 6;
const RAIL_HEIGHT = '62%';
const THUMB_MIN_RATIO = 0.12;
const THUMB_WIDTH = 4;
const PARENT_PADDING_LEFT = 16;
const ICON_SLOT = 36;
const CHILD_PADDING_LEFT = PARENT_PADDING_LEFT + ICON_SLOT;
const PADDING_RIGHT = 16;

const railFrameSx = {
  position: 'absolute',
  top: 0,
  bottom: 0,
  height: RAIL_HEIGHT,
  marginTop: 'auto',
  marginBottom: 'auto',
};

let measureContext: CanvasRenderingContext2D | null | undefined;

function measureLabel(text: string) {
  if (!measureContext && typeof document !== 'undefined') {
    measureContext = document.createElement('canvas').getContext('2d');
  }

  if (!measureContext) {
    return text.length * 8;
  }

  measureContext.font = '16px Roboto, Helvetica, Arial, sans-serif';

  return measureContext.measureText(text).width;
}

function rowWidth(label: string, isChild: boolean, hasBadge: boolean) {
  return Math.ceil(
    (isChild ? CHILD_PADDING_LEFT : PARENT_PADDING_LEFT + ICON_SLOT) +
      measureLabel(label) +
      PADDING_RIGHT +
      (hasBadge ? BADGE_WIDTH : 0) +
      HANDLE_WIDTH +
      8
  );
}

function clampSidebarWidth(value: unknown, minWidth: number) {
  const width = Number.isFinite(value)
    ? (value as number)
    : DEFAULT_SIDEBAR_WIDTH;

  return Math.min(MAX_SIDEBAR_WIDTH, Math.max(minWidth, Math.round(width)));
}

function railGradient(color: unknown) {
  return `linear-gradient(to bottom, transparent, ${color} 12%, ${color} 88%, transparent)`;
}

function getThumbGeometry(
  scrollTop: number,
  scrollHeight: number,
  clientHeight: number
) {
  const maxScroll = scrollHeight - clientHeight;

  if (maxScroll <= 1 || clientHeight <= 0) {
    return null;
  }

  const thumbRatio = Math.min(
    1,
    Math.max(THUMB_MIN_RATIO, clientHeight / scrollHeight)
  );
  const topRatio = (1 - thumbRatio) * (scrollTop / maxScroll);

  return {
    topRatio,
    thumbRatio,
  };
}

interface SidebarLink {
  iconName?: IconName;
  title: () => string;
  to: string;
  alias?: string;
  statusComponent?: ElementType;
  children?: SidebarLink[];
}

const links: SidebarLink[] = [
  {
    iconName: icons.SERIES_CONTINUING,
    title: () => translate('Sites'),
    to: '/',
    alias: '/series',
    children: [
      {
        title: () => translate('AddNew'),
        to: '/add/new',
      },
      {
        title: () => translate('LibraryImport'),
        to: '/add/import',
      },
    ],
  },

  {
    iconName: icons.SERIES_CONTINUING,
    title: () => translate('Jav'),
    to: '/jav',
    children: [
      {
        title: () => translate('AddNew'),
        to: '/jav/add/new',
      },
    ],
  },

  {
    iconName: icons.CALENDAR,
    title: () => translate('Calendar'),
    to: '/calendar',
  },

  {
    iconName: icons.ACTIVITY,
    title: () => translate('Activity'),
    to: '/activity/queue',
    children: [
      {
        title: () => translate('Queue'),
        to: '/activity/queue',
        statusComponent: QueueStatus,
      },
      {
        title: () => translate('History'),
        to: '/activity/history',
      },
      {
        title: () => translate('Blocklist'),
        to: '/activity/blocklist',
      },
    ],
  },

  {
    iconName: icons.WARNING,
    title: () => translate('Wanted'),
    to: '/wanted/missing',
    children: [
      {
        title: () => translate('Missing'),
        to: '/wanted/missing',
      },
      {
        title: () => translate('CutoffUnmet'),
        to: '/wanted/cutoffunmet',
      },
    ],
  },

  {
    iconName: icons.SETTINGS,
    title: () => translate('Settings'),
    to: '/settings',
    children: [
      {
        title: () => translate('MediaManagement'),
        to: '/settings/mediamanagement',
      },
      {
        title: () => translate('Profiles'),
        to: '/settings/profiles',
      },
      {
        title: () => translate('Quality'),
        to: '/settings/quality',
      },
      {
        title: () => translate('CustomFormats'),
        to: '/settings/customformats',
      },
      {
        title: () => translate('Indexers'),
        to: '/settings/indexers',
      },
      {
        title: () => translate('DownloadClients'),
        to: '/settings/downloadclients',
      },
      {
        title: () => translate('ImportLists'),
        to: '/settings/importlists',
      },
      {
        title: () => translate('Connect'),
        to: '/settings/connect',
      },
      {
        title: () => translate('Metadata'),
        to: '/settings/metadata',
      },
      {
        title: () => translate('MetadataSource'),
        to: '/settings/metadatasource',
      },
      {
        title: () => translate('Tags'),
        to: '/settings/tags',
      },
      {
        title: () => translate('General'),
        to: '/settings/general',
      },
      {
        title: () => translate('Ui'),
        to: '/settings/ui',
      },
    ],
  },

  {
    iconName: icons.SYSTEM,
    title: () => translate('System'),
    to: '/system/status',
    children: [
      {
        title: () => translate('Status'),
        to: '/system/status',
        statusComponent: HealthStatus,
      },
      {
        title: () => translate('Tasks'),
        to: '/system/tasks',
      },
      {
        title: () => translate('Backup'),
        to: '/system/backup',
      },
      {
        title: () => translate('Updates'),
        to: '/system/updates',
      },
      {
        title: () => translate('Events'),
        to: '/system/events',
      },
      {
        title: () => translate('LogFiles'),
        to: '/system/logs/files',
      },
    ],
  },
];

function getActiveParent(pathname: string) {
  let activeParent = links[0].to;

  links.forEach((link) => {
    if (link.to && link.to === pathname) {
      activeParent = link.to;

      return;
    }

    const children = link.children;

    if (children) {
      children.forEach((childLink) => {
        if (pathname.startsWith(childLink.to)) {
          activeParent = link.to;

          return;
        }
      });
    }

    if (
      (link.to !== '/' && pathname.startsWith(link.to)) ||
      (link.alias && pathname.startsWith(link.alias))
    ) {
      activeParent = link.to;

      return;
    }
  });

  return activeParent;
}

function hasActiveChildLink(link: SidebarLink, pathname: string) {
  const children = link.children;

  if (!children || !children.length) {
    return false;
  }

  return _.some(children, (child) => {
    return child.to === pathname;
  });
}

interface PageSidebarProps {
  location: Location;
  isSmallScreen: boolean;
  isSidebarVisible: boolean;
  onSidebarVisibleChange(value: boolean): void;
}

function PageSidebar(props: PageSidebarProps) {
  const { location, isSmallScreen, isSidebarVisible, onSidebarVisibleChange } =
    props;

  const dispatch = useDispatch();
  const persistedSidebarWidth = useSelector(
    (state: AppState) => state.app.sidebarWidth
  );
  const translationsPopulated = useSelector(
    (state: AppState) => state.app.translations.isPopulated
  );
  const uiLanguage = useSelector(
    (state: AppState) => state.settings.ui.item.uiLanguage
  );
  const minWidth = useMemo(() => {
    return links.reduce((widest, link) => {
      const parentShowsBadge =
        !!link.statusComponent ||
        _.some(link.children, (child) => !!child.statusComponent);
      const parentWidth = rowWidth(link.title(), false, parentShowsBadge);
      const childWidth = (link.children || []).reduce((childWidest, child) => {
        return Math.max(
          childWidest,
          rowWidth(child.title(), true, !!child.statusComponent)
        );
      }, 0);

      return Math.max(widest, parentWidth, childWidth);
    }, DEFAULT_SIDEBAR_WIDTH);
  }, [translationsPopulated, uiLanguage]);
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    return clampSidebarWidth(persistedSidebarWidth, minWidth);
  });
  const sidebarWidthRef = useRef(sidebarWidth);
  const dragStartRef = useRef<{ x: number; width: number } | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const thumbDragRef = useRef<{ y: number; scrollTop: number } | null>(null);

  useEffect(() => {
    const nextWidth = clampSidebarWidth(persistedSidebarWidth, minWidth);
    sidebarWidthRef.current = nextWidth;
    setSidebarWidth(nextWidth);

    if (nextWidth !== persistedSidebarWidth) {
      dispatch(
        set({
          section: 'app',
          sidebarWidth: nextWidth,
        })
      );
    }
  }, [persistedSidebarWidth, minWidth, dispatch]);

  const updateSidebarWidth = useCallback(
    (clientX: number) => {
      const dragStart = dragStartRef.current;

      if (!dragStart) {
        return;
      }

      const nextWidth = clampSidebarWidth(
        dragStart.width + (clientX - dragStart.x),
        minWidth
      );
      sidebarWidthRef.current = nextWidth;
      setSidebarWidth(nextWidth);
      dispatch(
        set({
          section: 'app',
          sidebarWidth: nextWidth,
        })
      );
    },
    [minWidth, dispatch]
  );

  const handleResizePointerDown = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      dragStartRef.current = {
        x: event.clientX,
        width: sidebarWidthRef.current,
      };
    },
    []
  );

  const handleResizePointerMove = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
        return;
      }

      updateSidebarWidth(event.clientX);
    },
    [updateSidebarWidth]
  );

  const handleResizePointerUp = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }

      dragStartRef.current = null;
      dispatch(
        set({
          section: 'app',
          sidebarWidth: sidebarWidthRef.current,
        })
      );
    },
    [dispatch]
  );

  const syncThumb = useCallback(() => {
    const scroller = scrollerRef.current;
    const thumb = thumbRef.current;

    if (!thumb) {
      return;
    }

    const geometry = scroller
      ? getThumbGeometry(
          scroller.scrollTop,
          scroller.scrollHeight,
          scroller.clientHeight
        )
      : null;

    if (!geometry) {
      thumb.style.visibility = 'hidden';

      return;
    }

    thumb.style.visibility = 'visible';
    thumb.style.top = `${geometry.topRatio * 100}%`;
    thumb.style.height = `${geometry.thumbRatio * 100}%`;
  }, []);

  useEffect(() => {
    const scroller = scrollerRef.current;

    if (!scroller || isSmallScreen) {
      return undefined;
    }

    const update = () => {
      syncThumb();
    };

    update();

    const observer = new ResizeObserver(update);
    observer.observe(scroller);

    const list = scroller.firstElementChild;

    if (list) {
      observer.observe(list);
    }

    scroller.addEventListener('scroll', update, { passive: true });

    return () => {
      observer.disconnect();
      scroller.removeEventListener('scroll', update);
    };
  }, [isSmallScreen, syncThumb]);

  const handleThumbPointerDown = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      const scroller = scrollerRef.current;

      if (!scroller) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      event.currentTarget.setPointerCapture(event.pointerId);
      thumbDragRef.current = {
        y: event.clientY,
        scrollTop: scroller.scrollTop,
      };
    },
    []
  );

  const handleThumbPointerMove = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      const drag = thumbDragRef.current;
      const scroller = scrollerRef.current;
      const track = trackRef.current;
      const thumb = thumbRef.current;

      if (
        !drag ||
        !scroller ||
        !track ||
        !thumb ||
        !event.currentTarget.hasPointerCapture(event.pointerId)
      ) {
        return;
      }

      const maxScroll = scroller.scrollHeight - scroller.clientHeight;
      const travel = track.clientHeight - thumb.offsetHeight;

      if (maxScroll <= 0 || travel <= 0) {
        return;
      }

      scroller.scrollTop =
        drag.scrollTop + ((event.clientY - drag.y) / travel) * maxScroll;
    },
    []
  );

  const handleThumbPointerUp = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }

      thumbDragRef.current = null;
    },
    []
  );

  const urlBase = window.Whisparr.urlBase;
  const pathname = urlBase
    ? location.pathname.substr(urlBase.length) || '/'
    : location.pathname;
  const activeParent = getActiveParent(pathname);

  const onItemPress = () => {
    if (isSmallScreen) {
      onSidebarVisibleChange(false);
    }
  };

  return (
    <Drawer
      variant={isSmallScreen ? 'temporary' : 'permanent'}
      open={isSmallScreen ? isSidebarVisible : true}
      onClose={() => onSidebarVisibleChange(false)}
      slotProps={{
        paper: {
          sx: {
            borderRight: 'none',
          },
        },
      }}
      sx={{
        width: isSmallScreen ? 0 : sidebarWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: sidebarWidth,
          boxSizing: 'border-box',
          overflow: 'hidden',
          borderRight: 'none',
          bgcolor: isSmallScreen ? 'background.paper' : 'transparent',
          backgroundImage: 'none',
        },
      }}
    >
      <Toolbar sx={{ flexShrink: 0, minHeight: 56 }} />

      <Box
        sx={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          flex: '1 1 auto',
          minHeight: 0,
        }}
      >
        <Box
          ref={scrollerRef}
          sx={{
            flex: '1 1 auto',
            minHeight: 0,
            overflow: 'auto',
            ...(!isSmallScreen && {
              scrollbarWidth: 'none',
              '&::-webkit-scrollbar': {
                display: 'none',
              },
            }),
          }}
        >
          <List sx={{ py: 1 }}>
            {links.map((link) => {
              const childWithStatusComponent = _.find(
                link.children,
                (child) => {
                  return !!child.statusComponent;
                }
              );

              const childStatusComponent = childWithStatusComponent
                ? childWithStatusComponent.statusComponent
                : null;

              const isActiveParent = activeParent === link.to;
              const hasActiveChild = hasActiveChildLink(link, pathname);

              return (
                <PageSidebarItem
                  key={link.to}
                  iconName={link.iconName}
                  title={link.title}
                  to={link.to}
                  statusComponent={
                    isActiveParent || !childStatusComponent
                      ? link.statusComponent
                      : childStatusComponent
                  }
                  isActive={pathname === link.to && !hasActiveChild}
                  isActiveParent={isActiveParent}
                  isParentItem={!!link.children}
                  onPress={onItemPress}
                >
                  {link.children &&
                    link.to === activeParent &&
                    link.children.map((child) => {
                      return (
                        <PageSidebarItem
                          key={child.to}
                          title={child.title}
                          to={child.to}
                          isActive={pathname === child.to}
                          isParentItem={false}
                          isChildItem={true}
                          statusComponent={child.statusComponent}
                          onPress={onItemPress}
                        />
                      );
                    })}
                </PageSidebarItem>
              );
            })}
          </List>
        </Box>

        {!isSmallScreen && (
          <>
            <Box
              ref={trackRef}
              sx={{
                ...railFrameSx,
                right: HANDLE_WIDTH + 2,
                zIndex: 2,
                width: THUMB_WIDTH,
                pointerEvents: 'none',
              }}
            >
              <Box
                ref={thumbRef}
                onPointerDown={handleThumbPointerDown}
                onPointerMove={handleThumbPointerMove}
                onPointerUp={handleThumbPointerUp}
                onPointerCancel={handleThumbPointerUp}
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: 0,
                  visibility: 'hidden',
                  borderRadius: '4px',
                  bgcolor: 'var(--scrollbarBackgroundColor)',
                  pointerEvents: 'auto',
                  touchAction: 'none',
                  '&:hover, &:active': {
                    bgcolor: 'var(--scrollbarHoverBackgroundColor)',
                  },
                }}
              />
            </Box>

            <Box
              role="separator"
              aria-orientation="vertical"
              aria-label={translate('Resize')}
              onPointerDown={handleResizePointerDown}
              onPointerMove={handleResizePointerMove}
              onPointerUp={handleResizePointerUp}
              onPointerCancel={handleResizePointerUp}
              sx={{
                ...railFrameSx,
                right: 0,
                zIndex: 3,
                width: HANDLE_WIDTH,
                cursor: 'col-resize',
                touchAction: 'none',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  right: 0,
                  width: '1px',
                  background: (theme) => railGradient(theme.palette.divider),
                },
                '&:hover, &:active': {
                  background: (theme) =>
                    railGradient(alpha(theme.palette.primary.main, 0.45)),
                },
                '&:hover::before, &:active::before': {
                  background: (theme) =>
                    railGradient(alpha(theme.palette.primary.main, 0.9)),
                },
              }}
            />
          </>
        )}
      </Box>
    </Drawer>
  );
}

export default PageSidebar;
