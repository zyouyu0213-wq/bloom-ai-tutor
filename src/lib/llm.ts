import OpenAI from "openai";

let client: OpenAI | null = null;

function getClient() {
  if (!client) {
    client = new OpenAI({
      apiKey: process.env.DEEPSEEK_API_KEY,
      baseURL: "https://api.deepseek.com",
      timeout: 120000,
    });
  }
  return client;
}

export async function callLLM(
  systemPrompt: string,
  userContent: string,
  maxTokens: number = 8192
): Promise<string> {
  const maxRetries = 3;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await getClient().chat.completions.create({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userContent },
        ],
        max_tokens: maxTokens,
      });

      return response.choices[0]?.message?.content || "";
    } catch (err) {
      if (attempt === maxRetries) throw err;
      await new Promise((r) => setTimeout(r, 3000 * attempt));
    }
  }

  throw new Error("LLM 调用重试耗尽");
}

export function parseJSON<T>(raw: string): T {
  let cleaned = raw
    .replace(/^```(?:json)?\s*/m, "")
    .replace(/\s*```\s*$/m, "")
    .trim();

  // 修复尾逗号
  cleaned = cleaned.replace(/,\s*([}\]])/g, "$1");

  // 自动补全未闭合的括号
  if (!cleaned.endsWith("}") && !cleaned.endsWith("]")) {
    const openBraces = (cleaned.match(/{/g) || []).length;
    const closeBraces = (cleaned.match(/}/g) || []).length;
    const openBrackets = (cleaned.match(/\[/g) || []).length;
    const closeBrackets = (cleaned.match(/]/g) || []).length;
    cleaned += "]".repeat(openBrackets - closeBrackets);
    cleaned += "}".repeat(openBraces - closeBraces);
  }

  return JSON.parse(cleaned) as T;
}

export async function callLLMForJSON<T>(
  systemPrompt: string,
  userContent: string,
  maxTokens: number = 8192
): Promise<T> {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const raw = await callLLM(systemPrompt, userContent, maxTokens);
    try {
      return parseJSON<T>(raw);
    } catch {
      if (attempt === 3) throw new Error("JSON 解析重试耗尽");
    }
  }
  throw new Error("JSON 解析重试耗尽");
}
