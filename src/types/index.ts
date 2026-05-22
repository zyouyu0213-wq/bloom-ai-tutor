// 掌握度等级
export type MasteryLevel = "complete" | "basic" | "partial" | "not_understood";

// 学习者水平
export type LearnerLevel = "zero" | "some" | "strong";

// 课程状态
export type LessonStatus = "locked" | "current" | "completed";

// 学习进度（存储在 localStorage）
export interface LearningProgress {
  topic: string;
  learnerLevel: LearnerLevel;
  syllabus: SyllabusItem[];
  currentLessonIndex: number;
  lessons: LessonRecord[];
  createdAt: string;
  lastStudiedAt: string;
}

// 课程大纲项
export interface SyllabusItem {
  id: string;
  title: string;
  status: LessonStatus;
}

// 单课记录
export interface LessonRecord {
  id: string;
  title: string;
  completedAt: string | null;
  masteryLevel: MasteryLevel | null;
  keyMisconceptions: string[];
}

// 课程内容（AI 生成）
export interface LessonContent {
  title: string;
  learningObjectives: string[];
  coreConcept: string;
  whyDesignedThisWay: string;
  boundariesAndExceptions: string;
  commonMisconceptions: string;
  summary: string[];
}

// 检查站问题
export interface CheckpointQuestion {
  type: "concept" | "application" | "example" | "boundary";
  question: string;
  required: boolean;
}

// 检查站结果
export interface CheckpointResult {
  masteryLevel: MasteryLevel;
  feedback: string;
  nextAction: "next_lesson" | "socratic" | "supplementary";
  keyMisconceptions: string[];
}

// 对话消息
export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

// 苏格拉底对话单轮记录
export interface SocraticTurn {
  question: string;
  userAnswer: string;
}

// 苏格拉底 API 响应
export interface SocraticResponse {
  passed: boolean;
  nextQuestion?: string;
  feedback?: string;
}

// 学习阶段
export type LearningPhase =
  | "topic_selection"
  | "pre_assessment"
  | "studying"
  | "checkpoint"
  | "socratic"
  | "result";
