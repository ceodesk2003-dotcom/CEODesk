'use client';

import React from 'react';
import { Box, Button, Typography } from '@mui/joy';
import { linearTokens as t, primaryButtonSx } from '../../theme/linearTheme';
import SidePanel from '../ui/SidePanel';

const MOOD_LABEL: Record<string, string> = { on_track: 'On track', at_risk: 'At risk', blocked: 'Blocked' };

/**
 * One daily report in a side panel, over the page it was opened from (Home, the
 * search page), so the person keeps their place. "Show in Reports" goes to the
 * report among its team's or project's reports.
 */
export default function ReportPanel({
  report,
  onClose,
  members,
  departments,
  onShowInReports,
}: {
  /** The report row (eod_reports), or null when closed. */
  report: any | null;
  onClose: () => void;
  members: any[];
  departments: any[];
  onShowInReports: (report: any) => void;
}) {
  return (
    <SidePanel
      open={Boolean(report)}
      onClose={onClose}
      title={report ? `${members.find((m) => m.uid === report.user_id)?.name || 'Someone'}’s report` : ''}
    >
      {report && (
        <>
          <Box
            component="dl"
            sx={{
              mt: 4,
              display: 'grid',
              gridTemplateColumns: '96px 1fr',
              rowGap: 1.75,
              columnGap: 2,
              fontSize: t.typography.fontSize.regular,
              '& dt': { color: t.colors.textTertiary },
              '& dd': { m: 0, color: t.colors.textSecondary },
            }}
          >
            <dt>Date</dt>
            <dd>{report.report_date}</dd>
            <dt>Status</dt>
            <Box component="dd" sx={{ color: report.mood === 'on_track' ? undefined : `${t.colors.risk} !important` }}>
              {MOOD_LABEL[report.mood] || report.mood}
            </Box>
            <dt>Team</dt>
            <dd>{departments.find((d) => d.id === report.department_id)?.name || 'No team'}</dd>
          </Box>
          {[
            ['Done', report.done_summary],
            ['Next', report.next_summary],
            ['Blockers', report.blockers],
          ]
            .filter(([, v]) => String(v || '').trim())
            .map(([label, value]) => (
              <Box key={label} sx={{ mt: 4 }}>
                <Typography sx={{ fontSize: t.typography.fontSize.regular, color: t.colors.textTertiary, mb: 1 }}>{label}</Typography>
                <Typography sx={{ fontSize: t.typography.fontSize.body, lineHeight: 1.6, color: t.colors.textSecondary, whiteSpace: 'pre-wrap' }}>
                  {value}
                </Typography>
              </Box>
            ))}
          <Button
            onClick={() => {
              onClose();
              onShowInReports(report);
            }}
            sx={{ ...primaryButtonSx, mt: 5 }}
          >
            Show in Reports
          </Button>
        </>
      )}
    </SidePanel>
  );
}
