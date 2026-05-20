"use client";

import { useState } from "react";
import type { LearnerLevel } from "@/types";

interface SyllabusItem {
  id: string;
  title: string;
  description: string;
  keyConcepts: string[];
}

interface SyllabusViewProps {
  topic: string;
  level: LearnerLevel;
  summary: string;
  estimatedHours: number;
  syllabus: SyllabusItem[];
  onStart: (syllabus: SyllabusItem[]) => void;
  loading?: boolean;
}

const levelLabels: Record<LearnerLevel, string> = {
  zero: "零基础",
  some: "有基础",
  strong: "较强基础",
};

const levelColors: Record<LearnerLevel, string> = {
  zero: "bg-mesh-sky/15 text-mesh-sky",
  some: "bg-mesh-warm/15 text-mesh-warm",
  strong: "bg-green-100 text-green-700",
};

export default function SyllabusView({
  topic,
  level,
  summary,
  estimatedHours,
  syllabus: initialSyllabus,
  onStart,
  loading,
}: SyllabusViewProps) {
  const [syllabus, setSyllabus] = useState<SyllabusItem[]>(initialSyllabus);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");

  function handleEdit(index: number) {
    setEditingIndex(index);
    setEditTitle(syllabus[index].title);
    setEditDesc(syllabus[index].description);
  }

  function handleSaveEdit() {
    if (editingIndex === null || !editTitle.trim()) return;
    const updated = [...syllabus];
    updated[editingIndex] = {
      ...updated[editingIndex],
      title: editTitle.trim(),
      description: editDesc.trim(),
    };
    setSyllabus(updated);
    setEditingIndex(null);
  }

  function handleDelete(index: number) {
    if (syllabus.length <= 1) return;
    setSyllabus(syllabus.filter((_, i) => i !== index));
  }

  function handleMoveUp(index: number) {
    if (index === 0) return;
    const updated = [...syllabus];
    [updated[index - 1], updated[index]] = [updated[index], updated[index - 1]];
    setSyllabus(updated);
  }

  function handleMoveDown(index: number) {
    if (index === syllabus.length - 1) return;
    const updated = [...syllabus];
    [updated[index], updated[index + 1]] = [updated[index + 1], updated[index]];
    setSyllabus(updated);
  }

  function handleAdd() {
    if (!newTitle.trim()) return;
    setSyllabus([
      ...syllabus,
      {
        id: `lesson-${syllabus.length + 1}-${Date.now()}`,
        title: newTitle.trim(),
        description: newDesc.trim(),
        keyConcepts: [],
      },
    ]);
    setNewTitle("");
    setNewDesc("");
    setAdding(false);
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <span
          className={`inline-block px-3 py-1 rounded-tag text-xs font-medium mb-4 ${levelColors[level]}`}
        >
          {levelLabels[level]}
        </span>
        <h2 className="font-display font-extrabold text-2xl text-text-primary mb-2">
          {topic}
        </h2>
        <p className="text-text-secondary text-sm">{summary}</p>
        <div className="flex items-center justify-center gap-4 mt-3 text-text-muted text-xs">
          <span>{syllabus.length} 课</span>
          <span>·</span>
          <span>预计 {estimatedHours} 小时</span>
        </div>
      </div>

      {/* Edit hint */}
      <p className="text-text-muted text-xs text-center mb-4">
        你可以编辑、删除、调整顺序或添加课程，满意后点击「开始学习」
      </p>

      {/* Syllabus list */}
      <div className="bg-bg-card rounded-card border border-black/5 overflow-hidden mb-4">
        {syllabus.map((item, i) => (
          <div
            key={item.id}
            className={`px-6 py-4 ${i !== syllabus.length - 1 ? "border-b border-black/5" : ""}`}
          >
            {editingIndex === i ? (
              /* Editing mode */
              <div className="space-y-3">
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full bg-bg-primary rounded-tag border border-mesh-warm/30 px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-mesh-warm/50"
                  placeholder="课程标题"
                  autoFocus
                />
                <input
                  type="text"
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full bg-bg-primary rounded-tag border border-black/10 px-3 py-2 text-text-secondary text-xs focus:outline-none focus:border-mesh-warm/30"
                  placeholder="课程简介（可选）"
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleSaveEdit}
                    disabled={!editTitle.trim()}
                    className="px-3 py-1.5 bg-text-primary text-bg-primary rounded-tag text-xs font-medium disabled:opacity-30"
                  >
                    保存
                  </button>
                  <button
                    onClick={() => setEditingIndex(null)}
                    className="px-3 py-1.5 text-text-muted text-xs hover:text-text-secondary"
                  >
                    取消
                  </button>
                </div>
              </div>
            ) : (
              /* Display mode */
              <div className="flex items-start gap-4 group">
                <div className="w-8 h-8 rounded-full bg-mesh-warm/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-mesh-warm text-sm font-semibold">
                    {i + 1}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-display font-semibold text-text-primary text-sm">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="text-text-muted text-sm mt-1">
                      {item.description}
                    </p>
                  )}
                  {item.keyConcepts.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {item.keyConcepts.map((c) => (
                        <span
                          key={c}
                          className="px-2 py-0.5 bg-black/[0.03] rounded text-text-muted text-xs"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                {/* Action buttons */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                  <button
                    onClick={() => handleMoveUp(i)}
                    disabled={i === 0}
                    className="w-7 h-7 flex items-center justify-center rounded text-text-muted hover:bg-black/5 disabled:opacity-20"
                    title="上移"
                  >
                    ↑
                  </button>
                  <button
                    onClick={() => handleMoveDown(i)}
                    disabled={i === syllabus.length - 1}
                    className="w-7 h-7 flex items-center justify-center rounded text-text-muted hover:bg-black/5 disabled:opacity-20"
                    title="下移"
                  >
                    ↓
                  </button>
                  <button
                    onClick={() => handleEdit(i)}
                    className="w-7 h-7 flex items-center justify-center rounded text-text-muted hover:bg-black/5 hover:text-mesh-warm"
                    title="编辑"
                  >
                    ✎
                  </button>
                  <button
                    onClick={() => handleDelete(i)}
                    disabled={syllabus.length <= 1}
                    className="w-7 h-7 flex items-center justify-center rounded text-text-muted hover:bg-red-50 hover:text-red-500 disabled:opacity-20"
                    title="删除"
                  >
                    ✕
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add lesson */}
      {adding ? (
        <div className="bg-bg-card rounded-card border border-dashed border-mesh-warm/30 px-6 py-4 mb-8 space-y-3">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="w-full bg-bg-primary rounded-tag border border-black/10 px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-mesh-warm/30"
            placeholder="新课程标题"
            autoFocus
          />
          <input
            type="text"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            className="w-full bg-bg-primary rounded-tag border border-black/10 px-3 py-2 text-text-secondary text-xs focus:outline-none focus:border-mesh-warm/30"
            placeholder="课程简介（可选）"
          />
          <div className="flex gap-2">
            <button
              onClick={handleAdd}
              disabled={!newTitle.trim()}
              className="px-3 py-1.5 bg-text-primary text-bg-primary rounded-tag text-xs font-medium disabled:opacity-30"
            >
              添加
            </button>
            <button
              onClick={() => { setAdding(false); setNewTitle(""); setNewDesc(""); }}
              className="px-3 py-1.5 text-text-muted text-xs hover:text-text-secondary"
            >
              取消
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setAdding(true)}
          className="w-full mb-8 py-3 border border-dashed border-black/10 rounded-card text-text-muted text-sm hover:border-mesh-warm/30 hover:text-mesh-warm transition-colors"
        >
          + 添加课程
        </button>
      )}

      {/* Start button */}
      <div className="text-center">
        <button
          onClick={() => onStart(syllabus)}
          disabled={loading || syllabus.length === 0}
          className="inline-flex items-center gap-3 px-10 py-4 rounded-tag bg-text-primary text-bg-primary font-display font-semibold text-base hover:bg-text-primary/90 transition-colors disabled:opacity-50"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-bg-primary/30 border-t-bg-primary rounded-full animate-spin" />
              正在生成第一课...
            </>
          ) : (
            <>
              开始学习
              <span aria-hidden>→</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
