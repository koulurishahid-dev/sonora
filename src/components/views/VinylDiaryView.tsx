'use client';

import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, getArtworkObjectUrl } from '@/lib/db';
import { DiaryEntry } from '@/types/music';
import { usePlayer } from '@/context/PlayerContext';
import { useToast } from '@/context/ToastContext';
import { Disc3, Plus, Trash2, Heart, Sparkles, Moon, Flame, CloudRain, Music2 } from 'lucide-react';

const MOODS: { id: DiaryEntry['mood']; label: string; icon: React.ComponentType<{ className?: string }>; color: string }[] = [
  { id: 'nostalgic', label: 'Nostalgic', icon: Disc3, color: 'text-amber-300 bg-amber-500/15 border-amber-500/30' },
  { id: 'romantic', label: 'Romantic', icon: Heart, color: 'text-rose-300 bg-rose-500/15 border-rose-500/30' },
  { id: 'peaceful', label: 'Peaceful', icon: Moon, color: 'text-sky-300 bg-sky-500/15 border-sky-500/30' },
  { id: 'energetic', label: 'Energetic', icon: Flame, color: 'text-violet-300 bg-violet-500/15 border-violet-500/30' },
  { id: 'melancholy', label: 'Melancholy', icon: CloudRain, color: 'text-slate-300 bg-slate-500/15 border-slate-500/30' },
];

export function VinylDiaryView() {
  const { currentSong } = usePlayer();
  const { showToast } = useToast();

  const entries = useLiveQuery(
    () => db.diaryEntries.orderBy('createdAt').reverse().toArray(),
    []
  );

  const [note, setNote] = useState('');
  const [mood, setMood] = useState<DiaryEntry['mood']>('nostalgic');
  const [filterMood, setFilterMood] = useState<DiaryEntry['mood'] | 'all'>('all');
  const [attachCurrentSong, setAttachCurrentSong] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = note.trim();
    if (!trimmed) return;
    setIsSaving(true);
    try {
      const now = Date.now();
      const entry: DiaryEntry = {
        id: `diary_${now}_${Math.random().toString(36).slice(2, 7)}`,
        mood,
        note: trimmed,
        createdAt: now,
        updatedAt: now,
        ...(attachCurrentSong && currentSong
          ? {
              songId: currentSong.id,
              songTitle: currentSong.title,
              artist: currentSong.artist,
              artworkUrl: getArtworkObjectUrl(currentSong),
            }
          : {}),
      };
      await db.diaryEntries.add(entry);
      setNote('');
      showToast('Diary entry saved', 'Your listening reflection is stored locally on this device.');
    } catch {
      showToast('Could not save entry', 'Local storage may be full or restricted.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await db.diaryEntries.delete(id);
    showToast('Entry removed', undefined, 'info');
  };

  const visibleEntries = (entries || []).filter(e =>
    filterMood === 'all' ? true : e.mood === filterMood
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[#C4B5FD]" />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F8FAFC] tracking-tight">
              Vinyl Diary
            </h1>
          </div>
          <p className="text-sm text-[#CBD5E1] mt-1">
            Capture midnight listening thoughts, lyrics that moved you, and Telugu song memories.
          </p>
        </div>
      </div>

      {/* Compose Entry */}
      <form
        onSubmit={handleSaveEntry}
        className="rounded-2xl bg-[#111117]/90 border border-white/10 p-5 space-y-4 shadow-xl"
      >
        <div className="flex flex-wrap items-center gap-2">
          {MOODS.map(m => {
            const Icon = m.icon;
            const active = mood === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMood(m.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  active
                    ? m.color
                    : 'bg-white/[0.04] border-white/10 text-[#CBD5E1] hover:bg-white/[0.08]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        <label htmlFor="vinyl-diary-note" className="sr-only">
          Write your listening reflection
        </label>
        <textarea
          id="vinyl-diary-note"
          value={note}
          onChange={e => setNote(e.target.value)}
          rows={3}
          placeholder="What emotion does this track bring back tonight?"
          className="w-full rounded-xl bg-[#07070A] border border-white/10 px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#A78BFA]"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          {currentSong ? (
            <label className="inline-flex items-center gap-2 text-xs text-[#CBD5E1] cursor-pointer">
              <input
                type="checkbox"
                checked={attachCurrentSong}
                onChange={e => setAttachCurrentSong(e.target.checked)}
                className="rounded border-white/20 bg-[#07070A] text-[#A78BFA]"
              />
              <Music2 className="w-3.5 h-3.5 text-[#A78BFA]" />
              <span className="truncate max-w-[260px]">
                Tag: <strong>{currentSong.title}</strong> — {currentSong.artist}
              </span>
            </label>
          ) : (
            <span className="text-xs text-[#94A3B8]">No track currently playing</span>
          )}

          <button
            type="submit"
            disabled={isSaving || !note.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#A78BFA] text-[#07070A] font-bold text-xs hover:bg-[#C4B5FD] disabled:opacity-50 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Save Entry</span>
          </button>
        </div>
      </form>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setFilterMood('all')}
          className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
            filterMood === 'all'
              ? 'bg-[#A78BFA]/20 text-[#F8FAFC] border-[#A78BFA]/50'
              : 'bg-white/[0.04] text-[#CBD5E1] border-white/10'
          }`}
        >
          All ({entries?.length ?? 0})
        </button>
        {MOODS.map(m => (
          <button
            key={m.id}
            type="button"
            onClick={() => setFilterMood(m.id)}
            className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
              filterMood === m.id
                ? m.color
                : 'bg-white/[0.04] text-[#CBD5E1] border-white/10'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Entries List */}
      {visibleEntries.length === 0 ? (
        <div className="rounded-2xl bg-[#111117]/60 border border-white/10 p-10 text-center space-y-2">
          <Disc3 className="w-8 h-8 text-[#A78BFA] mx-auto opacity-80" />
          <p className="text-sm font-semibold text-[#F8FAFC]">Your Vinyl Diary is empty</p>
          <p className="text-xs text-[#94A3B8]">
            Write your first reflection above. All entries stay privately on your device.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleEntries.map(entry => {
            const moodMeta = MOODS.find(m => m.id === entry.mood) || MOODS[0];
            const MoodIcon = moodMeta.icon;
            return (
              <article
                key={entry.id}
                className="rounded-2xl bg-[#111117]/80 border border-white/10 p-4 sm:p-5 flex items-start justify-between gap-4"
              >
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${moodMeta.color}`}>
                      <MoodIcon className="w-3 h-3" />
                      {moodMeta.label}
                    </span>
                    <span className="text-[11px] text-[#94A3B8]">
                      {new Date(entry.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm text-[#F8FAFC] whitespace-pre-wrap leading-relaxed">
                    {entry.note}
                  </p>
                  {entry.songTitle && (
                    <p className="text-xs text-[#C4B5FD] flex items-center gap-1.5">
                      <Music2 className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        {entry.songTitle} {entry.artist ? `• ${entry.artist}` : ''}
                      </span>
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(entry.id)}
                  aria-label="Delete diary entry"
                  className="p-2 rounded-lg text-[#94A3B8] hover:text-rose-400 hover:bg-white/5 transition-colors shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
