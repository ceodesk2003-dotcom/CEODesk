'use client';

import React, { createContext, useContext, useMemo, useState } from 'react';
import { Box, Tooltip, Typography } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';

/**
 * Faces for the people in the workspace.
 *
 * - <PeopleProvider members={…}> once, near the top of the app, so any screen
 *   can show a person from their id alone.
 * - <PersonAvatar uid="…" /> one face. Hover it to see the name and the job
 *   the person does (their title, not their access level).
 * - <AvatarStack uids={[…]} /> several faces, overlapping. Hovering the group
 *   lifts the faces and spreads them apart so each one can be seen.
 */

export type PersonInfo = {
  uid?: string;
  name?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
  avatar_url?: string | null;
  jobTitle?: string | null;
  UsersTitle?: string | null;
};

const PeopleContext = createContext<Map<string, PersonInfo>>(new Map());

export function PeopleProvider({ members, children }: { members: PersonInfo[]; children: React.ReactNode }) {
  const byId = useMemo(() => {
    const map = new Map<string, PersonInfo>();
    for (const m of members || []) if (m?.uid) map.set(m.uid, m);
    return map;
  }, [members]);
  return <PeopleContext.Provider value={byId}>{children}</PeopleContext.Provider>;
}

export function usePeople() {
  return useContext(PeopleContext);
}

function displayName(p?: PersonInfo | null) {
  return (p?.name || '').trim() || (p?.email ? p.email.split('@')[0] : '') || 'Someone';
}

function jobOf(p?: PersonInfo | null) {
  return (p?.jobTitle || p?.UsersTitle || '').trim();
}

function photoOf(p?: PersonInfo | null) {
  return p?.avatarUrl || p?.avatar_url || '';
}

/** Name and job, as shown when hovering a face. */
function PersonCard({ person, fallbackName }: { person?: PersonInfo | null; fallbackName?: string }) {
  const job = jobOf(person);
  return (
    <Typography sx={{ py: 0.25, maxWidth: 320, fontSize: t.typography.fontSize.small, lineHeight: 1.4, color: t.colors.textPrimary }}>
      {person ? displayName(person) : fallbackName || 'Someone'}
      {job && (
        <Box component="span" sx={{ color: t.colors.textTertiary }}>
          <Box component="span" aria-hidden sx={{ mx: 0.75 }}>·</Box>
          {job}
        </Box>
      )}
    </Typography>
  );
}

const tooltipSx = {
  bgcolor: t.colors.elevated,
  border: `1px solid ${t.colors.borderSubtle}`,
  borderRadius: t.radii.sm,
  px: 1.25,
  py: 0.75,
};

/** The face itself: the photo, or the first letter when there is none. */
function Face({ person, fallbackName, size, ring }: { person?: PersonInfo | null; fallbackName?: string; size: number; ring?: boolean }) {
  const [broken, setBroken] = useState(false);
  const src = photoOf(person);
  const name = person ? displayName(person) : fallbackName || '';
  const showPhoto = Boolean(src) && !broken;
  return (
    <Box
      component="span"
      role="img"
      aria-label={name}
      sx={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        width: size,
        height: size,
        borderRadius: '50%',
        overflow: 'hidden',
        bgcolor: t.colors.buttonInvertBg,
        color: t.colors.textSecondary,
        fontSize: Math.max(9, Math.round(size * 0.42)),
        fontWeight: 500,
        lineHeight: 1,
        userSelect: 'none',
        // The canvas-coloured ring separates overlapping faces.
        boxShadow: ring ? `0 0 0 2px ${t.colors.canvas}` : 'none',
      }}
    >
      {showPhoto ? (
        <Box
          component="img"
          src={src}
          alt=""
          referrerPolicy="no-referrer"
          loading="lazy"
          draggable={false}
          onError={() => setBroken(true)}
          sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      ) : (
        (name.trim().charAt(0) || '?').toUpperCase()
      )}
    </Box>
  );
}

/** One person's face. Give a uid (looked up in PeopleProvider) or a person. */
export function PersonAvatar({
  uid,
  person,
  name,
  size = 20,
  tooltip = true,
  sx,
}: {
  uid?: string | null;
  person?: PersonInfo | null;
  /** Shown when the person is not in the workspace list (e.g. left the company). */
  name?: string;
  size?: number;
  tooltip?: boolean;
  sx?: object;
}) {
  const people = usePeople();
  const p = person || (uid ? people.get(uid) : null) || null;
  if (!p && !name) return null;
  const face = (
    <Box component="span" sx={{ display: 'inline-flex', verticalAlign: 'middle', ...sx }}>
      <Face person={p} fallbackName={name} size={size} />
    </Box>
  );
  if (!tooltip) return face;
  return (
    <Tooltip title={<PersonCard person={p} fallbackName={name} />} placement="top" enterDelay={150} sx={tooltipSx}>
      {face}
    </Tooltip>
  );
}

/** A face followed by the name, for places that name one person. */
export function PersonChip({
  uid,
  person,
  name,
  size = 18,
  tooltip = true,
  sx,
}: {
  uid?: string | null;
  person?: PersonInfo | null;
  name?: React.ReactNode;
  size?: number;
  /** Hovering the face or the name shows "Name · Job title". */
  tooltip?: boolean;
  sx?: object;
}) {
  const people = usePeople();
  const p = person || (uid ? people.get(uid) : null) || null;
  const label = name ?? (p ? displayName(p) : null);
  if (!p && !label) return null;
  const chip = (
    <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, minWidth: 0, verticalAlign: 'middle', ...sx }}>
      <PersonAvatar person={p} name={typeof label === 'string' ? label : undefined} size={size} tooltip={false} />
      {label && (
        <Box component="span" sx={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {label}
        </Box>
      )}
    </Box>
  );
  if (!tooltip) return chip;
  return (
    <Tooltip
      title={<PersonCard person={p} fallbackName={typeof label === 'string' ? label : undefined} />}
      placement="top"
      enterDelay={150}
      sx={tooltipSx}
    >
      {chip}
    </Tooltip>
  );
}

/**
 * A name inside a sentence: hover (or focus) it to see "Name · Job title",
 * the same card the faces show. No face, so the sentence stays a sentence.
 */
export function PersonName({ uid, children, sx, className }: { uid: string; children: React.ReactNode; sx?: object; className?: string }) {
  const people = usePeople();
  const p = people.get(uid) || null;
  return (
    <Tooltip
      title={<PersonCard person={p} fallbackName={typeof children === 'string' ? children : undefined} />}
      placement="top"
      enterDelay={150}
      sx={tooltipSx}
    >
      <Box component="span" tabIndex={0} className={className} sx={sx}>
        {children}
      </Box>
    </Tooltip>
  );
}

/**
 * Several faces, overlapping. Hover the group and they lift and spread apart;
 * hover one face to see who it is.
 */
export function AvatarStack({
  uids,
  people: peopleProp,
  size = 22,
  max = 5,
  sx,
}: {
  uids?: (string | null | undefined)[];
  people?: PersonInfo[];
  size?: number;
  /** Faces shown before "+N". */
  max?: number;
  sx?: object;
}) {
  const directory = usePeople();
  const list: PersonInfo[] = useMemo(() => {
    if (peopleProp) return peopleProp.filter(Boolean);
    const seen = new Set<string>();
    const out: PersonInfo[] = [];
    for (const id of uids || []) {
      if (!id || seen.has(id)) continue;
      seen.add(id);
      const p = directory.get(id);
      if (p) out.push(p);
    }
    return out;
  }, [uids, peopleProp, directory]);

  if (list.length === 0) return null;
  if (list.length === 1) return <PersonAvatar person={list[0]} size={size} sx={sx} />;

  const shown = list.slice(0, max);
  const rest = list.slice(max);
  const overlap = Math.round(size * 0.35);
  const spread = 4;

  const item = (i: number) => ({
    display: 'inline-flex',
    position: 'relative',
    zIndex: shown.length - i,
    ml: i === 0 ? 0 : `-${overlap}px`,
    transition: `margin-left 220ms ${t.motion.ease}, transform 220ms ${t.motion.ease}`,
    transitionDelay: `${i * 25}ms`,
  });

  return (
    <Box
      component="span"
      role="group"
      aria-label={`${list.length} people`}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        verticalAlign: 'middle',
        flexShrink: 0,
        '@media (hover: hover)': {
          '&:hover > span': { transform: 'translateY(-3px)' },
          '&:hover > span:not(:first-of-type)': { ml: `${spread}px` },
        },
        '@media (prefers-reduced-motion: reduce)': { '& > span': { transition: 'none' } },
        ...sx,
      }}
    >
      {shown.map((p, i) => (
        <Box component="span" key={p.uid || i} sx={item(i)}>
          <Tooltip title={<PersonCard person={p} />} placement="top" enterDelay={100} sx={tooltipSx}>
            <Box component="span" sx={{ display: 'inline-flex' }}>
              <Face person={p} size={size} ring />
            </Box>
          </Tooltip>
        </Box>
      ))}
      {rest.length > 0 && (
        <Box component="span" sx={{ ...item(shown.length), zIndex: shown.length + 1 }}>
          <Tooltip
            placement="top"
            sx={tooltipSx}
            title={
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, py: 0.25 }}>
                {rest.map((p, i) => (
                  <PersonCard key={p.uid || i} person={p} />
                ))}
              </Box>
            }
          >
            <Box
              component="span"
              aria-label={`${rest.length} more`}
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: size,
                height: size,
                px: 0.5,
                borderRadius: size,
                bgcolor: t.colors.buttonInvertBg,
                boxShadow: `0 0 0 2px ${t.colors.canvas}`,
                color: t.colors.textSecondary,
                fontSize: Math.max(9, Math.round(size * 0.42)),
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              +{rest.length}
            </Box>
          </Tooltip>
        </Box>
      )}
    </Box>
  );
}
