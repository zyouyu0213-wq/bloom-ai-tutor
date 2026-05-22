import { NextResponse } from "next/server";
import { callLLMForJSON } from "@/lib/llm";
import type { SocraticResponse, SocraticTurn } from "@/types";

export async function POST(req: Request) {
  const body = await req.json();
  const { phase } = body;

  if (phase === "start") {
    return startSocratic(body);
  } else if (phase === "evaluate") {
    return evaluateSocratic(body);
  }

  return NextResponse.json({ error: "Invalid phase" }, { status: 400 });
}

const SYSTEM_PROMPT = `你是一位践行苏格拉底式教学法的辅导老师，正在引导一个对核心概念存在混淆的学生想明白自己的误区。

苏格拉底式追问的铁律：
1. 不直接给出答案，也不评判对错
2. 用一个更具体、更小、更日常的场景问题，让学生自己发现混淆
3. 问题要可回答（避免抽象到学生无从下手）
4. 一次只问一个问题，不要列举多个
5. 语气是好奇而非考核，像朋友在一起琢磨问题
6. 通过对比、反例、变量替换等方式，让学生注意到自己之前没注意到的细节

输出 JSON 格式。`;

async function startSocratic(body: {
  lessonTitle: string;
  coreConcept: string;
  answers: { question: string; answer: string }[];
  keyMisconceptions: string[];
}) {
  const { lessonTitle, coreConcept, answers, keyMisconceptions } = body;

  const answersText = answers
    .map(
      (a, i) =>
        `题目 ${i + 1}：${a.question}\n学生回答：${a.answer}`
    )
    .join("\n\n");

  const userContent = `课程：${lessonTitle}

核心概念：${coreConcept.slice(0, 600)}

学生在检查站的回答：
${answersText}

已识别的概念混淆：
${keyMisconceptions.map((m, i) => `${i + 1}. ${m}`).join("\n")}

请挑选其中最关键的一个误区，生成第一轮苏格拉底式追问。要求：
- 不要直接指出学生错在哪
- 不要给任何提示性结论
- 给一个具体的、小的、日常的场景问题，让学生通过回答这个问题，能自己意识到原来的理解有偏差

输出格式：
{
  "question": "你的追问（一个问题，不超过 80 字）"
}`;

  const result = await callLLMForJSON<{ question: string }>(
    SYSTEM_PROMPT,
    userContent,
    1024
  );

  return NextResponse.json(result);
}

async function evaluateSocratic(body: {
  lessonTitle: string;
  coreConcept: string;
  answers: { question: string; answer: string }[];
  keyMisconceptions: string[];
  turns: SocraticTurn[];
  currentAnswer: string;
  turnNumber: number;
}) {
  const {
    lessonTitle,
    coreConcept,
    answers,
    keyMisconceptions,
    turns,
    currentAnswer,
    turnNumber,
  } = body;

  const answersText = answers
    .map((a, i) => `题目 ${i + 1}：${a.question}\n学生回答：${a.answer}`)
    .join("\n\n");

  const turnsText = turns
    .map(
      (t, i) =>
        `第 ${i + 1} 轮追问：${t.question}\n学生回答：${t.userAnswer}`
    )
    .join("\n\n");

  const currentQuestion = turns[turns.length - 1]?.question || "（无）";

  const userContent = `课程：${lessonTitle}

核心概念：${coreConcept.slice(0, 600)}

学生原始检查站回答：
${answersText}

最初识别的概念混淆：
${keyMisconceptions.map((m, i) => `${i + 1}. ${m}`).join("\n")}

苏格拉底对话历史（已进行 ${turns.length - 1} 轮）：
${turnsText.slice(0, turnsText.lastIndexOf(`第 ${turns.length} 轮`))}

当前这一轮（第 ${turnNumber} / 3 轮）：
追问：${currentQuestion}
学生最新回答：${currentAnswer}

请判断学生是否通过这一轮：
- 通过的标准是：学生能用自己的话说清楚之前混淆的概念，或主动意识到自己之前的偏差。不要求字面与标准答案一致。
- 如果还没通过：生成下一轮追问。下一轮要在前面的基础上继续推进，不要重复同一个问题，可以换角度、换例子、收紧条件。
- 这是第 ${turnNumber} / 3 轮。如果已经是第 3 轮且学生仍未真正想明白，passed 仍然填 false，nextQuestion 留空。

输出格式：
{
  "passed": true | false,
  "nextQuestion": "如未通过，给出下一轮追问（不超过 80 字）；通过则留空",
  "feedback": "如通过，给出一句简短的肯定反馈（点出学生想明白了什么）；未通过则留空"
}`;

  const result = await callLLMForJSON<SocraticResponse>(
    SYSTEM_PROMPT,
    userContent,
    1024
  );

  return NextResponse.json(result);
}
