'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Box, Textarea } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';
import { useAuth } from '../../contexts/AuthContext';
import { isEditableTarget, isModPressed, isOverlayOpen } from '../../lib/keyboardShortcuts';
import Kbd from '../ui/Kbd';
import SearchRounded from '@mui/icons-material/SearchRounded';
import CloseRounded from '@mui/icons-material/CloseRounded';
import { SEARCH_EXAMPLES } from '../../lib/search/examples';
import { useTypedExamples } from '../../lib/search/useTypedExamples';
export type { SearchTarget, SearchData } from '../../lib/search/useWorkspaceSearch';

/**
 * Search: a bar at the bottom of every main page. While it has words in it,
 * the page the person is on is replaced by the search page (SearchResultsView),
 * which brings every related action, list and record. This file is only the bar.
 *
 * Tapping the field (or ⌘K) lifts the bar above the keyboard, outlines the
 * field and grows the Search button in. Tapping anywhere else puts it back and
 * keeps the words (and the search page). Esc, or ×, ends the search.
 * ↓ moves from the field into the search page.
 *
 * Global keys handled here:
 *   ⌘K                open or close the search
 *   ⌘A new task      ⌘E Ask GodsEye      ⌘/ Keyboard shortcuts
 *   ⌘O Home · ⌘U Notifications · ⌘I Tasks · ⌘G Teams
 *   ⌘P Projects · ⌘J Reports · ⌘D Docs
 *   (Ctrl instead of ⌘ on Windows and Linux.)
 */
const NO_HIDDEN: string[] = [];
// One curve and one length for the whole morph, so the parts move as one.
const MORPH = '250ms cubic-bezier(0.23, 1, 0.32, 1)';
// How far the bar sits from the bottom edge, at rest.
const BAR_GAP = 16;

/** How much of the window the on-screen keyboard covers (0 with no keyboard), and the height left. */
function useKeyboardInset() {
  const [view, setView] = useState({ inset: 0, height: 0 });
  useEffect(() => {
    const vv = typeof window !== 'undefined' ? window.visualViewport : null;
    if (!vv) return;
    const measure = () =>
      setView({ inset: Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)), height: Math.round(vv.height) });
    measure();
    vv.addEventListener('resize', measure);
    vv.addEventListener('scroll', measure);
    return () => {
      vv.removeEventListener('resize', measure);
      vv.removeEventListener('scroll', measure);
    };
  }, []);
  return view;
}

export default function SearchBar({
  open,
  onOpenChange,
  value,
  onValueChange,
  onSearch,
  onEnd,
  hiddenAtRest = false,
  onSelectView,
  onTriggerCreateIssue,
  onAskGodsEye,
  onOpenShortcuts,
  hidden = NO_HIDDEN,
}: {
  /** The bar is in use: lifted and outlined. */
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: string;
  onValueChange: (value: string) => void;
  /** The Search button, or Enter: the search page may now order what it found. */
  onSearch: (query: string) => void;
  /** Esc or ×: the search ends and the person's page comes back. */
  onEnd: () => void;
  /** Pages with their own message box at the bottom: the bar shows only while in use (⌘K). */
  hiddenAtRest?: boolean;
  onSelectView: (view: any) => void;
  onTriggerCreateIssue?: () => void;
  onAskGodsEye?: () => void;
  onOpenShortcuts?: () => void;
  /** Places that aren't open yet (a new workspace's first steps): their keys do nothing. */
  hidden?: string[];
}) {
  const { capabilities } = useAuth();
  const search = value;
  const setSearch = onValueChange;
  const barRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const keyboard = useKeyboardInset();

  const canCreate = Boolean(capabilities?.canCreateIssue) && !hidden.includes('issues');
  // Everyone has Projects in the sidebar; the page itself decides who may create or edit.
  const seesProjects = !hidden.includes('projects');
  const canGodsEye = Boolean(capabilities?.canUseGodsEye) && !hidden.includes('godseye');

  // onOpenChange(false) is how every part of this file puts the bar back.
  const onClose = useCallback((shouldOpen?: boolean) => onOpenChange(Boolean(shouldOpen)), [onOpenChange]);

  useEffect(() => {
    const go = (view: string) => {
      if (hidden.includes(view)) return;
      onClose(false);
      onSelectView(view);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const editable = isEditableTarget(e.target);

      // Open / close the search
      if (isModPressed(e) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onClose(!open);
        return;
      }

      if (open) return;

      if (isModPressed(e)) {
        const key = e.key.toLowerCase();
        // ⌘/ only opens the shortcut list over the page, so it's safe anywhere.
        if ((key === '/' || e.code === 'Slash') && onOpenShortcuts) {
          e.preventDefault();
          onOpenShortcuts();
          return;
        }
        // Everything else switches pages or opens a window. While someone is
        // typing, or a dialog or panel is open, leave the keys alone: ⌘B/I/U
        // stay bold/italic/underline and no draft is thrown away.
        if (editable || isOverlayOpen()) return;
        // A place that isn't open yet: the key does nothing (not the browser's
        // own action either, such as ⌘P print or ⌘J downloads).
        const lockedFor: Record<string, string> = { g: 'teams', j: 'eod', e: 'godseye', i: 'issues', a: 'issues', p: 'projects', u: 'notifications' };
        if (lockedFor[key] && hidden.includes(lockedFor[key])) {
          e.preventDefault();
          return;
        }
        if (key === 'e' && canGodsEye && onAskGodsEye) {
          e.preventDefault();
          onAskGodsEye();
        } else if (key === 'a' && canCreate && onTriggerCreateIssue) {
          // Outside text boxes only (checked above): in a box, ⌘A still selects all.
          e.preventDefault();
          onTriggerCreateIssue();
        } else if (key === 'o') {
          e.preventDefault();
          go('home');
        } else if (key === 'g') {
          e.preventDefault();
          go('teams');
        } else if (key === 'j') {
          e.preventDefault();
          go('eod');
        } else if (key === 'i') {
          e.preventDefault();
          go('issues');
        } else if (key === 'p' && seesProjects) {
          e.preventDefault();
          go('projects');
        } else if (key === 'd') {
          e.preventDefault();
          go('documents');
        } else if (key === 'u') {
          e.preventDefault();
          go('notifications');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose, onSelectView, onTriggerCreateIssue, onAskGodsEye, onOpenShortcuts, canCreate, seesProjects, canGodsEye, hidden]);

  // In use: the field has the keyboard. Put back: it lets go and shows the start of the words.
  useEffect(() => {
    if (open) inputRef.current?.focus();
    else {
      inputRef.current?.blur();
      if (inputRef.current) inputRef.current.scrollTop = 0;
    }
  }, [open]);

  // Tapping anywhere else puts the bar back (the words, and the search page, stay).
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) onClose(false);
    };
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
  }, [open, onClose]);

  const query = search.trim();
  const hasText = query.length > 0;

  // While the field is empty and in use, example searches type themselves into
  // it, to show what search can find. Typing anything stops them.
  const typedExample = useTypedExamples(SEARCH_EXAMPLES, open && !search);

  const runSearch = () => {
    if (!hasText) return;
    onSearch(query);
    onClose(false);
  };
  const end = () => {
    onClose(false);
    onEnd();
  };

  // Lifted above the on-screen keyboard while in use.
  const lift = open ? keyboard.inset : 0;
  const shown = open || !hiddenAtRest;

  return (
    <>
      {/* The page fades into the bar: solid at the bottom, clear at the top, so lists soften as they pass under it. */}
      {shown && (
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 112,
            zIndex: 4,
            pointerEvents: 'none',
            background: `linear-gradient(to top, ${t.colors.canvas} 0%, ${t.colors.canvas} 38%, rgba(14, 14, 16, 0) 100%)`,
          }}
        />
      )}
      <Box
        ref={barRef}
        role="search"
        aria-hidden={!shown || undefined}
        inert={!shown || undefined}
        onBlur={(e: React.FocusEvent) => {
          // Tabbing out of the bar puts it back too.
          if (open && e.relatedTarget && barRef.current && !barRef.current.contains(e.relatedTarget as Node)) onClose(false);
        }}
        sx={{
          position: 'absolute',
          left: '50%',
          bottom: BAR_GAP,
          width: { xs: 'calc(100% - 24px)', sm: 'min(680px, calc(100% - 48px))' },
          zIndex: 5,
          transform: `translate(-50%, ${-lift}px)`,
          opacity: shown ? 1 : 0,
          visibility: shown ? 'visible' : 'hidden',
          transition: `transform ${MORPH}, opacity ${MORPH}, visibility 0s linear ${shown ? '0s' : '250ms'}`,
          '@media (prefers-reduced-motion: reduce)': { transition: 'opacity 150ms ease' },
        }}
      >
        {/* The bar: the field, and the Search button that grows in while it's in use. */}
        <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: open ? 1 : 0, transition: `gap ${MORPH}` }}>
          <Box
            onClick={() => !open && onClose(true)}
            sx={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              alignItems: 'flex-start',
              gap: 1.25,
              px: 2,
              py: '11px',
              minHeight: 46,
              bgcolor: t.colors.elevated,
              borderRadius: '23px',
              border: '1px solid',
              borderColor: open ? t.colors.accentBorder : 'transparent',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
              cursor: 'text',
              transition: `border-color ${MORPH}`,
            }}
          >
            <SearchRounded aria-hidden sx={{ mt: '2px', fontSize: 18, flexShrink: 0, color: t.colors.textTertiary }} />
            <Textarea
              variant="plain"
              minRows={1}
              // In use it grows to four lines; at rest the words keep to one.
              maxRows={open ? 4 : 1}
              value={search}
              onChange={(e) => setSearch(e.target.value.replace(/\n/g, ' '))}
              onFocus={() => !open && onClose(true)}
              placeholder={open && typedExample ? typedExample : 'Search'}
              slotProps={{
                textarea: {
                  ref: inputRef,
                  'aria-label': 'Search tasks, people, messages, reports, docs, pages and actions',
                  'aria-controls': hasText ? 'search-page' : undefined,
                  enterKeyHint: 'search',
                  autoComplete: 'off',
                  autoCorrect: 'off',
                  spellCheck: false,
                } as any,
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.preventDefault();
                  e.stopPropagation();
                  // With words: the search ends. Empty: the bar just goes back.
                  if (hasText) end();
                  else onClose(false);
                } else if (e.key === 'ArrowDown' && hasText) {
                  // Into the search page: the first thing on it takes the keyboard.
                  const first = document
                    .getElementById('search-page')
                    ?.querySelector<HTMLElement>('button:not([disabled]), a[href], [role="button"], [tabindex="0"]');
                  if (first) {
                    e.preventDefault();
                    first.focus();
                  }
                } else if (e.key === 'Enter') {
                  // One line of words: Enter is the Search button. It never opens or starts anything.
                  e.preventDefault();
                  runSearch();
                }
              }}
              sx={{
                flex: 1,
                minWidth: 0,
                p: 0,
                minHeight: 0,
                bgcolor: 'transparent',
                boxShadow: 'none',
                fontSize: t.typography.fontSize.body,
                letterSpacing: t.typography.tracking.body,
                lineHeight: 1.45,
                color: t.colors.textPrimary,
                '--Textarea-focusedThickness': '0px',
                '--Textarea-paddingBlock': '0px',
                '--Textarea-paddingInline': '0px',
                '&:hover': { bgcolor: 'transparent' },
                '& textarea::placeholder': { color: t.colors.textTertiary, opacity: 1 },
              }}
            />
            {/* With words in it (the search page is showing), in use or at rest: a × to end the search. */}
            {hasText ? (
              <Box
                component="button"
                type="button"
                aria-label="Clear search"
                // Keeps the field's focus, so the tap lands on the × instead of closing the bar first.
                onMouseDown={(e: React.MouseEvent) => e.preventDefault()}
                onClick={(e: React.MouseEvent) => {
                  e.stopPropagation();
                  end();
                }}
                sx={{
                  all: 'unset',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  width: 24,
                  height: 24,
                  mt: '-1px',
                  borderRadius: '50%',
                  cursor: 'pointer',
                  color: t.colors.textTertiary,
                  transition: 'color 160ms ease, background-color 160ms ease',
                  '&:hover': { color: t.colors.textPrimary, bgcolor: t.colors.hover },
                  '&:focus-visible': { outline: `2px solid ${t.colors.focusRing}`, outlineOffset: 2 },
                }}
              >
                <CloseRounded sx={{ fontSize: 16 }} />
              </Box>
            ) : (
              // At rest, its shortcut; it fades out as the field comes into use.
              <Kbd
                id="palette"
                sx={{
                  mt: '1px',
                  flexShrink: 0,
                  opacity: open ? 0 : 1,
                  transform: open ? 'scale(0.9)' : 'none',
                  transition: `opacity ${MORPH}, transform ${MORPH}`,
                }}
              />
            )}
          </Box>
          {/* Grows in while the bar is in use; dim until there are words to search for. */}
          <Box
            aria-hidden={!open || undefined}
            inert={!open || undefined}
            sx={{
              flexShrink: 0,
              maxWidth: open ? 120 : 0,
              opacity: open ? 1 : 0,
              transform: open ? 'scale(1)' : 'scale(0.85)',
              transformOrigin: 'right center',
              overflow: 'hidden',
              transition: `max-width ${MORPH}, opacity ${MORPH}, transform ${MORPH}`,
              '@media (prefers-reduced-motion: reduce)': { transform: 'none', transition: 'opacity 150ms ease' },
            }}
          >
            <Box
              component="button"
              type="button"
              aria-disabled={!hasText || undefined}
              onMouseDown={(e: React.MouseEvent) => e.preventDefault()}
              onClick={runSearch}
              sx={{
                all: 'unset',
                boxSizing: 'border-box',
                height: 48,
                px: 2.25,
                display: 'inline-flex',
                alignItems: 'center',
                borderRadius: '23px',
                whiteSpace: 'nowrap',
                fontSize: t.typography.fontSize.regular,
                letterSpacing: t.typography.tracking.regular,
                fontWeight: t.typography.weights.medium,
                cursor: hasText ? 'pointer' : 'default',
                bgcolor: hasText ? t.colors.buttonPrimaryBg : t.colors.elevated,
                color: hasText ? t.colors.buttonPrimaryText : t.colors.textTertiary,
                transition: `background-color ${MORPH}, color ${MORPH}`,
                '&:hover': hasText ? { bgcolor: t.colors.buttonPrimaryHover } : undefined,
                '&:focus-visible': { outline: `2px solid ${t.colors.focusRing}`, outlineOffset: 2 },
              }}
            >
              Search
            </Box>
          </Box>
        </Box>
      </Box>
    </>
  );
}
