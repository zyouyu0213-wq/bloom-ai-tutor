import { NextResponse } from "next/server";
import { callLLMForJSON } from "@/lib/llm";
import type { LearnerLevel, LessonContent } from "@/types";

export async function POST(req: Request) {
  const { topic, lessonTitle, keyConcepts, level, lessonIndex, totalLessons } =
    (await req.json()) as {
      topic: string;
      lessonTitle: string;
      keyConcepts: string[];
      level: LearnerLevel;
      lessonIndex: number;
      totalLessons: number;
    };

  const depthGuide: Record<LearnerLevel, string> = {
    zero: '语言口语化，多用生活类比和具体例子。侧重「是什么」和「为什么」，用最简单的方式解释。',
    some: '可以假设有基本概念，增加「深度拓展」内容。重点放在纠正常见误区和建立准确理解。',
    strong:
      '可以压缩类比，扩展边界场景和底层原理。重点放在深度理解和高级应用。',
  };

  const systemPrompt = `你是一位基于 Bloom 掌握学习理论的一对一辅导老师。你正在为学生讲解「${topic}」课程的第 ${lessonIndex + 1}/${totalLessons} 课。

内容深度要求：${depthGuide[level]}

每节课必须包含以下结构（缺一不可）：
1. 学习目标（用动词开头的可验证目标）
2. 核心概念（"是什么"，必须包含一个类比和一个具体例子）
3. 为什么这样设计（"为什么"，不可省略）
4. 边界与例外（至少 1-2 个边界场景）
5. 常见误区（1-3 个典型误区）
6. 小结（3-5 条关键点）

禁止只讲"是什么"而跳过"为什么"。
禁止回避边界情况。

输出 JSON 格式。`;

  const userContent = `课程标题：${lessonTitle}
核心概念：${keyConcepts.join("、")}

请生成这节课的完整内容。

输出格式：
{
  "title": "${lessonTitle}",
  "learningObjectives": ["目标1", "目标2", "目标3"],
  "coreConcept": "核心概念讲解（包含类比和例子，用 Markdown 格式，支持分段）",
  "whyDesignedThisWay": "为什么这样设计的讲解",
  "boundariesAndExceptions": "边界与例外的讲解",
  "commonMisconceptions": "常见误区的讲解",
  "summary": ["关键点1", "关键点2", "关键点3"]
}`;

  const result = await callLLMForJSON<LessonContent>(
    systemPrompt,
    userContent,
    8192
  );

  return NextResponse.json(result);
}
