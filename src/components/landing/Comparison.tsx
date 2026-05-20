const rows = [
  {
    dimension: "教学起点",
    ordinary: "所有人一样",
    ours: "前置评估决定个性化起点",
  },
  {
    dimension: "答错处理",
    ordinary: "直接给正确答案",
    ours: "苏格拉底式引导，让你自己想明白",
  },
  {
    dimension: "进度判断",
    ordinary: "你自己决定下一步",
    ours: "检查站自动评估，系统决定推进或补课",
  },
  {
    dimension: "学习记录",
    ordinary: "无",
    ours: "掌握度追踪 + 关键误区记录",
  },
  {
    dimension: "教学理论",
    ordinary: "无",
    ours: "基于 Bloom 2 Sigma 掌握学习理论",
  },
];

export default function Comparison() {
  return (
    <div>
      <h2 className="font-display font-extrabold text-3xl md:text-4xl text-text-primary text-center mb-4">
        和普通 AI 聊天有什么不同
      </h2>
      <p className="text-text-secondary text-center mb-12 max-w-xl mx-auto">
        关键区别在于：我们不只是回答，而是确保你学会
      </p>

      <div className="bg-bg-card rounded-card border border-black/5 overflow-hidden">
        <div className="grid grid-cols-3 bg-text-primary text-bg-primary">
          <div className="px-6 py-4 font-display font-semibold text-sm"></div>
          <div className="px-6 py-4 font-display font-semibold text-sm text-center">
            普通 AI 聊天
          </div>
          <div className="px-6 py-4 font-display font-semibold text-sm text-center text-mesh-warm">
            Bloom AI Tutor
          </div>
        </div>

        {rows.map((row, i) => (
          <div
            key={row.dimension}
            className={`grid grid-cols-3 ${i !== rows.length - 1 ? "border-b border-black/5" : ""}`}
          >
            <div className="px-6 py-4 font-medium text-text-primary text-sm">
              {row.dimension}
            </div>
            <div className="px-6 py-4 text-text-muted text-sm text-center">
              {row.ordinary}
            </div>
            <div className="px-6 py-4 text-text-primary text-sm text-center font-medium">
              {row.ours}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
