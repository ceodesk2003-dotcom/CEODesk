'use client';

import React, { useState } from 'react';
import { Box } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';
import Section from '../ui/Section';
import Row from '../ui/Row';
import EmptyState from '../ui/EmptyState';
import TextButton from '../ui/TextButton';
import { PersonChip } from '../ui/People';
import type { SectionDef, SectionItem, SectionResult } from '../../lib/sections/catalog';

/**
 * One catalog section as a list: its heading, its rows (under group headings
 * when the section groups them, such as by team), each with its red flag,
 * owner, team and the person's own words, then "and N more" and the line
 * that opens another section. Home and search draw every section with this.
 */
export default function SectionList({
  def,
  result,
  id,
  limit = 5,
  empty,
  hideIfEmpty = false,
  before,
  after,
  actions,
  onOpenItem,
  onOpenMore,
  sx,
}: {
  def: SectionDef;
  result: SectionResult;
  /** The section element's id (Home's sections are linked to). */
  id?: string;
  /** Rows shown before "and N more". */
  limit?: number;
  /** Shown when there are no rows (defaults to the section's own words). */
  empty?: string;
  /** No rows: show nothing at all (something else on the page has results). */
  hideIfEmpty?: boolean;
  /** Rows that come first and aren't the section's own (Home's to-dos). */
  before?: React.ReactNode;
  /** Anything after the rows (Home's "Add a to-do"). */
  after?: React.ReactNode;
  /** Decisions on a row (Home's review and late-task buttons). */
  actions?: (item: SectionItem) => React.ReactNode;
  onOpenItem: (item: SectionItem) => void;
  /** Opens the section the "more" line names. */
  onOpenMore?: (more: NonNullable<SectionResult['more']>) => void;
  sx?: object;
}) {
  const [expanded, setExpanded] = useState(false);
  const { items, more } = result;
  if (hideIfEmpty && items.length === 0 && !before && !more) return null;

  const shown = expanded ? items : items.slice(0, limit);
  // Group headings, in the order first met; none when no row has one.
  const groups: [string | null, SectionItem[]][] = [];
  for (const item of shown) {
    const g = item.group ?? null;
    const last = groups[groups.length - 1];
    if (last && last[0] === g) last[1].push(item);
    else groups.push([g, [item]]);
  }

  return (
    <Section id={id} label={result.title || def.name} sx={sx}>
      {before}
      {items.length === 0 && !before && !more && <EmptyState>{empty ?? def.empty}</EmptyState>}
      {groups.map(([group, rows], gi) => (
        <Box key={`${group || ''}-${gi}`} sx={{ mt: group && gi > 0 ? 3 : 0 }}>
          {group && <Box sx={{ mb: 0.5, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>{group}</Box>}
          {rows.map((item) => (
            <Row
              key={item.key}
              mark={item.mark}
              title={item.title}
              meta={[
                item.flag ? (
                  <Box component="span" sx={{ color: t.colors.risk }}>
                    {item.flag}
                  </Box>
                ) : null,
                item.who && item.whoId ? <PersonChip uid={item.whoId} name={item.who} size={16} /> : item.who,
                def.showTeam || !item.group ? item.team : null,
                item.note ? `“${item.note}”` : null,
              ]}
              side={item.side}
              actions={actions?.(item) || undefined}
              onClick={() => onOpenItem(item)}
            />
          ))}
        </Box>
      ))}
      {items.length > limit && (
        <TextButton aria-expanded={expanded} onClick={() => setExpanded((v) => !v)} sx={{ mt: 1, ml: -1 }}>
          {expanded ? 'Show fewer' : `and ${items.length - limit} more`}
        </TextButton>
      )}
      {more && (
        <TextButton onClick={onOpenMore ? () => onOpenMore(more) : undefined} sx={{ mt: items.length ? 1 : 0, ml: -1 }}>
          {more.label}
        </TextButton>
      )}
      {after}
    </Section>
  );
}
