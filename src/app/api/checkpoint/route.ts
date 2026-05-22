import { NextResponse } from "next/server";
import { callLLMForJSON } from "@/lib/llm";
import type { CheckpointQuestion, CheckpointResult } from "@/types";

export async function POST(req: Request) {
  const body = await req.json();
  const { phase } = body;

  if (phase === "generate") {
    return generateQuestions(body);
  } else if (phase === "evaluate") {
    return evaluateAnswers(body);
  }

  return NextResponse.json({ error: "Invalid phase" }, { status: 400 });
}

async function generateQuestions(body: {
  lessonTitle: string;
  learningObjectives: string[];
  coreConcept: string;
  summary: string[];
}) {
  const { lessonTitle, learningObjectives, coreConcept, summary } = body;

  const systemPrompt = `你是一位基于 Bloom 掌握学习理论的辅导老师，正在为学生设计课后检查站。

检查站题目设计规则：
- 必须覆盖本节所有学习目标
- Q1-Q3 为必答题，Q4 为可选的边界思考题
- 禁止出现引导性问题（如「是不是因为 X 所以 Y？」）
- 禁止在问题中透露答案
- Q3 必须要求学生自己举一个新例子，不能复述课文中已有的例子
- 语气友好鼓励，让学生放松作答

题型分配：
1. concept — 概念确认题（验证是否记住核心定义）
2. application — 理解应用题（验证是否真正理解，而非死记）
3. example — 举例/类比题（验证是否能迁移运用）
4. boundary — 边界思考题（针对边界场景或「为什么」出题）

输出 JSON 格式。`;

  const userContent = `课程标题：${lessonTitle}

学习目标：
${learningObjectives.map((o, i) => `${i + 1}. ${o}`).join("\n")}

核心概念摘要：${coreConcept.slice(0, 500)}

小结：${summary.join("；")}

请生成 4 道检查站题目。

输出格式：
{
  "questions": [
    { "type": "concept", "question": "题目内容", "required": true },
    { "type": "application", "question": "题目内容", "required": true },
    { "type": "example", "question": "题目内容（要求学生举新例子）", "required": true },
    { "type": "boundary", "question": "题目内容", "required": false }
  ]
}`;

  const result = await callLLMForJSON<{ questions: CheckpointQuestion[] }>(
    systemPrompt,
    userContent,
    2048
  );

  return NextResponse.json(result);
}

async function evaluateAnswers(body: {
  lessonTitle: string;
  learningObjectives: string[];
  questions: { type: string; question: string; required: boolean }[];
  answers: { question: string; answer: string }[];
}) {
  const { lessonTitle, learningObjectives, questions, answers } = body;

  const systemPrompt = `你是一位一对一辅导老师，正在评估学生的课后检查站回答。

掌握度判断标准：
- "complete"（完全掌握）：必答题全部正确 + 能用自己的话解释 + 能举出新例子
- "basic"（基本掌握）：必答题答对 >= 2/3 + 错误属于细节性而非概念性
- "partial"（部分理解）：必答题答对 < 2/3，或存在概念混淆
- "not_understood"（尚未理解）：必答题全部答错，或明确表示不懂

反馈原则：
- 对错误答案：不批评，只引导。先认可思路，再指出偏差
- 对正确答案：给出具体的正面反馈，说明哪里答得好
- 反馈要具体，不要泛泛而谈

根据掌握度决定下一步行动：
- complete/basic → "next_lesson"
- partial → "socratic"（启动苏格拉底引导对话，帮学生想明白概念混淆）
- not_understood → "supplementary"（差距太大，直接建议重新学习）

当 masteryLevel = "partial" 时，keyMisconceptions 必须填写至少 1 条具体的概念混淆（不能为空数组），因为后续苏格拉底对话会以这些误区作为追问的起点。`;

  const answersText = answers
    .map(
      (a, i) =>
        `题目 ${i + 1}（${questions[i]?.type}，${questions[i]?.required ? "必答" : "可选"}）：${a.question}\n学生回答：${a.answer}`
    )
    .join("\n\n");

  const userContent = `课程标题：${lessonTitle}
学习目标：${learningObjectives.join("；")}

学生回答：
${answersText}

请评估学生的掌握度。

输出格式：
{
  "masteryLevel": "complete" | "basic" | "partial" | "not_understood",
  "feedback": "整体反馈（2-3句话，具体说明哪些答得好、哪些需要改进）",
  "nextAction": "next_lesson" | "socratic" | "supplementary",
  "keyMisconceptions": ["如有误区，列出关键误区（partial 时必填，至少 1 条）"]
}`;

  const result = await callLLMForJSON<CheckpointResult>(
    systemPrompt,
    userContent,
    2048
  );

  return NextResponse.json(result);
}
