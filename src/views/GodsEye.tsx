'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Box, Typography, Textarea, IconButton, CircularProgress } from '@mui/joy';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import ReactMarkdown from 'react-markdown';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { addGodsEyeChatMessage, subscribeToGodsEyeChat } from '../lib/supabaseService';
import { linearTokens } from '../theme/linearTheme';
import { MessageThreadSkeleton, ShimmerBox } from '../components/linear/ShimmerSkeleton';
import TextButton from '../components/ui/TextButton';
import { readJson } from '@/lib/utils';

export interface GodsEyeSourceTarget {
  kind: 'channel' | 'project_channel' | 'issue' | 'eod' | 'document' | 'godseye';
  departmentId?: string | null;
  projectId?: string | null;
  issueId?: string | null;
  issueKey?: string | null;
  documentId?: string | null;
}

export interface GodsEyeSource {
  id: string;
  kind: 'chat_message' | 'issue_comment' | 'eod_report' | 'document';
  title: string;
  authorName?: string | null;
  timestampLocal?: string | null;
  snippet: string;
  pageNumber?: number;
  target?: GodsEyeSourceTarget | null;
}

interface GodsEyeProps {
  onNavigateSource?: (target: GodsEyeSourceTarget, source: GodsEyeSource) => void;
}

const SUGGESTED_PROMPTS = [
  'Summarize my indexed documents',
  'What are the key blockers across teams today?',
  'Summarize recent team progress and tasks',
];

const THINKING_STEPS = [
  'Checking team chats & tasks...',
  'Searching workspace memory & documents...',
  'Putting together a clear summary...',
];

const GodsEye: React.FC<GodsEyeProps> = ({ onNavigateSource }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [thinkingStepIdx, setThinkingStepIdx] = useState(0);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [messages, setMessages] = useState<any[]>([]);
  const [chatStarted, setChatStarted] = useState(false);
  const [expandedSourcesMap, setExpandedSourcesMap] = useState<Record<string, boolean>>({});
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const { currentWorkspace, currentUser } = useAuth();
  const workspaceId: string | undefined = currentWorkspace?.id;
  const uid: string | undefined = currentUser?.uid || currentUser?.id;

  // Answers can arrive after the user switched workspace; only show them where they were asked.
  const activeWorkspaceRef = useRef<string | undefined>(workspaceId);
  useEffect(() => {
    activeWorkspaceRef.current = workspaceId;
    setLoading(false);
  }, [workspaceId]);

  // Follow new messages only while the reader is at (or near) the bottom.
  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
  const stickToBottomRef = useRef(true);
  const handleChatScroll = () => {
    const el = scrollBoxRef.current;
    if (!el) return;
    stickToBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
  };

  // Cycle subtle thinking status labels while waiting for AI response
  useEffect(() => {
    if (!loading) {
      setThinkingStepIdx(0);
      return;
    }
    const interval = setInterval(() => {
      setThinkingStepIdx((prev) => (prev + 1) % THINKING_STEPS.length);
    }, 1800);
    return () => clearInterval(interval);
  }, [loading]);

  // Scroll to the newest message, unless the reader has scrolled up to read history.
  useEffect(() => {
    if (!stickToBottomRef.current) return;
    const reduceMotion =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    chatEndRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'end' });
  }, [messages, loading]);

  // Real-time subscribe to GodsEye chat
  useEffect(() => {
    if (!workspaceId || !uid) return;
    setHistoryLoading(true);
    stickToBottomRef.current = true;
    const unsubscribe = subscribeToGodsEyeChat(
      workspaceId,
      uid,
      (msgs) => {
        setMessages(msgs);
        setChatStarted(msgs.length > 0);
        setHistoryLoading(false);
      }
    );
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [workspaceId, uid]);

  if (!currentWorkspace?.id || !currentUser?.uid) {
    return (
      <Box
        sx={{
          height: '100%',
          display: 'flex',
          bgcolor: linearTokens.colors.canvas,
          px: { xs: 2.5, md: 6, lg: 10 },
          pt: { xs: 3, md: 6 },
        }}
      >
        <Box sx={{ width: '100%', maxWidth: 760 }}>
          <MessageThreadSkeleton count={3} />
        </Box>
      </Box>
    );
  }

  const sendQuery = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    // Capture where the question was asked; the answer is saved there even if the user moves on.
    const askedInWorkspace = currentWorkspace.id;
    const askedBy = currentUser.uid;
    const isStillHere = () => activeWorkspaceRef.current === askedInWorkspace;
    // Local calendar day (not UTC), matching how chat history is grouped elsewhere.
    const dateKey = new Date().toLocaleDateString('en-CA');
    const userMessage = {
      id: Date.now(),
      text: trimmed,
      sender: 'user',
      timestamp: new Date().toISOString(),
    };

    setQuery('');
    setLoading(true);
    setChatStarted(true);
    stickToBottomRef.current = true;
    setMessages((prev) => [...prev, userMessage]);

    try {
      await addGodsEyeChatMessage(askedInWorkspace, askedBy, dateKey, userMessage);
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (session?.access_token) {
        headers['Authorization'] = `Bearer ${session.access_token}`;
      }
      const res = await fetch('/api/godseye', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({ query: userMessage.text, workspaceId: askedInWorkspace }),
      });
      const data = await readJson(res);
      if (!res.ok) {
        throw Object.assign(new Error(data.error || `GodsEye request failed (${res.status})`), {
          status: res.status,
        });
      }
      const aiMessage = {
        id: Date.now() + 1,
        text: data.response || "GodsEye didn't return an answer. Try rephrasing your question.",
        sender: 'ai',
        timestamp: new Date().toISOString(),
        sources: Array.isArray(data.sources) ? data.sources : [],
      };
      if (isStillHere()) setMessages((prev) => [...prev, aiMessage]);
      await addGodsEyeChatMessage(askedInWorkspace, askedBy, dateKey, aiMessage);
    } catch (error: any) {
      console.error('Error in GodsEye chat:', error);
      if (!isStillHere()) return;
      const status = error?.status;
      const text =
        status === 401
          ? 'Your session has ended. Sign in again to ask GodsEye.'
          : status === 403
          ? 'GodsEye is available to the master admin, CEO, admins and team leads.'
          : status
          ? "GodsEye couldn't answer that. Try again in a moment."
          : "Couldn't reach GodsEye. Check your connection and try again.";
      // Shown in the conversation, but not saved: it's about this attempt, not part of the history.
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, text, sender: 'ai', timestamp: new Date().toISOString(), isError: true },
      ]);
    } finally {
      if (isStillHere()) setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuery(query);
  };

  const formatTime = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
    } catch {
      return '';
    }
  };

  const t = linearTokens;
  const KIND_LABEL: Record<string, string> = {
    issue_comment: 'Task',
    eod_report: 'Report',
    document: 'Doc',
    chat_message: 'Message',
  };
  const column = { width: '100%', maxWidth: 760 };
  const pagePx = { xs: 2.5, md: 6, lg: 10 };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%', bgcolor: t.colors.canvas, color: t.colors.textPrimary, overflow: 'hidden' }}>
      <Box
        ref={scrollBoxRef}
        onScroll={handleChatScroll}
        sx={{ flex: 1, overflowY: 'auto', overscrollBehavior: 'contain', px: pagePx, pt: { xs: 3, md: 6 }, pb: 3, display: 'flex', flexDirection: 'column' }}
      >
        {historyLoading && !chatStarted ? (
          <Box sx={column}>
            <MessageThreadSkeleton count={3} />
          </Box>
        ) : !chatStarted ? (
          <Box sx={column}>
            <Typography
              component="h2"
              sx={{
                fontSize: { xs: '1.375rem', md: t.typography.fontSize.lead },
                fontWeight: t.typography.weights.normal,
                letterSpacing: t.typography.tracking.lead,
                lineHeight: t.typography.lineHeight.lead,
                color: t.colors.textPrimary,
              }}
            >
              Ask about your company.
            </Typography>
            <Typography sx={{ mt: 1, fontSize: t.typography.fontSize.regular, lineHeight: 1.55, color: t.colors.textTertiary, maxWidth: '34em' }}>
              GodsEye answers from your team channels, tasks, daily reports and docs, and shows where each answer came from.
            </Typography>
            <Box sx={{ mt: 4, ml: -1, display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
              {SUGGESTED_PROMPTS.map((prompt) => (
                <TextButton key={prompt} onClick={() => sendQuery(prompt)} sx={{ fontSize: t.typography.fontSize.regular, color: t.colors.textSecondary }}>
                  {prompt}
                </TextButton>
              ))}
            </Box>
          </Box>
        ) : (
          <Box sx={{ ...column, display: 'flex', flexDirection: 'column', gap: 5, pb: 2 }}>
            {messages.map((message) => {
              const isUser = message.sender === 'user';
              if (isUser) {
                return (
                  <Box key={message.id} component="article" aria-label="Your question" sx={{ pt: 1 }}>
                    <Typography sx={{ fontSize: t.typography.fontSize.body, letterSpacing: t.typography.tracking.body, lineHeight: 1.45, color: t.colors.textPrimary, fontWeight: t.typography.weights.medium, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                      {message.text}
                    </Typography>
                    <Typography component="time" dateTime={message.timestamp} sx={{ mt: 0.5, display: 'block', fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
                      {formatTime(message.timestamp)}
                    </Typography>
                  </Box>
                );
              }
              return (
                <Box key={message.id} component="article" aria-label="GodsEye’s answer" sx={{ mt: -3 }}>
                  <Box
                    sx={{
                      color: message.isError ? t.colors.risk : t.colors.textSecondary,
                      fontSize: t.typography.fontSize.regular,
                      letterSpacing: t.typography.tracking.regular,
                      lineHeight: 1.65,
                      overflowWrap: 'anywhere',
                      '& p': { margin: 0, '& + p': { mt: 1.25 } },
                      '& strong': { fontWeight: t.typography.weights.medium, color: t.colors.textPrimary },
                      '& em': { fontStyle: 'italic' },
                      '& h1, & h2, & h3, & h4': { fontSize: t.typography.fontSize.regular, fontWeight: t.typography.weights.medium, color: t.colors.textPrimary, mt: 2, mb: 0.5 },
                      '& code': { fontFamily: t.typography.monoFont, fontSize: '0.8125rem', bgcolor: t.colors.subtle, px: 0.6, py: 0.15, borderRadius: t.radii.xs },
                      '& pre': { bgcolor: t.colors.subtle, borderRadius: t.radii.sm, p: 1.5, overflowX: 'auto', my: 1.25 },
                      '& ul, & ol': { pl: 2.5, my: 1 },
                      '& li': { mb: 0.5 },
                      '& a': { color: t.colors.textPrimary, textDecoration: 'underline', textUnderlineOffset: '2px' },
                    }}
                  >
                    <ReactMarkdown disallowedElements={['img']}>{message.text}</ReactMarkdown>
                  </Box>

                  {Array.isArray(message.sources) && message.sources.length > 0 && (() => {
                    const msgKey = String(message.id || message.timestamp || '');
                    const isExpanded = Boolean(expandedSourcesMap[msgKey]);
                    const defaultVisible = message.sources.length <= 3 ? message.sources.length : 2;
                    const visibleSources: GodsEyeSource[] = isExpanded ? message.sources : message.sources.slice(0, defaultVisible);
                    const hiddenCount = message.sources.length - visibleSources.length;
                    return (
                      <Box component="section" aria-label="Sources" sx={{ mt: 2.5 }}>
                        <Typography component="h3" sx={{ fontSize: t.typography.fontSize.small, color: t.colors.textTertiary, mb: 0.5 }}>
                          Sources
                        </Typography>
                        {visibleSources.map((src, sIdx) => {
                          const canNavigate = Boolean(src.target && onNavigateSource);
                          const facts = [KIND_LABEL[src.kind] || 'Source', src.authorName, src.timestampLocal].filter(Boolean);
                          return (
                            <Box
                              key={`${src.id}-${sIdx}`}
                              component={canNavigate ? 'button' : 'div'}
                              type={canNavigate ? 'button' : undefined}
                              onClick={canNavigate && src.target ? () => onNavigateSource?.(src.target as GodsEyeSourceTarget, src) : undefined}
                              sx={{
                                display: 'block',
                                width: 'calc(100% + 32px)',
                                mx: -2,
                                px: 2,
                                py: 1,
                                border: 'none',
                                bgcolor: 'transparent',
                                font: 'inherit',
                                color: 'inherit',
                                textAlign: 'left',
                                borderRadius: t.radii.sm,
                                cursor: canNavigate ? 'pointer' : 'default',
                                '@media (hover: hover)': canNavigate ? { '&:hover': { bgcolor: t.colors.subtle } } : {},
                                '&:focus-visible': { outline: `1px solid ${t.colors.focusRing}`, outlineOffset: 2 },
                              }}
                            >
                              <Typography sx={{ fontSize: t.typography.fontSize.regular, color: t.colors.textPrimary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {src.title || KIND_LABEL[src.kind] || 'Source'}
                              </Typography>
                              <Box sx={{ mt: 0.25, display: 'flex', flexWrap: 'wrap', columnGap: 2, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
                                {facts.map((f, i) => (
                                  <span key={i}>{f}</span>
                                ))}
                              </Box>
                              {src.snippet && (
                                <Typography
                                  sx={{
                                    mt: 0.5,
                                    fontSize: t.typography.fontSize.small,
                                    lineHeight: 1.5,
                                    color: t.colors.textSecondary,
                                    display: '-webkit-box',
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: 'vertical',
                                    overflow: 'hidden',
                                  }}
                                >
                                  “{src.snippet}”
                                </Typography>
                              )}
                            </Box>
                          );
                        })}
                        {message.sources.length > defaultVisible && (
                          <TextButton
                            aria-expanded={isExpanded}
                            onClick={() => setExpandedSourcesMap((prev) => ({ ...prev, [msgKey]: !prev[msgKey] }))}
                            sx={{ ml: -1 }}
                          >
                            {isExpanded ? 'Show fewer' : `and ${hiddenCount} more`}
                          </TextButton>
                        )}
                      </Box>
                    );
                  })()}
                </Box>
              );
            })}

            {loading && (
              <Box role="status" aria-live="polite" sx={{ mt: -3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                  <Box
                    aria-hidden
                    sx={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      bgcolor: t.colors.textTertiary,
                      animation: 'godseyePulse 1.4s ease-in-out infinite',
                      '@keyframes godseyePulse': { '0%, 100%': { opacity: 0.3 }, '50%': { opacity: 1 } },
                      '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
                    }}
                  />
                  <Typography sx={{ fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
                    {THINKING_STEPS[thinkingStepIdx]}
                  </Typography>
                </Box>
                <Box sx={{ mt: 1.5, display: 'flex', flexDirection: 'column', gap: 1, maxWidth: 520 }}>
                  <ShimmerBox width="88%" height={11} />
                  <ShimmerBox width="72%" height={11} />
                  <ShimmerBox width="48%" height={11} />
                </Box>
              </Box>
            )}
            <div ref={chatEndRef} />
          </Box>
        )}
      </Box>

      {/* Ask */}
      <Box sx={{ flexShrink: 0, px: pagePx, pt: 1, pb: 2.5 }}>
        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{
            ...column,
            display: 'flex',
            alignItems: 'flex-end',
            gap: 1,
            p: 1,
            pl: 1.75,
            bgcolor: t.colors.subtle,
            border: '1px solid transparent',
            borderRadius: t.radii.md,
            transition: `border-color ${t.motion.fast} ease`,
            '&:focus-within': { borderColor: t.colors.borderMedium },
          }}
        >
          <Textarea
            minRows={1}
            maxRows={6}
            aria-label="Ask GodsEye"
            placeholder={chatStarted ? 'Ask a follow-up' : 'Ask anything about your teams, tasks or docs'}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={loading}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendQuery(query);
              }
            }}
            variant="plain"
            sx={{
              flex: 1,
              bgcolor: 'transparent',
              border: 'none',
              boxShadow: 'none',
              p: 0,
              py: 0.5,
              color: t.colors.textPrimary,
              fontSize: t.typography.fontSize.regular,
              lineHeight: 1.5,
              '--Textarea-focusedThickness': '0px',
              '--Textarea-focusedHighlight': 'transparent',
              '&:hover, &.Mui-focused': { bgcolor: 'transparent' },
              '& textarea': { color: t.colors.textPrimary },
              '& textarea::placeholder': { color: t.colors.textTertiary, opacity: 1 },
            }}
          />
          <IconButton
            aria-label="Ask"
            type="submit"
            size="sm"
            disabled={loading || !query.trim()}
            sx={{
              width: 32,
              height: 32,
              minWidth: 32,
              minHeight: 32,
              borderRadius: t.radii.sm,
              bgcolor: t.colors.buttonPrimaryBg,
              color: t.colors.buttonPrimaryText,
              flexShrink: 0,
              '&:hover': { bgcolor: t.colors.buttonPrimaryHover },
              '&.Mui-disabled': { bgcolor: t.colors.active, color: t.colors.textTertiary },
            }}
          >
            {loading ? <CircularProgress size="sm" sx={{ '--CircularProgress-size': '14px' }} /> : <ArrowUpwardRoundedIcon sx={{ fontSize: 17 }} />}
          </IconButton>
        </Box>
        <Typography sx={{ ...column, display: { xs: 'none', md: 'block' }, mt: 1, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
          Enter to send, Shift Enter for a new line
        </Typography>
      </Box>
    </Box>
  );
};

export default GodsEye;
