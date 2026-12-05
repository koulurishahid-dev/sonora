'use client';

import React from 'react';
import { ViewType } from '@/types/music';
import {
  Home as HomeIcon,
  Compass,
  Music2,
  Heart,
  ListMusic,
  User,
  Disc,
  BarChart3,
  Settings,
  Plus,
  Radio,
  ChevronLeft,
  ChevronRight,
  Search,
  Wand2,
  BookOpen,
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { t } from '@/lib/i18n';

interface SidebarProps {
  currentView: ViewType;
  onNavigate: (view: ViewType, param?: string) => void;
  onOpenUpload: () => void;
  onOpenCreatePlaylist: () => void;
  onOpenAiGenerator?: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  className?: string;
}

export function Sidebar({
  currentView,
  onNavigate,
  onOpenUpload,
  onOpenCreatePlaylist,
  onOpenAiGenerator,
  isCollapsed,
  onToggleCollapse,
  className = '',
}: SidebarProps) {
  const { settings } = useTheme();
  const lang = settings.language;
  const navItems: { view: ViewType; label: string; icon: any }[] = [
    { view: 'home', label: t(lang, 'home'), icon: HomeIcon },
    { view: 'explore', label: t(lang, 'explore'), icon: Compass },
    { view: 'all-songs', label: t(lang, 'allSongs'), icon: Music2 },
    { view: 'playlists', label: t(lang, 'playlists'), icon: ListMusic },
    { view: 'liked', label: t(lang, 'favorites'), icon: Heart },
    { view: 'artists', label: t(lang, 'artists'), icon: User },
    { view: 'albums', label: t(lang, 'albums'), icon: Disc },
    { view: 'diary', label: t(lang, 'diary'), icon: BookOpen },
    { view: 'analytics', label: t(lang, 'analytics'), icon: BarChart3 },
    { view: 'search', label: t(lang, 'search'), icon: Search },
  ];

  return (
    <aside
      className={`h-full bg-[#10051C]/75 backdrop-blur-2xl border-r border-[#302744]/70 shadow-[4px_0_30px_rgba(5,3,9,0.7)] flex flex-col transition-all duration-300 relative select-none ${
        isCollapsed ? 'w-20' : 'w-64'
      } ${className}`}
    >
      {/* Personal Brand Header */}
      <div className="flex items-center justify-between px-3 py-3.5 border-b border-[#302744]/60">
        {!isCollapsed && (
          <div
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 cursor-pointer group flex-1 min-w-0 mr-1"
            title="NAA PAATALU – Every Song. Every Emotion. My World."
          >
            <img
              src="/logo.png"
              alt="NAA PAATALU"
              className="h-10 w-auto max-w-[190px] object-contain drop-shadow-[0_0_12px_rgba(168,85,247,0.4)] group-hover:scale-[1.02] transition-transform"
            />
          </div>
        )}

        {isCollapsed && (
          <div
            onClick={() => onNavigate('home')}
            className="w-10 h-10 flex items-center justify-center mx-auto cursor-pointer group"
            title="NAA PAATALU – Every Song. Every Emotion."
          >
            <img
              src="/logo-icon.png"
              alt="NAA PAATALU"
              className="w-10 h-10 object-contain drop-shadow-[0_0_12px_rgba(168,85,247,0.5)] group-hover:scale-110 transition-transform"
            />
          </div>
        )}

        <button
          onClick={onToggleCollapse}
          className="p-1.5 rounded-lg text-[#A99DBE] hover:text-[#F8F5FF] hover:bg-[#141122] hidden md:block transition-colors"
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          aria-label={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Add to Journal Button */}
      <div className="px-3 pt-4">
        <button
          onClick={onOpenUpload}
          className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md ${
            isCollapsed
              ? 'bg-[#A78BFA] text-[#090812] p-2.5 hover:scale-105 shadow-[#A78BFA]/25'
              : 'bg-[#141122] hover:bg-[#2A2140] text-[#F8F5FF] border border-[#302744] hover:border-[#A78BFA]/40'
          }`}
          title="Add Music"
        >
          <Plus className="w-4 h-4 text-[#A78BFA] stroke-[3]" />
          {!isCollapsed && <span>{t(lang, 'addToCollection')}</span>}
        </button>

        {onOpenAiGenerator && (
          <button
            onClick={onOpenAiGenerator}
            className={`w-full flex items-center justify-center gap-2 mt-2 py-2 rounded-xl text-xs font-bold transition-all shadow-md ${
              isCollapsed
                ? 'bg-gradient-to-tr from-[#7026B9] to-[#C084FC] text-white p-2.5 hover:scale-105'
                : 'bg-gradient-to-r from-[#7026B9]/30 to-[#A855F7]/25 hover:from-[#7026B9]/50 hover:to-[#A855F7]/40 text-white border border-[#A855F7]/40'
            }`}
            title="Smart AI Playlist Curator"
          >
            <Wand2 className="w-3.5 h-3.5 text-[#C084FC]" />
            {!isCollapsed && <span>{t(lang, 'aiCurator')}</span>}
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = currentView === item.view;
          return (
            <button
              key={item.view}
              onClick={() => onNavigate(item.view)}
              className={`w-full flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors group ${
                isActive
                  ? 'bg-white/[0.09] text-white border border-white/[0.12]'
                  : 'text-[#94A3B8] hover:text-white hover:bg-white/[0.04]'
              }`}
              title={item.label}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive ? 'text-[#A78BFA]' : 'text-[#94A3B8] group-hover:text-white'
                }`}
              />
              {!isCollapsed && <span className="truncate">{item.label}</span>}
              {!isCollapsed && isActive && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#A78BFA]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Settings Footer */}
      <div className="p-3 border-t border-white/[0.07]">
        <button
          onClick={() => onNavigate('settings')}
          className={`w-full flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
            currentView === 'settings'
              ? 'bg-white/[0.09] text-white border border-white/[0.12]'
              : 'text-[#94A3B8] hover:text-white hover:bg-white/[0.04]'
          }`}
          title="My Space / Settings"
        >
          <Settings className="w-4 h-4 shrink-0" />
          {!isCollapsed && <span>Settings</span>}
        </button>
      </div>
    </aside>
  );
}
