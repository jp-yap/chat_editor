import React from 'react';
import { ChatMessage, ChatProject, InstagramTheme, Participant } from '../../types';
import { getOtherParticipants, getPrimaryOther, isEmojiOnly } from '../../utils/helpers';
import { Avatar } from './Avatar';
import { HomeIndicator, StatusBar } from './DeviceChrome';

interface RendererProps {
  project: ChatProject;
  selectedMessageId: string | null;
  onSelectMessage: (id: string) => void;
}

const IG_THEMES: Record<InstagramTheme, { outgoingBg: string; accent: string; text: string }> = {
  gradient: {
    outgoingBg: 'linear-gradient(180deg, #8B3DFF 0%, #5B51D8 48%, #3797F0 100%)',
    accent: '#3797F0',
    text: '#FFFFFF',
  },
  classic: {
    outgoingBg: '#3797F0',
    accent: '#3797F0',
    text: '#FFFFFF',
  },
  berry: {
    outgoingBg: 'linear-gradient(135deg, #FF2E93 0%, #A633FF 100%)',
    accent: '#FF2E93',
    text: '#FFFFFF',
  },
  ocean: {
    outgoingBg: 'linear-gradient(135deg, #00B4DB 0%, #0066FF 100%)',
    accent: '#0088FF',
    text: '#FFFFFF',
  },
  monochrome: {
    outgoingBg: '#3A3B3C',
    accent: '#8E8E93',
    text: '#FFFFFF',
  },
};

export const InstagramRenderer: React.FC<RendererProps> = ({
  project,
  selectedMessageId,
  onSelectMessage,
}) => {
  const isDark = project.theme !== 'light';
  const bg = isDark ? '#000000' : '#FFFFFF';
  const fg = isDark ? '#F5F5F5' : '#000000';
  const muted = isDark ? '#A8A8A8' : '#737373';
  const border = isDark ? '#262626' : '#EFEFEF';
  const incomingBg = isDark ? '#262626' : '#EFEFEF';
  const themeStyle = IG_THEMES[project.platformSettings.instagramTheme] ?? IG_THEMES.gradient;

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
    (isGroup ? others.map((p) => p.name).join(', ') : primaryOther?.name || 'Instagram User');
  const headerSubtitle =
    project.device.headerSubtitle.trim() ||
    (isGroup ? `${project.participants.length} members` : primaryOther?.handle ? `@${primaryOther.handle}` : '');

  const typingUser = project.device.typingParticipantId
    ? participantMap.get(project.device.typingParticipantId)
    : undefined;

  // Find last outgoing message index to display receipt cleanly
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
      className="flex flex-col w-full font-instagram select-none"
      style={{
        backgroundColor: bg,
        color: fg,
        fontSize: `${15 * project.canvas.fontScale}px`,
      }}
    >
      <StatusBar device={project.device} isDark={isDark} bgColor={bg} />

      {/* Header */}
      {project.device.showHeader && (
        <div
          className="flex items-center justify-between px-3.5 py-2.5 shrink-0"
          style={{ borderBottom: `0.5px solid ${border}` }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex items-center gap-1 shrink-0">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  d="M15 19L8 12L15 5"
                  stroke={fg}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {project.device.unreadCount && (
                <span className="text-[12px] font-semibold px-1.5 py-0.5 rounded-full bg-[#FF3040] text-white leading-none">
                  {project.device.unreadCount}
                </span>
              )}
            </div>

            <Avatar
              participant={primaryOther}
              size={34}
              showPresence={primaryOther?.status === 'online'}
              presenceRingColor={bg}
            />

            <div className="min-w-0 leading-tight">
              <div className="flex items-center gap-1">
                <span className="font-semibold text-[15px] truncate">{headerTitle}</span>
                {primaryOther?.badge === 'verified' && !isGroup && (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="#3797F0" className="shrink-0">
                    <path d="M12 2L14.8 4.1L18.3 3.9L19.4 7.2L22.3 9.2L21.3 12.6L22.3 16L19.4 18L18.3 21.3L14.8 21.1L12 23.2L9.2 21.1L5.7 21.3L4.6 18L1.7 16L2.7 12.6L1.7 9.2L4.6 7.2L5.7 3.9L9.2 4.1L12 2Z" />
                    <path
                      d="M9.5 12.5L11.2 14.2L15 10.4"
                      stroke="#FFFFFF"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    />
                  </svg>
                )}
              </div>
              {headerSubtitle && (
                <div className="text-[12px] truncate" style={{ color: muted }}>
                  {headerSubtitle}
                </div>
              )}
            </div>
          </div>

          {/* Right action icons: Phone, Video */}
          <div className="flex items-center gap-4 shrink-0 pr-1">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={fg} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={fg} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="23 7 16 12 23 17 23 7" />
              <rect x="1" y="5" width="15" height="14" rx="3" ry="3" />
            </svg>
          </div>
        </div>
      )}

      {/* Messages area */}
      <div className="flex-1 px-3.5 py-4 flex flex-col gap-[2px] min-h-[360px]">
        {project.messages.map((msg, idx) => {
          const isSelected = selectedMessageId === msg.id;

          if (msg.kind === 'timestamp') {
            return (
              <div
                key={msg.id}
                onClick={() => onSelectMessage(msg.id)}
                className={`text-center text-[11px] font-medium tracking-[0.02em] my-3 cursor-pointer rounded py-0.5 transition ${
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

          // Instagram bubble corner radii
          const radius = isMe
            ? `${sameAsPrev ? '6px' : '22px'} ${sameAsPrev ? '6px' : '22px'} ${sameAsNext ? '6px' : '22px'} 22px`
            : `${sameAsPrev ? '6px' : '22px'} 22px 22px ${sameAsNext ? '6px' : '22px'}`;
          // Wait: let's make inner side tight cleanly!
          const igRadius = isMe
            ? `22px ${sameAsPrev ? '5px' : '22px'} ${sameAsNext ? '5px' : '22px'} 22px`
            : `${sameAsPrev ? '5px' : '22px'} 22px 22px ${sameAsNext ? '5px' : '22px'}`;
          void radius;

          const hasReactions = msg.reactions.length > 0;
          const showReceipt =
            isMe &&
            (msg.status !== 'none' && (idx === lastOutgoingIdx || Boolean(msg.statusLabel)));

          const receiptText =
            msg.statusLabel?.trim() ||
            (msg.status === 'seen'
              ? 'Seen'
              : msg.status === 'delivered'
                ? 'Delivered'
                : msg.status === 'sent'
                  ? 'Sent'
                  : '');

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
              {/* Group chat sender name */}
              {!isMe && isGroup && !sameAsPrev && (
                <span className="text-[11px] ml-10 mb-1" style={{ color: muted }}>
                  {sender?.name}
                </span>
              )}

              {/* Reply quote */}
              {replyMsg && (
                <div
                  className={`flex flex-col mb-1 ${
                    isMe ? 'items-end mr-1' : 'items-start ml-9'
                  }`}
                >
                  <span className="text-[11px] mb-1" style={{ color: muted }}>
                    {isMe
                      ? replySender?.isMe
                        ? 'You replied to yourself'
                        : `You replied to ${replySender?.name || 'them'}`
                      : replySender?.isMe
                        ? `${sender?.name || 'User'} replied to you`
                        : `${sender?.name || 'User'} replied to ${replySender?.name || 'them'}`}
                  </span>
                  <div
                    className={`flex items-stretch gap-2 max-w-[75%] ${
                      isMe ? 'flex-row-reverse' : 'flex-row'
                    }`}
                  >
                    <div
                      className="w-[3px] rounded-full shrink-0"
                      style={{ backgroundColor: isDark ? '#363636' : '#DBDBDB' }}
                    />
                    <div
                      className="px-3 py-1.5 rounded-[18px] text-[13px] truncate opacity-75"
                      style={{
                        backgroundColor: isDark ? '#1C1C1C' : '#F4F4F4',
                        color: muted,
                      }}
                    >
                      {replyMsg.text || (replyMsg.image ? '📷 Photo' : '')}
                    </div>
                  </div>
                </div>
              )}

              {/* Main row */}
              <div className={`flex items-end gap-2 ${isMe ? 'justify-end' : 'justify-start'}`}>
                {!isMe && (
                  <div className="w-7 shrink-0 flex items-end">
                    {!sameAsNext && <Avatar participant={sender} size={28} />}
                  </div>
                )}

                <div className={`relative max-w-[74%] flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                  {msg.image && (
                    <img
                      src={msg.image}
                      alt="attachment"
                      className="max-w-[230px] max-h-[260px] object-cover rounded-[18px] mb-1 block"
                    />
                  )}

                  {msg.text &&
                    (emojiJumbo ? (
                      <div className="text-[38px] leading-tight py-0.5">{msg.text}</div>
                    ) : (
                      <div
                        className="px-3.5 py-[9px] leading-[1.32] whitespace-pre-wrap break-words"
                        style={{
                          borderRadius: igRadius,
                          background: isMe ? themeStyle.outgoingBg : incomingBg,
                          color: isMe ? themeStyle.text : fg,
                        }}
                      >
                        {msg.text}
                      </div>
                    ))}

                  {/* Reactions pill */}
                  {hasReactions && (
                    <div
                      className={`absolute -bottom-3.5 ${
                        isMe ? 'right-2' : 'left-2'
                      } flex items-center gap-0.5 px-1.5 py-[2px] rounded-full text-[13px] shadow-sm`}
                      style={{
                        backgroundColor: isDark ? '#262626' : '#FFFFFF',
                        border: `1.5px solid ${bg}`,
                      }}
                    >
                      {msg.reactions.map((r, rIdx) => (
                        <span key={rIdx} className="leading-none flex items-center gap-0.5">
                          <span>{r.emoji}</span>
                          {r.count > 1 && (
                            <span className="text-[11px] font-medium" style={{ color: muted }}>
                              {r.count}
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Read receipt */}
              {showReceipt && receiptText && (
                <div
                  className={`text-right text-[11px] font-medium pr-1 ${
                    hasReactions ? 'mt-4' : 'mt-1'
                  }`}
                  style={{ color: muted }}
                >
                  {receiptText}
                </div>
              )}
            </div>
          );
        })}

        {/* Typing Indicator */}
        {typingUser && (
          <div className="flex items-end gap-2 mt-2.5">
            <Avatar participant={typingUser} size={28} />
            <div
              className="px-4 py-3 rounded-[22px] flex items-center gap-1"
              style={{ backgroundColor: incomingBg }}
            >
              <span className="w-[7px] h-[7px] rounded-full bg-zinc-400 typing-dot-1" />
              <span className="w-[7px] h-[7px] rounded-full bg-zinc-400 typing-dot-2" />
              <span className="w-[7px] h-[7px] rounded-full bg-zinc-400 typing-dot-3" />
            </div>
          </div>
        )}
      </div>

      {/* Input bar */}
      {project.device.showInputBar && (
        <div className="px-3 py-2 shrink-0">
          <div
            className="flex items-center gap-2.5 px-1.5 py-1.5 rounded-full"
            style={{
              backgroundColor: isDark ? '#262626' : '#EFEFEF',
            }}
          >
            {/* Camera circle */}
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
              style={{ background: themeStyle.accent }}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </div>

            <div
              className="flex-1 text-[14.5px] truncate"
              style={{ color: project.device.draftText ? fg : muted }}
            >
              {project.device.draftText || 'Message...'}
            </div>

            {project.device.draftText ? (
              <span
                className="text-[14px] font-semibold pr-3"
                style={{ color: themeStyle.accent }}
              >
                Send
              </span>
            ) : (
              <div className="flex items-center gap-3 pr-2.5" style={{ color: fg }}>
                {/* Mic */}
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" y1="19" x2="12" y2="23" />
                </svg>
                {/* Gallery */}
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="3" ry="3" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
                {/* Sticker */}
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M8 14s1.5 2 4 2 4-2 4-2" />
                  <line x1="9" y1="9" x2="9.01" y2="9" strokeWidth="2.5" />
                  <line x1="15" y1="9" x2="15.01" y2="9" strokeWidth="2.5" />
                </svg>
              </div>
            )}
          </div>
        </div>
      )}

      <HomeIndicator show={project.device.showHomeIndicator} isDark={isDark} bgColor={bg} />
    </div>
  );
};
