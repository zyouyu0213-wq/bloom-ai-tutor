import Link from "next/link";

export default function Hero() {
  return (
    <div className="flex flex-col items-center text-center">
      <span className="inline-block px-5 py-2 rounded-tag bg-mesh-warm/15 text-mesh-warm text-sm font-medium tracking-wider mb-12 animate-fade-up opacity-0">
        基于 Bloom 2 Sigma 理论
      </span>

      <h1 className="font-display font-extrabold text-5xl md:text-[5.5rem] leading-[1.1] tracking-tighter text-text-primary animate-fade-up opacity-0 whitespace-nowrap">
        AI Doesn&apos;t Just Answer
      </h1>

      <h1 className="font-display font-extrabold text-5xl md:text-[5.5rem] leading-[1.1] tracking-tighter text-mesh-warm mt-4 animate-fade-up opacity-0">
        It Makes Sure<br className="hidden md:block" /> You Understand
      </h1>

      <p className="mt-12 text-lg md:text-xl text-text-secondary font-light max-w-2xl leading-loose animate-fade-up-delay opacity-0">
        一对一辅导比传统课堂效果高出 2 个标准差。这个系统将 Bloom
        的研究变成现实——AI 会评估你的水平、动态调整教学、用苏格拉底式提问引导你自己想明白。
      </p>

      <Link
        href="/learn"
        className="mt-14 inline-flex items-center gap-3 px-10 py-5 rounded-tag bg-text-primary text-bg-primary font-display font-semibold text-lg hover:bg-text-primary/90 transition-colors animate-fade-up-delay-2 opacity-0"
      >
        开始学习
        <span aria-hidden>→</span>
      </Link>
    </div>
  );
}
