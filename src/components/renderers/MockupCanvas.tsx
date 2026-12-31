import React from 'react';
import { BackdropPreset, ChatProject } from '../../types';
import { DiscordRenderer } from './DiscordRenderer';
import { IMessageRenderer } from './IMessageRenderer';
import { InstagramRenderer } from './InstagramRenderer';
import { MessengerRenderer } from './MessengerRenderer';

interface MockupCanvasProps {
  project: ChatProject;
  exportRef: React.RefObject<HTMLDivElement | null>;
  selectedMessageId: string | null;
  onSelectMessage: (id: string) => void;
}

const BACKDROP_STYLES: Record<BackdropPreset, React.CSSProperties> = {
  transparent: { background: 'transparent' },
  dark: { background: '#111318' },
  light: { background: '#F3F4F6' },
  'gradient-indigo': {
    background: 'linear-gradient(135deg, #312E81 0%, #581C87 50%, #1E1B4B 100%)',
  },
  'gradient-sunset': {
    background: 'linear-gradient(135deg, #F97316 0%, #EC4899 55%, #8B5CF6 100%)',
  },
  'gradient-mint': {
    background: 'linear-gradient(135deg, #0F766E 0%, #0EA5E9 55%, #6366F1 100%)',
  },
};

export const MockupCanvas: React.FC<MockupCanvasProps> = ({
  project,
  exportRef,
  selectedMessageId,
  onSelectMessage,
}) => {
  const { canvas } = project;
  const backdropStyle = BACKDROP_STYLES[canvas.backdrop] ?? BACKDROP_STYLES.transparent;

  const renderPlatform = () => {
    switch (project.platform) {
      case 'instagram':
        return (
          <InstagramRenderer
            project={project}
            selectedMessageId={selectedMessageId}
            onSelectMessage={onSelectMessage}
          />
        );
      case 'messenger':
        return (
          <MessengerRenderer
            project={project}
            selectedMessageId={selectedMessageId}
            onSelectMessage={onSelectMessage}
          />
        );
      case 'imessage':
        return (
          <IMessageRenderer
            project={project}
            selectedMessageId={selectedMessageId}
            onSelectMessage={onSelectMessage}
          />
        );
      case 'discord':
        return (
          <DiscordRenderer
            project={project}
            selectedMessageId={selectedMessageId}
            onSelectMessage={onSelectMessage}
          />
        );
    }
  };

  return (
    <div
      ref={exportRef}
      style={{
        ...backdropStyle,
        padding: `${canvas.padding}px`,
        borderRadius: canvas.padding > 0 ? '24px' : `${canvas.borderRadius}px`,
      }}
      className="inline-block"
    >
      <div
        className="overflow-hidden transition-all duration-200"
        style={{
          width: `${canvas.width}px`,
          borderRadius: `${canvas.borderRadius}px`,
          boxShadow: canvas.showShadow
            ? '0 24px 64px -12px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(255,255,255,0.08)'
            : '0 0 0 1px rgba(255,255,255,0.08)',
        }}
      >
        {renderPlatform()}
      </div>
    </div>
  );
};
