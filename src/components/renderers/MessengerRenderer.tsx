import React from 'react';
import { ChatMessage, ChatProject, MessengerTheme, Participant } from '../../types';
import { getOtherParticipants, getPrimaryOther, isEmojiOnly } from '../../utils/helpers';
import { Avatar } from './Avatar';
import { HomeIndicator, StatusBar } from './DeviceChrome';

interface RendererProps {
  project: ChatProject;
  selectedMessageId: string | null;
  onSelectMessage: (id: string) => void;
}

const MESSENGER_THEMES: Record<MessengerTheme, { outgoingBg: string; accent: string }> = {
  classic: {
    outgoingBg: '#0084FF',
    accent: '#0084FF',
  },
  gradient: {
    outgoingBg: 'linear-gradient(180deg, #FF5B99 0%, #A033FF 52%, #0084FF 100%)',
    accent: '#A033FF',
  },
  sunset: {
    outgoingBg: 'linear-gradient(135deg, #FF7E5F 0%, #E11D48 100%)',
    accent: '#F43F5E',
  },
  emerald: {
    outgoingBg: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
    accent: '#10B981',
  },
  slate: {
    outgoingBg: '#475569',
    accent: '#64748B',
  },
};

export const MessengerRenderer: React.FC<RendererProps> = ({
  project,
  selectedMessageId,
  onSelectMessage,
}) => {
  const isDark = project.theme !== 'light';
  const bg = isDark ? '#000000' : '#FFFFFF';
  const fg = isDark ? '#E4E6EB' : '#050505';
  const muted = isDark ? '#8E9297' : '#65676B';
  const border = isDark ? '#242526' : '#E5E7EB';
  const incomingBg = isDark ? '#303030' : '#F0F0F0';
  const themeStyle = MESSENGER_THEMES[project.platformSettings.messengerTheme] ?? MESSENGER_THEMES.classic;

  const participantMap = new Map<string, Participant>(
    project.participants.map((p) => [p.id, p]),
  );
  const messageMap = new Map<string, ChatMessage>(
    project.messages.map((m) => [m.id, m]),
  );

  const others = getOtherParticipants(project.participants);
  const primaryOther = getPrimaryOther(project.participants);
  const isGroup = others.length > 1;

  const headerTitle =
    project.device.headerTitle.trim() ||
    (isGroup ? others.map((p) => p.name).join(', ') : primaryOther?.name || 'Messenger User');
  const headerSubtitle =
    project.device.headerSubtitle.trim() ||
    (primaryOther?.status === 'online' ? 'Active now' : 'Messenger');

  const typingUser = project.device.typingParticipantId
    ? participantMap.get(project.device.typingParticipantId)
    : undefined;

  // Last seen/delivered outgoing message index
  const lastOutgoingIdx = (() => {
    for (let i = project.messages.length - 1; i >= 0; i--) {
      const m = project.messages[i];
      if (m.kind === 'message' && participantMap.get(m.senderId)?.isMe) {
        return i;
      }
    }
    return -1;
  })();

  return (
    <div
      className="flex flex-col w-full font-messenger select-none"
      style={{
        backgroundColor: bg,
        color: fg,
        fontSize: `${15 * project.canvas.fontScale}px`,
      }}
    >
      <StatusBar device={project.device} isDark={isDark} bgColor={bg} />

      {/* Messenger Header */}
      {project.device.showHeader && (
        <div
          className="flex items-center justify-between px-3 py-2 shrink-0"
          style={{ borderBottom: `0.5px solid ${border}` }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex items-center gap-0.5 shrink-0" style={{ color: themeStyle.accent }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  d="M15 19L8 12L15 5"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {project.device.unreadCount && (
                <span
                  className="text-[11px] font-bold px-1.5 py-0.5 rounded-full text-white leading-none"
                  style={{ backgroundColor: themeStyle.accent }}
                >
                  {project.device.unreadCount}
                </span>
              )}
            </div>

            <Avatar
              participant={primaryOther}
              size={36}
              showPresence={primaryOther?.status === 'online'}
              presenceRingColor={bg}
            />

            <div className="min-w-0 leading-tight ml-0.5">
              <div className="font-semibold text-[15.5px] truncate">{headerTitle}</div>
              {headerSubtitle && (
                <div className="text-[12px] truncate" style={{ color: muted }}>
                  {headerSubtitle}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4 pr-1 shrink-0" style={{ color: themeStyle.accent }}>
            {/* Filled Phone */}
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z" />
            </svg>
            {/* Filled Video */}
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17 10.5V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3.5l5 4v-11l-5 4z" />
            </svg>
            {/* Info Circle */}
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
            </svg>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 px-3 py-4 flex flex-col gap-[2px] min-h-[360px]">
        {project.messages.map((msg, idx) => {
          const isSelected = selectedMessageId === msg.id;

          if (msg.kind === 'timestamp') {
            return (
              <div
                key={msg.id}
                onClick={() => onSelectMessage(msg.id)}
                className={`text-center text-[11px] font-semibold tracking-[0.01em] my-3 cursor-pointer rounded py-0.5 ${
                  isSelected ? 'ring-2 ring-indigo-500/80' : ''
                }`}
                style={{ color: muted }}
              >
                {msg.text}
              </div>
            );
          }

          if (msg.kind === 'system') {
            return (
              <div
                key={msg.id}
                onClick={() => onSelectMessage(msg.id)}
                className={`text-center text-[12px] my-2.5 px-4 cursor-pointer rounded py-0.5 ${
                  isSelected ? 'ring-2 ring-indigo-500/80' : ''
                }`}
                style={{ color: muted }}
              >
                {msg.text}
              </div>
            );
          }

          const sender = participantMap.get(msg.senderId);
          const isMe = Boolean(sender?.isMe);
          const prev = idx > 0 ? project.messages[idx - 1] : undefined;
          const next = idx < project.messages.length - 1 ? project.messages[idx + 1] : undefined;

          const sameAsPrev =
            !msg.forceBreakGroup &&
            prev?.kind === 'message' &&
            prev.senderId === msg.senderId &&
            !msg.replyToId;
          const sameAsNext =
            next?.kind === 'message' &&
            next.senderId === msg.senderId &&
            !next.forceBreakGroup &&
            !next.replyToId;

          const replyMsg = msg.replyToId ? messageMap.get(msg.replyToId) : undefined;
          const replySender = replyMsg ? participantMap.get(replyMsg.senderId) : undefined;
          const emojiJumbo = !msg.image && isEmojiOnly(msg.text);

          const bubbleRadius = isMe
            ? `18px ${sameAsPrev ? '4px' : '18px'} ${sameAsNext ? '4px' : '18px'} 18px`
            : `${sameAsPrev ? '4px' : '18px'} 18px 18px ${sameAsNext ? '4px' : '18px'}`;

          const hasReactions = msg.reactions.length > 0;
          const showStatusIcon = isMe && idx === lastOutgoingIdx && msg.status !== 'none';

          return (
            <div
              key={msg.id}
              onClick={() => onSelectMessage(msg.id)}
              className={`flex flex-col cursor-pointer rounded-xl transition ${
                !sameAsPrev && idx > 0 ? 'mt-2.5' : ''
              } ${hasReactions ? 'mb-3.5' : ''} ${
                isSelected ? 'ring-2 ring-indigo-500/80 ring-offset-2 ring-offset-transparent' : ''
              }`}
            >
              {!isMe && isGroup && !sameAsPrev && (
                <span className="text-[11px] ml-9 mb-0.5" style={{ color: muted }}>
                  {sender?.name}
                </span>
              )}

              {/* Reply preview */}
              {replyMsg && (
                <div className={`flex flex-col mb-[-6px] z-0 ${isMe ? 'items-end mr-5' : 'items-start ml-9'}`}>
                  <span className="text-[11px] mb-1 flex items-center gap-1" style={{ color: muted }}>
                    <span>↩</span>
                    <span>
                      {isMe
                        ? `You replied to ${replySender?.isMe ? 'yourself' : replySender?.name || 'them'}`
                        : `${sender?.name || 'User'} replied to ${replySender?.isMe ? 'you' : replySender?.name || 'them'}`}
                    </span>
                  </span>
                  <div
                    className="px-3 pt-1.5 pb-3 rounded-[16px] text-[13px] max-w-[75%] truncate opacity-80"
                    style={{
                      backgroundColor: isDark ? '#1E1E1E' : '#F3F4F6',
                      color: muted,
                    }}
                  >
                    {replyMsg.text || (replyMsg.image ? '📷 Photo' : '')}
                  </div>
                </div>
              )}

              <div className={`flex items-end gap-2 z-10 ${isMe ? 'justify-end' : 'justify-start'}`}>
                {!isMe && (
                  <div className="w-7 shrink-0 flex items-end">
                    {!sameAsNext && <Avatar participant={sender} size={28} />}
                  </div>
                )}

                <div className={`relative max-w-[72%] flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                  {msg.image && (
                    <img
                      src={msg.image}
                      alt="attachment"
                      className="max-w-[230px] max-h-[260px] object-cover rounded-[16px] mb-1 block"
                    />
                  )}

                  {msg.text &&
                    (emojiJumbo ? (
                      <div className="text-[36px] leading-tight py-0.5">{msg.text}</div>
                    ) : (
                      <div
                        className="px-3 py-[8px] leading-[1.33] whitespace-pre-wrap break-words"
                        style={{
                          borderRadius: bubbleRadius,
                          background: isMe ? themeStyle.outgoingBg : incomingBg,
                          color: isMe ? '#FFFFFF' : fg,
                        }}
                      >
                        {msg.text}
                      </div>
                    ))}

                  {/* Reactions */}
                  {hasReactions && (
                    <div
                      className={`absolute -bottom-3 ${
                        isMe ? 'right-1.5' : 'left-1.5'
                      } flex items-center gap-0.5 px-1.5 py-[2px] rounded-full text-[12px] shadow`}
                      style={{
                        backgroundColor: isDark ? '#242526' : '#FFFFFF',
                        border: `1px solid ${isDark ? '#3A3B3C' : '#E5E7EB'}`,
                      }}
                    >
                      {msg.reactions.map((r, rIdx) => (
                        <span key={rIdx} className="leading-none flex items-center gap-0.5">
                          <span>{r.emoji}</span>
                          {r.count > 1 && (
                            <span className="text-[11px]" style={{ color: muted }}>
                              {r.count}
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Messenger side check / mini avatar */}
                {isMe && (
                  <div className="w-4 shrink-0 flex items-end justify-center pb-0.5">
                    {showStatusIcon && msg.status === 'seen' && (
                      <Avatar participant={primaryOther} size={15} />
                    )}
                    {showStatusIcon && msg.status === 'delivered' && (
                      <div
                        className="w-3.5 h-3.5 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: themeStyle.accent }}
                      >
                        <svg width="9" height="9" viewBox="0 0 12 12" fill="none">
                          <path d="M2.5 6.3L4.8 8.6L9.5 3.6" stroke="#FFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                    )}
                    {showStatusIcon && msg.status === 'sent' && (
                      <div
                        className="w-3.5 h-3.5 rounded-full flex items-center justify-center"
                        style={{ border: `1.5px solid ${themeStyle.accent}` }}
                      >
                        <svg width="8" height="8" viewBox="0 0 12 12" fill="none">
                          <path d="M2.5 6.3L4.8 8.6L9.5 3.6" stroke={themeStyle.accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {isMe && msg.statusLabel && (
                <div
                  className={`text-right text-[11px] pr-6 ${
                    hasReactions ? 'mt-4' : 'mt-1'
                  }`}
                  style={{ color: muted }}
                >
                  {msg.statusLabel}
                </div>
              )}
            </div>
          );
        })}

        {/* Typing indicator */}
        {typingUser && (
          <div className="flex items-end gap-2 mt-2.5">
            <Avatar participant={typingUser} size={28} />
            <div
              className="px-3.5 py-2.5 rounded-[18px] flex items-center gap-1"
              style={{ backgroundColor: incomingBg }}
            >
              <span className="w-[7px] h-[7px] rounded-full bg-zinc-400 typing-dot-1" />
              <span className="w-[7px] h-[7px] rounded-full bg-zinc-400 typing-dot-2" />
              <span className="w-[7px] h-[7px] rounded-full bg-zinc-400 typing-dot-3" />
            </div>
          </div>
        )}
      </div>

      {/* Input Bar */}
      {project.device.showInputBar && (
        <div className="flex items-center gap-2.5 px-3 py-2 shrink-0">
          <div className="flex items-center gap-2.5 shrink-0" style={{ color: themeStyle.accent }}>
            {/* Plus circle */}
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 11h-4v4h-2v-4H7v-2h4V7h2v4h4v2z" />
            </svg>
            {/* Camera */}
            <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor">
              <path d="M9 2L7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z" />
            </svg>
            {/* Photo */}
            <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor">
              <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
            </svg>
            {/* Mic */}
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.49 6-3.31 6-6.72h-1.7z" />
            </svg>
          </div>

          <div
            className="flex-1 flex items-center justify-between px-3 py-1.5 rounded-full min-w-0"
            style={{ backgroundColor: isDark ? '#242526' : '#F0F2F5' }}
          >
            <span
              className="text-[14.5px] truncate"
              style={{ color: project.device.draftText ? fg : muted }}
            >
              {project.device.draftText || 'Aa'}
            </span>
            <svg width="19" height="19" viewBox="0 0 24 24" fill={themeStyle.accent} className="shrink-0">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-3.5 7a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm7 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm-3.5 8.5c-2.33 0-4.32-1.45-5.12-3.5h10.24c-.8 2.05-2.79 3.5-5.12 3.5z" />
            </svg>
          </div>

          {/* Thumbs up or Send */}
          <div className="shrink-0" style={{ color: themeStyle.accent }}>
            {project.device.draftText ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" />
              </svg>
            )}
          </div>
        </div>
      )}

      <HomeIndicator show={project.device.showHomeIndicator} isDark={isDark} bgColor={bg} />
    </div>
  );
};
