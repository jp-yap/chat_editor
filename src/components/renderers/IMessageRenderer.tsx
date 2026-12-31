import React from 'react';
import { ChatMessage, ChatProject, Participant } from '../../types';
import { getOtherParticipants, getPrimaryOther, isEmojiOnly } from '../../utils/helpers';
import { Avatar } from './Avatar';
import { HomeIndicator, StatusBar } from './DeviceChrome';

interface RendererProps {
  project: ChatProject;
  selectedMessageId: string | null;
  onSelectMessage: (id: string) => void;
}

export const IMessageRenderer: React.FC<RendererProps> = ({
  project,
  selectedMessageId,
  onSelectMessage,
}) => {
  const isDark = project.theme !== 'light';
  const isSms = project.platformSettings.imessageMode === 'sms';

  const bg = isDark ? '#000000' : '#FFFFFF';
  const headerBg = isDark ? '#1C1C1E' : '#F6F6F6';
  const headerBorder = isDark ? '#2C2C2E' : '#D9D9DC';
  const fg = isDark ? '#FFFFFF' : '#000000';
  const muted = isDark ? '#8E8E93' : '#8E8E93';
  const incomingBg = isDark ? '#262629' : '#E9E9EB';
  const outgoingBg = isSms ? '#34C759' : '#007AFF';
  const iosBlue = '#007AFF';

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
    (isGroup ? `${others.length + 1} People` : primaryOther?.name || 'Contact');

  const typingUser = project.device.typingParticipantId
    ? participantMap.get(project.device.typingParticipantId)
    : undefined;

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
      className="flex flex-col w-full font-ios select-none"
      style={{
        backgroundColor: bg,
        color: fg,
        fontSize: `${16 * project.canvas.fontScale}px`,
      }}
    >
      <StatusBar
        device={project.device}
        isDark={isDark}
        bgColor={project.device.showHeader ? headerBg : bg}
      />

      {/* iOS Messages Header */}
      {project.device.showHeader && (
        <div
          className="relative flex items-center justify-between px-3 pt-1 pb-2.5 shrink-0"
          style={{
            backgroundColor: headerBg,
            borderBottom: `0.5px solid ${headerBorder}`,
          }}
        >
          {/* Left back + unread badge */}
          <div className="flex items-center gap-0.5 min-w-[60px]" style={{ color: iosBlue }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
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
                className="text-[12px] font-medium px-1.5 py-[1px] rounded-full text-white leading-snug"
                style={{ backgroundColor: iosBlue }}
              >
                {project.device.unreadCount}
              </span>
            )}
          </div>

          {/* Center stacked Avatar + Name */}
          <div className="flex flex-col items-center">
            {isGroup ? (
              <div className="flex items-center -space-x-2 mb-1">
                {others.slice(0, 3).map((p) => (
                  <Avatar
                    key={p.id}
                    participant={p}
                    size={34}
                    className="ring-2"
                    presenceRingColor={headerBg}
                  />
                ))}
              </div>
            ) : (
              <div className="mb-1">
                <Avatar participant={primaryOther} size={42} />
              </div>
            )}
            <div className="flex items-center gap-0.5 text-[12.5px] font-medium leading-none">
              <span>{headerTitle}</span>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={muted} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </div>
            {project.device.headerSubtitle && (
              <span className="text-[10.5px] mt-0.5" style={{ color: muted }}>
                {project.device.headerSubtitle}
              </span>
            )}
          </div>

          {/* Right FaceTime Video Icon */}
          <div className="flex items-center justify-end min-w-[60px] pr-1.5" style={{ color: iosBlue }}>
            {!isSms && (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="6" width="14" height="12" rx="3" />
                <path d="M16 10l5-3v10l-5-3" />
              </svg>
            )}
          </div>
        </div>
      )}

      {/* Messages area */}
      <div className="flex-1 px-3.5 py-4 flex flex-col gap-[3px] min-h-[360px]">
        {project.messages.map((msg, idx) => {
          const isSelected = selectedMessageId === msg.id;

          if (msg.kind === 'timestamp') {
            return (
              <div
                key={msg.id}
                onClick={() => onSelectMessage(msg.id)}
                className={`text-center text-[11px] font-medium my-2.5 cursor-pointer rounded py-0.5 ${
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
                className={`text-center text-[11.5px] my-2 px-4 cursor-pointer rounded py-0.5 ${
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

          const showTail = !sameAsNext;
          const replyMsg = msg.replyToId ? messageMap.get(msg.replyToId) : undefined;
          const emojiJumbo = !msg.image && isEmojiOnly(msg.text);
          const hasReactions = msg.reactions.length > 0;

          const showReceipt =
            isMe &&
            msg.status !== 'none' &&
            (idx === lastOutgoingIdx || Boolean(msg.statusLabel));

          const receiptText =
            msg.statusLabel?.trim() ||
            (msg.status === 'seen'
              ? 'Read'
              : msg.status === 'delivered'
                ? 'Delivered'
                : msg.status === 'sent'
                  ? 'Sent as Text Message'
                  : '');

          return (
            <div
              key={msg.id}
              onClick={() => onSelectMessage(msg.id)}
              className={`flex flex-col cursor-pointer rounded-xl transition ${
                !sameAsPrev && idx > 0 ? 'mt-2.5' : ''
              } ${hasReactions ? 'mt-4' : ''} ${
                isSelected ? 'ring-2 ring-indigo-500/80 ring-offset-2 ring-offset-transparent' : ''
              }`}
            >
              {/* Group chat incoming sender name */}
              {!isMe && isGroup && !sameAsPrev && (
                <span className="text-[11px] ml-10 mb-0.5" style={{ color: muted }}>
                  {sender?.name}
                </span>
              )}

              {/* Inline reply preview */}
              {replyMsg && (
                <div className={`flex mb-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className="px-3 py-1.5 rounded-[16px] text-[13px] max-w-[70%] truncate opacity-65"
                    style={{
                      backgroundColor: incomingBg,
                      color: fg,
                    }}
                  >
                    {replyMsg.text || '📷 Photo'}
                  </div>
                </div>
              )}

              <div className={`flex items-end gap-1.5 ${isMe ? 'justify-end' : 'justify-start'}`}>
                {!isMe && isGroup && (
                  <div className="w-7 shrink-0 flex items-end">
                    {showTail && <Avatar participant={sender} size={26} />}
                  </div>
                )}

                <div className={`relative max-w-[76%] flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                  {msg.image && (
                    <img
                      src={msg.image}
                      alt="attachment"
                      className="max-w-[230px] max-h-[260px] object-cover rounded-[18px] mb-1 block"
                    />
                  )}

                  {msg.text &&
                    (emojiJumbo ? (
                      <div className="text-[42px] leading-tight py-0.5">{msg.text}</div>
                    ) : (
                      <div className="relative">
                        <div
                          className="relative z-10 px-3.5 py-[8px] rounded-[19px] leading-[1.3] whitespace-pre-wrap break-words"
                          style={{
                            backgroundColor: isMe ? outgoingBg : incomingBg,
                            color: isMe ? '#FFFFFF' : fg,
                          }}
                        >
                          {msg.text}
                        </div>

                        {/* Authentic iOS SVG Bubble Tail */}
                        {showTail &&
                          (isMe ? (
                            <svg
                              width="14"
                              height="18"
                              viewBox="0 0 14 18"
                              className="absolute -right-[5px] bottom-0 z-0"
                              fill={outgoingBg}
                            >
                              <path d="M0 18C5.5 18 10.5 15.8 13.5 17.5C11.2 14.5 10.5 10.5 10.5 6V0H0V18Z" />
                            </svg>
                          ) : (
                            <svg
                              width="14"
                              height="18"
                              viewBox="0 0 14 18"
                              className="absolute -left-[5px] bottom-0 z-0"
                              fill={incomingBg}
                            >
                              <path d="M14 18C8.5 18 3.5 15.8 0.5 17.5C2.8 14.5 3.5 10.5 3.5 6V0H14V18Z" />
                            </svg>
                          ))}
                      </div>
                    ))}

                  {/* Authentic iOS Tapback Badge */}
                  {hasReactions && (
                    <div
                      className={`absolute -top-4 z-20 ${
                        isMe ? '-left-3' : '-right-3'
                      } flex items-center gap-0.5 px-2 py-[3px] rounded-full text-[13px] font-bold shadow-sm`}
                      style={{
                        backgroundColor: isMe ? (isDark ? '#3A3A3C' : '#E5E5EA') : iosBlue,
                        color: isMe ? fg : '#FFFFFF',
                        border: `2px solid ${bg}`,
                      }}
                    >
                      {msg.reactions.map((r, rIdx) => (
                        <span key={rIdx} className="leading-none">
                          {r.emoji}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Delivered / Read receipt */}
              {showReceipt && receiptText && (
                <div
                  className="text-right text-[11px] font-medium mt-1 pr-1"
                  style={{ color: muted }}
                >
                  {receiptText}
                </div>
              )}
            </div>
          );
        })}

        {/* iOS Typing Bubble */}
        {typingUser && (
          <div className="flex items-end gap-1.5 mt-2.5">
            {isGroup && <Avatar participant={typingUser} size={26} />}
            <div className="relative">
              <div
                className="relative z-10 px-4 py-3 rounded-[19px] flex items-center gap-1.5"
                style={{ backgroundColor: incomingBg }}
              >
                <span className="w-[7px] h-[7px] rounded-full bg-zinc-400 typing-dot-1" />
                <span className="w-[7px] h-[7px] rounded-full bg-zinc-400 typing-dot-2" />
                <span className="w-[7px] h-[7px] rounded-full bg-zinc-400 typing-dot-3" />
              </div>
              <svg
                width="14"
                height="18"
                viewBox="0 0 14 18"
                className="absolute -left-[5px] bottom-0 z-0"
                fill={incomingBg}
              >
                <path d="M14 18C8.5 18 3.5 15.8 0.5 17.5C2.8 14.5 3.5 10.5 3.5 6V0H14V18Z" />
              </svg>
            </div>
          </div>
        )}
      </div>

      {/* iOS Input Bar */}
      {project.device.showInputBar && (
        <div className="flex items-center gap-2.5 px-3 py-2 shrink-0">
          {/* + circle button */}
          <div
            className="w-[30px] h-[30px] rounded-full flex items-center justify-center shrink-0"
            style={{ backgroundColor: isDark ? '#2C2C2E' : '#E9E9EB', color: muted }}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </div>

          {/* Rounded pill input */}
          <div
            className="flex-1 flex items-center justify-between pl-3.5 pr-1.5 py-[5px] rounded-full min-w-0"
            style={{
              border: `1px solid ${isDark ? '#3A3A3C' : '#C7C7CC'}`,
              backgroundColor: isDark ? '#1C1C1E' : '#FFFFFF',
            }}
          >
            <span
              className="text-[15px] truncate"
              style={{ color: project.device.draftText ? fg : muted }}
            >
              {project.device.draftText || (isSms ? 'Text Message' : 'iMessage')}
            </span>

            {project.device.draftText ? (
              <div
                className="w-[26px] h-[26px] rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: outgoingBg }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="19" x2="12" y2="5" />
                  <polyline points="5 12 12 5 19 12" />
                </svg>
              </div>
            ) : (
              <div className="w-[26px] h-[26px] flex items-center justify-center shrink-0" style={{ color: muted }}>
                {/* Audio waveform icon */}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <line x1="4" y1="10" x2="4" y2="14" />
                  <line x1="8" y1="6" x2="8" y2="18" />
                  <line x1="12" y1="3" x2="12" y2="21" />
                  <line x1="16" y1="7" x2="16" y2="17" />
                  <line x1="20" y1="10" x2="20" y2="14" />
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
