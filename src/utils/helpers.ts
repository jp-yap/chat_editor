import { Participant } from '../types';

export function uid(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Checks if a message contains only 1-3 emojis (used by iMessage, Messenger, Instagram
 * to render jumbo borderless emoji messages).
 */
export function isEmojiOnly(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  // Remove whitespace and emoji sequences (including variation selectors & ZWJ)
  const emojiRegex = /^(?:[\p{Emoji_Presentation}\p{Extended_Pictographic}\uFE0F\u200D\u{1F3FB}-\u{1F3FF}]\s*){1,3}$/u;
  return emojiRegex.test(trimmed);
}

export function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function getOtherParticipants(participants: Participant[]): Participant[] {
  return participants.filter((p) => !p.isMe);
}

export function getPrimaryOther(participants: Participant[]): Participant | undefined {
  return participants.find((p) => !p.isMe) ?? participants[0];
}

export function getMeParticipant(participants: Participant[]): Participant | undefined {
  return participants.find((p) => p.isMe) ?? participants[0];
}

/**
 * Built-in SVG data-URI avatars so demos look rich and export cleanly without external network requests.
 */
export function makeSvgAvatar(bg1: string, bg2: string, emojiOrText: string, textSize = 36): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="100" height="100" fill="url(#g)"/>
    <text x="50" y="54" text-anchor="middle" dominant-baseline="central" font-family="-apple-system, BlinkMacSystemFont, Inter, sans-serif" font-weight="700" font-size="${textSize}" fill="#ffffff">${emojiOrText}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #6366F1, #A855F7)',
  'linear-gradient(135deg, #EC4899, #F43F5E)',
  'linear-gradient(135deg, #0EA5E9, #2563EB)',
  'linear-gradient(135deg, #10B981, #059669)',
  'linear-gradient(135deg, #F59E0B, #EF4444)',
  'linear-gradient(135deg, #8B5CF6, #06B6D4)',
  'linear-gradient(135deg, #64748B, #334155)',
];

export const DISCORD_ROLE_COLORS = [
  '#FFFFFF',
  '#F47FFF',
  '#5865F2',
  '#2DC770',
  '#FAA61A',
  '#ED4245',
  '#00B0F4',
  '#E91E63',
  '#1ABC9C',
  '#B5BAC1',
];

export const QUICK_REACTIONS = ['❤️', '😂', '😮', '😢', '🔥', '👍', '👎', '💀', '👀', '✨'];
