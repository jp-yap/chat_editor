export type Platform = 'instagram' | 'messenger' | 'imessage' | 'discord';

export type ThemeMode = 'light' | 'dark' | 'onyx';

export type PresenceStatus = 'online' | 'idle' | 'dnd' | 'offline';

export type ParticipantBadge = 'none' | 'verified' | 'bot' | 'app';

export interface Participant {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  avatarBg: string;
  isMe: boolean;
  roleColor: string;
  status: PresenceStatus;
  badge: ParticipantBadge;
}

export interface Reaction {
  emoji: string;
  count: number;
  me?: boolean;
}

export type MessageStatus = 'none' | 'sent' | 'delivered' | 'seen';

export type MessageKind = 'message' | 'timestamp' | 'system';

export interface ChatMessage {
  id: string;
  kind: MessageKind;
  senderId: string;
  text: string;
  timestamp: string;
  image?: string;
  replyToId?: string;
  reactions: Reaction[];
  status: MessageStatus;
  statusLabel?: string;
  edited?: boolean;
  forceBreakGroup?: boolean;
}

export type InstagramTheme = 'gradient' | 'classic' | 'berry' | 'ocean' | 'monochrome';
export type MessengerTheme = 'classic' | 'gradient' | 'sunset' | 'emerald' | 'slate';

export interface PlatformSettings {
  imessageMode: 'imessage' | 'sms';
  instagramTheme: InstagramTheme;
  messengerTheme: MessengerTheme;
  discordView: 'channel' | 'dm';
  discordChannelName: string;
  discordChannelTopic: string;
}

export interface DeviceSettings {
  showStatusBar: boolean;
  statusTime: string;
  batteryLevel: number;
  networkType: '5G' | 'LTE' | 'Wi-Fi';
  showDynamicIsland: boolean;
  showHeader: boolean;
  headerTitle: string;
  headerSubtitle: string;
  unreadCount: string;
  showInputBar: boolean;
  draftText: string;
  showHomeIndicator: boolean;
  typingParticipantId: string;
}

export type BackdropPreset =
  | 'transparent'
  | 'dark'
  | 'light'
  | 'gradient-indigo'
  | 'gradient-sunset'
  | 'gradient-mint';

export interface CanvasSettings {
  width: number;
  borderRadius: number;
  showShadow: boolean;
  padding: number;
  backdrop: BackdropPreset;
  fontScale: number;
}

export interface ChatProject {
  id: string;
  name: string;
  updatedAt: number;
  platform: Platform;
  theme: ThemeMode;
  participants: Participant[];
  messages: ChatMessage[];
  platformSettings: PlatformSettings;
  device: DeviceSettings;
  canvas: CanvasSettings;
}
