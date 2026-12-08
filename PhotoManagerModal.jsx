import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  X,
  Upload,
  Plus,
  Trash2,
  RotateCcw,
  Sparkles,
  ImagePlus,
  Heart,
  Check,
} from 'lucide-react';
import { processImageFile, createLuxuryPlaceholderDataUrl } from './photoStorage';

export default function PhotoManagerModal({
  state,
  onSaveState,
  onResetState,
  onClose,
}) {
  const [draft, setDraft] = useState(() => ({
    boyfriendName: state.boyfriendName,
    yourName: state.yourName,
    memories: state.memories.map((m) => ({ ...m })),
    finalMemory: { ...state.finalMemory },
  }));
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const multiInputRef = useRef(null);

  const showToast = (msg) => {
    setErrorMsg('');
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(''), 3200);
  };

  const handleBulkUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setErrorMsg('');

    try {
      const dataUrls = await Promise.all(files.map((f) => processImageFile(f)));
      setDraft((prev) => {
        const nextMemories = prev.memories.map((m) => ({ ...m }));
        let fileCursor = 0;

        // First fill any empty placeholder slots
        for (let i = 0; i < nextMemories.length && fileCursor < dataUrls.length; i++) {
          if (!nextMemories[i].imageUrl) {
            nextMemories[i].imageUrl = dataUrls[fileCursor];
            fileCursor += 1;
          }
        }

        // Append additional frames if more files remain
        while (fileCursor < dataUrls.length) {
          const num = nextMemories.length + 1;
          nextMemories.push({
            id: `memory-${Date.now()}-${num}`,
            title: `Special Memory ${num}`,
            caption: 'Another cherished moment in our little universe.',
            dateLabel: `Chapter ${num}`,
            imageUrl: dataUrls[fileCursor],
            accent: num % 3 === 0 ? 'gold' : num % 2 === 0 ? 'violet' : 'emerald',
          });
          fileCursor += 1;
        }

        return { ...prev, memories: nextMemories };
      });
      showToast(`Uploaded ${dataUrls.length} photograph(s)! Click "Save Changes" to apply.`);
    } catch (err) {
      setErrorMsg(err.message || 'Could not upload selected image(s).');
    } finally {
      e.target.value = '';
    }
  };

  const handleSingleMemoryUpload = async (idx, file) => {
    if (!file) return;
    setErrorMsg('');
    try {
      const dataUrl = await processImageFile(file);
      setDraft((prev) => {
        const next = prev.memories.map((m, i) => (i === idx ? { ...m, imageUrl: dataUrl } : m));
        return { ...prev, memories: next };
      });
      showToast(`Updated Memory ${idx + 1} photograph.`);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleFinalPhotoUpload = async (file) => {
    if (!file) return;
    setErrorMsg('');
    try {
      const dataUrl = await processImageFile(file, 1600);
      setDraft((prev) => ({
        ...prev,
        finalMemory: { ...prev.finalMemory, imageUrl: dataUrl },
      }));
      showToast('Updated Our Biggest Memory centerpiece photograph!');
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleAddMemorySlot = () => {
    setDraft((prev) => {
      const num = prev.memories.length + 1;
      return {
        ...prev,
        memories: [
          ...prev.memories,
          {
            id: `memory-${Date.now()}-${num}`,
            title: `Our Memory ${num}`,
            caption: 'Write a sweet caption for this photograph...',
            dateLabel: `Chapter ${num}`,
            imageUrl: null,
            accent: num % 3 === 0 ? 'gold' : num % 2 === 0 ? 'violet' : 'emerald',
          },
        ],
      };
    });
  };

  const handleRemoveMemorySlot = (idx) => {
    if (draft.memories.length <= 6) {
      // Keep at least 6 museum frames — clear photo back to placeholder instead
      setDraft((prev) => ({
        ...prev,
        memories: prev.memories.map((m, i) => (i === idx ? { ...m, imageUrl: null } : m)),
      }));
      showToast('Cleared photograph back to museum placeholder (minimum 6 frames kept).');
      return;
    }
    setDraft((prev) => ({
      ...prev,
      memories: prev.memories.filter((_, i) => i !== idx),
    }));
  };

  const handleSave = async () => {
    await onSaveState(draft);
    showToast('Saved! Your 3D Memory World has been updated.');
    window.setTimeout(onClose, 500);
  };

  const handleReset = async () => {
    const fresh = await onResetState();
    setDraft({
      boyfriendName: fresh.boyfriendName,
      yourName: fresh.yourName,
      memories: fresh.memories.map((m) => ({ ...m })),
      finalMemory: { ...fresh.finalMemory },
    });
    showToast('Reset to default placeholders.');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-lg p-3 sm:p-6"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="glass-luxury relative flex max-h-[90vh] w-full max-w-4xl flex-col rounded-3xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-7">
          <div>
            <h2 className="font-luxury text-2xl sm:text-3xl font-semibold text-amber-100 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-emerald-300" />
              <span>Personalize & Photo Studio</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300/80">
              Upload JPG, JPEG, PNG, or WebP photos, edit captions, and personalize names. Saved locally in your browser.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo studio"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/75 hover:bg-white/20 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-7">
          {errorMsg && (
            <div className="rounded-xl border border-rose-400/40 bg-rose-950/60 px-4 py-3 text-sm text-rose-200">
              {errorMsg}
            </div>
          )}
          {statusMsg && (
            <div className="rounded-xl border border-emerald-400/40 bg-emerald-950/60 px-4 py-3 text-sm text-emerald-200 flex items-center gap-2">
              <Check className="h-4 w-4 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}

          {/* Names Section */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5 space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-200">
              Names & Signature
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs text-slate-300">Boyfriend&apos;s Name</span>
                <input
                  type="text"
                  value={draft.boyfriendName}
                  onChange={(e) => setDraft({ ...draft, boyfriendName: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
                  placeholder="Enter his name"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs text-slate-300">Your Name (Final Letter Signature)</span>
                <input
                  type="text"
                  value={draft.yourName}
                  onChange={(e) => setDraft({ ...draft, yourName: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white focus:border-violet-400 focus:outline-none"
                  placeholder="Enter your name"
                />
              </label>
            </div>
          </div>

          {/* Centerpiece Main Couple Photo */}
          <div className="rounded-2xl border border-amber-300/30 bg-gradient-to-br from-emerald-950/35 via-violet-950/35 to-black/50 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-200 flex items-center gap-2">
                <Heart className="h-4 w-4 text-emerald-300 fill-emerald-300" />
                <span>Our Biggest Memory (Centerpiece Frame)</span>
              </h3>
              <label className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold text-slate-950 bg-gradient-to-r from-amber-200 to-emerald-300 cursor-pointer hover:brightness-110">
                <Upload className="h-3.5 w-3.5" />
                <span>Upload Favorite Photo</span>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => handleFinalPhotoUpload(e.target.files?.[0])}
                />
              </label>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 items-center">
              <div className="h-32 w-44 shrink-0 overflow-hidden rounded-xl border border-amber-300/40 bg-black/40">
                <img
                  src={
                    draft.finalMemory.imageUrl ||
                    createLuxuryPlaceholderDataUrl({
                      title: draft.finalMemory.title,
                      dateLabel: 'Our Biggest Memory',
                      accent: 'gold',
                      isCenterpiece: true,
                    })
                  }
                  alt="Centerpiece preview"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex-1 w-full space-y-3">
                <input
                  type="text"
                  value={draft.finalMemory.title || ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      finalMemory: { ...draft.finalMemory, title: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-sm text-white focus:border-amber-300 focus:outline-none"
                  placeholder="Centerpiece title"
                />
                {draft.finalMemory.imageUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        finalMemory: { ...draft.finalMemory, imageUrl: null },
                      })
                    }
                    className="text-xs text-rose-300 hover:text-rose-200 cursor-pointer"
                  >
                    Remove centerpiece photo
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Memory Gallery Frames */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-300">
                  3D Memory Gallery Frames ({draft.memories.length})
                </h3>
                <p className="text-xs text-slate-400">
                  Select multiple photos at once or customize each frame individually.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={multiInputRef}
                  type="file"
                  multiple
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handleBulkUpload}
                />
                <button
                  type="button"
                  onClick={() => multiInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-emerald-500 to-violet-600 hover:brightness-110 cursor-pointer"
                >
                  <ImagePlus className="h-4 w-4" />
                  <span>Upload Multiple Photos</span>
                </button>
                <button
                  type="button"
                  onClick={handleAddMemorySlot}
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-amber-200 border border-amber-300/35 hover:bg-amber-300/10 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Frame</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {draft.memories.map((mem, idx) => (
                <div
                  key={mem.id || idx}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex gap-3.5 items-start"
                >
                  <div className="space-y-2 shrink-0">
                    <div className="h-28 w-22 overflow-hidden rounded-xl border border-amber-300/35 bg-black/50">
                      <img
                        src={
                          mem.imageUrl ||
                          createLuxuryPlaceholderDataUrl({
                            title: mem.title,
                            dateLabel: mem.dateLabel || `Chapter ${idx + 1}`,
                            accent: mem.accent || 'emerald',
                          })
                        }
                        alt={mem.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <label className="block text-center rounded-full bg-white/10 hover:bg-white/20 px-2 py-1 text-[11px] text-amber-100 cursor-pointer">
                      {mem.imageUrl ? 'Replace' : 'Upload'}
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => handleSingleMemoryUpload(idx, e.target.files?.[0])}
                      />
                    </label>
                  </div>

                  <div className="flex-1 space-y-2 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={mem.dateLabel || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDraft((prev) => ({
                            ...prev,
                            memories: prev.memories.map((m, i) =>
                              i === idx ? { ...m, dateLabel: val } : m
                            ),
                          }));
                        }}
                        className="w-28 rounded-lg border border-white/10 bg-black/40 px-2.5 py-1 text-xs text-emerald-300 focus:border-emerald-400 focus:outline-none"
                        placeholder="Chapter"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveMemorySlot(idx)}
                        title={
                          draft.memories.length <= 6
                            ? 'Clear photo back to placeholder'
                            : 'Remove frame'
                        }
                        className="text-white/45 hover:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <input
                      type="text"
                      value={mem.title || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDraft((prev) => ({
                          ...prev,
                          memories: prev.memories.map((m, i) =>
                            i === idx ? { ...m, title: val } : m
                          ),
                        }));
                      }}
                      className="w-full rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-sm font-medium text-amber-100 focus:border-amber-300 focus:outline-none"
                      placeholder="Memory title"
                    />

                    <textarea
                      rows={2}
                      value={mem.caption || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDraft((prev) => ({
                          ...prev,
                          memories: prev.memories.map((m, i) =>
                            i === idx ? { ...m, caption: val } : m
                          ),
                        }));
                      }}
                      className="w-full rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-xs text-slate-200 focus:border-violet-400 focus:outline-none resize-none"
                      placeholder="Write a romantic caption..."
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-4 sm:px-7 bg-black/30">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs text-slate-300 hover:text-white border border-white/15 hover:bg-white/5 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Placeholders</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-5 py-2 text-xs sm:text-sm text-slate-300 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs sm:text-sm font-semibold text-slate-950 bg-gradient-to-r from-emerald-300 via-amber-200 to-violet-300 shadow-[0_0_24px_rgba(16,185,129,0.4)] hover:brightness-110 cursor-pointer"
            >
              <Check className="h-4 w-4" />
              <span>Save Changes</span>
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

