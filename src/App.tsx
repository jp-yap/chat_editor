import React, { useEffect, useRef, useState } from 'react';
import { toBlob, toPng } from 'html-to-image';
import { Moon, Sun, ZoomIn, ZoomOut } from 'lucide-react';
import { LeftSidebar } from './components/editor/LeftSidebar';
import { RightTimeline } from './components/editor/RightTimeline';
import { TopBar } from './components/editor/TopBar';
import { MockupCanvas } from './components/renderers/MockupCanvas';
import { createDemoProject } from './data/presets';
import { ChatProject, Platform } from './types';
import { uid } from './utils/helpers';

const STORAGE_KEY = 'local_chat_mockup_studio_v1';

interface PersistedState {
  projects: ChatProject[];
  activeId: string;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (Array.isArray(parsed.projects) && parsed.projects.length > 0) {
        const activeId = parsed.projects.some((p) => p.id === parsed.activeId)
          ? parsed.activeId
          : parsed.projects[0].id;
        return { projects: parsed.projects, activeId };
      }
    }
  } catch {
    // ignore corrupted local storage
  }
  const initial = [
    createDemoProject('instagram'),
    createDemoProject('messenger'),
    createDemoProject('imessage'),
    createDemoProject('discord'),
  ];
  return { projects: initial, activeId: initial[0].id };
}

export function App() {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(0.95);
  const [exportScale, setExportScale] = useState<number>(2);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [copiedPng, setCopiedPng] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  const exportRef = useRef<HTMLDivElement | null>(null);

  const activeProject =
    state.projects.find((p) => p.id === state.activeId) ?? state.projects[0];

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage quota exceeded (e.g. huge images) — silently ignore
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const updateActiveProject = (updater: (prev: ChatProject) => ChatProject) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === prev.activeId ? { ...updater(p), updatedAt: Date.now() } : p,
      ),
    }));
  };

  const handleSwitchPlatform = (platform: Platform) => {
    updateActiveProject((prev) => {
      const isDiscord = platform === 'discord';
      const wasDiscord = prev.platform === 'discord';
      let nextWidth = prev.canvas.width;
      let nextRadius = prev.canvas.borderRadius;
      let nextStatusBar = prev.device.showStatusBar;
      let nextHome = prev.device.showHomeIndicator;

      if (isDiscord && !wasDiscord) {
        nextWidth = 520;
        nextRadius = 16;
        nextStatusBar = false;
        nextHome = false;
      } else if (!isDiscord && wasDiscord) {
        nextWidth = 390;
        nextRadius = 42;
        nextStatusBar = true;
        nextHome = true;
      }

      return {
        ...prev,
        platform,
        device: {
          ...prev.device,
          showStatusBar: nextStatusBar,
          showHomeIndicator: nextHome,
        },
        canvas: {
          ...prev.canvas,
          width: nextWidth,
          borderRadius: nextRadius,
        },
      };
    });
  };

  const handleNewProject = (platform: Platform) => {
    const demo = createDemoProject(platform);
    const created: ChatProject = {
      ...demo,
      id: uid('proj'),
      name: `New ${platform === 'imessage' ? 'iMessage' : platform.charAt(0).toUpperCase() + platform.slice(1)} Chat`,
      messages: demo.messages.slice(0, 3),
    };
    setState((prev) => ({
      projects: [created, ...prev.projects],
      activeId: created.id,
    }));
    setSelectedMessageId(null);
  };

  const handleDuplicateProject = () => {
    const clone: ChatProject = {
      ...JSON.parse(JSON.stringify(activeProject)),
      id: uid('proj'),
      name: `${activeProject.name} (Copy)`,
      updatedAt: Date.now(),
    };
    setState((prev) => ({
      projects: [clone, ...prev.projects],
      activeId: clone.id,
    }));
    showToast('Duplicated project');
  };

  const handleDeleteProject = (id: string) => {
    setState((prev) => {
      if (prev.projects.length <= 1) return prev;
      const remaining = prev.projects.filter((p) => p.id !== id);
      return {
        projects: remaining,
        activeId: prev.activeId === id ? remaining[0].id : prev.activeId,
      };
    });
    setSelectedMessageId(null);
  };

  const handleLoadDemo = (platform: Platform) => {
    const demo = createDemoProject(platform);
    updateActiveProject((prev) => ({
      ...demo,
      id: prev.id,
    }));
    setSelectedMessageId(null);
    showToast(`Loaded ${platform} demo template`);
  };

  const runWithSelectionCleared = async <T,>(fn: () => Promise<T>): Promise<T> => {
    const prevSelection = selectedMessageId;
    setSelectedMessageId(null);
    // Let React flush the deselected state before screenshotting
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    try {
      return await fn();
    } finally {
      setSelectedMessageId(prevSelection);
    }
  };

  const handleExportPng = async () => {
    if (!exportRef.current) return;
    setIsExporting(true);
    try {
      const dataUrl = await runWithSelectionCleared(async () => {
        try {
          return await toPng(exportRef.current!, {
            pixelRatio: exportScale,
            cacheBust: true,
          });
        } catch {
          // Fallback for file:// or offline environments where external font stylesheets cannot be read
          return await toPng(exportRef.current!, {
            pixelRatio: exportScale,
            skipFonts: true,
          });
        }
      });
      const link = document.createElement('a');
      const safeName = activeProject.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      link.download = `${safeName || 'chat-mockup'}-${activeProject.platform}-${exportScale}x.png`;
      link.href = dataUrl;
      link.click();
      showToast(`Exported ${exportScale}× PNG`);
    } catch (err) {
      console.error(err);
      showToast('Export failed — check image CORS or try again');
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyPng = async () => {
    if (!exportRef.current) return;
    setIsExporting(true);
    try {
      const blob = await runWithSelectionCleared(async () => {
        try {
          return await toBlob(exportRef.current!, {
            pixelRatio: exportScale,
            cacheBust: true,
          });
        } catch {
          return await toBlob(exportRef.current!, {
            pixelRatio: exportScale,
            skipFonts: true,
          });
        }
      });
      if (!blob) throw new Error('Blob generation failed');
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      setCopiedPng(true);
      showToast(`Copied ${exportScale}× PNG to clipboard`);
      window.setTimeout(() => setCopiedPng(false), 2000);
    } catch (err) {
      console.error(err);
      showToast('Clipboard copy failed — try Export PNG instead');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(activeProject, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeProject.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'chat'}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Saved project JSON');
  };

  const handleImportJson = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as ChatProject;
      if (!parsed || !parsed.platform || !Array.isArray(parsed.messages)) {
        throw new Error('Invalid project file');
      }
      const imported: ChatProject = {
        ...parsed,
        id: uid('proj'),
        updatedAt: Date.now(),
      };
      setState((prev) => ({
        projects: [imported, ...prev.projects],
        activeId: imported.id,
      }));
      setSelectedMessageId(null);
      showToast(`Imported "${imported.name}"`);
    } catch {
      showToast('Could not import JSON file');
    }
  };

  const isLight = activeProject.theme === 'light';

  return (
    <div className="h-screen w-screen flex flex-col bg-[#0B0C0F] text-zinc-100 overflow-hidden">
      <TopBar
        project={activeProject}
        projects={state.projects}
        exportScale={exportScale}
        isExporting={isExporting}
        copiedPng={copiedPng}
        onChangeExportScale={setExportScale}
        onSwitchPlatform={handleSwitchPlatform}
        onSelectProject={(id) => {
          setState((prev) => ({ ...prev, activeId: id }));
          setSelectedMessageId(null);
        }}
        onRenameProject={(name) => updateActiveProject((p) => ({ ...p, name }))}
        onNewProject={handleNewProject}
        onDuplicateProject={handleDuplicateProject}
        onDeleteProject={handleDeleteProject}
        onLoadDemo={handleLoadDemo}
        onExportPng={handleExportPng}
        onCopyPng={handleCopyPng}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
      />

      <div className="flex-1 flex min-h-0 overflow-hidden">
        <LeftSidebar project={activeProject} onUpdateProject={updateActiveProject} />

        {/* Center Live Canvas Stage */}
        <main
          className="flex-1 relative flex flex-col min-w-0 bg-checkerboard overflow-hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedMessageId(null);
          }}
        >
          {/* Canvas Controls Strip (non-overlapping) */}
          <div className="flex justify-center pt-3 pb-2 px-4 shrink-0 z-20">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#111318]/90 backdrop-blur border border-white/10 shadow-xl text-[12px] whitespace-nowrap">
              <button
                onClick={() =>
                  updateActiveProject((prev) => ({
                    ...prev,
                    theme: prev.theme === 'light' ? 'dark' : 'light',
                  }))
                }
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full hover:bg-white/10 text-zinc-200 transition"
                title="Toggle Light / Dark theme"
              >
                {isLight ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-indigo-400" />}
                <span className="capitalize">{activeProject.theme}</span>
              </button>

              <div className="h-4 w-[1px] bg-white/10" />

              <button
                onClick={() => setZoom((z) => Math.max(0.55, Number((z - 0.1).toFixed(2))))}
                className="p-1 rounded-full hover:bg-white/10 text-zinc-300"
                title="Zoom out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setZoom(1)}
                className="px-1.5 text-[11.5px] font-medium text-zinc-300 tabular-nums hover:text-white"
                title="Reset zoom to 100%"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                onClick={() => setZoom((z) => Math.min(1.3, Number((z + 0.1).toFixed(2))))}
                className="p-1 rounded-full hover:bg-white/10 text-zinc-300"
                title="Zoom in"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>

              <div className="h-4 w-[1px] bg-white/10 hidden xl:block" />
              <span className="text-[11px] text-zinc-400 px-1.5 hidden xl:inline">
                Click any bubble to edit
              </span>
            </div>
          </div>

          {/* Scrollable Preview Viewport */}
          <div
            className="flex-1 overflow-auto flex items-start justify-center pt-3 pb-16 px-8"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedMessageId(null);
            }}
          >
            <div
              style={{
                transform: `scale(${zoom})`,
                transformOrigin: 'top center',
              }}
              className="transition-transform duration-150"
            >
              <MockupCanvas
                project={activeProject}
                exportRef={exportRef}
                selectedMessageId={selectedMessageId}
                onSelectMessage={(id) =>
                  setSelectedMessageId((prev) => (prev === id ? null : id))
                }
              />
            </div>
          </div>

          {/* Toast Feedback */}
          {toast && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-zinc-900/95 border border-white/15 text-[12.5px] text-white shadow-2xl z-30">
              {toast}
            </div>
          )}
        </main>

        <RightTimeline
          project={activeProject}
          selectedMessageId={selectedMessageId}
          onSelectMessage={setSelectedMessageId}
          onUpdateProject={updateActiveProject}
        />
      </div>
    </div>
  );
}

export default App;
