"use client";

import { useEffect, useRef, useState } from "react";
import type {
  CheckpointResult,
  SocraticResponse,
  SocraticTurn,
} from "@/types";

interface SocraticDialogProps {
  lessonTitle: string;
  coreConcept: string;
  checkpointResult: CheckpointResult;
  checkpointAnswers: { question: string; answer: string }[];
  onPass: () => void;
  onFail: () => void;
}

const MAX_TURNS = 3;

export default function SocraticDialog({
  lessonTitle,
  coreConcept,
  checkpointResult,
  checkpointAnswers,
  onPass,
  onFail,
}: SocraticDialogProps) {
  const [turns, setTurns] = useState<SocraticTurn[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<string>("");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [passFeedback, setPassFeedback] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const startedRef = useRef(false);

  // Phase 1: 进入时拿第一轮追问
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    (async () => {
      try {
        const res = await fetch("/api/socratic", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phase: "start",
            lessonTitle,
            coreConcept,
            answers: checkpointAnswers,
            keyMisconceptions: checkpointResult.keyMisconceptions,
          }),
        });
        if (!res.ok) throw new Error("Failed to start socratic");
        const data: { question: string } = await res.json();
        setCurrentQuestion(data.question);
      } catch (e) {
        setError(e instanceof Error ? e.message : "启动苏格拉底对话失败");
      } finally {
        setLoading(false);
      }
    })();
  }, [lessonTitle, coreConcept, checkpointAnswers, checkpointResult]);

  // 自动滚到底部
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [turns, currentQuestion, passFeedback]);

  const turnNumber = turns.length + 1;
  const isLastTurn = turnNumber >= MAX_TURNS;

  async function handleSubmit() {
    if (!input.trim() || loading) return;
    const userAnswer = input.trim();
    setInput("");

    const newTurns: SocraticTurn[] = [
      ...turns,
      { question: currentQuestion, userAnswer },
    ];
    setTurns(newTurns);
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/socratic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phase: "evaluate",
          lessonTitle,
          coreConcept,
          answers: checkpointAnswers,
          keyMisconceptions: checkpointResult.keyMisconceptions,
          turns: newTurns,
          currentAnswer: userAnswer,
          turnNumber,
        }),
      });
      if (!res.ok) throw new Error("Failed to evaluate");
      const data: SocraticResponse = await res.json();

      if (data.passed) {
        setPassFeedback(data.feedback || "你想明白了，继续！");
        setCurrentQuestion("");
        setLoading(false);
        return;
      }

      // 未通过
      if (turnNumber >= MAX_TURNS) {
        // 3 轮用完，进入 fail 状态（不再继续，由用户点按钮回去重读）
        setCurrentQuestion("");
        setLoading(false);
        return;
      }

      // 继续追问
      setCurrentQuestion(data.nextQuestion || "");
      setLoading(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "评估失败");
      setLoading(false);
    }
  }

  const usedAllTurns =
    turns.length >= MAX_TURNS && !passFeedback;

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="bg-bg-card rounded-card border border-black/5 px-6 md:px-10 py-8 shadow-sm">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-full bg-mesh-sky/10 flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">🤔</span>
          </div>
          <h2 className="font-display font-extrabold text-2xl text-text-primary mb-1">
            苏格拉底引导
          </h2>
          <p className="text-text-secondary text-sm">
            {passFeedback
              ? "已想明白"
              : usedAllTurns
                ? "3 轮已用完"
                : `第 ${turnNumber} / ${MAX_TURNS} 轮`}
            {" · "}
            {lessonTitle}
          </p>
        </div>

        {/* Error banner */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-card px-5 py-3 text-red-700 text-sm mb-4">
            {error}
          </div>
        )}

        {/* Chat area */}
        <div
          ref={scrollRef}
          className="bg-bg-primary rounded-card border border-black/5 px-5 py-5 mb-5 max-h-[420px] overflow-y-auto"
        >
          <div className="space-y-4">
            {/* 历史 turns */}
            {turns.map((t, i) => (
              <div key={i} className="space-y-3">
                {/* AI 追问气泡（左侧） */}
                <div className="flex gap-2">
                  <div className="w-8 h-8 rounded-full bg-mesh-sky/15 flex items-center justify-center flex-shrink-0 text-sm">
                    🤔
                  </div>
                  <div className="bg-bg-card rounded-card border border-black/5 px-4 py-3 max-w-[85%]">
                    <p className="text-xs text-text-muted mb-1">
                      第 {i + 1} 轮追问
                    </p>
                    <p className="text-text-primary text-sm leading-relaxed">
                      {t.question}
                    </p>
                  </div>
                </div>
                {/* 用户回答气泡（右侧） */}
                <div className="flex gap-2 justify-end">
                  <div className="bg-mesh-warm/10 rounded-card border border-mesh-warm/20 px-4 py-3 max-w-[85%]">
                    <p className="text-text-primary text-sm leading-relaxed whitespace-pre-wrap">
                      {t.userAnswer}
                    </p>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-mesh-warm/15 flex items-center justify-center flex-shrink-0 text-sm">
                    我
                  </div>
                </div>
              </div>
            ))}

            {/* 当前追问（还没回答的那一轮） */}
            {currentQuestion && !passFeedback && (
              <div className="flex gap-2">
                <div className="w-8 h-8 rounded-full bg-mesh-sky/15 flex items-center justify-center flex-shrink-0 text-sm">
                  🤔
                </div>
                <div className="bg-bg-card rounded-card border border-black/5 px-4 py-3 max-w-[85%]">
                  <p className="text-xs text-text-muted mb-1">
                    第 {turnNumber} 轮追问
                  </p>
                  <p className="text-text-primary text-sm leading-relaxed">
                    {currentQuestion}
                  </p>
                </div>
              </div>
            )}

            {/* Loading dots */}
            {loading && (
              <div className="flex gap-2">
                <div className="w-8 h-8 rounded-full bg-mesh-sky/15 flex items-center justify-center flex-shrink-0 text-sm">
                  🤔
                </div>
                <div className="bg-bg-card rounded-card border border-black/5 px-4 py-3 inline-flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-mesh-sky/60 animate-pulse" />
                  <span
                    className="w-2 h-2 rounded-full bg-mesh-sky/60 animate-pulse"
                    style={{ animationDelay: "150ms" }}
                  />
                  <span
                    className="w-2 h-2 rounded-full bg-mesh-sky/60 animate-pulse"
                    style={{ animationDelay: "300ms" }}
                  />
                </div>
              </div>
            )}

            {/* 通过反馈 */}
            {passFeedback && (
              <div className="flex gap-2">
                <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 text-sm">
                  ✨
                </div>
                <div className="bg-green-50 rounded-card border border-green-200 px-4 py-3 max-w-[85%]">
                  <p className="text-green-800 text-sm leading-relaxed">
                    {passFeedback}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Input area / Action buttons */}
        {passFeedback ? (
          <div className="flex justify-center">
            <button
              onClick={onPass}
              className="inline-flex items-center gap-3 px-8 py-4 rounded-tag bg-text-primary text-bg-primary font-display font-semibold text-base hover:bg-text-primary/90 transition-colors"
            >
              继续下一课
              <span aria-hidden>→</span>
            </button>
          </div>
        ) : usedAllTurns ? (
          <div className="flex flex-col items-center gap-3">
            <p className="text-text-secondary text-sm text-center">
              这个概念可能需要换个角度重新理解一下，回到课程内容再读一遍会更顺。
            </p>
            <button
              onClick={onFail}
              className="inline-flex items-center gap-3 px-8 py-4 rounded-tag bg-mesh-warm text-white font-display font-semibold text-base hover:bg-mesh-warm/90 transition-colors"
            >
              返回课程重读
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                    e.preventDefault();
                    handleSubmit();
                  }
                }}
                placeholder="说说你的思考..."
                rows={3}
                disabled={loading || !currentQuestion}
                className="w-full bg-bg-primary rounded-card border border-black/5 px-5 py-4 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-mesh-sky/40 transition-colors resize-none disabled:opacity-50"
              />
              <div className="absolute right-3 bottom-3">
                <button
                  onClick={handleSubmit}
                  disabled={!input.trim() || loading || !currentQuestion}
                  className="px-4 py-2 bg-text-primary text-bg-primary rounded-tag text-sm font-medium hover:bg-text-primary/90 transition-colors disabled:opacity-30"
                >
                  我的思考
                </button>
              </div>
            </div>
            <p className="text-text-muted text-xs text-center">
              别急着给标准答案——把你脑子里真实的想法说出来就好
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
