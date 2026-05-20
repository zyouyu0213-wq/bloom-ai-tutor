"use client";

import { useState } from "react";

interface AssessQuestion {
  id: number;
  question: string;
}

interface PreAssessmentProps {
  intro: string;
  questions: AssessQuestion[];
  onComplete: (answers: { question: string; answer: string }[]) => void;
  loading?: boolean;
}

export default function PreAssessment({
  intro,
  questions,
  onComplete,
  loading,
}: PreAssessmentProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<{ question: string; answer: string }[]>(
    []
  );
  const [input, setInput] = useState("");

  const currentQ = questions[currentIndex];
  const isLast = currentIndex === questions.length - 1;

  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  function handleSubmitAnswer() {
    if (!input.trim()) return;

    if (editingIndex !== null) {
      // Editing a previous answer
      const updated = [...answers];
      updated[editingIndex] = { ...updated[editingIndex], answer: input.trim() };
      setAnswers(updated);
      setInput("");
      setEditingIndex(null);
      // Stay on current question
      return;
    }

    const newAnswers = [
      ...answers,
      { question: currentQ.question, answer: input.trim() },
    ];
    setAnswers(newAnswers);
    setInput("");

    if (isLast) {
      onComplete(newAnswers);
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

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <div className="w-14 h-14 rounded-full bg-mesh-warm/10 flex items-center justify-center mx-auto mb-5">
          <span className="text-2xl">💬</span>
        </div>
        <h2 className="font-display font-extrabold text-2xl text-text-primary mb-2">
          前置评估
        </h2>
        <p className="text-text-secondary text-sm">{intro}</p>
      </div>

      {/* Answered questions */}
      <div className="space-y-4 mb-6">
        {answers.map((a, i) => (
          <div key={i} className="space-y-2">
            <div className="bg-mesh-warm/5 rounded-card px-5 py-3">
              <p className="text-text-primary text-sm font-medium">
                Q{i + 1}. {a.question}
              </p>
            </div>
            <button
              onClick={() => handleEditAnswer(i)}
              className="bg-bg-card rounded-card border border-black/5 px-5 py-3 ml-6 w-[calc(100%-1.5rem)] text-left group hover:border-mesh-warm/30 transition-colors"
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
            <p className="text-text-primary font-medium">
              <span className="text-mesh-sky mr-2">
                修改 Q{editingIndex + 1}
              </span>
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
              className="w-full bg-bg-card rounded-card border border-mesh-sky/30 px-5 py-4 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-mesh-sky/50 transition-colors resize-none"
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
            <p className="text-text-primary font-medium">
              <span className="text-mesh-warm mr-2">
                Q{currentIndex + 1}/{questions.length}
              </span>
              {currentQ.question}
            </p>
          </div>

          <div className="relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="输入你的回答..."
              rows={3}
              className="w-full bg-bg-card rounded-card border border-black/5 px-5 py-4 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-mesh-warm/40 transition-colors resize-none"
            />
            <button
              onClick={handleSubmitAnswer}
              disabled={!input.trim()}
              className="absolute right-3 bottom-3 px-4 py-2 bg-text-primary text-bg-primary rounded-tag text-sm font-medium hover:bg-text-primary/90 transition-colors disabled:opacity-30"
            >
              {isLast ? "提交评估" : "下一题"}
            </button>
          </div>

          <p className="text-text-muted text-sm text-center">
            不用担心答错——这不是考试，只是帮助 AI 了解你的水平，定制最适合你的学习路径
          </p>
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div className="text-center py-8">
          <div className="inline-flex items-center gap-2 text-text-secondary">
            <div className="w-4 h-4 border-2 border-mesh-warm/30 border-t-mesh-warm rounded-full animate-spin" />
            正在分析你的水平...
          </div>
        </div>
      )}
    </div>
  );
}
