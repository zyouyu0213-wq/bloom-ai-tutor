import { NextResponse } from "next/server";
import { callLLMForJSON } from "@/lib/llm";
import type { LearnerLevel } from "@/types";

export async function POST(req: Request) {
  const { topic, level, strengths, gaps } = (await req.json()) as {
    topic: string;
    level: LearnerLevel;
    strengths: string[];
    gaps: string[];
  };

  const levelStrategy: Record<LearnerLevel, string> = {
    zero: "从第一课开始，语言口语化，多用生活类比。每课聚焦 1 个核心概念。",
    some: "跳过已掌握的基础单元，从薄弱点切入。每课可聚焦 1-2 个概念。",
    strong:
      "快速过基础，重点放在深度和边界案例。可以适当合并简单概念。",
  };

  const systemPrompt = `你是一位经验丰富的课程设计师，基于 Bloom 掌握学习理论设计个性化课程大纲。

设计原则：
- 遵循"脚手架原则"：从已知推向未知，每课建立在前一课之上
- 每课聚焦 1～2 个核心概念，不贪多
- 课程数量控制在 5～8 课（Demo 级别）
- 大纲应该覆盖该主题的核心知识点

学生水平：${level}
教学策略：${levelStrategy[level]}

输出 JSON 格式。`;

  const userContent = `学习主题：${topic}
学生已掌握：${strengths.length > 0 ? strengths.join("、") : "无"}
学生薄弱点：${gaps.length > 0 ? gaps.join("、") : "无"}

请设计一份个性化的课程大纲。

输出格式：
{
  "totalLessons": 6,
  "estimatedHours": 3,
  "syllabus": [
    {
      "id": "lesson-1",
      "title": "课程标题",
      "description": "这节课要学什么（一句话）",
      "keyConcepts": ["概念1", "概念2"]
    }
  ]
}`;

  const result = await callLLMForJSON<{
    totalLessons: number;
    estimatedHours: number;
    syllabus: {
      id: string;
      title: string;
      description: string;
      keyConcepts: string[];
    }[];
  }>(systemPrompt, userContent, 4096);

  return NextResponse.json(result);
}
