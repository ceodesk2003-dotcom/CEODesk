'use client';
import React, { useState, useEffect, useRef } from 'react';
import { Box, Button, Input, Typography, Sheet, Avatar, Divider, CircularProgress } from '@mui/joy';

// Dummy conversation data (commented out for reference)
/*
const dummyConversations = {
  ...
};
*/
import {
  addChatMessage,
  createNotificationsForMentions,
  subscribeToChannelChat,
} from '../lib/supabaseService';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { linearTokens } from '../theme/linearTheme';
import { getWorkspaceCache } from '../lib/sessionCache';
import { matchesHighlightSnippet } from '../lib/highlightMatch';
import { MessageThreadSkeleton } from './linear/ShimmerSkeleton';
import {
  MentionAutocompletePopover,
  MentionDetailModal,
  MentionMessageText,
  applyMentionSelection,
  detectMentionTrigger,
  getMentionInsertion,
  getMentionSuggestions,
} from './linear/MentionSupport';

const Chat = ({
  department,
  project,
  workspaceId,
  highlightSnippet = null,
  onHighlightShown,
}: {
  department?: any;
  project?: any;
  workspaceId?: any;
  highlightSnippet?: string | null;
  onHighlightShown?: () => void;
}) => {
  const channelTarget = project?.id
    ? { projectId: project.id }
    : department?.id
    ? { departmentId: department.id }
    : null;
  const channelKey = project?.id
    ? `project:${project.id}`
    : department?.id
    ? `dept:${department.id}`
    : '';

  const cachedMessages = workspaceId && channelKey
    ? getWorkspaceCache(workspaceId).chats[channelKey]
    : undefined;

  const [messages, setMessages] = useState<any[]>(cachedMessages || []);
  const [newMessage, setNewMessage] = useState('');
  const [chatLoading, setChatLoading] = useState(!cachedMessages);
  const [mentionDetail, setMentionDetail] = useState<{ type: 'user'; data: any } | { type: 'issue'; data: any } | null>(null);
  const [mentionIndex, setMentionIndex] = useState(0);
  const messagesEndRef = useRef(null);
  const highlightedMsgRef = useRef<HTMLDivElement | null>(null);
  const { currentUser, currentWorkspace } = useAuth();
  const toast = useToast();
  const [sending, setSending] = useState(false);
  const wsId = workspaceId || currentWorkspace?.id;
  const wsCache = wsId ? getWorkspaceCache(wsId) : null;
  const mentionMembers = wsCache?.members || [];
  const mentionIssues = wsCache?.issues || [];
  const mentionProjects = wsCache?.projects || [];
  const mentionDepartments = wsCache?.departments || [];
  const mentionTrigger = detectMentionTrigger(newMessage);
  const mentionSuggestions = getMentionSuggestions(
    mentionTrigger,
    mentionMembers,
    mentionIssues,
    currentUser?.uid || currentUser?.id || null
  );

  useEffect(() => {
    setMentionIndex(0);
  }, [mentionTrigger?.type, mentionTrigger?.query]);

  useEffect(() => {
    if (!highlightSnippet || messages.length === 0) return;
    const t = setTimeout(() => {
      if (highlightedMsgRef.current) {
        highlightedMsgRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        onHighlightShown?.();
      }
    }, 80);
    return () => clearTimeout(t);
  }, [highlightSnippet, messages, onHighlightShown]);

  // Real-time chat updates
  useEffect(() => {
    if (!workspaceId || !channelTarget) {
      setChatLoading(false);
      return;
    }
    const existingCache = getWorkspaceCache(workspaceId).chats[channelKey];
    if (existingCache) {
      setMessages(existingCache);
      setChatLoading(false);
    } else {
      setChatLoading(true);
    }

    const unsubscribe = subscribeToChannelChat(
      workspaceId,
      channelTarget,
      (chatData) => {
        const sortedDates = Object.keys(chatData || {}).sort((a, b) => new Date(a).getTime() - new Date(b).getTime()); // oldest date first
        let allMessages = [];
        sortedDates.forEach(date => {
          const messagesForDate = chatData[date] || [];
          if (messagesForDate.length > 0) {
            allMessages.push({ id: `date-${date}`, isDateDivider: true, date });
            messagesForDate.forEach((msg, idx) => {
              allMessages.push({ ...msg, id: `${date}-${idx}`, dateKey: date });
            });
          }
        });
        getWorkspaceCache(workspaceId).chats[channelKey] = allMessages;
        setMessages(allMessages);
        setChatLoading(false);
      }
    );
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [workspaceId, department?.id, project?.id, channelKey]);

  useEffect(() => {
    // Scroll to bottom when messages change
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !currentUser || !channelTarget || sending) return;
    const now = new Date();
    // Use local timezone for dateKey
    const dateKey = now.toLocaleDateString('en-CA'); // YYYY-MM-DD
    const messageObj = {
      message_by: currentUser.name,
      message_by_uid: currentUser.uid.toString(),
      message: newMessage,
      title: currentUser.role || 'Member',
      timestamp: now.toISOString()
    };
    const textToSend = newMessage;
    setSending(true);
    try {
      await addChatMessage(workspaceId, channelTarget, dateKey, messageObj);
      setNewMessage('');
    } catch (err) {
      toast.error(err, "Couldn't send your message. It's still in the box.");
      return;
    } finally {
      setSending(false);
    }
    if (wsId) {
      const channelName = project?.name
        ? `#${project.name}`
        : department?.name
        ? `#${department.name}`
        : 'channel';
      createNotificationsForMentions({
        workspaceId: wsId,
        text: textToSend,
        actorId: currentUser?.uid || currentUser?.id || null,
        actorName: currentUser?.name || currentUser?.email || 'Member',
        members: mentionMembers,
        targetView: 'channels',
        targetId: project?.id || department?.id || null,
        contextLabel: channelName,
      }).catch(console.error);
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  if (!channelTarget) {
    return (
      <Box
        sx={{
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: linearTokens.colors.canvas,
          p: 3,
        }}
      >
        <Typography level="body-sm" sx={{ color: linearTokens.colors.textMuted }}>
          Select or create a team or project channel to start discussing.
        </Typography>
      </Box>
    );
  }

  if (chatLoading) {
    return (
      <Box sx={{ height: '100%', p: 2.5, bgcolor: linearTokens.colors.canvas, overflowY: 'auto' }}>
        <MessageThreadSkeleton count={5} />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: linearTokens.colors.canvas,
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          p: 2.5,
          bgcolor: 'transparent',
        }}
      >
        {messages.map((message) => {
          if (message.isDateDivider) {
            const dateObj = new Date(message.date);
            if (!isNaN(dateObj.getTime())) {
              return (
                <Box key={message.id} sx={{ my: 3, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Box sx={{width: 'auto'}}>
                    <Divider sx={{ flex: 1}} />
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center'}}>
                    <Typography level="body-sm" sx={{ mx: 2, color: 'text.tertiary' }}>
                      {dateObj.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </Typography>
                  </Box>
                  <Box sx={{width: 'auto'}}>
                    <Divider sx={{ flex: 1}} />
                  </Box>
                </Box>
              );
            }
            return null;
          }
          const isHighlighted = matchesHighlightSnippet(
            message.text || message.message,
            highlightSnippet
          );
          return (
            <Box
              key={message.id}
              ref={isHighlighted ? highlightedMsgRef : undefined}
              sx={{
                mb: 2,
                display: 'flex',
                flexDirection: 'column',
                alignItems: message.message_by_uid === currentUser?.uid ? 'flex-end' : 'flex-start',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: message.message_by_uid === currentUser?.uid ? 'flex-end' : 'flex-start',
                  mb: 0.5,
                  width: '100%',
                }}
              >
                <Typography level="body-xs" sx={{ color: 'text.tertiary', mb: 0.5, mx: 6 }}>
                  {(message.message_by || message.sender || 'User')}{message.title ? ` · ${message.title}` : ''}
                </Typography>

              </Box>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  gap: 1,
                  flexDirection: message.message_by_uid === currentUser?.uid ? 'row-reverse' : 'row',
                }}
              >
                {(() => {
                  const senderMember = message.message_by_uid
                    ? mentionMembers.find((m) => m.uid === message.message_by_uid)
                    : null;
                  const senderAvatar = senderMember?.avatarUrl || senderMember?.avatar_url || undefined;
                  const senderInitial = (message.message_by || message.sender || '?').trim().charAt(0).toUpperCase();
                  return (
                    <Avatar
                      size="sm"
                      variant="solid"
                      src={senderAvatar}
                      slotProps={{ img: { referrerPolicy: 'no-referrer' } }}
                      sx={{
                        bgcolor: message.message_by_uid === currentUser?.uid ? 'primary.500' : 'neutral.500',
                      }}
                    >
                      {senderInitial}
                    </Avatar>
                  );
                })()}
                <Sheet
                  variant="soft"
                  color={message.message_by_uid === currentUser?.uid ? 'primary' : 'neutral'}
                  sx={{
                    p: 2,
                    borderRadius: 'lg',
                    maxWidth: '70%',
                    position: 'relative',
                    bgcolor: isHighlighted ? 'rgba(129, 140, 248, 0.09)' : 'background.level2',
                    border: isHighlighted
                      ? '1px solid rgba(129, 140, 248, 0.30)'
                      : '1px solid rgba(255, 255, 255, 0.2)',
                    boxShadow: isHighlighted
                      ? '0 0 12px rgba(129, 140, 248, 0.08)'
                      : 'sm',
                    transition: 'background-color 0.6s ease-out, border-color 0.6s ease-out, box-shadow 0.6s ease-out',
                    // fontWeight: 'bold',
                    overflowWrap: 'break-word',    // break long words
wordBreak: 'break-word',       // break at arbitrary points if needed
   whiteSpace: 'pre-wrap',        // honor newlines and wrap long text
   overflow: 'hidden',            // hide any remaining overflow
   textOverflow: 'ellipsis',
                    color: 'text.primary',
                    fontSize: '1rem',
                    zIndex: 1,
                  }}
                >
                  <MentionMessageText
                    text={message.text || message.message}
                    members={mentionMembers}
                    issues={mentionIssues}
                    onClickMember={(member) => setMentionDetail({ type: 'user', data: member })}
                    onClickIssue={(issueItem) => setMentionDetail({ type: 'issue', data: issueItem })}
                  />
                </Sheet>
              </Box>
              <Typography
                level="body-xs"
                sx={{
                  mt: 0.5,
                  mx: 6,
                  color: 'text.tertiary',
                  alignSelf: message.message_by_uid === currentUser?.uid ? 'flex-end' : 'flex-start',
                }}
              >
                {formatTime(message.timestamp)}
              </Typography>
            </Box>
          )
        })}
        <div ref={messagesEndRef} />
      </Box>

      <Box
        component="form"
        onSubmit={handleSendMessage}
        sx={{
          position: 'relative',
          px: 2.5,
          py: 1.75,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          borderTop: `1px solid ${linearTokens.colors.borderSubtle}`,
          bgcolor: linearTokens.colors.surface,
          flexShrink: 0,
        }}
      >
        <MentionAutocompletePopover
          trigger={mentionTrigger}
          members={mentionMembers}
          issues={mentionIssues}
          currentUserId={currentUser?.uid || currentUser?.id || null}
          activeIndex={mentionIndex}
          onSelect={(insertion) => {
            if (!mentionTrigger) return;
            setNewMessage((prev) => applyMentionSelection(prev, mentionTrigger, insertion));
          }}
        />
        <Box sx={{ position: 'relative', flex: 1, minWidth: 0 }}>
          {newMessage && (
            <Box
              aria-hidden
              sx={{
                position: 'absolute',
                inset: 0,
                px: '12px',
                display: 'flex',
                alignItems: 'center',
                pointerEvents: 'none',
                overflow: 'hidden',
                whiteSpace: 'pre',
                fontFamily: linearTokens.typography.fontFamily,
                fontSize: linearTokens.typography.fontSize.small,
                color: linearTokens.colors.textPrimary,
                zIndex: 1,
              }}
            >
              <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'clip', whiteSpace: 'pre' }}>
                <MentionMessageText
                  text={newMessage}
                  members={mentionMembers}
                  issues={mentionIssues}
                  inlineOnly
                />
              </Box>
            </Box>
          )}
          <Input
            fullWidth
            placeholder="Message channel... (@ people, # tasks)"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={(e) => {
              if (mentionTrigger && mentionSuggestions.length > 0) {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setMentionIndex((prev) => (prev + 1) % mentionSuggestions.length);
                  return;
                }
                if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setMentionIndex((prev) => (prev - 1 + mentionSuggestions.length) % mentionSuggestions.length);
                  return;
                }
                if (e.key === 'Enter' || e.key === 'Tab') {
                  e.preventDefault();
                  const chosen = mentionSuggestions[mentionIndex] || mentionSuggestions[0];
                  if (chosen) {
                    const insertion = getMentionInsertion(mentionTrigger, chosen);
                    setNewMessage((prev) => applyMentionSelection(prev, mentionTrigger, insertion));
                  }
                  return;
                }
              }
              if (e.key === 'Escape' && mentionTrigger) {
                e.stopPropagation();
              }
            }}
            size="sm"
            sx={{
              bgcolor: linearTokens.colors.subtle,
              border: `1px solid ${linearTokens.colors.borderSubtle}`,
              color: newMessage ? 'transparent' : linearTokens.colors.textPrimary,
              fontFamily: linearTokens.typography.fontFamily,
              fontSize: linearTokens.typography.fontSize.small,
              '& input': {
                color: newMessage ? 'transparent' : linearTokens.colors.textPrimary,
                caretColor: linearTokens.colors.textPrimary,
                position: 'relative',
                zIndex: 2,
              },
            }}
          />
        </Box>
        <Button
          type="submit"
          size="sm"
          disabled={!newMessage.trim() || sending}
          loading={sending}
          sx={{
            px: 2.5,
            bgcolor: linearTokens.colors.buttonPrimaryBg,
            color: linearTokens.colors.buttonPrimaryText,
            fontWeight: 600,
            '&:hover': {
              bgcolor: linearTokens.colors.buttonPrimaryHover,
            },
            '&.Mui-disabled': {
              bgcolor: linearTokens.colors.buttonSecondaryBg,
              color: linearTokens.colors.textMuted,
            },
          }}
        >
          Send
        </Button>
      </Box>
      <MentionDetailModal
        detail={mentionDetail}
        members={mentionMembers}
        projects={mentionProjects}
        departments={mentionDepartments}
        onClose={() => setMentionDetail(null)}
      />
    </Box>
  );
};

export default Chat;
