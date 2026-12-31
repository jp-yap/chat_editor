import React from 'react';
import { ChatMessage, ChatProject, Participant } from '../../types';
import { getPrimaryOther } from '../../utils/helpers';
import { Avatar } from './Avatar';
import { HomeIndicator, StatusBar } from './DeviceChrome';

interface RendererProps {
  project: ChatProject;
  selectedMessageId: string | null;
  onSelectMessage: (id: string) => void;
}

/**
 * Renders lightweight Discord markdown: **bold**, *italic*, __underline__, ~~strike~~,
 * `code`, ||spoiler||, @mentions, and #channels.
 */
function renderDiscordMarkdown(text: string, isLight: boolean): React.ReactNode[] {
  const tokenRegex =
    /(\*\*[^*]+\*\*|__[^_]+__|~~[^~]+~~|\|\|[^|]+\|\||`[^`]+`|\*[^*]+\*|@[\w.-]+|#[\w-]+)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('__') && part.endsWith('__')) {
      return (
        <span key={idx} className="underline">
          {part.slice(2, -2)}
        </span>
      );
    }
    if (part.startsWith('~~') && part.endsWith('~~')) {
      return (
        <span key={idx} className="line-through">
          {part.slice(2, -2)}
        </span>
      );
    }
    if (part.startsWith('||') && part.endsWith('||')) {
      return (
        <span
          key={idx}
          className="px-1 rounded-[3px] select-none"
          style={{
            backgroundColor: isLight ? '#C4C9CE' : '#1E1F22',
            color: isLight ? '#C4C9CE' : '#1E1F22',
          }}
        >
          {part.slice(2, -2)}
        </span>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="font-discord-mono text-[0.86em] px-1.5 py-[1px] rounded-[4px]"
          style={{
            backgroundColor: isLight ? '#F2F3F5' : '#2B2D31',
            border: isLight ? '1px solid #E3E5E8' : '1px solid rgba(255,255,255,0.06)',
          }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('@') || part.startsWith('#')) {
      return (
        <span
          key={idx}
          className="px-1 rounded-[3px] font-medium"
          style={{
            backgroundColor: isLight ? 'rgba(88, 101, 242, 0.15)' : 'rgba(88, 101, 242, 0.3)',
            color: isLight ? '#5865F2' : '#C9CDFB',
          }}
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const DiscordRenderer: React.FC<RendererProps> = ({
  project,
  selectedMessageId,
  onSelectMessage,
}) => {
  const isLight = project.theme === 'light';
  const isOnyx = project.theme === 'onyx';

  const bg = isLight ? '#FFFFFF' : isOnyx ? '#0E0F12' : '#313338';
  const headerBorder = isLight ? '#E3E5E8' : isOnyx ? '#1E1F24' : '#26282C';
  const fg = isLight ? '#313338' : '#DBDEE1';
  const headingFg = isLight ? '#060607' : '#F2F3F5';
  const muted = isLight ? '#5C5E66' : '#949BA4';
  const dividerLine = isLight ? '#E3E5E8' : '#3F4147';
  const inputBg = isLight ? '#EBEDEF' : isOnyx ? '#1A1B1E' : '#383A40';
  const reactionBg = isLight ? '#F2F3F5' : isOnyx ? '#1A1B1E' : '#2B2D31';

  const participantMap = new Map<string, Participant>(
    project.participants.map((p) => [p.id, p]),
  );
  const messageMap = new Map<string, ChatMessage>(
    project.messages.map((m) => [m.id, m]),
  );

  const isDm = project.platformSettings.discordView === 'dm';
  const primaryOther = getPrimaryOther(project.participants);
  const channelName =
    project.device.headerTitle.trim() ||
    (isDm
      ? primaryOther?.name || 'direct-message'
      : project.platformSettings.discordChannelName || 'general');
  const channelTopic =
    project.device.headerSubtitle.trim() || project.platformSettings.discordChannelTopic;

  const typingUser = project.device.typingParticipantId
    ? participantMap.get(project.device.typingParticipantId)
    : undefined;

  return (
    <div
      className="flex flex-col w-full font-discord select-none"
      style={{
        backgroundColor: bg,
        color: fg,
        fontSize: `${15.5 * project.canvas.fontScale}px`,
      }}
    >
      <StatusBar device={project.device} isDark={!isLight} bgColor={bg} />

      {/* Discord Channel / DM Header */}
      {project.device.showHeader && (
        <div
          className="flex items-center justify-between px-4 py-3 shrink-0"
          style={{ borderBottom: `1px solid ${headerBorder}` }}
        >
          <div className="flex items-center gap-2 min-w-0">
            {isDm ? (
              <Avatar
                participant={primaryOther}
                size={24}
                showPresence
                presenceRingColor={bg}
              />
            ) : (
              <span className="text-[20px] font-medium leading-none" style={{ color: muted }}>
                #
              </span>
            )}
            <span className="font-semibold text-[15.5px] truncate" style={{ color: headingFg }}>
              {channelName}
            </span>
            {!isDm && channelTopic && (
              <>
                <span className="h-4 w-[1px] mx-1 shrink-0" style={{ backgroundColor: dividerLine }} />
                <span className="text-[13px] truncate" style={{ color: muted }}>
                  {channelTopic}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-3.5 shrink-0" style={{ color: muted }}>
            {/* Bell / Pin / Members */}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
            </svg>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 px-4 py-4 flex flex-col min-h-[360px]">
        {project.messages.map((msg, idx) => {
          const isSelected = selectedMessageId === msg.id;

          if (msg.kind === 'timestamp') {
            return (
              <div
                key={msg.id}
                onClick={() => onSelectMessage(msg.id)}
                className={`flex items-center gap-2 my-3.5 cursor-pointer rounded ${
                  isSelected ? 'ring-2 ring-indigo-500/80' : ''
                }`}
              >
                <div className="flex-1 h-[1px]" style={{ backgroundColor: dividerLine }} />
                <span className="text-[11.5px] font-semibold shrink-0" style={{ color: muted }}>
                  {msg.text}
                </span>
                <div className="flex-1 h-[1px]" style={{ backgroundColor: dividerLine }} />
              </div>
            );
          }

          if (msg.kind === 'system') {
            return (
              <div
                key={msg.id}
                onClick={() => onSelectMessage(msg.id)}
                className={`flex items-center gap-2.5 text-[13.5px] my-2 pl-2 cursor-pointer rounded ${
                  isSelected ? 'ring-2 ring-indigo-500/80' : ''
                }`}
                style={{ color: muted }}
              >
                <span className="text-[#23A55A] font-bold">→</span>
                <span>{msg.text}</span>
              </div>
            );
          }

          const sender = participantMap.get(msg.senderId);
          const prev = idx > 0 ? project.messages[idx - 1] : undefined;
          const replyMsg = msg.replyToId ? messageMap.get(msg.replyToId) : undefined;
          const replySender = replyMsg ? participantMap.get(replyMsg.senderId) : undefined;

          const isGrouped =
            !msg.forceBreakGroup &&
            !replyMsg &&
            prev?.kind === 'message' &&
            prev.senderId === msg.senderId;

          const rawRoleColor = sender?.roleColor || '#FFFFFF';
          const displayNameColor =
            isLight && rawRoleColor.toLowerCase() === '#ffffff' ? '#060607' : rawRoleColor;

          return (
            <div
              key={msg.id}
              onClick={() => onSelectMessage(msg.id)}
              className={`relative flex flex-col cursor-pointer rounded-md px-1 -mx-1 py-[2px] transition ${
                !isGrouped && idx > 0 ? 'mt-3.5' : ''
              } ${isSelected ? 'ring-2 ring-indigo-500/80 bg-indigo-500/10' : ''}`}
            >
              {/* Curved Reply Spine */}
              {replyMsg && (
                <div className="flex items-center gap-1.5 mb-1 pl-4 text-[12.5px]">
                  <svg
                    width="34"
                    height="14"
                    viewBox="0 0 34 14"
                    fill="none"
                    className="shrink-0 mt-1.5"
                  >
                    <path
                      d="M2 14V6C2 3.2 4.2 1 7 1H32"
                      stroke={isLight ? '#80848E' : '#4E5058'}
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                  <Avatar participant={replySender} size={16} />
                  <span
                    className="font-medium shrink-0"
                    style={{
                      color:
                        isLight && replySender?.roleColor?.toLowerCase() === '#ffffff'
                          ? '#060607'
                          : replySender?.roleColor || headingFg,
                    }}
                  >
                    @{replySender?.name || 'user'}
                  </span>
                  <span className="truncate opacity-80" style={{ color: muted }}>
                    {replyMsg.text || '📷 Attachment'}
                  </span>
                </div>
              )}

              {/* Message row */}
              <div className="flex items-start gap-3.5">
                {isGrouped ? (
                  <div className="w-10 shrink-0" />
                ) : (
                  <div className="pt-0.5 shrink-0">
                    <Avatar participant={sender} size={40} />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  {!isGrouped && (
                    <div className="flex items-baseline gap-2 leading-tight mb-0.5">
                      <span
                        className="font-medium text-[15.5px]"
                        style={{ color: displayNameColor }}
                      >
                        {sender?.name || 'User'}
                      </span>

                      {(sender?.badge === 'bot' || sender?.badge === 'app') && (
                        <span className="inline-flex items-center gap-0.5 bg-[#5865F2] text-white text-[10px] font-semibold uppercase px-1.5 py-[1px] rounded-[4px] leading-tight tracking-wide">
                          <svg width="10" height="10" viewBox="0 0 16 16" fill="none">
                            <path
                              d="M3.5 8.5L6.5 11.5L12.5 5"
                              stroke="#FFFFFF"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                          {sender.badge === 'bot' ? 'BOT' : 'APP'}
                        </span>
                      )}

                      {msg.timestamp && (
                        <span className="text-[11.5px] font-normal" style={{ color: muted }}>
                          {msg.timestamp}
                        </span>
                      )}
                    </div>
                  )}

                  {msg.text && (
                    <div className="leading-[1.375] whitespace-pre-wrap break-words">
                      {renderDiscordMarkdown(msg.text, isLight)}
                      {msg.edited && (
                        <span className="text-[10.5px] ml-1.5" style={{ color: muted }}>
                          (edited)
                        </span>
                      )}
                    </div>
                  )}

                  {msg.image && (
                    <img
                      src={msg.image}
                      alt="attachment"
                      className="max-w-[300px] max-h-[260px] object-cover rounded-[8px] mt-1.5 block"
                    />
                  )}

                  {/* Discord Reaction Pills */}
                  {msg.reactions.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                      {msg.reactions.map((r, rIdx) => (
                        <div
                          key={rIdx}
                          className="inline-flex items-center gap-1.5 px-2 py-[2px] rounded-[8px] text-[13px] font-medium"
                          style={{
                            backgroundColor: r.me
                              ? isLight
                                ? 'rgba(88, 101, 242, 0.14)'
                                : 'rgba(88, 101, 242, 0.24)'
                              : reactionBg,
                            border: r.me
                              ? '1px solid #5865F2'
                              : `1px solid ${isLight ? '#E3E5E8' : 'transparent'}`,
                            color: r.me ? (isLight ? '#5865F2' : '#DEE0FC') : muted,
                          }}
                        >
                          <span className="text-[14px] leading-none">{r.emoji}</span>
                          <span className="text-[12.5px] tabular-nums">{r.count}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Typing bar */}
      {typingUser && (
        <div className="flex items-center gap-2 px-4 pb-1.5 text-[12px]" style={{ color: muted }}>
          <span className="inline-flex items-center gap-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-current typing-dot-1" />
            <span className="w-1.5 h-1.5 rounded-full bg-current typing-dot-2" />
            <span className="w-1.5 h-1.5 rounded-full bg-current typing-dot-3" />
          </span>
          <span>
            <strong className="font-semibold" style={{ color: headingFg }}>
              {typingUser.name}
            </strong>{' '}
            is typing...
          </span>
        </div>
      )}

      {/* Discord Composer Input Bar */}
      {project.device.showInputBar && (
        <div className="px-4 pb-3.5 pt-1 shrink-0">
          <div
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-[8px]"
            style={{ backgroundColor: inputBg }}
          >
            {/* Plus circle */}
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: muted, color: inputBg }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </div>

            <div
              className="flex-1 text-[14.5px] truncate"
              style={{ color: project.device.draftText ? fg : muted }}
            >
              {project.device.draftText ||
                (isDm ? `Message @${channelName}` : `Message #${channelName}`)}
            </div>

            <div className="flex items-center gap-2.5 shrink-0" style={{ color: muted }}>
              <span className="text-[11px] font-bold border border-current rounded px-1 leading-tight">
                GIF
              </span>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-3.5 7a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm7 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm-3.5 8.5c-2.33 0-4.32-1.45-5.12-3.5h10.24c-.8 2.05-2.79 3.5-5.12 3.5z" />
              </svg>
            </div>
          </div>
        </div>
      )}

      <HomeIndicator show={project.device.showHomeIndicator} isDark={!isLight} bgColor={bg} />
    </div>
  );
};
