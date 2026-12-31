import React, { useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  Download,
  FileJson,
  FolderOpen,
  Layers,
  MessageCircle,
  MessageSquare,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { ChatProject, Platform } from '../../types';

interface TopBarProps {
  project: ChatProject;
  projects: ChatProject[];
  exportScale: number;
  isExporting: boolean;
  copiedPng: boolean;
  onChangeExportScale: (scale: number) => void;
  onSwitchPlatform: (platform: Platform) => void;
  onSelectProject: (id: string) => void;
  onRenameProject: (name: string) => void;
  onNewProject: (platform: Platform) => void;
  onDuplicateProject: () => void;
  onDeleteProject: (id: string) => void;
  onLoadDemo: (platform: Platform) => void;
  onExportPng: () => void;
  onCopyPng: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
}

const PLATFORMS: { id: Platform; label: string; color: string }[] = [
  { id: 'instagram', label: 'Instagram', color: 'from-fuchsia-500 to-amber-500' },
  { id: 'messenger', label: 'Messenger', color: 'from-blue-500 to-violet-500' },
  { id: 'imessage', label: 'iOS Messages', color: 'from-sky-500 to-emerald-500' },
  { id: 'discord', label: 'Discord', color: 'from-indigo-500 to-indigo-400' },
];

export const TopBar: React.FC<TopBarProps> = ({
  project,
  projects,
  exportScale,
  isExporting,
  copiedPng,
  onChangeExportScale,
  onSwitchPlatform,
  onSelectProject,
  onRenameProject,
  onNewProject,
  onDuplicateProject,
  onDeleteProject,
  onLoadDemo,
  onExportPng,
  onCopyPng,
  onExportJson,
  onImportJson,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const importInputRef = useRef<HTMLInputElement>(null);

  return (
    <header className="h-14 border-b border-white/10 bg-[#111318] px-4 flex items-center justify-between gap-3 shrink-0 z-30">
      {/* Left: Brand & Project Selector */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Layers className="w-4 h-4 text-white" />
          </div>
          <div className="hidden xl:block leading-tight">
            <div className="text-[13.5px] font-semibold text-white tracking-tight">Mockup Studio</div>
            <div className="text-[10.5px] text-zinc-400">Local Social Chat Maker</div>
          </div>
        </div>

        <div className="h-5 w-[1px] bg-white/10 hidden xl:block" />

        {/* Project Switcher Dropdown */}
        <div className="relative min-w-0">
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[12.5px] text-zinc-200 transition max-w-[165px] xl:max-w-[215px]"
          >
            <FolderOpen className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <span className="truncate font-medium">{project.name}</span>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
              <div className="absolute left-0 mt-2 w-72 rounded-xl bg-[#181B22] border border-white/10 shadow-2xl p-2 z-50">
                <div className="px-2 py-1.5">
                  <label className="text-[10.5px] uppercase tracking-wider text-zinc-400 font-semibold block mb-1">
                    Project Name
                  </label>
                  <input
                    type="text"
                    value={project.name}
                    onChange={(e) => onRenameProject(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 text-[12.5px] text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="my-1.5 border-t border-white/10" />

                <div className="px-2 py-1 flex items-center justify-between">
                  <span className="text-[10.5px] uppercase tracking-wider text-zinc-400 font-semibold">
                    Saved Threads ({projects.length})
                  </span>
                  <button
                    onClick={() => {
                      onNewProject(project.platform);
                      setMenuOpen(false);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] text-indigo-400 hover:text-indigo-300 font-medium"
                  >
                    <Plus className="w-3 h-3" /> New
                  </button>
                </div>

                <div className="max-h-44 overflow-y-auto space-y-0.5 px-1">
                  {projects.map((p) => (
                    <div
                      key={p.id}
                      className={`group flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-[12.5px] cursor-pointer ${
                        p.id === project.id
                          ? 'bg-indigo-500/20 text-white'
                          : 'text-zinc-300 hover:bg-white/5'
                      }`}
                      onClick={() => {
                        onSelectProject(p.id);
                        setMenuOpen(false);
                      }}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-white/10 text-zinc-300 shrink-0">
                          {p.platform === 'imessage' ? 'iOS' : p.platform.slice(0, 2)}
                        </span>
                        <span className="truncate">{p.name}</span>
                      </div>
                      {projects.length > 1 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteProject(p.id);
                          }}
                          title="Delete project"
                          className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-500/20 text-zinc-400 hover:text-red-400 transition"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <div className="my-1.5 border-t border-white/10" />

                <div className="px-2 py-1 text-[10.5px] uppercase tracking-wider text-zinc-400 font-semibold">
                  Load Demo Template
                </div>
                <div className="grid grid-cols-2 gap-1 px-1 mb-1.5">
                  {PLATFORMS.map((pl) => (
                    <button
                      key={pl.id}
                      onClick={() => {
                        onLoadDemo(pl.id);
                        setMenuOpen(false);
                      }}
                      className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[11.5px] text-zinc-200 transition"
                    >
                      <Sparkles className="w-3 h-3 text-indigo-400 shrink-0" />
                      <span className="truncate">{pl.label}</span>
                    </button>
                  ))}
                </div>

                <div className="my-1.5 border-t border-white/10" />

                <div className="flex items-center gap-1 px-1">
                  <button
                    onClick={() => {
                      onDuplicateProject();
                      setMenuOpen(false);
                    }}
                    className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg hover:bg-white/5 text-[11.5px] text-zinc-300 whitespace-nowrap"
                  >
                    <Copy className="w-3.5 h-3.5 shrink-0" /> Duplicate
                  </button>
                  <button
                    onClick={() => {
                      onExportJson();
                      setMenuOpen(false);
                    }}
                    className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg hover:bg-white/5 text-[11.5px] text-zinc-300 whitespace-nowrap"
                  >
                    <FileJson className="w-3.5 h-3.5 shrink-0" /> JSON
                  </button>
                  <button
                    onClick={() => importInputRef.current?.click()}
                    className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg hover:bg-white/5 text-[11.5px] text-zinc-300 whitespace-nowrap"
                  >
                    <Upload className="w-3.5 h-3.5 shrink-0" /> Load
                  </button>
                </div>
              </div>
            </>
          )}
          <input
            ref={importInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onImportJson(file);
                setMenuOpen(false);
              }
              e.target.value = '';
            }}
          />
        </div>
      </div>

      {/* Center: Platform Switcher Pills */}
      <div className="flex items-center bg-black/40 p-1 rounded-xl border border-white/10 shrink-0">
        {PLATFORMS.map((pl) => {
          const active = project.platform === pl.id;
          return (
            <button
              key={pl.id}
              onClick={() => onSwitchPlatform(pl.id)}
              className={`relative flex items-center gap-1.5 px-2.5 lg:px-3 py-1.5 rounded-lg text-[12px] lg:text-[12.5px] font-medium whitespace-nowrap transition ${
                active
                  ? 'bg-white/12 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
              }`}
            >
              {pl.id === 'instagram' && <span className={`w-2 h-2 rounded-full bg-gradient-to-tr ${pl.color}`} />}
              {pl.id === 'messenger' && <MessageCircle className="w-3.5 h-3.5 text-blue-400" />}
              {pl.id === 'imessage' && <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />}
              {pl.id === 'discord' && <span className="text-[12px] font-bold text-indigo-400">#</span>}
              <span>{pl.label}</span>
            </button>
          );
        })}
      </div>

      {/* Right: Scale & Export PNG */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="hidden md:flex items-center bg-black/40 rounded-lg border border-white/10 p-0.5 text-[11.5px]">
          {[1, 2, 3, 4].map((scale) => (
            <button
              key={scale}
              onClick={() => onChangeExportScale(scale)}
              className={`px-2 py-1 rounded-md font-medium transition ${
                exportScale === scale
                  ? 'bg-white/15 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
              title={`Export resolution ${scale}x`}
            >
              {scale}×
            </button>
          ))}
        </div>

        <button
          onClick={onCopyPng}
          disabled={isExporting}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/14 border border-white/10 text-[12.5px] font-medium text-zinc-200 transition disabled:opacity-50"
          title="Copy high-res PNG to clipboard"
        >
          {copiedPng ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-300">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Copy PNG</span>
            </>
          )}
        </button>

        <button
          onClick={onExportPng}
          disabled={isExporting}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white text-[12.5px] font-semibold shadow-lg shadow-indigo-500/25 transition disabled:opacity-50"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{isExporting ? 'Exporting…' : 'Export PNG'}</span>
        </button>
      </div>
    </header>
  );
};
