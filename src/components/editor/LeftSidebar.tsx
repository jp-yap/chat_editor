import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Image as ImageIcon,
  Palette,
  Plus,
  Smartphone,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  BackdropPreset,
  ChatProject,
  InstagramTheme,
  MessengerTheme,
  Participant,
  ParticipantBadge,
  PresenceStatus,
  ThemeMode,
} from '../../types';
import {
  AVATAR_GRADIENTS,
  DISCORD_ROLE_COLORS,
  readFileAsDataURL,
  uid,
} from '../../utils/helpers';
import { Avatar } from '../renderers/Avatar';

interface LeftSidebarProps {
  project: ChatProject;
  onUpdateProject: (updater: (prev: ChatProject) => ChatProject) => void;
}

type LeftTab = 'people' | 'device' | 'style';

export const LeftSidebar: React.FC<LeftSidebarProps> = ({ project, onUpdateProject }) => {
  const [tab, setTab] = useState<LeftTab>('people');

  const updateParticipant = (id: string, patch: Partial<Participant>) => {
    onUpdateProject((prev) => ({
      ...prev,
      participants: prev.participants.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const setAsMe = (id: string) => {
    onUpdateProject((prev) => ({
      ...prev,
      participants: prev.participants.map((p) => ({ ...p, isMe: p.id === id })),
    }));
  };

  const swapPerspective = () => {
    if (project.participants.length < 2) return;
    const currentMeIdx = project.participants.findIndex((p) => p.isMe);
    const nextIdx = (currentMeIdx + 1) % project.participants.length;
    setAsMe(project.participants[nextIdx].id);
  };

  const addParticipant = () => {
    const idx = project.participants.length;
    const newP: Participant = {
      id: uid('p'),
      name: `Person ${idx + 1}`,
      handle: `user${idx + 1}`,
      avatar: '',
      avatarBg: AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length],
      isMe: false,
      roleColor: DISCORD_ROLE_COLORS[(idx + 2) % DISCORD_ROLE_COLORS.length],
      status: 'online',
      badge: 'none',
    };
    onUpdateProject((prev) => ({
      ...prev,
      participants: [...prev.participants, newP],
    }));
  };

  const removeParticipant = (id: string) => {
    if (project.participants.length <= 2) return;
    onUpdateProject((prev) => {
      const remaining = prev.participants.filter((p) => p.id !== id);
      if (!remaining.some((p) => p.isMe) && remaining[0]) {
        remaining[0] = { ...remaining[0], isMe: true };
      }
      return {
        ...prev,
        participants: remaining,
        messages: prev.messages.filter((m) => m.senderId !== id || m.kind !== 'message'),
      };
    });
  };

  const handleAvatarUpload = async (id: string, file: File) => {
    const dataUrl = await readFileAsDataURL(file);
    updateParticipant(id, { avatar: dataUrl });
  };

  return (
    <aside className="w-[310px] border-r border-white/10 bg-[#111318] flex flex-col shrink-0 overflow-hidden">
      {/* Tabs */}
      <div className="grid grid-cols-3 border-b border-white/10 p-1.5 gap-1 bg-black/20 shrink-0">
        {[
          { id: 'people' as LeftTab, label: 'People', icon: Users },
          { id: 'device' as LeftTab, label: 'Header', icon: Smartphone },
          { id: 'style' as LeftTab, label: 'Style', icon: Palette },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-[12px] font-medium transition ${
                active
                  ? 'bg-white/12 text-white'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
        {tab === 'people' && (
          <>
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-wider font-semibold text-zinc-400">
                Participants ({project.participants.length})
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={swapPerspective}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/6 hover:bg-white/12 text-[11px] text-zinc-300 transition"
                  title="Swap who is Me (outgoing bubbles)"
                >
                  <ArrowLeftRight className="w-3 h-3" /> Swap
                </button>
                <button
                  onClick={addParticipant}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-indigo-500/20 hover:bg-indigo-500/30 text-[11px] text-indigo-300 font-medium transition"
                >
                  <Plus className="w-3 h-3" /> Add
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {project.participants.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl bg-white/[0.03] border border-white/10 p-3 space-y-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <label className="relative cursor-pointer group shrink-0" title="Upload avatar image">
                      <Avatar participant={p} size={42} />
                      <div className="absolute inset-0 rounded-full bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                        <ImageIcon className="w-4 h-4 text-white" />
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleAvatarUpload(p.id, file);
                          e.target.value = '';
                        }}
                      />
                    </label>

                    <div className="flex-1 min-w-0 space-y-1">
                      <input
                        type="text"
                        value={p.name}
                        onChange={(e) => updateParticipant(p.id, { name: e.target.value })}
                        placeholder="Display name"
                        className="w-full px-2 py-1 rounded-md bg-black/40 border border-white/10 text-[12.5px] font-medium text-white focus:outline-none focus:border-indigo-500"
                      />
                      <input
                        type="text"
                        value={p.handle}
                        onChange={(e) => updateParticipant(p.id, { handle: e.target.value })}
                        placeholder="username"
                        className="w-full px-2 py-0.5 rounded-md bg-black/30 border border-white/5 text-[11px] text-zinc-400 focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    {project.participants.length > 2 && (
                      <button
                        onClick={() => removeParticipant(p.id)}
                        className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition self-start"
                        title="Remove participant"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Role / Perspective / Avatar clear */}
                  <div className="flex flex-wrap items-center justify-between gap-1.5 pt-0.5">
                    <button
                      onClick={() => setAsMe(p.id)}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition ${
                        p.isMe
                          ? 'bg-indigo-500/25 text-indigo-300 border border-indigo-500/40'
                          : 'bg-white/5 text-zinc-400 hover:text-zinc-200 border border-transparent'
                      }`}
                    >
                      <UserCheck className="w-3 h-3 shrink-0" />
                      {p.isMe ? 'Me' : 'Set Me'}
                    </button>

                    <div className="flex items-center gap-1.5">
                      {p.avatar && (
                        <button
                          onClick={() => updateParticipant(p.id, { avatar: '' })}
                          className="inline-flex items-center gap-0.5 px-1.5 py-1 rounded bg-white/5 hover:bg-white/10 text-[10.5px] text-zinc-400"
                          title="Use initials avatar"
                        >
                          <X className="w-3 h-3" /> Img
                        </button>
                      )}

                      <select
                        value={p.status}
                        onChange={(e) =>
                          updateParticipant(p.id, { status: e.target.value as PresenceStatus })
                        }
                        className="px-1.5 py-1 rounded bg-black/50 border border-white/10 text-[11px] text-zinc-300 focus:outline-none"
                      >
                        <option value="online">Online</option>
                        <option value="idle">Idle</option>
                        <option value="dnd">DND</option>
                        <option value="offline">Offline</option>
                      </select>

                      <select
                        value={p.badge}
                        onChange={(e) =>
                          updateParticipant(p.id, { badge: e.target.value as ParticipantBadge })
                        }
                        className="px-1.5 py-1 rounded bg-black/50 border border-white/10 text-[11px] text-zinc-300 focus:outline-none whitespace-nowrap"
                      >
                        <option value="none">No badge</option>
                        <option value="verified">Verified</option>
                        <option value="bot">BOT</option>
                        <option value="app">APP</option>
                      </select>
                    </div>
                  </div>

                  {/* Avatar gradient fallback OR Discord role color */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10.5px] text-zinc-400">
                      {project.platform === 'discord' ? 'Role color' : 'Avatar tint'}
                    </span>
                    <div className="flex items-center gap-1">
                      {project.platform === 'discord'
                        ? DISCORD_ROLE_COLORS.slice(0, 7).map((color) => (
                            <button
                              key={color}
                              onClick={() => updateParticipant(p.id, { roleColor: color })}
                              className={`w-4 h-4 rounded-full border ${
                                p.roleColor === color
                                  ? 'border-white scale-110'
                                  : 'border-white/20 opacity-80 hover:opacity-100'
                              }`}
                              style={{ backgroundColor: color }}
                            />
                          ))
                        : AVATAR_GRADIENTS.map((grad) => (
                            <button
                              key={grad}
                              onClick={() => updateParticipant(p.id, { avatarBg: grad })}
                              className={`w-4 h-4 rounded-full border ${
                                p.avatarBg === grad
                                  ? 'border-white scale-110'
                                  : 'border-white/20 opacity-80 hover:opacity-100'
                              }`}
                              style={{ background: grad }}
                            />
                          ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'device' && (
          <div className="space-y-4">
            {/* Platform-specific options */}
            <Section title="Platform Options">
              {project.platform === 'imessage' && (
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'imessage', label: 'iMessage (Blue)', dot: '#007AFF' },
                    { id: 'sms', label: 'SMS (Green)', dot: '#34C759' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() =>
                        onUpdateProject((prev) => ({
                          ...prev,
                          platformSettings: {
                            ...prev.platformSettings,
                            imessageMode: opt.id as 'imessage' | 'sms',
                          },
                        }))
                      }
                      className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-[11.5px] font-medium border transition ${
                        project.platformSettings.imessageMode === opt.id
                          ? 'bg-white/12 border-white/25 text-white'
                          : 'bg-black/30 border-white/8 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: opt.dot }} />
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}

              {project.platform === 'instagram' && (
                <div>
                  <label className="text-[11px] text-zinc-400 block mb-1.5">Bubble Theme</label>
                  <div className="grid grid-cols-5 gap-1.5">
                    {(
                      [
                        { id: 'gradient', bg: 'linear-gradient(135deg, #8B3DFF, #3797F0)' },
                        { id: 'classic', bg: '#3797F0' },
                        { id: 'berry', bg: 'linear-gradient(135deg, #FF2E93, #A633FF)' },
                        { id: 'ocean', bg: 'linear-gradient(135deg, #00B4DB, #0066FF)' },
                        { id: 'monochrome', bg: '#3A3B3C' },
                      ] as { id: InstagramTheme; bg: string }[]
                    ).map((th) => (
                      <button
                        key={th.id}
                        onClick={() =>
                          onUpdateProject((prev) => ({
                            ...prev,
                            platformSettings: { ...prev.platformSettings, instagramTheme: th.id },
                          }))
                        }
                        title={th.id}
                        className={`h-8 rounded-lg border-2 transition ${
                          project.platformSettings.instagramTheme === th.id
                            ? 'border-white scale-105'
                            : 'border-transparent opacity-80 hover:opacity-100'
                        }`}
                        style={{ background: th.bg }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {project.platform === 'messenger' && (
                <div>
                  <label className="text-[11px] text-zinc-400 block mb-1.5">Chat Theme</label>
                  <div className="grid grid-cols-5 gap-1.5">
                    {(
                      [
                        { id: 'classic', bg: '#0084FF' },
                        { id: 'gradient', bg: 'linear-gradient(135deg, #FF5B99, #A033FF, #0084FF)' },
                        { id: 'sunset', bg: 'linear-gradient(135deg, #FF7E5F, #E11D48)' },
                        { id: 'emerald', bg: 'linear-gradient(135deg, #10B981, #059669)' },
                        { id: 'slate', bg: '#475569' },
                      ] as { id: MessengerTheme; bg: string }[]
                    ).map((th) => (
                      <button
                        key={th.id}
                        onClick={() =>
                          onUpdateProject((prev) => ({
                            ...prev,
                            platformSettings: { ...prev.platformSettings, messengerTheme: th.id },
                          }))
                        }
                        title={th.id}
                        className={`h-8 rounded-lg border-2 transition ${
                          project.platformSettings.messengerTheme === th.id
                            ? 'border-white scale-105'
                            : 'border-transparent opacity-80 hover:opacity-100'
                        }`}
                        style={{ background: th.bg }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {project.platform === 'discord' && (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: 'channel', label: '# Server Channel' },
                      { id: 'dm', label: '@ Direct Message' },
                    ].map((v) => (
                      <button
                        key={v.id}
                        onClick={() =>
                          onUpdateProject((prev) => ({
                            ...prev,
                            platformSettings: {
                              ...prev.platformSettings,
                              discordView: v.id as 'channel' | 'dm',
                            },
                          }))
                        }
                        className={`py-1.5 px-2 rounded-lg text-[11.5px] font-medium border transition ${
                          project.platformSettings.discordView === v.id
                            ? 'bg-indigo-500/20 border-indigo-400/50 text-white'
                            : 'bg-black/30 border-white/10 text-zinc-400'
                        }`}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>

                  {project.platformSettings.discordView === 'channel' && (
                    <div className="space-y-2">
                      <FieldInput
                        label="Channel Name"
                        value={project.platformSettings.discordChannelName}
                        onChange={(val) =>
                          onUpdateProject((prev) => ({
                            ...prev,
                            platformSettings: { ...prev.platformSettings, discordChannelName: val },
                          }))
                        }
                      />
                      <FieldInput
                        label="Channel Topic"
                        value={project.platformSettings.discordChannelTopic}
                        onChange={(val) =>
                          onUpdateProject((prev) => ({
                            ...prev,
                            platformSettings: { ...prev.platformSettings, discordChannelTopic: val },
                          }))
                        }
                      />
                    </div>
                  )}
                </div>
              )}
            </Section>

            {/* Header Controls */}
            <Section title="Header & Status">
              <ToggleRow
                label="Show Header"
                checked={project.device.showHeader}
                onChange={(v) =>
                  onUpdateProject((prev) => ({
                    ...prev,
                    device: { ...prev.device, showHeader: v },
                  }))
                }
              />
              {project.device.showHeader && (
                <div className="space-y-2 pt-1">
                  <FieldInput
                    label="Custom Title (optional)"
                    placeholder="Auto from participant"
                    value={project.device.headerTitle}
                    onChange={(v) =>
                      onUpdateProject((prev) => ({
                        ...prev,
                        device: { ...prev.device, headerTitle: v },
                      }))
                    }
                  />
                  <FieldInput
                    label="Subtitle / Status"
                    placeholder="e.g. Active now"
                    value={project.device.headerSubtitle}
                    onChange={(v) =>
                      onUpdateProject((prev) => ({
                        ...prev,
                        device: { ...prev.device, headerSubtitle: v },
                      }))
                    }
                  />
                  {project.platform !== 'discord' && (
                    <FieldInput
                      label="Unread Back Badge"
                      placeholder="e.g. 12"
                      value={project.device.unreadCount}
                      onChange={(v) =>
                        onUpdateProject((prev) => ({
                          ...prev,
                          device: { ...prev.device, unreadCount: v },
                        }))
                      }
                    />
                  )}
                </div>
              )}
            </Section>

            {/* Phone Status Bar */}
            <Section title="Phone Status Bar">
              <ToggleRow
                label="Show Status Bar"
                checked={project.device.showStatusBar}
                onChange={(v) =>
                  onUpdateProject((prev) => ({
                    ...prev,
                    device: { ...prev.device, showStatusBar: v },
                  }))
                }
              />
              {project.device.showStatusBar && (
                <div className="space-y-2.5 pt-1">
                  <div className="grid grid-cols-2 gap-2">
                    <FieldInput
                      label="Clock"
                      value={project.device.statusTime}
                      onChange={(v) =>
                        onUpdateProject((prev) => ({
                          ...prev,
                          device: { ...prev.device, statusTime: v },
                        }))
                      }
                    />
                    <div>
                      <label className="text-[11px] text-zinc-400 block mb-1">Network</label>
                      <select
                        value={project.device.networkType}
                        onChange={(e) =>
                          onUpdateProject((prev) => ({
                            ...prev,
                            device: {
                              ...prev.device,
                              networkType: e.target.value as '5G' | 'LTE' | 'Wi-Fi',
                            },
                          }))
                        }
                        className="w-full px-2 py-1.5 rounded-lg bg-black/40 border border-white/10 text-[12px] text-white focus:outline-none"
                      >
                        <option value="5G">5G</option>
                        <option value="LTE">LTE</option>
                        <option value="Wi-Fi">Wi-Fi</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
                      <span>Battery</span>
                      <span>{project.device.batteryLevel}%</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={100}
                      value={project.device.batteryLevel}
                      onChange={(e) =>
                        onUpdateProject((prev) => ({
                          ...prev,
                          device: { ...prev.device, batteryLevel: Number(e.target.value) },
                        }))
                      }
                      className="w-full accent-indigo-500"
                    />
                  </div>

                  <ToggleRow
                    label="Dynamic Island"
                    checked={project.device.showDynamicIsland}
                    onChange={(v) =>
                      onUpdateProject((prev) => ({
                        ...prev,
                        device: { ...prev.device, showDynamicIsland: v },
                      }))
                    }
                  />
                </div>
              )}
            </Section>

            {/* Typing & Input Bar */}
            <Section title="Typing & Composer">
              <div>
                <label className="text-[11px] text-zinc-400 block mb-1">Typing Indicator</label>
                <select
                  value={project.device.typingParticipantId}
                  onChange={(e) =>
                    onUpdateProject((prev) => ({
                      ...prev,
                      device: { ...prev.device, typingParticipantId: e.target.value },
                    }))
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 text-[12px] text-white focus:outline-none"
                >
                  <option value="">Off</option>
                  {project.participants.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} is typing...
                    </option>
                  ))}
                </select>
              </div>

              <ToggleRow
                label="Show Input Bar"
                checked={project.device.showInputBar}
                onChange={(v) =>
                  onUpdateProject((prev) => ({
                    ...prev,
                    device: { ...prev.device, showInputBar: v },
                  }))
                }
              />

              {project.device.showInputBar && (
                <FieldInput
                  label="Unsent Draft Text"
                  placeholder="Leave empty for placeholder"
                  value={project.device.draftText}
                  onChange={(v) =>
                    onUpdateProject((prev) => ({
                      ...prev,
                      device: { ...prev.device, draftText: v },
                    }))
                  }
                />
              )}

              <ToggleRow
                label="iOS Home Bar"
                checked={project.device.showHomeIndicator}
                onChange={(v) =>
                  onUpdateProject((prev) => ({
                    ...prev,
                    device: { ...prev.device, showHomeIndicator: v },
                  }))
                }
              />
            </Section>
          </div>
        )}

        {tab === 'style' && (
          <div className="space-y-4">
            <Section title="Appearance Theme">
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'light', label: 'Light' },
                    { id: 'dark', label: 'Dark' },
                    { id: 'onyx', label: 'Onyx' },
                  ] as { id: ThemeMode; label: string }[]
                ).map((m) => (
                  <button
                    key={m.id}
                    onClick={() => onUpdateProject((prev) => ({ ...prev, theme: m.id }))}
                    className={`py-2 rounded-lg text-[12px] font-medium border transition ${
                      project.theme === m.id
                        ? 'bg-indigo-500/20 border-indigo-400/60 text-white'
                        : 'bg-black/30 border-white/10 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </Section>

            <Section title="Frame & Sizing">
              <div>
                <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
                  <span>Frame Width</span>
                  <span>{project.canvas.width}px</span>
                </div>
                <input
                  type="range"
                  min={320}
                  max={680}
                  step={5}
                  value={project.canvas.width}
                  onChange={(e) =>
                    onUpdateProject((prev) => ({
                      ...prev,
                      canvas: { ...prev.canvas, width: Number(e.target.value) },
                    }))
                  }
                  className="w-full accent-indigo-500"
                />
                <div className="flex gap-1.5 mt-1.5">
                  {[
                    { label: 'Phone (390)', w: 390 },
                    { label: 'Compact (360)', w: 360 },
                    { label: 'Wide (540)', w: 540 },
                  ].map((preset) => (
                    <button
                      key={preset.w}
                      onClick={() =>
                        onUpdateProject((prev) => ({
                          ...prev,
                          canvas: { ...prev.canvas, width: preset.w },
                        }))
                      }
                      className="flex-1 py-1 rounded bg-white/5 hover:bg-white/10 text-[10.5px] text-zinc-300"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
                  <span>Corner Radius</span>
                  <span>{project.canvas.borderRadius}px</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={52}
                  value={project.canvas.borderRadius}
                  onChange={(e) =>
                    onUpdateProject((prev) => ({
                      ...prev,
                      canvas: { ...prev.canvas, borderRadius: Number(e.target.value) },
                    }))
                  }
                  className="w-full accent-indigo-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
                  <span>Font Size Scale</span>
                  <span>{Math.round(project.canvas.fontScale * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.85}
                  max={1.2}
                  step={0.05}
                  value={project.canvas.fontScale}
                  onChange={(e) =>
                    onUpdateProject((prev) => ({
                      ...prev,
                      canvas: { ...prev.canvas, fontScale: Number(e.target.value) },
                    }))
                  }
                  className="w-full accent-indigo-500"
                />
              </div>

              <ToggleRow
                label="Drop Shadow"
                checked={project.canvas.showShadow}
                onChange={(v) =>
                  onUpdateProject((prev) => ({
                    ...prev,
                    canvas: { ...prev.canvas, showShadow: v },
                  }))
                }
              />
            </Section>

            <Section title="Export Backdrop">
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'transparent', label: 'None', style: 'repeating-conic-gradient(#262932 0% 25%, #181a20 0% 50%) 50% / 12px 12px' },
                    { id: 'dark', label: 'Dark', style: '#111318' },
                    { id: 'light', label: 'Light', style: '#F3F4F6' },
                    { id: 'gradient-indigo', label: 'Indigo', style: 'linear-gradient(135deg, #312E81, #581C87)' },
                    { id: 'gradient-sunset', label: 'Sunset', style: 'linear-gradient(135deg, #F97316, #EC4899)' },
                    { id: 'gradient-mint', label: 'Ocean', style: 'linear-gradient(135deg, #0F766E, #6366F1)' },
                  ] as { id: BackdropPreset; label: string; style: string }[]
                ).map((b) => (
                  <button
                    key={b.id}
                    onClick={() =>
                      onUpdateProject((prev) => ({
                        ...prev,
                        canvas: {
                          ...prev.canvas,
                          backdrop: b.id,
                          padding: b.id === 'transparent' ? 0 : Math.max(prev.canvas.padding, 32),
                        },
                      }))
                    }
                    className={`flex flex-col items-center gap-1 p-1.5 rounded-lg border transition ${
                      project.canvas.backdrop === b.id
                        ? 'border-indigo-400 bg-indigo-500/15'
                        : 'border-white/10 bg-black/25 hover:border-white/25'
                    }`}
                  >
                    <div className="w-full h-7 rounded" style={{ background: b.style }} />
                    <span className="text-[10.5px] text-zinc-300">{b.label}</span>
                  </button>
                ))}
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
                  <span>Outer Padding</span>
                  <span>{project.canvas.padding}px</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={64}
                  step={4}
                  value={project.canvas.padding}
                  onChange={(e) =>
                    onUpdateProject((prev) => ({
                      ...prev,
                      canvas: { ...prev.canvas, padding: Number(e.target.value) },
                    }))
                  }
                  className="w-full accent-indigo-500"
                />
              </div>
            </Section>
          </div>
        )}
      </div>
    </aside>
  );
};

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="rounded-xl bg-white/[0.03] border border-white/8 p-3 space-y-2.5">
    <div className="text-[11px] uppercase tracking-wider font-semibold text-zinc-400">{title}</div>
    {children}
  </div>
);

const FieldInput: React.FC<{
  label: string;
  value: string;
  placeholder?: string;
  onChange: (val: string) => void;
}> = ({ label, value, placeholder, onChange }) => (
  <div>
    <label className="text-[11px] text-zinc-400 block mb-1">{label}</label>
    <input
      type="text"
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 text-[12px] text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500"
    />
  </div>
);

const ToggleRow: React.FC<{
  label: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}> = ({ label, checked, onChange }) => (
  <label className="flex items-center justify-between cursor-pointer select-none py-0.5">
    <span className="text-[12.5px] text-zinc-200">{label}</span>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative w-9 h-5 rounded-full transition-colors ${
        checked ? 'bg-indigo-500' : 'bg-zinc-700'
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </button>
  </label>
);
