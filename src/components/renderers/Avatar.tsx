import React from 'react';
import { Participant } from '../../types';
import { getInitials } from '../../utils/helpers';

interface AvatarProps {
  participant?: Participant;
  size: number;
  showPresence?: boolean;
  presenceRingColor?: string;
  className?: string;
}

const STATUS_COLORS: Record<string, string> = {
  online: '#23A55A',
  idle: '#F0B232',
  dnd: '#F23F43',
  offline: '#80848E',
};

export const Avatar: React.FC<AvatarProps> = ({
  participant,
  size,
  showPresence = false,
  presenceRingColor = '#000000',
  className = '',
}) => {
  const name = participant?.name ?? '?';
  const bg = participant?.avatarBg || 'linear-gradient(135deg, #6366F1, #8B5CF6)';
  const fontSize = Math.max(9, Math.round(size * 0.38));

  return (
    <div
      className={`relative shrink-0 select-none ${className}`}
      style={{ width: size, height: size }}
    >
      {participant?.avatar ? (
        <img
          src={participant.avatar}
          alt={name}
          className="w-full h-full rounded-full object-cover block"
          draggable={false}
        />
      ) : (
        <div
          className="w-full h-full rounded-full flex items-center justify-center text-white font-semibold"
          style={{ background: bg, fontSize }}
        >
          {getInitials(name)}
        </div>
      )}

      {showPresence && participant && participant.status !== 'offline' && (
        <span
          className="absolute bottom-0 right-0 rounded-full block"
          style={{
            width: Math.max(8, Math.round(size * 0.3)),
            height: Math.max(8, Math.round(size * 0.3)),
            backgroundColor: STATUS_COLORS[participant.status] ?? '#23A55A',
            boxShadow: `0 0 0 2px ${presenceRingColor}`,
          }}
        />
      )}
    </div>
  );
};
