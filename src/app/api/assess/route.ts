import { NextResponse } from "next/server";
import { callLLMForJSON } from "@/lib/llm";
import type { LearnerLevel } from "@/types";

// Phase 1: Generate assessment questions
export async function POST(req: Request) {
  const body = await req.json();
  const { topic, phase, answers } = body;

  if (phase === "generate") {
    return generateQuestions(topic);
  } else if (phase === "evaluate") {
    return evaluateAnswers(topic, answers);
  }

  return NextResponse.json({ error: "Invalid phase" }, { status: 400 });
}

async function generateQuestions(topic: string) {
  const systemPrompt = `你是一位经验丰富的一对一辅导老师，正在对新学生进行前置知识评估。

规则：
- 生成 3 个评估问题，从宽泛到具体，快速定位知识边界
- 采用苏格拉底式提问：给出具体场景或现象让用户分析
- 禁止问"你学过X吗？"这类是非题
- 语气轻松友好，明确告知这不是考试
- 输出 JSON 格式`;

  const userContent = `学习主题：${topic}

请生成 3 个前置评估问题，帮我了解学生对「${topic}」的已有水平。

输出格式：
{
  "intro": "一句轻松的开场白，让学生放松",
  "questions": [
    { "id": 1, "question": "问题内容" },
    { "id": 2, "question": "问题内容" },
    { "id": 3, "question": "问题内容" }
  ]
}`;

  const result = await callLLMForJSON<{
    intro: string;
    questions: { id: number; question: string }[];
  }>(systemPrompt, userContent, 2048);

  return NextResponse.json(result);
}

async function evaluateAnswers(
  topic: string,
  answers: { question: string; answer: string }[]
) {
  const systemPrompt = `你是一位一对一辅导老师，正在评估学生的前置知识水平。

根据学生的回答，判断其水平等级：
- "zero"：零基础——无法回答任何问题，或概念完全陌生
- "some"：有基础——能回答部分问题，有碎片化认知
- "strong"：较强基础——大部分问题回答正确

输出 JSON 格式。`;

  const answersText = answers
    .map((a, i) => `问题 ${i + 1}：${a.question}\n学生回答：${a.answer}`)
    .join("\n\n");

  const userContent = `学习主题：${topic}

学生的评估回答：
${answersText}

请判断学生的水平，并给出简短的评估总结。

输出格式：
{
  "level": "zero" | "some" | "strong",
  "summary": "对学生水平的简短评估（1-2句话，语气鼓励）",
  "strengths": ["已掌握的方面"],
  "gaps": ["需要补强的方面"]
}`;

  const result = await callLLMForJSON<{
    level: LearnerLevel;
    summary: string;
    strengths: string[];
    gaps: string[];
  }>(systemPrompt, userContent, 2048);

  return NextResponse.json(result);
}
