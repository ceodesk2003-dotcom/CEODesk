'use client';

import { NavItemsSkeleton } from '../ShimmerSkeleton';
import React, { useEffect, useState } from 'react';
import { Box, Dropdown, MenuButton, Menu, MenuItem, ListDivider, Typography } from '@mui/joy';
import Kbd from '../../ui/Kbd';
import type { ShortcutId } from '../../../lib/keyboardShortcuts';
import { linearTokens as t } from '../../../theme/linearTheme';

export type NavView =
  | 'home'
  | 'notifications'
  | 'inbox'
  | 'teams'
  | 'teamview'
  | 'issues'
  | 'bugs'
  | 'projects'
  | 'projectview'
  | 'company'
  | 'eod'
  | 'todos'
  | 'godseye'
  | 'documents'
  | 'team';

export type NavLink = {
  view: NavView;
  label: string;
  /** Needed when several links share a view (each of your teams opens 'teamview'). */
  key?: string;
  /** Opens this place itself, instead of going to `view` (a team, a project). */
  onSelect?: () => void;
  /** Other views that belong to this place (a team page belongs to Teams). */
  match?: NavView[];
  /** A small number after the word, such as unread notifications. */
  count?: number;
  /** Its keyboard shortcut, shown beside the word. */
  shortcut?: ShortcutId;
  show?: boolean;
  /** Overrides the view match, when a place is decided by more than the view. */
  active?: boolean;
  /**
   * Places inside this one (e.g. each team). The link then opens and closes
   * the list instead of going to a page of its own.
   */
  items?: { id: string; label: string; active?: boolean; count?: number }[];
  onSelectItem?: (id: string) => void;
  /** Said in the list when there are no items (and there is no add action). */
  emptyText?: string;
  /** A row under the places that opens the page of all of them ("All teams"), with a mouse or a finger as well as the shortcut. */
  allLabel?: string;
  onOpenAll?: () => void;
  /** That page is the one open now. */
  allActive?: boolean;
  /** The last row of the list: creates a new place ("New project"). Only for people who can. */
  addLabel?: string;
  onAdd?: () => void;
  /** The items are still on their way: show placeholders instead of emptyText. */
  loading?: boolean;
  /** The list starts open until the person closes it (their choice is remembered). */
  defaultOpen?: boolean;
};

/** Which nav lists (Teams, Projects) a person opened or closed, on this device. */
const NAV_OPEN_KEY = 'ceodesk.nav.open';

type MenuEntry =
  | {
      id: string;
      label: string;
      hint?: string;
      shortcut?: ShortcutId;
      run: () => void;
      show?: boolean;
      /** Only in the phone menu: on wide screens the sidebar already has it (Search). */
      phoneOnly?: boolean;
    }
  | 'divider';

const isActive = (link: NavLink, view: NavView) =>
  link.active !== undefined ? link.active : link.view === view || Boolean(link.match?.includes(view));
const countText = (n: number) => (n > 99 ? '99+' : String(n));

/**
 * The navigation: the places, in small groups (your work, the company, the
 * assistant), and your name at the bottom for the account. On small screens
 * a top bar holds the workspace name and one Menu.
 */
export default function AppNav({
  activeView,
  groups,
  groupTitles = [],
  onNavigate,
  userName,
  workspaceName,
  accessLabel,
  menu,
  onNewTask,
  placesLoading = false,
}: {
  activeView: NavView;
  groups: NavLink[][];
  /** A quiet label above a group ("Workspace", "Your teams"), by the group's position. */
  groupTitles?: (string | undefined)[];
  onNavigate: (view: NavView) => void;
  userName: string;
  workspaceName: string;
  accessLabel?: string | null;
  menu: MenuEntry[];
  /** The one place that creates tasks, in every page. Left out for people who can't. */
  onNewTask?: () => void;
  /**
   * Which places you have isn't known yet (the workspace is still loading):
   * show their shape, not a short list that looks like lost access.
   */
  placesLoading?: boolean;
}) {
  const shownGroups = groups
    .map((g, i) => ({ title: groupTitles[i], links: g.filter((l) => l.show !== false) }))
    .filter((g) => g.links.length > 0);
  const visibleGroups = shownGroups.map((g) => g.links);
  const allLinks = visibleGroups.flat();
  const itemsCount = (l: NavLink) => (l.items || []).reduce((n, item) => n + (item.count || 0), 0);
  const unread = allLinks.reduce((n, l) => n + (l.count || 0) + itemsCount(l), 0);
  const menuEntries = menu.filter((e) => e === 'divider' || e.show !== false);

  // Lists open by themselves when you're on one of their pages; a click on the
  // link opens or closes them.
  // Each person's own open/closed choice is kept on this device.
  // Read before the first paint, so a list the person closed doesn't open and then shut.
  // (The nav only renders in the browser, after sign-in.)
  const [openLists, setOpenLists] = useState<Record<string, boolean>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const saved = JSON.parse(window.localStorage.getItem(NAV_OPEN_KEY) || '{}');
      return saved && typeof saved === 'object' ? saved : {};
    } catch {
      return {}; // Nothing saved, or storage is off: the defaults apply.
    }
  });
  const toggleList = (key: string, open: boolean) =>
    setOpenLists((prev) => {
      const next = { ...prev, [key]: !open };
      try {
        window.localStorage.setItem(NAV_OPEN_KEY, JSON.stringify(next));
      } catch {
        // Storage is full or off: the choice lasts for this visit.
      }
      return next;
    });
  // A list is known by its key: several teams share the 'teamview' view.
  const listKey = (l: NavLink) => l.key || l.view;
  const isOpen = (l: NavLink) => openLists[listKey(l)] ?? Boolean(l.defaultOpen);
  const activeLink = allLinks.find((l) => l.items && isActive(l, activeView));
  const activeListKey = activeLink ? listKey(activeLink) : undefined;
  useEffect(() => {
    if (activeListKey) setOpenLists((prev) => (prev[activeListKey] ? prev : { ...prev, [activeListKey]: true }));
  }, [activeListKey]);

  const focusSx = { '&:focus-visible': { outline: `1px solid ${t.colors.focusRing}`, outlineOffset: 2, borderRadius: '4px' } };

  const linkSx = (active: boolean) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    width: '100%',
    minHeight: 32,
    px: 1,
    mx: -1,
    border: 'none',
    borderRadius: '6px',
    bgcolor: 'transparent',
    font: 'inherit',
    textAlign: 'left',
    fontSize: t.typography.fontSize.regular,
    letterSpacing: t.typography.tracking.regular,
    fontWeight: active ? t.typography.weights.medium : t.typography.weights.normal,
    color: active ? t.colors.textPrimary : t.colors.textTertiary,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    transition: `color ${t.motion.fast} ease, background-color ${t.motion.fast} ease`,
    '@media (hover: hover)': { '&:hover': { color: t.colors.textPrimary, bgcolor: t.colors.hover } },
    // Keys stay readable but step back until you point at the link.
    '& .nav-kbd': { opacity: 0.6, transition: `opacity ${t.motion.fast} ease` },
    '&:hover .nav-kbd, &:focus-visible .nav-kbd': { opacity: 1 },
    ...focusSx,
  });
  const navKbd = (id?: ShortcutId, ml: 'auto' | number = 'auto') =>
    id ? <Kbd id={id} compact className="nav-kbd" sx={{ ml }} /> : null;

  // Joy's Menu marks its direct children (first/last), so menus get flat
  // arrays of items, never fragments.
  const accountItemsFor = (entries: MenuEntry[]): React.ReactNode[] => [
    accessLabel ? (
      <Typography key="access" sx={{ px: 1.5, pt: 1, pb: 1, fontSize: t.typography.fontSize.mini, color: t.colors.textTertiary }}>
        {accessLabel}
      </Typography>
    ) : null,
    ...entries.map((entry, i) =>
      entry === 'divider' ? (
        // Never start or end the menu with a line, or put two in a row.
        i === 0 || i === entries.length - 1 || entries[i - 1] === 'divider' ? null : <ListDivider key={`d-${i}`} />
      ) : (
        <MenuItem key={entry.id} onClick={entry.run} sx={{ justifyContent: 'space-between', gap: 3, minHeight: 36 }}>
          <span>{entry.label}</span>
          {entry.shortcut && <Kbd id={entry.shortcut} />}
          {!entry.shortcut && entry.hint && (
            <Typography component="span" sx={{ fontSize: t.typography.fontSize.mini, color: t.colors.textTertiary }}>
              {entry.hint}
            </Typography>
          )}
        </MenuItem>
      )
    ),
  ].filter(Boolean);
  const accountItems = accountItemsFor(menuEntries);
  const desktopAccountItems = accountItemsFor(menuEntries.filter((e) => e === 'divider' || !e.phoneOnly));

  return (
    <>
      {/* Wide screens: a quiet column */}
      <Box
        component="nav"
        aria-label="Main"
        sx={{
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          width: { md: 208, lg: 240 },
          flexShrink: 0,
          pl: { md: 4, lg: 5 },
          pr: 2,
          pt: 6,
          pb: 4,
          height: '100%',
          overflowY: 'auto',
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Box
              component="img"
              src="/ceodesk-logo.png"
              alt=""
              aria-hidden
              sx={{ width: 26, height: 26, borderRadius: '7px', flexShrink: 0, display: 'block' }}
            />
            <Typography
              sx={{
                fontSize: t.typography.fontSize.regular,
                fontWeight: t.typography.weights.medium,
                letterSpacing: t.typography.tracking.regular,
                color: t.colors.textPrimary,
              }}
            >
              CEODesk
            </Typography>
          </Box>
          {/* "New task" lives at the top right of the page on wide screens (LinearShell). */}
          {placesLoading && <NavItemsSkeleton count={7} />}
          {!placesLoading && visibleGroups.map((group, gi) => (
            <Box key={gi}>
            {shownGroups[gi].title && (
              <Typography
                component="h2"
                sx={{ mb: 0.75, fontSize: t.typography.fontSize.mini, letterSpacing: t.typography.tracking.small, color: t.colors.textTertiary }}
              >
                {shownGroups[gi].title}
              </Typography>
            )}
            <Box component="ul" aria-label={shownGroups[gi].title} sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexDirection: 'column', gap: 0.25 }}>
              {group.map((l) => {
                const active = isActive(l, activeView);
                if (l.items) {
                  const open = isOpen(l);
                  const listId = `nav-list-${listKey(l)}`;
                  return (
                    <li key={l.key || l.view}>
                      <Box
                        component="button"
                        type="button"
                        aria-expanded={open}
                        aria-controls={listId}
                        onClick={() => toggleList(listKey(l), open)}
                        // The list holds the current page, so the word stays quiet and the place lights up.
                        sx={linkSx(false)}
                      >
                        {l.label}
                        {/* Closed, the heading carries its places' new messages. */}
                        {!open && itemsCount(l) > 0 && (
                          <Box
                            component="span"
                            aria-label={`${itemsCount(l)} new`}
                            sx={{ ml: 'auto', fontSize: t.typography.fontSize.small, fontWeight: t.typography.weights.normal, color: t.colors.textSecondary, fontVariantNumeric: 'tabular-nums' }}
                          >
                            {countText(itemsCount(l))}
                          </Box>
                        )}
                        {navKbd(l.shortcut, !open && itemsCount(l) > 0 ? 1 : 'auto')}
                        <Box
                          component="span"
                          aria-hidden
                          sx={{
                            ml: l.shortcut || (!open && itemsCount(l) > 0) ? 0.5 : 'auto',
                            width: 6,
                            height: 6,
                            borderRight: `1.25px solid currentColor`,
                            borderBottom: `1.25px solid currentColor`,
                            transform: open ? 'translateY(-2px) rotate(45deg)' : 'rotate(-45deg)',
                            transition: `transform ${t.motion.fast} ease`,
                            opacity: 0.7,
                          }}
                        />
                      </Box>
                      {/* Unrolls under its heading: rows animate 0fr → 1fr, so no height is measured. */}
                      <Box
                        inert={!open || undefined}
                        sx={{
                          display: 'grid',
                          gridTemplateRows: open ? '1fr' : '0fr',
                          opacity: open ? 1 : 0,
                          transition: `grid-template-rows 200ms cubic-bezier(0.23, 1, 0.32, 1), opacity 200ms cubic-bezier(0.23, 1, 0.32, 1)`,
                          '@media (prefers-reduced-motion: reduce)': { transition: 'opacity 150ms ease' },
                        }}
                      >
                        <Box sx={{ minHeight: 0, overflow: 'hidden' }}>
                        <Box component="ul" id={listId} sx={{ listStyle: 'none', m: 0, mt: 0.25, mb: 0.75, p: 0, pl: 1.5, display: 'flex', flexDirection: 'column', gap: 0.25 }}>
                          {l.items.length === 0 && l.loading && (
                            <Box component="li" sx={{ listStyle: 'none' }}>
                              <NavItemsSkeleton />
                            </Box>
                          )}
                          {l.items.length === 0 && !l.loading && l.emptyText && !l.onAdd && (
                            <Box component="li" sx={{ py: 0.75, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary, whiteSpace: 'normal' }}>
                              {l.emptyText}
                            </Box>
                          )}
                          {l.items.map((item) => (
                            <li key={item.id}>
                              <Box
                                component="button"
                                type="button"
                                title={item.label}
                                aria-current={item.active ? 'page' : undefined}
                                onClick={() => l.onSelectItem?.(item.id)}
                                sx={{ ...linkSx(Boolean(item.active)), minHeight: 30, fontSize: t.typography.fontSize.small, letterSpacing: t.typography.tracking.small }}
                              >
                                <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</Box>
                                {Boolean(item.count) && (
                                  <Box
                                    component="span"
                                    aria-label={`${item.count} new`}
                                    sx={{ ml: 'auto', pl: 1, flexShrink: 0, color: t.colors.textSecondary, fontVariantNumeric: 'tabular-nums' }}
                                  >
                                    {countText(item.count!)}
                                  </Box>
                                )}
                              </Box>
                            </li>
                          ))}
                          {l.onOpenAll && l.allLabel && (
                            <li>
                              <Box
                                component="button"
                                type="button"
                                aria-current={l.allActive ? 'page' : undefined}
                                onClick={l.onOpenAll}
                                sx={{ ...linkSx(Boolean(l.allActive)), minHeight: 30, fontSize: t.typography.fontSize.small, letterSpacing: t.typography.tracking.small }}
                              >
                                {l.allLabel}
                              </Box>
                            </li>
                          )}
                          {l.onAdd && !l.loading && (
                            <li>
                              <Box
                                component="button"
                                type="button"
                                onClick={l.onAdd}
                                // Set apart from the places above it: an action, not another team or project.
                                sx={{ ...linkSx(false), mt: 0.5, minHeight: 30, fontSize: t.typography.fontSize.small, letterSpacing: t.typography.tracking.small }}
                              >
                                <Box component="span" aria-hidden sx={{ width: 10, flexShrink: 0, textAlign: 'center' }}>+</Box>
                                {l.addLabel}
                              </Box>
                            </li>
                          )}
                        </Box>
                        </Box>
                      </Box>
                    </li>
                  );
                }
                return (
                  <li key={l.key || l.view}>
                    <Box
                      component="button"
                      type="button"
                      aria-current={active ? 'page' : undefined}
                      onClick={() => (l.onSelect ? l.onSelect() : onNavigate(l.view))}
                      sx={linkSx(active)}
                    >
                      {l.label}
                      {Boolean(l.count) && (
                        <Box
                          component="span"
                          aria-label={`${l.count} new`}
                          sx={{ ml: 'auto', fontSize: t.typography.fontSize.small, fontWeight: t.typography.weights.normal, color: t.colors.textSecondary, fontVariantNumeric: 'tabular-nums' }}
                        >
                          {countText(l.count!)}
                        </Box>
                      )}
                      {navKbd(l.shortcut, l.count ? 1 : 'auto')}
                    </Box>
                  </li>
                );
              })}
            </Box>
            </Box>
          ))}
        </Box>

        <Box sx={{ mt: 'auto', pt: 4 }}>
          <Dropdown>
            <MenuButton
              variant="plain"
              aria-label={`${userName}, ${workspaceName}. Account menu`}
              sx={{
                ...linkSx(false),
                display: 'block',
                minHeight: 0,
                py: 1,
                color: t.colors.textSecondary,
              }}
            >
              <Box component="span" sx={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {userName}
              </Box>
              <Box
                component="span"
                sx={{
                  display: 'block',
                  mt: 0.25,
                  fontSize: t.typography.fontSize.small,
                  letterSpacing: t.typography.tracking.small,
                  color: t.colors.textTertiary,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {workspaceName || '\u00a0'}
              </Box>
            </MenuButton>
            <Menu placement="top-start" sx={{ minWidth: 240, zIndex: 1400 }}>
              {desktopAccountItems}
            </Menu>
          </Dropdown>
        </Box>
      </Box>

      {/* Small screens: where you are, and one Menu for everything */}
      <Box
        component="nav"
        aria-label="Main"
        sx={{
          display: { xs: 'flex', md: 'none' },
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          px: 2.5,
          minHeight: 56,
          flexShrink: 0,
        }}
      >
        {/* The page's own heading says where you are; the bar says which company. */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
          <Box
            component="img"
            src="/ceodesk-logo.png"
            alt=""
            aria-hidden
            sx={{ width: 26, height: 26, borderRadius: '7px', flexShrink: 0, display: 'block' }}
          />
          <Typography
            sx={{
              minWidth: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              fontSize: t.typography.fontSize.regular,
              fontWeight: t.typography.weights.medium,
              color: t.colors.textPrimary,
            }}
          >
            {workspaceName || '\u00a0'}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
        {onNewTask && (
          <Box
            component="button"
            type="button"
            onClick={onNewTask}
            sx={{ ...linkSx(false), width: 'auto', mx: 0, minHeight: 44, color: t.colors.textPrimary }}
          >
            New task
          </Box>
        )}
        <Dropdown>
          <MenuButton
            variant="plain"
            aria-label={unread ? `Menu, ${unread} new notifications` : 'Menu'}
            sx={{ ...linkSx(false), width: 'auto', mx: 0, mr: -1, minHeight: 44, color: t.colors.textSecondary }}
          >
            Menu
            {unread > 0 && (
              <Box component="span" aria-hidden sx={{ fontSize: t.typography.fontSize.small, color: t.colors.textSecondary, fontVariantNumeric: 'tabular-nums' }}>
                {countText(unread)}
              </Box>
            )}
          </MenuButton>
          <Menu placement="bottom-end" sx={{ minWidth: 248, maxHeight: '80dvh', overflowY: 'auto', zIndex: 1400 }}>
            {visibleGroups.flatMap((group, gi) => [
              gi > 0 ? <ListDivider key={`g-${gi}`} /> : null,
              shownGroups[gi].title ? (
                <Typography key={`gt-${gi}`} sx={{ px: 1.5, pt: 1, pb: 0.25, fontSize: t.typography.fontSize.mini, color: t.colors.textTertiary }}>
                  {shownGroups[gi].title}
                </Typography>
              ) : null,
              ...group.flatMap((l) => {
                const active = isActive(l, activeView);
                if (l.items) {
                  // A small heading, then each place, then the action. Flat, as Joy's Menu needs.
                  return [
                    <Typography key={`h-${l.view}`} sx={{ px: 1.5, pt: 1, pb: 0.5, fontSize: t.typography.fontSize.mini, color: t.colors.textTertiary }}>
                      {l.label}
                    </Typography>,
                    ...(l.items.length === 0 && l.loading
                      ? [<Box key={`l-${l.view}`} sx={{ px: 1.5 }}><NavItemsSkeleton /></Box>]
                      : l.items.length === 0 && l.emptyText && !l.onAdd
                      ? [<Typography key={`e-${l.view}`} sx={{ px: 1.5, pb: 1, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>{l.emptyText}</Typography>]
                      : []),
                    ...l.items.map((item) => (
                      <MenuItem
                        key={`${l.view}-${item.id}`}
                        selected={Boolean(item.active)}
                        aria-current={item.active ? 'page' : undefined}
                        onClick={() => l.onSelectItem?.(item.id)}
                        sx={{ minHeight: 44, justifyContent: 'space-between' }}
                      >
                        <span>{item.label}</span>
                        {Boolean(item.count) && (
                          <Typography component="span" sx={{ fontSize: t.typography.fontSize.small, color: t.colors.textSecondary }}>
                            {countText(item.count!)}
                          </Typography>
                        )}
                      </MenuItem>
                    )),
                    ...(l.onOpenAll && l.allLabel
                      ? [
                          <MenuItem
                            key={`all-${l.view}`}
                            selected={Boolean(l.allActive)}
                            aria-current={l.allActive ? 'page' : undefined}
                            onClick={l.onOpenAll}
                            sx={{ minHeight: 44 }}
                          >
                            {l.allLabel}
                          </MenuItem>,
                        ]
                      : []),
                    ...(l.onAdd && !l.loading
                      ? [
                          <MenuItem key={`add-${l.view}`} onClick={l.onAdd} sx={{ minHeight: 44, gap: 1, color: t.colors.textTertiary }}>
                            <Box component="span" aria-hidden sx={{ width: 10, textAlign: 'center' }}>+</Box>
                            {l.addLabel}
                          </MenuItem>,
                        ]
                      : []),
                  ];
                }
                return [
                  <MenuItem
                    key={l.key || l.view}
                    selected={active}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => (l.onSelect ? l.onSelect() : onNavigate(l.view))}
                    sx={{ justifyContent: 'space-between', minHeight: 44 }}
                  >
                    <span>{l.label}</span>
                    {Boolean(l.count) && (
                      <Typography component="span" sx={{ fontSize: t.typography.fontSize.small, color: t.colors.textSecondary }}>
                        {countText(l.count!)}
                      </Typography>
                    )}
                  </MenuItem>,
                ];
              }),
            ]).filter(Boolean)}
            <ListDivider />
            <Typography sx={{ px: 1.5, pt: 1, fontSize: t.typography.fontSize.small, color: t.colors.textSecondary }}>
              {userName}
            </Typography>
            <Typography sx={{ px: 1.5, pb: accessLabel ? 0 : 1, fontSize: t.typography.fontSize.mini, color: t.colors.textTertiary }}>
              {workspaceName || '\u00a0'}
            </Typography>
            {accountItems}
          </Menu>
        </Dropdown>
        </Box>
      </Box>
    </>
  );
}
