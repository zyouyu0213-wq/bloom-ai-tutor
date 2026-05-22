"use client";

import { useState } from "react";
import Link from "next/link";
import TopicInput from "@/components/learn/TopicInput";
import PreAssessment from "@/components/learn/PreAssessment";
import SyllabusView from "@/components/learn/SyllabusView";
import LessonView from "@/components/learn/LessonView";
import CheckpointView from "@/components/learn/CheckpointView";
import SocraticDialog from "@/components/learn/SocraticDialog";
import type {
  LearnerLevel,
  LessonContent,
  LearningPhase,
  CheckpointQuestion,
  CheckpointResult,
} from "@/types";

interface SyllabusItem {
  id: string;
  title: string;
  description: string;
  keyConcepts: string[];
}

interface AssessData {
  intro: string;
  questions: { id: number; question: string }[];
}

interface EvalData {
  level: LearnerLevel;
  summary: string;
  strengths: string[];
  gaps: string[];
}

interface SyllabusData {
  totalLessons: number;
  estimatedHours: number;
  syllabus: SyllabusItem[];
}

export default function LearnPage() {
  const [phase, setPhase] = useState<LearningPhase>("topic_selection");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // State across phases
  const [topic, setTopic] = useState("");
  const [assessData, setAssessData] = useState<AssessData | null>(null);
  const [evalData, setEvalData] = useState<EvalData | null>(null);
  const [syllabusData, setSyllabusData] = useState<SyllabusData | null>(null);
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const [lessonContent, setLessonContent] = useState<LessonContent | null>(
    null
  );

  // Checkpoint state
  const [checkpointQuestions, setCheckpointQuestions] = useState<
    CheckpointQuestion[]
  >([]);
  const [checkpointResult, setCheckpointResult] =
    useState<CheckpointResult | null>(null);
  const [checkpointAnswers, setCheckpointAnswers] = useState<
    { question: string; answer: string }[]
  >([]);

  // Phase 1: Topic selected → generate assessment questions
  async function handleTopicSubmit(selectedTopic: string) {
    setTopic(selectedTopic);
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/assess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: selectedTopic, phase: "generate" }),
      });
      if (!res.ok) throw new Error("Failed to generate questions");
      const data: AssessData = await res.json();
      setAssessData(data);
      setPhase("pre_assessment");
    } catch (e) {
      setError(e instanceof Error ? e.message : "生成评估问题失败");
    } finally {
      setLoading(false);
    }
  }

  // Phase 2: Assessment answers → evaluate level → generate syllabus
  async function handleAssessComplete(
    answers: { question: string; answer: string }[]
  ) {
    setLoading(true);
    setError(null);

    try {
      const evalRes = await fetch("/api/assess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, phase: "evaluate", answers }),
      });
      if (!evalRes.ok) throw new Error("Failed to evaluate");
      const evalResult: EvalData = await evalRes.json();
      setEvalData(evalResult);

      const syllRes = await fetch("/api/syllabus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          level: evalResult.level,
          strengths: evalResult.strengths,
          gaps: evalResult.gaps,
        }),
      });
      if (!syllRes.ok) throw new Error("Failed to generate syllabus");
      const syllResult: SyllabusData = await syllRes.json();
      setSyllabusData(syllResult);

      setPhase("studying");
    } catch (e) {
      setError(e instanceof Error ? e.message : "评估失败");
    } finally {
      setLoading(false);
    }
  }

  // Phase 3: Generate lesson content
  async function handleStartLesson(editedSyllabus?: SyllabusItem[]) {
    if (!syllabusData || !evalData) return;
    if (editedSyllabus) {
      setSyllabusData({
        ...syllabusData,
        syllabus: editedSyllabus,
        totalLessons: editedSyllabus.length,
      });
    }
    const activeSyllabus = editedSyllabus || syllabusData.syllabus;
    setLoading(true);
    setError(null);
    setCheckpointResult(null);
    setCheckpointQuestions([]);
    setCheckpointAnswers([]);

    const lesson = activeSyllabus[currentLessonIndex];
    try {
      const res = await fetch("/api/lesson", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          lessonTitle: lesson.title,
          keyConcepts: lesson.keyConcepts,
          level: evalData.level,
          lessonIndex: currentLessonIndex,
          totalLessons: activeSyllabus.length,
        }),
      });
      if (!res.ok) throw new Error("Failed to generate lesson");
      const content: LessonContent = await res.json();
      setLessonContent(content);
      setPhase("studying"); // Show lesson in studying phase
    } catch (e) {
      setError(e instanceof Error ? e.message : "生成课程失败");
    } finally {
      setLoading(false);
    }
  }

  // Phase 4: Generate checkpoint questions
  async function handleStartCheckpoint() {
    if (!lessonContent) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/checkpoint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phase: "generate",
          lessonTitle: lessonContent.title,
          learningObjectives: lessonContent.learningObjectives,
          coreConcept: lessonContent.coreConcept,
          summary: lessonContent.summary,
        }),
      });
      if (!res.ok) throw new Error("Failed to generate checkpoint");
      const data: { questions: CheckpointQuestion[] } = await res.json();
      setCheckpointQuestions(data.questions);
      setCheckpointResult(null);
      setPhase("checkpoint");
    } catch (e) {
      setError(e instanceof Error ? e.message : "生成检查题失败");
    } finally {
      setLoading(false);
    }
  }

  // Phase 5: Evaluate checkpoint answers
  async function handleCheckpointSubmit(
    answers: { question: string; answer: string }[]
  ) {
    if (!lessonContent) return;
    setLoading(true);
    setError(null);
    setCheckpointAnswers(answers);

    try {
      const res = await fetch("/api/checkpoint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phase: "evaluate",
          lessonTitle: lessonContent.title,
          learningObjectives: lessonContent.learningObjectives,
          questions: checkpointQuestions,
          answers,
        }),
      });
      if (!res.ok) throw new Error("Failed to evaluate checkpoint");
      const result: CheckpointResult = await res.json();
      setCheckpointResult(result);
      if (result.nextAction === "socratic") {
        setPhase("socratic");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "评估失败");
    } finally {
      setLoading(false);
    }
  }

  // Load next lesson
  async function handleNextLesson() {
    if (!syllabusData || !evalData) return;
    if (currentLessonIndex >= syllabusData.totalLessons - 1) {
      // All done
      setLessonContent(null);
      setCheckpointQuestions([]);
      setCheckpointResult(null);
      setCheckpointAnswers([]);
      setPhase("result");
      return;
    }
    const nextIndex = currentLessonIndex + 1;
    setCurrentLessonIndex(nextIndex);
    setLessonContent(null);
    setCheckpointQuestions([]);
    setCheckpointResult(null);
    setCheckpointAnswers([]);
    setLoading(true);
    setError(null);

    const lesson = syllabusData.syllabus[nextIndex];
    try {
      const res = await fetch("/api/lesson", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          lessonTitle: lesson.title,
          keyConcepts: lesson.keyConcepts,
          level: evalData.level,
          lessonIndex: nextIndex,
          totalLessons: syllabusData.totalLessons,
        }),
      });
      if (!res.ok) throw new Error("Failed to generate lesson");
      const content: LessonContent = await res.json();
      setLessonContent(content);
      setPhase("studying");
    } catch (e) {
      setError(e instanceof Error ? e.message : "生成课程失败");
    } finally {
      setLoading(false);
    }
  }

  // Retry current lesson
  function handleRetry() {
    setCheckpointQuestions([]);
    setCheckpointResult(null);
    setCheckpointAnswers([]);
    setPhase("studying"); // Go back to lesson content
  }

  return (
    <main className="h-screen overflow-y-auto">
      <div className="min-h-screen flex flex-col px-6 py-8">
        {/* Top nav */}
        <div className="flex items-center justify-between mb-8 max-w-3xl mx-auto w-full">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-text-muted hover:text-text-secondary text-sm transition-colors"
          >
            <span aria-hidden>←</span>
            首页
          </Link>
          {topic && (
            <span className="text-text-muted text-sm truncate ml-4">
              {topic}
            </span>
          )}
        </div>

        {/* Error banner */}
        {error && (
          <div className="max-w-3xl mx-auto w-full mb-6">
            <div className="bg-red-50 border border-red-200 rounded-card px-5 py-3 text-red-700 text-sm flex items-center justify-between">
              <span>{error}</span>
              <button
                onClick={() => setError(null)}
                className="text-red-400 hover:text-red-600 ml-3"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Content area */}
        <div className="flex-1 flex items-start justify-center pt-4">
          {/* Phase: Topic selection */}
          {phase === "topic_selection" && (
            <TopicInput onSubmit={handleTopicSubmit} loading={loading} />
          )}

          {/* Phase: Pre-assessment */}
          {phase === "pre_assessment" && assessData && (
            <PreAssessment
              intro={assessData.intro}
              questions={assessData.questions}
              onComplete={handleAssessComplete}
              loading={loading}
            />
          )}

          {/* Phase: Syllabus / Lesson content */}
          {phase === "studying" && syllabusData && evalData && (
            <>
              {!lessonContent ? (
                <SyllabusView
                  topic={topic}
                  level={evalData.level}
                  summary={evalData.summary}
                  estimatedHours={syllabusData.estimatedHours}
                  syllabus={syllabusData.syllabus}
                  onStart={handleStartLesson}
                  loading={loading}
                />
              ) : (
                <LessonView
                  lessonIndex={currentLessonIndex}
                  totalLessons={syllabusData.totalLessons}
                  content={lessonContent}
                  onCheckpoint={handleStartCheckpoint}
                  onBackToSyllabus={() => {
                    setLessonContent(null);
                  }}
                  loading={loading}
                />
              )}
            </>
          )}

          {/* Phase: Checkpoint */}
          {phase === "checkpoint" &&
            checkpointQuestions.length > 0 &&
            syllabusData && (
              <CheckpointView
                lessonTitle={lessonContent?.title || ""}
                questions={checkpointQuestions}
                onSubmit={handleCheckpointSubmit}
                result={checkpointResult}
                onNextLesson={handleNextLesson}
                onRetry={handleRetry}
                loading={loading}
                isLastLesson={
                  currentLessonIndex === syllabusData.totalLessons - 1
                }
              />
            )}

          {/* Phase: Socratic dialog */}
          {phase === "socratic" &&
            lessonContent &&
            checkpointResult &&
            checkpointAnswers.length > 0 && (
              <SocraticDialog
                lessonTitle={lessonContent.title}
                coreConcept={lessonContent.coreConcept}
                checkpointResult={checkpointResult}
                checkpointAnswers={checkpointAnswers}
                onPass={handleNextLesson}
                onFail={handleRetry}
              />
            )}

          {/* Phase: Course complete */}
          {phase === "result" && (
            <div className="w-full max-w-md mx-auto text-center">
              <div className="bg-bg-card rounded-card border border-black/5 px-8 py-12 shadow-sm">
                <div className="w-20 h-20 rounded-full bg-mesh-warm/10 flex items-center justify-center mx-auto mb-6">
                  <span className="text-4xl">🎓</span>
                </div>
                <h2 className="font-display font-extrabold text-2xl text-text-primary mb-3">
                  课程完成！
                </h2>
                <p className="text-text-secondary text-base mb-8">
                  恭喜你完成了「{topic}」的全部课程。
                </p>
                <div className="flex flex-col gap-3">
                  <Link
                    href="/learn"
                    onClick={() => window.location.reload()}
                    className="inline-flex items-center justify-center gap-3 px-8 py-4 rounded-tag bg-text-primary text-bg-primary font-display font-semibold text-base hover:bg-text-primary/90 transition-colors"
                  >
                    学习新主题
                  </Link>
                  <Link
                    href="/"
                    className="text-text-muted hover:text-text-secondary text-sm transition-colors"
                  >
                    返回首页
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Loading overlay for topic selection */}
          {phase === "topic_selection" && loading && (
            <div className="fixed inset-0 bg-bg-primary/60 flex items-center justify-center z-50">
              <div className="bg-bg-card rounded-card border border-black/5 px-8 py-6 flex items-center gap-3 shadow-lg">
                <div className="w-5 h-5 border-2 border-mesh-warm/30 border-t-mesh-warm rounded-full animate-spin" />
                <span className="text-text-secondary">
                  正在为「{topic}」准备评估问题...
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
