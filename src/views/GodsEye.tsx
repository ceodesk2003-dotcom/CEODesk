'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Typography,
  Textarea,
  IconButton,
  Avatar,
  CircularProgress,
  Chip,
} from '@mui/joy';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import SummarizeOutlinedIcon from '@mui/icons-material/SummarizeOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import ReactMarkdown from 'react-markdown';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { addGodsEyeChatMessage, subscribeToGodsEyeChat } from '../lib/supabaseService';
import { linearTokens } from '../theme/linearTheme';
import { MessageThreadSkeleton, ShimmerBox } from '../components/linear/ShimmerSkeleton';
import { pressable } from '@/lib/a11y';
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
          justifyContent: 'center',
          bgcolor: '#000000',
          px: { xs: 2, md: 4 },
          py: 4,
        }}
      >
        <Box sx={{ width: '100%', maxWidth: 780 }}>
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

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        bgcolor: '#000000',
        color: '#ffffff',
        overflow: 'hidden',
      }}
    >
      {/* Scrollable Chat / Empty State Area */}
      <Box
        ref={scrollBoxRef}
        onScroll={handleChatScroll}
        sx={{
          flex: 1,
          overflowY: 'auto',
          px: { xs: 2, md: 4 },
          py: 3,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {historyLoading && !chatStarted ? (
          <Box sx={{ width: '100%', maxWidth: 780, mx: 'auto', pt: 1 }}>
            <MessageThreadSkeleton count={3} />
          </Box>
        ) : !chatStarted ? (
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              maxWidth: 640,
              mx: 'auto',
              textAlign: 'center',
            }}
          >
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: linearTokens.radii.md,
                bgcolor: linearTokens.colors.subtle,
                border: `1px solid ${linearTokens.colors.borderSubtle}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 2,
              }}
            >
              <AutoAwesomeOutlinedIcon sx={{ fontSize: 22, color: '#ffffff' }} />
            </Box>

            <Typography
              level="h2"
              sx={{
                color: '#ffffff',
                fontWeight: 600,
                letterSpacing: '-0.025em',
                fontSize: { xs: '1.65rem', md: '2rem' },
                mb: 0.75,
              }}
            >
              GodsEye AI
            </Typography>
            <Typography
              level="body-sm"
              sx={{
                color: linearTokens.colors.textTertiary,
                fontSize: '0.875rem',
                maxWidth: 480,
                lineHeight: 1.6,
                mb: 3,
              }}
            >
              Ask questions across your indexed documents, team updates, tasks, and EOD reports.
            </Typography>

            {/* Quick Suggestion Chips */}
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: 0.75,
              }}
            >
              {SUGGESTED_PROMPTS.map((prompt) => (
                <Chip
                  key={prompt}
                  size="sm"
                  variant="plain"
                  onClick={() => sendQuery(prompt)}
                  sx={{
                    cursor: 'pointer',
                    bgcolor: linearTokens.colors.subtle,
                    border: `1px solid ${linearTokens.colors.borderSubtle}`,
                    color: linearTokens.colors.textSecondary,
                    fontSize: '0.75rem',
                    fontWeight: 500,
                    px: 1.25,
                    py: 0.5,
                    borderRadius: linearTokens.radii.sm,
                    transition: 'all 120ms ease',
                    '&:hover': {
                      bgcolor: linearTokens.colors.hover,
                      color: '#ffffff',
                    },
                  }}
                >
                  {prompt}
                </Chip>
              ))}
            </Box>
          </Box>
        ) : (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 2.5,
              width: '100%',
              maxWidth: 780,
              mx: 'auto',
              pb: 2,
            }}
          >
            {messages.map((message) => {
              const isUser = message.sender === 'user';
              return (
                <Box
                  key={message.id}
                  sx={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 1.5,
                    width: '100%',
                    px: 2,
                    py: 1.5,
                    borderRadius: linearTokens.radii.md,
                    bgcolor: isUser ? 'rgba(255, 255, 255, 0.04)' : 'transparent',
                    border: isUser
                      ? `1px solid ${linearTokens.colors.borderSubtle}`
                      : message.isError
                      ? '1px solid rgba(235, 87, 87, 0.4)'
                      : '1px solid transparent',
                  }}
                >
                  <Avatar
                    size="sm"
                    sx={{
                      width: 26,
                      height: 26,
                      fontSize: '10px',
                      fontWeight: 600,
                      bgcolor: isUser
                        ? '#ffffff'
                        : message.isError
                        ? 'rgba(235, 87, 87, 0.2)'
                        : linearTokens.colors.elevated,
                      color: isUser ? '#000000' : '#ffffff',
                      border: `1px solid ${linearTokens.colors.borderSubtle}`,
                      mt: 0.15,
                      flexShrink: 0,
                    }}
                  >
                    {isUser ? 'YOU' : 'AI'}
                  </Avatar>

                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        mb: 0.4,
                      }}
                    >
                      <Typography
                        level="body-xs"
                        sx={{
                          fontWeight: 600,
                          fontSize: '11px',
                          color: isUser ? '#ffffff' : linearTokens.colors.textSecondary,
                        }}
                      >
                        {isUser ? 'You' : 'GodsEye AI'}
                      </Typography>
                      <Typography
                        level="body-xs"
                        sx={{
                          fontSize: '10px',
                          color: linearTokens.colors.textMuted,
                        }}
                      >
                        {formatTime(message.timestamp)}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        color: '#ffffff',
                        lineHeight: 1.65,
                        fontSize: '0.875rem',
                        textAlign: 'left',
                        '& p': { margin: 0, '& + p': { mt: 1 } },
                        '& strong': { fontWeight: 600, color: '#ffffff' },
                        '& em': { fontStyle: 'italic', color: linearTokens.colors.textSecondary },
                        '& code': {
                          fontFamily: linearTokens.typography.monoFont,
                          fontSize: '0.8rem',
                          bgcolor: 'rgba(255, 255, 255, 0.08)',
                          px: 0.6,
                          py: 0.15,
                          borderRadius: '4px',
                        },
                        '& pre': {
                          bgcolor: '#08090a',
                          border: `1px solid ${linearTokens.colors.borderSubtle}`,
                          borderRadius: linearTokens.radii.sm,
                          p: 1.25,
                          overflowX: 'auto',
                          my: 1,
                        },
                        '& ul, & ol': { pl: 2.5, my: 0.75 },
                        '& li': { mb: 0.35 },
                        '& a': { color: '#38bdf8', textDecoration: 'underline' },
                      }}
                    >
                      <ReactMarkdown>{message.text}</ReactMarkdown>
                    </Box>

                    {!isUser && Array.isArray(message.sources) && message.sources.length > 0 && (() => {
                      const msgKey = String(message.id || message.timestamp || '');
                      const isExpanded = Boolean(expandedSourcesMap[msgKey]);
                      const defaultVisible = message.sources.length <= 3 ? message.sources.length : 2;
                      const visibleSources: GodsEyeSource[] = isExpanded
                        ? message.sources
                        : message.sources.slice(0, defaultVisible);
                      const hiddenCount = message.sources.length - visibleSources.length;

                      const getKindMeta = (kind: GodsEyeSource['kind']) => {
                        switch (kind) {
                          case 'issue_comment':
                            return { label: 'Task / Issue', Icon: AssignmentOutlinedIcon, accent: '#f59e0b' };
                          case 'eod_report':
                            return { label: 'Daily Report', Icon: SummarizeOutlinedIcon, accent: '#10b981' };
                          case 'document':
                            return { label: 'Document', Icon: DescriptionOutlinedIcon, accent: '#38bdf8' };
                          default:
                            return { label: 'Conversation', Icon: ForumOutlinedIcon, accent: '#a78bfa' };
                        }
                      };

                      return (
                        <Box sx={{ mt: 1.5, pt: 1, borderTop: `1px solid ${linearTokens.colors.borderSubtle}` }}>
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              mb: 0.75,
                            }}
                          >
                            <Typography
                              level="body-xs"
                              sx={{
                                fontSize: '11px',
                                fontWeight: 500,
                                color: linearTokens.colors.textMuted,
                              }}
                            >
                              Sources · {message.sources.length}
                            </Typography>
                            {message.sources.length > defaultVisible && (
                              <Typography {...pressable({ expanded: !!expandedSourcesMap[msgKey] })}
                                level="body-xs"
                                onClick={() =>
                                  setExpandedSourcesMap((prev) => ({
                                    ...prev,
                                    [msgKey]: !prev[msgKey],
                                  }))
                                }
                                sx={{
                                  fontSize: '11px',
                                  color: linearTokens.colors.textMuted,
                                  cursor: 'pointer',
                                  '&:hover': { color: '#ffffff' },
                                }}
                              >
                                {isExpanded ? 'Show less' : `Show all (${hiddenCount} more)`}
                              </Typography>
                            )}
                          </Box>

                          <Box
                            sx={{
                              display: 'grid',
                              gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
                              gap: 0.85,
                            }}
                          >
                            {visibleSources.map((src, sIdx) => {
                              const { label, Icon, accent } = getKindMeta(src.kind);
                              const canNavigate = Boolean(src.target && onNavigateSource);
                              return (
                                <Box key={`${src.id}-${sIdx}`}
                                  {...(canNavigate ? pressable({ role: 'link' }) : {})}
                                  onClick={() => {
                                    if (canNavigate && src.target) {
                                      onNavigateSource?.(src.target, src);
                                    }
                                  }}
                                  sx={{
                                    px: 1.15,
                                    py: 0.9,
                                    borderRadius: linearTokens.radii.sm,
                                    bgcolor: 'rgba(255, 255, 255, 0.02)',
                                    border: `1px solid ${linearTokens.colors.borderSubtle}`,
                                    cursor: canNavigate ? 'pointer' : 'default',
                                    transition: 'border-color 0.15s ease, background-color 0.15s ease',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: 0.35,
                                    '&:hover': canNavigate
                                      ? {
                                          bgcolor: 'rgba(255, 255, 255, 0.04)',
                                          borderColor: 'rgba(255, 255, 255, 0.18)',
                                        }
                                      : undefined,
                                  }}
                                >
                                  <Box
                                    sx={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'space-between',
                                      gap: 0.75,
                                    }}
                                  >
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.65, minWidth: 0 }}>
                                      <Icon sx={{ fontSize: 13, color: accent, flexShrink: 0 }} />
                                      <Typography
                                        level="body-xs"
                                        sx={{
                                          fontWeight: 500,
                                          fontSize: '11.5px',
                                          color: '#e4e4e7',
                                          overflow: 'hidden',
                                          textOverflow: 'ellipsis',
                                          whiteSpace: 'nowrap',
                                        }}
                                      >
                                        {src.title || label}
                                      </Typography>
                                    </Box>
                                    {canNavigate && (
                                      <OpenInNewRoundedIcon
                                        sx={{ fontSize: 11, color: linearTokens.colors.textMuted, flexShrink: 0 }}
                                      />
                                    )}
                                  </Box>

                                  <Typography
                                    level="body-xs"
                                    sx={{
                                      fontSize: '10.5px',
                                      color: linearTokens.colors.textMuted,
                                    }}
                                  >
                                    {[src.authorName, src.timestampLocal].filter(Boolean).join(' · ')}
                                  </Typography>

                                  {src.snippet && (
                                    <Typography
                                      level="body-xs"
                                      sx={{
                                        fontSize: '11.5px',
                                        color: '#a1a1aa',
                                        lineHeight: 1.4,
                                        mt: 0.15,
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
                          </Box>
                        </Box>
                      );
                    })()}
                  </Box>
                </Box>
              );
            })}

            {loading && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 1.5,
                  width: '100%',
                  px: 2,
                  py: 1.75,
                  borderRadius: linearTokens.radii.md,
                  bgcolor: 'transparent',
                  border: '1px solid transparent',
                }}
              >
                <Avatar
                  size="sm"
                  sx={{
                    width: 26,
                    height: 26,
                    fontSize: '10px',
                    fontWeight: 600,
                    bgcolor: linearTokens.colors.elevated,
                    color: '#ffffff',
                    border: `1px solid ${linearTokens.colors.borderSubtle}`,
                    mt: 0.15,
                    flexShrink: 0,
                  }}
                >
                  AI
                </Avatar>
                <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.9 }}>
                    <Box
                      sx={{
                        width: 7,
                        height: 7,
                        borderRadius: '50%',
                        bgcolor: '#818cf8',
                        animation: 'godseyePulse 1.4s ease-in-out infinite',
                        '@keyframes godseyePulse': {
                          '0%, 100%': { opacity: 0.35, transform: 'scale(0.9)' },
                          '50%': { opacity: 1, transform: 'scale(1.15)' },
                        },
                      }}
                    />
                    <Typography
                      level="body-xs"
                      sx={{
                        fontSize: '11.5px',
                        fontWeight: 500,
                        color: linearTokens.colors.textSecondary,
                      }}
                    >
                      {THINKING_STEPS[thinkingStepIdx]}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, maxWidth: 520 }}>
                    <ShimmerBox width="88%" height={11} />
                    <ShimmerBox width="72%" height={11} />
                    <ShimmerBox width="48%" height={11} />
                  </Box>
                </Box>
              </Box>
            )}
            <div ref={chatEndRef} />
          </Box>
        )}
      </Box>

      {/* Linear Obsidian Bottom Composer */}
      <Box
        sx={{
          flexShrink: 0,
          px: { xs: 2, md: 4 },
          pt: 1,
          pb: 2.5,
          bgcolor: '#000000',
        }}
      >
        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{
            maxWidth: 780,
            mx: 'auto',
            display: 'flex',
            alignItems: 'flex-end',
            gap: 1,
            p: 1,
            pl: 1.75,
            bgcolor: linearTokens.colors.subtle,
            border: `1px solid ${linearTokens.colors.borderSubtle}`,
            borderRadius: linearTokens.radii.lg,
            transition: 'border-color 120ms ease',
            '&:focus-within': {
              borderColor: linearTokens.colors.borderMedium,
            },
          }}
        >
          <Textarea
            minRows={1}
            maxRows={5}
            placeholder={
              chatStarted
                ? 'Ask a follow-up question...'
                : 'Ask GodsEye about your indexed documents, teams, or tasks...'
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={loading}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendQuery(query);
              }
            }}
            sx={{
              flex: 1,
              bgcolor: 'transparent',
              border: 'none',
              boxShadow: 'none',
              outline: 'none',
              p: 0,
              py: 0.5,
              color: '#ffffff',
              fontSize: '0.875rem',
              lineHeight: 1.5,
              '--Textarea-focusedThickness': '0px',
              '--Textarea-focusedHighlight': 'transparent',
              '& textarea': {
                color: '#ffffff',
                outline: 'none',
                boxShadow: 'none',
              },
              '& textarea::placeholder': {
                color: linearTokens.colors.textMuted,
              },
              '&:focus-within': {
                outline: 'none',
                boxShadow: 'none',
              },
            }}
          />

          <IconButton aria-label="Send question"
            type="submit"
            size="sm"
            disabled={loading || !query.trim()}
            sx={{
              width: 32,
              height: 32,
              minWidth: 32,
              minHeight: 32,
              borderRadius: linearTokens.radii.md,
              bgcolor: query.trim() && !loading ? '#ffffff' : 'rgba(255, 255, 255, 0.08)',
              color: query.trim() && !loading ? '#000000' : linearTokens.colors.textMuted,
              border: 'none',
              flexShrink: 0,
              transition: 'all 140ms ease',
              '&:hover': {
                bgcolor: query.trim() && !loading ? '#e6e6e6' : 'rgba(255, 255, 255, 0.12)',
              },
              '&.Mui-disabled': {
                bgcolor: 'rgba(255, 255, 255, 0.06)',
                color: linearTokens.colors.textMuted,
              },
            }}
          >
            {loading ? (
              <CircularProgress size="sm" sx={{ '--CircularProgress-size': '14px' }} />
            ) : (
              <ArrowUpwardRoundedIcon sx={{ fontSize: 17 }} />
            )}
          </IconButton>
        </Box>
        <Typography
          level="body-xs"
          sx={{
            textAlign: 'center',
            color: linearTokens.colors.textMuted,
            fontSize: '10.5px',
            mt: 0.85,
          }}
        >
          Press Enter to send · Shift + Enter for new line
        </Typography>
      </Box>
    </Box>
  );
};

export default GodsEye;
