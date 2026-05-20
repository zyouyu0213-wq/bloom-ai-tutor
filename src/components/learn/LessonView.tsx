"use client";

import ReactMarkdown from "react-markdown";
import type { LessonContent } from "@/types";

interface LessonViewProps {
  lessonIndex: number;
  totalLessons: number;
  content: LessonContent;
  onCheckpoint: () => void;
  onBackToSyllabus: () => void;
  loading?: boolean;
}

export default function LessonView({
  lessonIndex,
  totalLessons,
  content,
  onCheckpoint,
  onBackToSyllabus,
  loading,
}: LessonViewProps) {
  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* White card wrapper */}
      <div className="bg-bg-card rounded-card border border-black/5 px-8 md:px-12 py-10 shadow-sm">
        {/* Progress bar */}
        <div className="mb-10">
          <div className="flex items-center justify-between text-sm text-text-muted mb-2">
            <span>
              第 {lessonIndex + 1} / {totalLessons} 课
            </span>
            <span>
              {Math.round(((lessonIndex + 1) / totalLessons) * 100)}%
            </span>
          </div>
          <div className="h-2 bg-black/5 rounded-full overflow-hidden">
            <div
              className="h-full bg-mesh-warm rounded-full transition-all duration-500"
              style={{
                width: `${((lessonIndex + 1) / totalLessons) * 100}%`,
              }}
            />
          </div>
        </div>

        {/* Title */}
        <h1 className="font-display font-extrabold text-2xl md:text-4xl text-text-primary mb-8">
          {content.title}
        </h1>

        {/* Learning objectives */}
        <div className="bg-mesh-warm/5 rounded-card px-6 py-5 mb-10">
          <h3 className="font-display font-semibold text-base text-mesh-warm mb-3">
            📍 学习目标
          </h3>
          <ul className="space-y-2">
            {content.learningObjectives.map((obj, i) => (
              <li key={i} className="text-text-primary text-base flex gap-2">
                <span className="text-mesh-warm">•</span>
                {obj}
              </li>
            ))}
          </ul>
        </div>

        {/* Content sections */}
        <div className="space-y-10">
          <Section title="核心概念" content={content.coreConcept} />
          <Section title="为什么这样设计" content={content.whyDesignedThisWay} />
          <Section
            title="边界与例外"
            content={content.boundariesAndExceptions}
          />
          <Section title="常见误区" content={content.commonMisconceptions} />
        </div>

        {/* Summary */}
        <div className="mt-12 bg-bg-primary rounded-card border border-black/5 px-6 py-5">
          <h3 className="font-display font-semibold text-base text-text-primary mb-3">
            📝 小结
          </h3>
          <ul className="space-y-2.5">
            {content.summary.map((s, i) => (
              <li key={i} className="text-text-primary text-base flex gap-2">
                <span className="text-mesh-warm font-semibold">{i + 1}.</span>
                {s}
              </li>
            ))}
          </ul>
        </div>

        {/* Action buttons */}
        <div className="mt-12 pt-8 border-t border-black/5 flex items-center justify-between">
          <button
            onClick={onBackToSyllabus}
            className="inline-flex items-center gap-2 text-text-muted hover:text-text-secondary text-sm transition-colors"
          >
            <span aria-hidden>←</span>
            返回大纲
          </button>

          <button
            onClick={onCheckpoint}
            disabled={loading}
            className="inline-flex items-center gap-3 px-8 py-4 rounded-tag bg-mesh-warm text-white font-display font-semibold text-base hover:bg-mesh-warm/90 transition-colors disabled:opacity-50"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                正在生成检查题...
              </>
            ) : (
              <>
                开始检查
                <span aria-hidden>→</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, content }: { title: string; content: string }) {
  return (
    <div>
      <h2 className="font-display font-bold text-xl text-text-primary mb-4 flex items-center gap-2">
        <div className="w-1 h-5 bg-mesh-warm rounded-full" />
        {title}
      </h2>
      <div className="lesson-markdown text-text-primary text-base leading-relaxed">
        <ReactMarkdown>{content}</ReactMarkdown>
      </div>
    </div>
  );
}
