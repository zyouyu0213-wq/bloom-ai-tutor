"use client";

import { useState } from "react";
import type { CheckpointQuestion, CheckpointResult, MasteryLevel } from "@/types";

interface CheckpointViewProps {
  lessonTitle: string;
  questions: CheckpointQuestion[];
  onSubmit: (answers: { question: string; answer: string }[]) => void;
  result: CheckpointResult | null;
  onNextLesson: () => void;
  onRetry: () => void;
  loading?: boolean;
  isLastLesson: boolean;
}

const typeLabels: Record<string, string> = {
  concept: "概念确认",
  application: "理解应用",
  example: "举例验证",
  boundary: "边界思考",
};

const masteryLabels: Record<MasteryLevel, string> = {
  complete: "完全掌握",
  basic: "基本掌握",
  partial: "部分理解",
  not_understood: "尚未理解",
};

const masteryColors: Record<MasteryLevel, string> = {
  complete: "bg-green-100 text-green-700 border-green-200",
  basic: "bg-blue-50 text-blue-700 border-blue-200",
  partial: "bg-yellow-50 text-yellow-700 border-yellow-200",
  not_understood: "bg-red-50 text-red-700 border-red-200",
};

export default function CheckpointView({
  lessonTitle,
  questions,
  onSubmit,
  result,
  onNextLesson,
  onRetry,
  loading,
  isLastLesson,
}: CheckpointViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<{ question: string; answer: string }[]>([]);
  const [input, setInput] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const currentQ = questions[currentIndex];
  const isLast = currentIndex === questions.length - 1;
  const canPass = result && (result.masteryLevel === "complete" || result.masteryLevel === "basic");

  function handleSubmitAnswer() {
    if (!input.trim()) return;

    if (editingIndex !== null) {
      const updated = [...answers];
      updated[editingIndex] = { ...updated[editingIndex], answer: input.trim() };
      setAnswers(updated);
      setInput("");
      setEditingIndex(null);
      return;
    }

    const newAnswers = [
      ...answers,
      { question: currentQ.question, answer: input.trim() },
    ];
    setAnswers(newAnswers);
    setInput("");

    if (isLast) {
      onSubmit(newAnswers);
    } else {
      setCurrentIndex(currentIndex + 1);
    }
  }

  function handleEditAnswer(index: number) {
    setEditingIndex(index);
    setInput(answers[index].answer);
  }

  function handleCancelEdit() {
    setEditingIndex(null);
    setInput("");
  }

  // Show result
  if (result) {
    return (
      <div className="w-full max-w-2xl mx-auto">
        <div className="bg-bg-card rounded-card border border-black/5 px-8 md:px-12 py-10 shadow-sm">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-full bg-mesh-warm/10 flex items-center justify-center mx-auto mb-5">
              <span className="text-3xl">
                {canPass ? "🎉" : "💪"}
              </span>
            </div>
            <h2 className="font-display font-extrabold text-2xl text-text-primary mb-2">
              检查站结果
            </h2>
            <p className="text-text-secondary text-sm">{lessonTitle}</p>
          </div>

          {/* Mastery badge */}
          <div className="flex justify-center mb-8">
            <span
              className={`inline-block px-5 py-2 rounded-card border text-base font-semibold ${masteryColors[result.masteryLevel]}`}
            >
              {masteryLabels[result.masteryLevel]}
            </span>
          </div>

          {/* Feedback */}
          <div className="bg-bg-primary rounded-card border border-black/5 px-6 py-5 mb-8">
            <p className="text-text-primary text-base leading-relaxed">
              {result.feedback}
            </p>
          </div>

          {/* Misconceptions */}
          {result.keyMisconceptions.length > 0 && (
            <div className="bg-yellow-50 rounded-card border border-yellow-200 px-6 py-5 mb-8">
              <h3 className="font-display font-semibold text-sm text-yellow-700 mb-3">
                需要注意的误区
              </h3>
              <ul className="space-y-1.5">
                {result.keyMisconceptions.map((m, i) => (
                  <li key={i} className="text-yellow-800 text-sm flex gap-2">
                    <span>•</span>
                    {m}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-col items-center gap-3">
            {canPass ? (
              <button
                onClick={onNextLesson}
                className="inline-flex items-center gap-3 px-8 py-4 rounded-tag bg-text-primary text-bg-primary font-display font-semibold text-base hover:bg-text-primary/90 transition-colors"
              >
                {isLastLesson ? "完成课程 🎉" : (
                  <>
                    下一课
                    <span aria-hidden>→</span>
                  </>
                )}
              </button>
            ) : result.masteryLevel === "not_understood" ? (
              /* 尚未理解：只能重新学习，不能跳过 */
              <button
                onClick={onRetry}
                className="inline-flex items-center gap-3 px-8 py-4 rounded-tag bg-mesh-warm text-white font-display font-semibold text-base hover:bg-mesh-warm/90 transition-colors"
              >
                重新学习本课
              </button>
            ) : (
              /* 部分理解：可以重新学习，也可以跳过 */
              <>
                <button
                  onClick={onRetry}
                  className="inline-flex items-center gap-3 px-8 py-4 rounded-tag bg-mesh-warm text-white font-display font-semibold text-base hover:bg-mesh-warm/90 transition-colors"
                >
                  重新学习本课
                </button>
                <button
                  onClick={onNextLesson}
                  className="inline-flex items-center gap-3 px-8 py-4 rounded-tag bg-mesh-sky text-white font-display font-semibold text-base hover:bg-mesh-sky/90 transition-colors"
                >
                  {isLastLesson ? "跳过，完成课程" : "跳过，继续下一课 →"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Show questions
  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="bg-bg-card rounded-card border border-black/5 px-8 md:px-12 py-10 shadow-sm">
        {/* Back to lesson */}
        <div className="mb-6">
          <button
            onClick={onRetry}
            className="inline-flex items-center gap-2 text-text-muted hover:text-text-secondary text-sm transition-colors"
          >
            <span aria-hidden>←</span>
            返回课程内容
          </button>
        </div>

        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-full bg-mesh-warm/10 flex items-center justify-center mx-auto mb-5">
            <span className="text-2xl">📝</span>
          </div>
          <h2 className="font-display font-extrabold text-2xl text-text-primary mb-2">
            检查站
          </h2>
          <p className="text-text-secondary text-sm">
            请认真回答以下问题，我会根据你的回答决定下一步
          </p>
        </div>

        {/* Answered questions */}
        <div className="space-y-4 mb-6">
          {answers.map((a, i) => (
            <div key={i} className="space-y-2">
              <div className="bg-mesh-warm/5 rounded-card px-5 py-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-mesh-warm text-xs font-medium">
                    {typeLabels[questions[i].type]}
                  </span>
                  {!questions[i].required && (
                    <span className="text-text-muted text-xs">（可选）</span>
                  )}
                </div>
                <p className="text-text-primary text-sm font-medium">
                  {a.question}
                </p>
              </div>
              <button
                onClick={() => handleEditAnswer(i)}
                className="bg-bg-primary rounded-card border border-black/5 px-5 py-3 ml-6 w-[calc(100%-1.5rem)] text-left group hover:border-mesh-warm/30 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-text-secondary text-sm">{a.answer}</p>
                  <span className="text-text-muted text-xs opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                    点击修改
                  </span>
                </div>
              </button>
            </div>
          ))}
        </div>

        {/* Editing a previous answer */}
        {editingIndex !== null && !loading && (
          <div className="space-y-4">
            <div className="bg-mesh-sky/10 rounded-card px-5 py-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-mesh-sky text-xs font-medium">
                  修改 Q{editingIndex + 1} · {typeLabels[questions[editingIndex].type]}
                </span>
              </div>
              <p className="text-text-primary font-medium">
                {answers[editingIndex].question}
              </p>
            </div>

            <div className="relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="修改你的回答..."
                rows={3}
                autoFocus
                className="w-full bg-bg-primary rounded-card border border-mesh-sky/30 px-5 py-4 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-mesh-sky/50 transition-colors resize-none"
              />
              <div className="absolute right-3 bottom-3 flex gap-2">
                <button
                  onClick={handleCancelEdit}
                  className="px-3 py-2 text-text-muted text-sm hover:text-text-secondary transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleSubmitAnswer}
                  disabled={!input.trim()}
                  className="px-4 py-2 bg-text-primary text-bg-primary rounded-tag text-sm font-medium hover:bg-text-primary/90 transition-colors disabled:opacity-30"
                >
                  保存修改
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Current question */}
        {!loading && editingIndex === null && currentIndex < questions.length && (
          <div className="space-y-4">
            <div className="bg-mesh-warm/5 rounded-card px-5 py-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-mesh-warm text-xs font-medium">
                  Q{currentIndex + 1}/{questions.length} · {typeLabels[currentQ.type]}
                </span>
                {!currentQ.required && (
                  <span className="text-text-muted text-xs">（可选，可跳过）</span>
                )}
              </div>
              <p className="text-text-primary font-medium">
                {currentQ.question}
              </p>
            </div>

            <div className="relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="输入你的回答..."
                rows={3}
                className="w-full bg-bg-primary rounded-card border border-black/5 px-5 py-4 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-mesh-warm/40 transition-colors resize-none"
              />
              <div className="absolute right-3 bottom-3 flex gap-2">
                {!currentQ.required && (
                  <button
                    onClick={() => {
                      const newAnswers = [
                        ...answers,
                        { question: currentQ.question, answer: "（跳过）" },
                      ];
                      setAnswers(newAnswers);
                      setInput("");
                      if (isLast) {
                        onSubmit(newAnswers);
                      } else {
                        setCurrentIndex(currentIndex + 1);
                      }
                    }}
                    className="px-3 py-2 text-text-muted text-sm hover:text-text-secondary transition-colors"
                  >
                    跳过
                  </button>
                )}
                <button
                  onClick={handleSubmitAnswer}
                  disabled={!input.trim()}
                  className="px-4 py-2 bg-text-primary text-bg-primary rounded-tag text-sm font-medium hover:bg-text-primary/90 transition-colors disabled:opacity-30"
                >
                  {isLast ? "提交" : "下一题"}
                </button>
              </div>
            </div>

            <p className="text-text-muted text-sm text-center">
              不用担心答错——错误是最好的学习机会
            </p>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="text-center py-8">
            <div className="inline-flex items-center gap-2 text-text-secondary">
              <div className="w-4 h-4 border-2 border-mesh-warm/30 border-t-mesh-warm rounded-full animate-spin" />
              正在评估你的回答...
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
