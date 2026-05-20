"use client";

import { useState } from "react";

const categories = [
  {
    name: "计算机科学",
    topics: [
      { label: "Python 编程入门", value: "Python 编程入门" },
      { label: "数据结构与算法", value: "数据结构与算法" },
      { label: "计算机网络基础", value: "计算机网络基础" },
    ],
  },
  {
    name: "人工智能",
    topics: [
      { label: "机器学习核心概念", value: "机器学习核心概念" },
      { label: "自然语言处理基础", value: "自然语言处理基础" },
      { label: "Prompt Engineering", value: "Prompt Engineering 提示词工程" },
    ],
  },
  {
    name: "数学",
    topics: [
      { label: "线性代数核心概念", value: "线性代数核心概念" },
      { label: "概率论与数理统计", value: "概率论与数理统计" },
      { label: "微积分直觉理解", value: "微积分直觉理解" },
    ],
  },
  {
    name: "物理学",
    topics: [
      { label: "经典力学核心概念", value: "经典力学核心概念" },
      { label: "量子力学入门", value: "量子力学入门" },
      { label: "热力学与统计物理", value: "热力学与统计物理" },
    ],
  },
  {
    name: "生命科学",
    topics: [
      { label: "分子生物学基础", value: "分子生物学基础" },
      { label: "神经科学与脑认知", value: "神经科学与脑认知" },
      { label: "遗传学原理", value: "遗传学原理" },
    ],
  },
  {
    name: "经济学",
    topics: [
      { label: "微观经济学原理", value: "微观经济学原理" },
      { label: "博弈论入门", value: "博弈论入门" },
      { label: "行为经济学", value: "行为经济学" },
    ],
  },
  {
    name: "心理学",
    topics: [
      { label: "认知心理学基础", value: "认知心理学基础" },
      { label: "社会心理学", value: "社会心理学" },
      { label: "发展心理学", value: "发展心理学" },
    ],
  },
  {
    name: "工商管理",
    topics: [
      { label: "市场营销原理", value: "市场营销原理" },
      { label: "组织行为学", value: "组织行为学" },
      { label: "战略管理基础", value: "战略管理基础" },
    ],
  },
  {
    name: "哲学",
    topics: [
      { label: "哲学导论", value: "哲学导论" },
      { label: "逻辑学基础", value: "逻辑学基础" },
      { label: "伦理学入门", value: "伦理学入门" },
    ],
  },
];

interface TopicInputProps {
  onSubmit: (topic: string) => void;
  loading?: boolean;
}

export default function TopicInput({ onSubmit, loading }: TopicInputProps) {
  const [custom, setCustom] = useState("");
  const [activeCategory, setActiveCategory] = useState(categories[0].name);

  const currentTopics =
    categories.find((c) => c.name === activeCategory)?.topics ?? [];

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="text-center mb-10">
        <div className="w-14 h-14 rounded-full bg-mesh-warm/10 flex items-center justify-center mx-auto mb-5">
          <span className="text-2xl">🎯</span>
        </div>
        <h1 className="font-display font-extrabold text-3xl text-text-primary mb-3">
          你想学什么？
        </h1>
        <p className="text-text-secondary">
          选择一个主题，或输入你自己感兴趣的内容
        </p>
      </div>

      {/* Custom input */}
      <div className="relative mb-8">
        <input
          type="text"
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && custom.trim() && !loading) {
              onSubmit(custom.trim());
            }
          }}
          placeholder="输入自定义主题，如「React Hooks 原理」「博弈论入门」"
          disabled={loading}
          className="w-full bg-bg-card rounded-card border border-black/5 px-5 py-4 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-mesh-warm/40 transition-colors disabled:opacity-50"
        />
        {custom.trim() && (
          <button
            onClick={() => !loading && onSubmit(custom.trim())}
            disabled={loading}
            className="absolute right-3 top-1/2 -translate-y-1/2 px-4 py-2 bg-text-primary text-bg-primary rounded-tag text-sm font-medium hover:bg-text-primary/90 transition-colors disabled:opacity-50"
          >
            开始
          </button>
        )}
      </div>

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2 mb-5">
        {categories.map((c) => (
          <button
            key={c.name}
            onClick={() => setActiveCategory(c.name)}
            className={`px-3.5 py-1.5 rounded-tag text-sm transition-colors ${
              activeCategory === c.name
                ? "bg-text-primary text-bg-primary font-medium"
                : "bg-black/[0.03] text-text-secondary hover:bg-black/[0.06]"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Topic grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {currentTopics.map((t) => (
          <button
            key={t.value}
            onClick={() => !loading && onSubmit(t.value)}
            disabled={loading}
            className="bg-bg-card rounded-card border border-black/5 px-4 py-3.5 text-left hover:border-mesh-warm/40 hover:shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="font-display font-semibold text-text-primary text-sm">
              {t.label}
            </span>
          </button>
        ))}
      </div>

      <p className="text-text-muted text-sm text-center mt-6">
        9 个学科 · 27 个预设主题，也可以输入任意你想学的内容
      </p>
    </div>
  );
}
