const steps = [
  {
    number: "01",
    title: "评估你的水平",
    description:
      "AI 通过 3-5 个苏格拉底式问题，快速定位你的知识边界——不是问「你学过吗」，而是给你真实场景让你分析。",
    color: "bg-mesh-warm/10 text-mesh-warm",
  },
  {
    number: "02",
    title: "生成个性化课程",
    description:
      "根据评估结果，AI 为你量身定制课程大纲和内容。零基础从头讲起，有基础直接跳到薄弱点。",
    color: "bg-mesh-sky/10 text-mesh-sky",
  },
  {
    number: "03",
    title: "检查掌握度",
    description:
      "每课结束有检查站——4 道题覆盖概念确认、理解应用和举例类比。不是选择题，而是让你用自己的话说。",
    color: "bg-mesh-peach/10 text-mesh-peach",
  },
  {
    number: "04",
    title: "自适应教学",
    description:
      "答错了不会直接给答案。AI 用引导式提问帮你自己想明白。3 轮引导后仍有困难，自动生成补充课程。",
    color: "bg-mesh-warm/10 text-mesh-warm",
  },
];

export default function HowItWorks() {
  return (
    <div>
      <h2 className="font-display font-extrabold text-3xl md:text-4xl text-text-primary text-center mb-4">
        它是怎么教你的
      </h2>
      <p className="text-text-secondary text-center mb-12 max-w-xl mx-auto">
        不是聊天机器人，是一套完整的自适应教学系统
      </p>

      <div className="grid md:grid-cols-2 gap-5">
        {steps.map((step) => (
          <div
            key={step.number}
            className="bg-bg-card rounded-card p-7 border border-black/5 hover:border-black/10 transition-colors"
          >
            <span
              className={`inline-flex items-center justify-center w-10 h-10 rounded-tag font-display font-extrabold text-sm ${step.color}`}
            >
              {step.number}
            </span>
            <h3 className="font-display font-bold text-lg text-text-primary mt-3 mb-2">
              {step.title}
            </h3>
            <p className="text-text-secondary leading-relaxed text-sm">
              {step.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
