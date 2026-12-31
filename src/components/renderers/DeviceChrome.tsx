import React from 'react';
import { DeviceSettings } from '../../types';

interface StatusBarProps {
  device: DeviceSettings;
  isDark: boolean;
  bgColor?: string;
}

export const StatusBar: React.FC<StatusBarProps> = ({ device, isDark, bgColor }) => {
  if (!device.showStatusBar) return null;

  const fg = isDark ? '#FFFFFF' : '#000000';
  const clampedBattery = Math.max(1, Math.min(100, device.batteryLevel));
  const batteryColor =
    clampedBattery <= 20 ? '#FF3B30' : fg;

  return (
    <div
      className="relative flex items-center justify-between px-6 pt-3 pb-2 select-none shrink-0 font-ios"
      style={{ backgroundColor: bgColor ?? 'transparent', color: fg }}
    >
      {/* Time */}
      <span className="text-[15px] font-semibold tracking-[-0.02em] w-14">
        {device.statusTime || '9:41'}
      </span>

      {/* Optional Dynamic Island */}
      {device.showDynamicIsland && (
        <div
          className="absolute left-1/2 top-2.5 -translate-x-1/2 rounded-full bg-black"
          style={{ width: 96, height: 26 }}
        />
      )}

      {/* Right indicators: Cellular, Network, Battery */}
      <div className="flex items-center gap-1.5">
        {/* Signal bars */}
        <svg width="17" height="11" viewBox="0 0 17 11" fill="none">
          <rect x="0.5" y="7" width="3" height="4" rx="0.8" fill={fg} />
          <rect x="4.8" y="5" width="3" height="6" rx="0.8" fill={fg} />
          <rect x="9.1" y="2.5" width="3" height="8.5" rx="0.8" fill={fg} />
          <rect x="13.4" y="0" width="3" height="11" rx="0.8" fill={fg} />
        </svg>

        {/* Wi-Fi or 5G/LTE */}
        {device.networkType === 'Wi-Fi' ? (
          <svg width="15" height="11" viewBox="0 0 16 12" fill="none">
            <path
              d="M8 9.6C8.66 9.6 9.2 10.14 9.2 10.8C9.2 11.46 8.66 12 8 12C7.34 12 6.8 11.46 6.8 10.8C6.8 10.14 7.34 9.6 8 9.6ZM8 6.2C9.68 6.2 11.2 6.88 12.3 7.98L11.06 9.22C10.28 8.44 9.2 7.96 8 7.96C6.8 7.96 5.72 8.44 4.94 9.22L3.7 7.98C4.8 6.88 6.32 6.2 8 6.2ZM8 2.8C10.62 2.8 12.98 3.86 14.7 5.58L13.46 6.82C12.06 5.42 10.13 4.56 8 4.56C5.87 4.56 3.94 5.42 2.54 6.82L1.3 5.58C3.02 3.86 5.38 2.8 8 2.8Z"
              fill={fg}
            />
          </svg>
        ) : (
          <span className="text-[11px] font-semibold tracking-tight leading-none">
            {device.networkType}
          </span>
        )}

        {/* Battery */}
        <div className="flex items-center gap-[1.5px] ml-0.5">
          <div
            className="relative flex items-center p-[1.5px] rounded-[4px]"
            style={{
              width: 24,
              height: 12,
              border: `1.2px solid ${isDark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.38)'}`,
            }}
          >
            <div
              className="h-full rounded-[2px]"
              style={{
                width: `${clampedBattery}%`,
                backgroundColor: batteryColor,
              }}
            />
          </div>
          <div
            className="rounded-r-sm"
            style={{
              width: 1.5,
              height: 4,
              backgroundColor: isDark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.38)',
            }}
          />
        </div>
      </div>
    </div>
  );
};

export const HomeIndicator: React.FC<{ show: boolean; isDark: boolean; bgColor?: string }> = ({
  show,
  isDark,
  bgColor,
}) => {
  if (!show) return null;
  return (
    <div
      className="flex justify-center pt-2 pb-2 shrink-0"
      style={{ backgroundColor: bgColor ?? 'transparent' }}
    >
      <div
        className="rounded-full"
        style={{
          width: 134,
          height: 5,
          backgroundColor: isDark ? 'rgba(255,255,255,0.88)' : 'rgba(0,0,0,0.85)',
        }}
      />
    </div>
  );
};
