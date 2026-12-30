'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { plainDates } from '../lib/plainDates';
import { Box, Typography } from '@mui/joy';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { addGodsEyeChatMessage } from '../lib/supabaseService';
import { useLiveResource, peekLiveResource } from '../lib/liveStore';
import { godsEyeHistoryKey, godsEyeHistoryStarter } from '../lib/liveResources';
import { addDemoVisitMessage, demoVisitHistory, demoVisitKey, demoVisitStarter } from '../lib/demoGodsEyeVisit';
import { linearTokens } from '../theme/linearTheme';
import { MessageThreadSkeleton } from '../components/linear/ShimmerSkeleton';
import TextButton from '../components/ui/TextButton';
import LinkedAnswer, { linkedTextSx } from '../components/ui/LinkedAnswer';
import { askSuggestionsFor } from '../lib/home/askSuggestions';
import { AskLine, AskSuggestions, askType, settle, srOnly, thinkingSx } from '../components/ui/AskLine';
import { readJson } from '@/lib/utils';
import { useDemoSeat } from '../components/linear/shell/DemoSeatNames';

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
  /** Tasks the reader can see, so task keys in answers can be opened. */
  issues?: any[];
  onOpenIssue?: (issueId: string) => void;
  /** A question brought from search: put in the box, ready to send; with send, it's asked at once. */
  draftQuestion?: { text: string; nonce: number; send?: boolean } | null;
}


/** Questions from Home already sent: coming back to the page must not ask them again. */
const SENT_DRAFTS = new Set<number>();

/** An answer that just arrived settles in; history loads still. */
const isFresh = (timestamp?: string) => Boolean(timestamp) && Date.now() - new Date(timestamp as string).getTime() < 8000;

const GodsEye: React.FC<GodsEyeProps> = ({ onNavigateSource, issues, onOpenIssue, draftQuestion }) => {
  const [query, setQuery] = useState('');
  useEffect(() => {
    if (draftQuestion?.text && !draftQuestion.send) setQuery(draftQuestion.text);
  }, [draftQuestion?.nonce, draftQuestion?.text, draftQuestion?.send]);
  // A question asked from Home's search is sent at once, after the history
  // has loaded (so it lands at the end of the conversation). Once per nonce.
  const sendRef = useRef<((text: string) => void) | null>(null);

  const { currentWorkspace, currentUser, capabilities } = useAuth();
  // In the demo, a question naming the visitor asks about their seat (see lib/demoSeat).
  const seat = useDemoSeat();
  const workspaceId: string | undefined = currentWorkspace?.id;
  const uid: string | undefined = currentUser?.uid || currentUser?.id;
  // The demo saves nothing: its visitors share accounts, so the conversation stays in this tab (demoGodsEyeVisit).
  const isDemo = Boolean(currentWorkspace?.isDemo);
  const historyKey = isDemo ? demoVisitKey(workspaceId, uid) : godsEyeHistoryKey(workspaceId, uid);
  // A conversation seen a moment ago shows straight away (see liveStore).
  const [cachedHistory] = useState(() => peekLiveResource<any[]>(historyKey));
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(cachedHistory === undefined);
  const [messages, setMessages] = useState<any[]>(cachedHistory || []);
  const [chatStarted, setChatStarted] = useState(Boolean(cachedHistory?.length));
  const [expandedSourcesMap, setExpandedSourcesMap] = useState<Record<string, boolean>>({});
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  // General questions that fit the person's role.
  const suggestedPrompts = askSuggestionsFor(capabilities?.isManager ? 'manager' : capabilities?.isLead ? 'lead' : 'member');

  // Answers can arrive after the user switched workspace; only show them where they were asked.
  const activeWorkspaceRef = useRef<string | undefined>(workspaceId);
  useEffect(() => {
    activeWorkspaceRef.current = workspaceId;
    setLoading(false);
  }, [workspaceId]);

  // Follow new messages only while the reader is at (or near) the bottom.
  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
  const stickToBottomRef = useRef(true);
  // Only the reader can stop the following: scrolls the app or the browser
  // makes (pinning, content swapping in) don't count.
  const lastUserScrollRef = useRef(0);
  const draggingRef = useRef(false);
  const markUserScroll = () => {
    lastUserScrollRef.current = Date.now();
  };
  const handleChatScroll = () => {
    const el = scrollBoxRef.current;
    if (!el) return;
    const byReader = draggingRef.current || Date.now() - lastUserScrollRef.current < 1000;
    if (!byReader) return;
    stickToBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
  };

  // Keep the newest message in view, unless the reader has scrolled up to read
  // history. The jump is instant: a smooth scroll reports "not at the bottom"
  // while it moves, which used to stop the following and leave the new
  // question half under the ask line.
  const pinToBottom = () => {
    const el = scrollBoxRef.current;
    if (el && stickToBottomRef.current) el.scrollTop = el.scrollHeight;
  };
  useEffect(() => {
    // After layout, so the new question's full height counts.
    const frame = requestAnimationFrame(pinToBottom);
    return () => cancelAnimationFrame(frame);
  }, [messages, loading]);
  // Answers, sources and fonts change the height after the first paint: follow them too.
  const threadRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = threadRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => pinToBottom());
    observer.observe(el);
    return () => observer.disconnect();
  }, [chatStarted]);

  // The conversation, kept live and kept for a few minutes after leaving the
  // page (liveStore), so coming back shows it at once and costs no request.
  const historyStarter = useMemo(
    () => (isDemo && historyKey ? demoVisitStarter(historyKey) : godsEyeHistoryStarter(workspaceId as string, uid as string)),
    [isDemo, historyKey, workspaceId, uid]
  );
  const history = useLiveResource(historyKey, historyStarter);
  useEffect(() => {
    stickToBottomRef.current = true;
  }, [historyKey]);
  useEffect(() => {
    if (history.data === undefined) {
      setHistoryLoading(history.status === 'loading');
      return;
    }
    setMessages(history.data);
    setChatStarted(history.data.length > 0);
    setHistoryLoading(false);
  }, [history.data, history.status]);

  useEffect(() => {
    if (!draftQuestion?.send || !draftQuestion.text || historyLoading || !sendRef.current) return;
    if (SENT_DRAFTS.has(draftQuestion.nonce)) return;
    SENT_DRAFTS.add(draftQuestion.nonce);
    sendRef.current(draftQuestion.text);
  }, [draftQuestion?.send, draftQuestion?.text, draftQuestion?.nonce, historyLoading, currentWorkspace?.id, currentUser?.uid]);

  if (!currentWorkspace?.id || !currentUser?.uid) {
    return (
      <Box
        sx={{
          height: '100%',
          display: 'flex',
          bgcolor: linearTokens.colors.canvas,
          px: { xs: 2.5, md: 6, lg: 10 },
          pt: { xs: 4, md: 9 },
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
    // In the demo: kept in this tab only, and GodsEye is sent this visit's messages for follow-ups.
    const visitKey = isDemo ? historyKey : null;
    const visitHistory = isDemo ? demoVisitHistory(messages) : undefined;
    const save = (message: Record<string, any>) =>
      visitKey ? Promise.resolve(addDemoVisitMessage(visitKey, message)) : addGodsEyeChatMessage(askedInWorkspace, askedBy, dateKey, message);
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
      await save(userMessage);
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
        body: JSON.stringify({ query: seat ? seat.toSeat(userMessage.text) : userMessage.text, workspaceId: askedInWorkspace, history: seat && visitHistory ? visitHistory.map((m) => ({ ...m, text: seat.toSeat(m.text) })) : visitHistory }),
      });
      const data = await readJson(res);
      if (!res.ok) {
        throw Object.assign(new Error(data.error || `GodsEye request failed (${res.status})`), {
          status: res.status,
          serverMessage: data.error,
        });
      }
      const aiMessage = {
        id: Date.now() + 1,
        text: data.response || "GodsEye didn't return an answer. Try rephrasing your question.",
        sender: 'ai',
        timestamp: new Date().toISOString(),
        sources: Array.isArray(data.sources) ? data.sources : [],
        documentIds: Array.isArray(data.documentIds) ? data.documentIds : [],
      };
      if (isStillHere()) setMessages((prev) => [...prev, aiMessage]);
      await save(aiMessage);
    } catch (error: any) {
      console.error('Error in GodsEye chat:', error);
      if (!isStillHere()) return;
      const status = error?.status;
      const text =
        status === 401
          ? 'Your session has ended. Sign in again to ask GodsEye.'
          : status === 403
          ? 'GodsEye is available to the master admin, CEO, admins and team leads.'
          : (status === 429 || status === 413) && error?.serverMessage
          ? error.serverMessage
          : status
          ? "GodsEye couldn't answer that. Try again in a moment."
          : "Couldn't reach GodsEye. Check your connection and try again.";
      // Shown in the conversation, but not saved: it's about this attempt, not part of the history.
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, text, sender: 'ai', timestamp: new Date().toISOString(), isError: true },
      ]);
    } finally {
      if (isStillHere()) {
        setLoading(false);
        setTimeout(() => inputRef.current?.focus(), 0);
      }
    }
  };
  sendRef.current = (text: string) => void sendQuery(text);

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

  // The question GodsEye is working on is the last one asked.
  const thinkingId = loading ? [...messages].reverse().find((m) => m.sender === 'user')?.id : null;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%', bgcolor: t.colors.canvas, color: t.colors.textPrimary, overflow: 'hidden' }}>
      <Box
        ref={scrollBoxRef}
        onScroll={handleChatScroll}
        onWheel={markUserScroll}
        onTouchMove={markUserScroll}
        onKeyDown={markUserScroll}
        onPointerDown={() => {
          draggingRef.current = true;
        }}
        onPointerUp={() => {
          draggingRef.current = false;
          markUserScroll();
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        sx={{
          // The browser must not move the view when the "thinking" line turns into the answer.
          overflowAnchor: 'none',
          flex: 1,
          overflowY: 'auto',
          overscrollBehavior: 'contain',
          px: pagePx,
          pt: { xs: 4, md: 9 },
          pb: 4,
          display: 'flex',
          flexDirection: 'column',
          // Older answers fade out under the line instead of meeting it at a hard edge.
          maskImage: chatStarted ? 'linear-gradient(to bottom, #000 calc(100% - 40px), transparent)' : 'none',
          WebkitMaskImage: chatStarted ? 'linear-gradient(to bottom, #000 calc(100% - 40px), transparent)' : 'none',
        }}
      >
        {historyLoading && !chatStarted ? (
          <Box sx={column}>
            <MessageThreadSkeleton count={3} />
          </Box>
        ) : !chatStarted ? (
          // Nothing asked yet: the page is the question.
          <Box sx={column}>
            <Typography
              component="h1"
              sx={{
                fontSize: { xs: '2.25rem', md: '3rem' },
                fontWeight: t.typography.weights.display,
                letterSpacing: '-0.03em',
                lineHeight: 1.1,
                color: t.colors.textPrimary,
                ...settle(0),
              }}
            >
              Ask about your company.
            </Typography>
            <Box sx={{ mt: { xs: 5, md: 7 }, ...settle(80) }}>
              <AskLine
                id="godseye-ask"
                value={query}
                onChange={setQuery}
                onSubmit={() => sendQuery(query)}
                placeholder="Ask about any task, person, report or doc"
                inputRef={inputRef}
              />
              {!query && <AskSuggestions items={suggestedPrompts} onAsk={sendQuery} />}
            </Box>
          </Box>
        ) : (
          <Box ref={threadRef} sx={{ ...column, display: 'flex', flexDirection: 'column', pb: 2 }}>
            {messages.map((message, idx) => {
              const isUser = message.sender === 'user';
              const fresh = isFresh(message.timestamp);
              if (isUser) {
                const thinking = message.id === thinkingId;
                return (
                  <Box
                    key={message.id}
                    component="article"
                    aria-label="Your question"
                    sx={{ mt: idx === 0 ? 0 : { xs: 7, md: 9 }, ...(fresh ? settle(0) : {}) }}
                  >
                    <Typography
                      sx={{
                        ...askType,
                        color: t.colors.textPrimary,
                        whiteSpace: 'pre-wrap',
                        overflowWrap: 'anywhere',
                        ...(thinking ? thinkingSx : {}),
                      }}
                    >
                      {message.text}
                    </Typography>
                    <Typography component="time" dateTime={message.timestamp} sx={{ mt: 0.75, display: 'block', fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
                      {formatTime(message.timestamp)}
                    </Typography>
                    {thinking && <Box component="span" role="status" sx={srOnly}>GodsEye is looking into it.</Box>}
                  </Box>
                );
              }
              return (
                <Box key={message.id} component="article" aria-label="GodsEye’s answer" sx={{ mt: 3 }}>
                  <Box
                    sx={{
                      color: message.isError ? t.colors.risk : t.colors.textSecondary,
                      fontSize: t.typography.fontSize.body,
                      letterSpacing: t.typography.tracking.body,
                      lineHeight: 1.65,
                      overflowWrap: 'anywhere',
                      '& p': { margin: 0, '& + p': { mt: 1.5 } },
                      '& strong': { fontWeight: t.typography.weights.medium, color: t.colors.textPrimary },
                      '& em': { fontStyle: 'italic' },
                      '& h1, & h2, & h3, & h4': { fontSize: t.typography.fontSize.body, fontWeight: t.typography.weights.medium, color: t.colors.textPrimary, mt: 2.5, mb: 0.75 },
                      '& code': { fontFamily: t.typography.monoFont, fontSize: '0.8125rem', bgcolor: t.colors.subtle, px: 0.6, py: 0.15, borderRadius: t.radii.xs },
                      '& pre': { bgcolor: t.colors.subtle, borderRadius: t.radii.sm, p: 1.5, overflowX: 'auto', my: 1.5 },
                      '& ul, & ol': { pl: 2.5, my: 1.25 },
                      '& li': { mb: 0.5 },
                      '& a': { color: t.colors.textPrimary, textDecoration: 'underline', textUnderlineOffset: '2px' },
                      ...linkedTextSx,
                      // A new answer settles in a paragraph at a time.
                      ...(fresh ? Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`& > *:nth-of-type(${i + 1})`, settle(i * 70)])) : {}),
                    }}
                  >
                    {message.isError ? message.text : <LinkedAnswer text={plainDates(message.text)} issues={issues} onOpenIssue={onOpenIssue} />}
                  </Box>

                  {Array.isArray(message.sources) && message.sources.length > 0 && (() => {
                    const msgKey = String(message.id || message.timestamp || '');
                    const isExpanded = Boolean(expandedSourcesMap[msgKey]);
                    const defaultVisible = message.sources.length <= 3 ? message.sources.length : 2;
                    const visibleSources: GodsEyeSource[] = isExpanded ? message.sources : message.sources.slice(0, defaultVisible);
                    const hiddenCount = message.sources.length - visibleSources.length;
                    return (
                      <Box component="section" aria-label="Sources" sx={{ mt: 3, ...(fresh ? settle(350) : {}) }}>
                        <Typography component="h3" sx={{ fontSize: t.typography.fontSize.regular, color: t.colors.textTertiary, mb: 0.75 }}>
                          From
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
                                width: 'calc(100% + 24px)',
                                mx: -1.5,
                                px: 1.5,
                                py: 1,
                                border: 'none',
                                bgcolor: 'transparent',
                                font: 'inherit',
                                color: 'inherit',
                                textAlign: 'left',
                                borderRadius: t.radii.sm,
                                cursor: canNavigate ? 'pointer' : 'default',
                                transition: `background-color ${t.motion.fast} ease`,
                                '@media (hover: hover)': canNavigate ? { '&:hover': { bgcolor: t.colors.hover }, '&:hover .src-title': { color: t.colors.textPrimary } } : {},
                                '&:focus-visible': { outline: `1px solid ${t.colors.focusRing}`, outlineOffset: 2 },
                              }}
                            >
                              <Typography className="src-title" sx={{ fontSize: t.typography.fontSize.regular, color: t.colors.textSecondary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', transition: `color ${t.motion.fast} ease` }}>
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
                                    color: t.colors.textTertiary,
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
            <div ref={chatEndRef} />
          </Box>
        )}
      </Box>

      {/* The next question: the same line as everywhere else, waiting under the conversation. */}
      {chatStarted && (
        <Box sx={{ flexShrink: 0, px: pagePx, pt: 1.5, pb: { xs: 3, md: 4 } }}>
          <Box sx={column}>
            <AskLine
              id="godseye-ask"
              value={query}
              onChange={setQuery}
              onSubmit={() => sendQuery(query)}
              placeholder={loading ? 'GodsEye is answering…' : 'Ask a follow-up'}
              disabled={loading}
              inputRef={inputRef}
            />
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default GodsEye;
