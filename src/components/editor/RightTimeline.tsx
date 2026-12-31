import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Clock,
  Copy,
  Image as ImageIcon,
  MessageSquarePlus,
  Reply,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import {
  ChatMessage,
  ChatProject,
  MessageKind,
  MessageStatus,
  Participant,
} from '../../types';
import { QUICK_REACTIONS, readFileAsDataURL, uid } from '../../utils/helpers';
import { Avatar } from '../renderers/Avatar';

interface RightTimelineProps {
  project: ChatProject;
  selectedMessageId: string | null;
  onSelectMessage: (id: string | null) => void;
  onUpdateProject: (updater: (prev: ChatProject) => ChatProject) => void;
}

const IOS_TAPBACKS = ['❤️', '👍', '👎', 'HAHA', '!!', '?'];

export const RightTimeline: React.FC<RightTimelineProps> = ({
  project,
  selectedMessageId,
  onSelectMessage,
  onUpdateProject,
}) => {
  const [composerKind, setComposerKind] = useState<MessageKind>('message');
  const [composerSenderId, setComposerSenderId] = useState<string>(
    project.participants.find((p) => p.isMe)?.id ?? project.participants[0]?.id ?? '',
  );
  const [composerText, setComposerText] = useState('');
  const [composerTimestamp, setComposerTimestamp] = useState('Today at 9:45 PM');
  const [composerImage, setComposerImage] = useState<string>('');
  const [composerReplyToId, setComposerReplyToId] = useState<string>('');
  const [customEmoji, setCustomEmoji] = useState('');

  const composerImgRef = useRef<HTMLInputElement>(null);
  const editImgRef = useRef<HTMLInputElement>(null);

  const participantMap = new Map<string, Participant>(
    project.participants.map((p) => [p.id, p]),
  );

  // Ensure composerSenderId stays valid if participants change
  const activeSenderId = participantMap.has(composerSenderId)
    ? composerSenderId
    : project.participants[0]?.id ?? '';

  const selectedMsg = project.messages.find((m) => m.id === selectedMessageId) ?? null;

  const updateMessage = (id: string, patch: Partial<ChatMessage>) => {
    onUpdateProject((prev) => ({
      ...prev,
      messages: prev.messages.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  };

  const handleAddMessage = () => {
    const trimmed = composerText.trim();
    if (!trimmed && !composerImage) return;

    const newMsg: ChatMessage = {
      id: uid('m'),
      kind: composerKind,
      senderId: activeSenderId,
      text: trimmed,
      timestamp: composerTimestamp.trim() || '9:45 PM',
      image: composerKind === 'message' && composerImage ? composerImage : undefined,
      replyToId: composerKind === 'message' && composerReplyToId ? composerReplyToId : undefined,
      reactions: [],
      status: participantMap.get(activeSenderId)?.isMe ? 'seen' : 'none',
    };

    onUpdateProject((prev) => ({
      ...prev,
      messages: [...prev.messages, newMsg],
    }));

    setComposerText('');
    setComposerImage('');
    setComposerReplyToId('');
    onSelectMessage(newMsg.id);
  };

  const moveMessage = (id: string, dir: -1 | 1) => {
    onUpdateProject((prev) => {
      const idx = prev.messages.findIndex((m) => m.id === id);
      if (idx === -1) return prev;
      const target = idx + dir;
      if (target < 0 || target >= prev.messages.length) return prev;
      const copy = [...prev.messages];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return { ...prev, messages: copy };
    });
  };

  const duplicateMessage = (msg: ChatMessage) => {
    const clone: ChatMessage = { ...msg, id: uid('m'), reactions: [...msg.reactions] };
    onUpdateProject((prev) => {
      const idx = prev.messages.findIndex((m) => m.id === msg.id);
      const copy = [...prev.messages];
      copy.splice(idx + 1, 0, clone);
      return { ...prev, messages: copy };
    });
    onSelectMessage(clone.id);
  };

  const deleteMessage = (id: string) => {
    onUpdateProject((prev) => ({
      ...prev,
      messages: prev.messages
        .filter((m) => m.id !== id)
        .map((m) => (m.replyToId === id ? { ...m, replyToId: undefined } : m)),
    }));
    if (selectedMessageId === id) onSelectMessage(null);
  };

  const toggleReaction = (msg: ChatMessage, emoji: string) => {
    const exists = msg.reactions.find((r) => r.emoji === emoji);
    if (exists) {
      updateMessage(msg.id, {
        reactions: msg.reactions.filter((r) => r.emoji !== emoji),
      });
    } else {
      updateMessage(msg.id, {
        reactions: [...msg.reactions, { emoji, count: 1, me: true }],
      });
    }
  };

  const reactionChoices =
    project.platform === 'imessage' ? IOS_TAPBACKS : QUICK_REACTIONS;

  return (
    <aside className="w-[350px] border-l border-white/10 bg-[#111318] flex flex-col shrink-0 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between bg-black/20 shrink-0">
        <div className="flex items-center gap-2">
          <MessageSquarePlus className="w-4 h-4 text-indigo-400" />
          <span className="text-[13px] font-semibold text-white">
            Messages ({project.messages.length})
          </span>
        </div>
        {project.messages.length > 0 && (
          <button
            onClick={() => {
              onUpdateProject((prev) => ({ ...prev, messages: [] }));
              onSelectMessage(null);
            }}
            className="text-[11px] text-zinc-400 hover:text-red-400 transition"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Selected Message Inspector OR Timeline */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {selectedMsg && (
          <div className="rounded-xl bg-indigo-500/[0.08] border border-indigo-400/35 p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-wider font-semibold text-indigo-300">
                Editing Selected Item
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => moveMessage(selectedMsg.id, -1)}
                  className="p-1 rounded hover:bg-white/10 text-zinc-300"
                  title="Move up"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => moveMessage(selectedMsg.id, 1)}
                  className="p-1 rounded hover:bg-white/10 text-zinc-300"
                  title="Move down"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => duplicateMessage(selectedMsg)}
                  className="p-1 rounded hover:bg-white/10 text-zinc-300"
                  title="Duplicate"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => deleteMessage(selectedMsg.id)}
                  className="p-1 rounded hover:bg-red-500/20 text-zinc-300 hover:text-red-400"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onSelectMessage(null)}
                  className="p-1 rounded hover:bg-white/10 text-zinc-400"
                  title="Close inspector"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Kind + Sender */}
            {selectedMsg.kind === 'message' && (
              <div className="flex flex-wrap gap-1">
                {project.participants.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => updateMessage(selectedMsg.id, { senderId: p.id })}
                    className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11.5px] font-medium border transition ${
                      selectedMsg.senderId === p.id
                        ? 'bg-indigo-500/25 border-indigo-400/60 text-white'
                        : 'bg-black/30 border-white/10 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <Avatar participant={p} size={16} />
                    <span>{p.name}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Text */}
            <textarea
              rows={2}
              value={selectedMsg.text}
              onChange={(e) => updateMessage(selectedMsg.id, { text: e.target.value })}
              placeholder={
                selectedMsg.kind === 'timestamp'
                  ? 'e.g. TODAY 9:41 PM'
                  : 'Message text...'
              }
              className="w-full px-2.5 py-2 rounded-lg bg-black/50 border border-white/10 text-[12.5px] text-white resize-y focus:outline-none focus:border-indigo-500"
            />

            {selectedMsg.kind === 'message' && (
              <>
                {/* Timestamp & Reply To */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10.5px] text-zinc-400 block mb-1">Timestamp</label>
                    <input
                      type="text"
                      value={selectedMsg.timestamp}
                      onChange={(e) => updateMessage(selectedMsg.id, { timestamp: e.target.value })}
                      placeholder="Today at 9:41 PM"
                      className="w-full px-2 py-1 rounded-md bg-black/40 border border-white/10 text-[11.5px] text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10.5px] text-zinc-400 block mb-1">Reply To</label>
                    <select
                      value={selectedMsg.replyToId || ''}
                      onChange={(e) =>
                        updateMessage(selectedMsg.id, {
                          replyToId: e.target.value || undefined,
                        })
                      }
                      className="w-full px-2 py-1 rounded-md bg-black/40 border border-white/10 text-[11.5px] text-white focus:outline-none"
                    >
                      <option value="">None</option>
                      {project.messages
                        .filter((m) => m.kind === 'message' && m.id !== selectedMsg.id)
                        .map((m) => (
                          <option key={m.id} value={m.id}>
                            {participantMap.get(m.senderId)?.name}: {m.text.slice(0, 24) || 'Photo'}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                {/* Image attachment */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => editImgRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/8 hover:bg-white/14 text-[11.5px] text-zinc-200 transition"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    {selectedMsg.image ? 'Change Photo' : 'Attach Photo'}
                  </button>
                  {selectedMsg.image && (
                    <button
                      onClick={() => updateMessage(selectedMsg.id, { image: undefined })}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-red-500/15 hover:bg-red-500/25 text-[11px] text-red-300"
                    >
                      <X className="w-3 h-3" /> Remove
                    </button>
                  )}
                  <input
                    ref={editImgRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const url = await readFileAsDataURL(file);
                        updateMessage(selectedMsg.id, { image: url });
                      }
                      e.target.value = '';
                    }}
                  />
                </div>

                {/* Reactions */}
                <div>
                  <label className="text-[10.5px] text-zinc-400 block mb-1">
                    {project.platform === 'imessage' ? 'Tapback Reaction' : 'Reactions'}
                  </label>
                  <div className="flex flex-wrap gap-1 mb-1.5">
                    {reactionChoices.map((em) => {
                      const active = selectedMsg.reactions.some((r) => r.emoji === em);
                      return (
                        <button
                          key={em}
                          onClick={() => toggleReaction(selectedMsg, em)}
                          className={`px-1.5 py-0.5 rounded-md text-[12.5px] border transition ${
                            active
                              ? 'bg-indigo-500/30 border-indigo-400 text-white'
                              : 'bg-black/30 border-white/10 hover:bg-white/10 text-zinc-200'
                          }`}
                        >
                          {em}
                        </button>
                      );
                    })}
                  </div>

                  {/* Custom emoji add + count controls for Discord */}
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={customEmoji}
                      onChange={(e) => setCustomEmoji(e.target.value)}
                      placeholder="Custom emoji..."
                      className="flex-1 px-2 py-1 rounded-md bg-black/40 border border-white/10 text-[11.5px] text-white focus:outline-none"
                    />
                    <button
                      onClick={() => {
                        const e = customEmoji.trim();
                        if (!e) return;
                        toggleReaction(selectedMsg, e);
                        setCustomEmoji('');
                      }}
                      className="px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/15 text-[11px] text-zinc-200"
                    >
                      Add
                    </button>
                  </div>

                  {selectedMsg.reactions.length > 0 && project.platform === 'discord' && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {selectedMsg.reactions.map((r, rIdx) => (
                        <div
                          key={rIdx}
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/40 border border-white/10 text-[11px]"
                        >
                          <span>{r.emoji}</span>
                          <input
                            type="number"
                            min={1}
                            max={999}
                            value={r.count}
                            onChange={(e) => {
                              const count = Math.max(1, Number(e.target.value) || 1);
                              const next = selectedMsg.reactions.map((item, i) =>
                                i === rIdx ? { ...item, count } : item,
                              );
                              updateMessage(selectedMsg.id, { reactions: next });
                            }}
                            className="w-10 bg-transparent text-center text-white focus:outline-none"
                          />
                          <button
                            onClick={() => {
                              const next = selectedMsg.reactions.map((item, i) =>
                                i === rIdx ? { ...item, me: !item.me } : item,
                              );
                              updateMessage(selectedMsg.id, { reactions: next });
                            }}
                            className={`px-1 rounded text-[10px] ${
                              r.me ? 'bg-indigo-500 text-white' : 'bg-white/10 text-zinc-400'
                            }`}
                            title="Highlight as reacted by me"
                          >
                            Me
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Delivery status & flags */}
                <div className="grid grid-cols-2 gap-2">
                  {project.platform !== 'discord' && (
                    <>
                      <div>
                        <label className="text-[10.5px] text-zinc-400 block mb-1">Receipt Status</label>
                        <select
                          value={selectedMsg.status}
                          onChange={(e) =>
                            updateMessage(selectedMsg.id, {
                              status: e.target.value as MessageStatus,
                            })
                          }
                          className="w-full px-2 py-1 rounded-md bg-black/40 border border-white/10 text-[11.5px] text-white focus:outline-none"
                        >
                          <option value="none">None</option>
                          <option value="sent">Sent</option>
                          <option value="delivered">Delivered</option>
                          <option value="seen">Seen / Read</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[10.5px] text-zinc-400 block mb-1">Custom Receipt</label>
                        <input
                          type="text"
                          value={selectedMsg.statusLabel || ''}
                          onChange={(e) =>
                            updateMessage(selectedMsg.id, { statusLabel: e.target.value })
                          }
                          placeholder="e.g. Read 9:42 AM"
                          className="w-full px-2 py-1 rounded-md bg-black/40 border border-white/10 text-[11.5px] text-white focus:outline-none"
                        />
                      </div>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-3 pt-0.5 text-[11.5px] text-zinc-300">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(selectedMsg.forceBreakGroup)}
                      onChange={(e) =>
                        updateMessage(selectedMsg.id, { forceBreakGroup: e.target.checked })
                      }
                      className="accent-indigo-500"
                    />
                    New group
                  </label>

                  {project.platform === 'discord' && (
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(selectedMsg.edited)}
                        onChange={(e) =>
                          updateMessage(selectedMsg.id, { edited: e.target.checked })
                        }
                        className="accent-indigo-500"
                      />
                      (edited)
                    </label>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* Compact Message Timeline List */}
        <div className="space-y-1.5">
          {project.messages.length === 0 && (
            <div className="text-center py-10 px-4 text-zinc-500 text-[12.5px]">
              No messages yet. Add your first message below or load a demo template from the top menu.
            </div>
          )}

          {project.messages.map((msg) => {
            const sender = participantMap.get(msg.senderId);
            const active = selectedMessageId === msg.id;

            return (
              <div
                key={msg.id}
                onClick={() => onSelectMessage(active ? null : msg.id)}
                className={`group flex items-start gap-2 px-2.5 py-2 rounded-xl border cursor-pointer transition ${
                  active
                    ? 'bg-indigo-500/15 border-indigo-400/50'
                    : 'bg-white/[0.02] border-white/8 hover:bg-white/[0.05] hover:border-white/15'
                }`}
              >
                {msg.kind === 'message' ? (
                  <Avatar participant={sender} size={24} className="mt-0.5" />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
                    <Clock className="w-3 h-3 text-zinc-400" />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11.5px] font-semibold text-zinc-200 truncate">
                      {msg.kind === 'timestamp'
                        ? 'Date / Time Divider'
                        : msg.kind === 'system'
                          ? 'System Event'
                          : sender?.name || 'Unknown'}
                    </span>
                    {msg.kind === 'message' && sender?.isMe && (
                      <span className="text-[9.5px] px-1 rounded bg-indigo-500/25 text-indigo-300 font-medium">
                        ME
                      </span>
                    )}
                    {msg.replyToId && <Reply className="w-3 h-3 text-zinc-500 shrink-0" />}
                    {msg.image && <ImageIcon className="w-3 h-3 text-sky-400 shrink-0" />}
                  </div>
                  <div className="text-[12px] text-zinc-400 truncate mt-0.5">
                    {msg.text || (msg.image ? '📷 Photo attachment' : '(empty)')}
                  </div>
                </div>

                <div className="opacity-0 group-hover:opacity-100 flex items-center gap-0.5 shrink-0 transition">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      moveMessage(msg.id, -1);
                    }}
                    className="p-1 rounded hover:bg-white/10 text-zinc-400 hover:text-white"
                    title="Move up"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      moveMessage(msg.id, 1);
                    }}
                    className="p-1 rounded hover:bg-white/10 text-zinc-400 hover:text-white"
                    title="Move down"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteMessage(msg.id);
                    }}
                    className="p-1 rounded hover:bg-red-500/20 text-zinc-400 hover:text-red-400"
                    title="Delete"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Quick Composer */}
      <div className="border-t border-white/10 bg-[#0D0F14] p-3 space-y-2.5 shrink-0">
        {/* Kind Tabs */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center bg-black/40 p-0.5 rounded-lg border border-white/10 text-[11px]">
            {(
              [
                { id: 'message', label: 'Message' },
                { id: 'timestamp', label: 'Divider' },
                { id: 'system', label: 'System' },
              ] as { id: MessageKind; label: string }[]
            ).map((k) => (
              <button
                key={k.id}
                onClick={() => setComposerKind(k.id)}
                className={`px-2 py-1 rounded-md font-medium transition ${
                  composerKind === k.id
                    ? 'bg-white/12 text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {k.label}
              </button>
            ))}
          </div>

          {composerKind === 'message' && (
            <div className="flex items-center gap-1">
              <button
                onClick={() => composerImgRef.current?.click()}
                className={`p-1.5 rounded-lg border transition ${
                  composerImage
                    ? 'bg-sky-500/20 border-sky-400/50 text-sky-300'
                    : 'bg-white/5 border-white/10 text-zinc-400 hover:text-white'
                }`}
                title="Attach photo"
              >
                <ImageIcon className="w-3.5 h-3.5" />
              </button>
              <input
                ref={composerImgRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) setComposerImage(await readFileAsDataURL(file));
                  e.target.value = '';
                }}
              />
            </div>
          )}
        </div>

        {/* Fast Sender Selector */}
        {composerKind === 'message' && (
          <div className="flex flex-wrap gap-1">
            {project.participants.map((p) => (
              <button
                key={p.id}
                onClick={() => setComposerSenderId(p.id)}
                className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11.5px] font-medium border transition ${
                  activeSenderId === p.id
                    ? 'bg-indigo-500/25 border-indigo-400/60 text-white'
                    : 'bg-white/[0.03] border-white/10 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Avatar participant={p} size={16} />
                <span className="max-w-[90px] truncate">{p.name}</span>
                {p.isMe && <span className="text-[9px] text-indigo-300">ME</span>}
              </button>
            ))}
          </div>
        )}

        {/* Composer Image / Reply Previews */}
        {composerImage && (
          <div className="relative inline-block">
            <img
              src={composerImage}
              alt="preview"
              className="h-14 w-14 object-cover rounded-lg border border-white/15"
            />
            <button
              onClick={() => setComposerImage('')}
              className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-zinc-900 border border-white/20 flex items-center justify-center text-zinc-300 hover:text-white"
            >
              <X className="w-2.5 h-2.5" />
            </button>
          </div>
        )}

        {composerKind === 'message' && project.messages.some((m) => m.kind === 'message') && (
          <div className="grid grid-cols-2 gap-1.5">
            <select
              value={composerReplyToId}
              onChange={(e) => setComposerReplyToId(e.target.value)}
              className="px-2 py-1 rounded-lg bg-black/40 border border-white/10 text-[11px] text-zinc-300 focus:outline-none"
            >
              <option value="">No reply</option>
              {project.messages
                .filter((m) => m.kind === 'message')
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    ↩ {participantMap.get(m.senderId)?.name}: {m.text.slice(0, 18) || 'Photo'}
                  </option>
                ))}
            </select>

            <input
              type="text"
              value={composerTimestamp}
              onChange={(e) => setComposerTimestamp(e.target.value)}
              placeholder="Timestamp"
              className="px-2 py-1 rounded-lg bg-black/40 border border-white/10 text-[11px] text-zinc-300 focus:outline-none"
            />
          </div>
        )}

        {/* Input & Send */}
        <div className="flex items-end gap-2">
          <textarea
            rows={2}
            value={composerText}
            onChange={(e) => {
              const val = e.target.value;
              setComposerText(val === '\n' ? '' : val);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                e.stopPropagation();
                handleAddMessage();
              }
            }}
            placeholder={
              composerKind === 'timestamp'
                ? 'e.g. TODAY 9:45 PM or October 14, 2026'
                : composerKind === 'system'
                  ? 'e.g. Maya started a video call'
                  : project.platform === 'discord'
                    ? 'Message (supports **bold**, `code`, @mention, ||spoiler||)...'
                    : 'Type a message... (Enter to add)'
            }
            className="flex-1 px-3 py-2 rounded-xl bg-black/50 border border-white/12 text-[12.5px] text-white placeholder:text-zinc-500 resize-none focus:outline-none focus:border-indigo-500"
          />
          <button
            onClick={handleAddMessage}
            className="h-10 px-3.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-medium flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-500/20 transition shrink-0"
            title="Add to chat (Enter)"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
