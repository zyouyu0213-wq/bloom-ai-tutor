import Hero from "@/components/landing/Hero";
import HowItWorks from "@/components/landing/HowItWorks";
import Comparison from "@/components/landing/Comparison";

export default function Home() {
  return (
    <main className="slides">
      <section className="slide">
        <div className="slide__inner">
          <Hero />
        </div>
      </section>

      <section className="slide">
        <div className="slide__inner">
          <HowItWorks />
        </div>
      </section>

      <section className="slide">
        <div className="slide__inner">
          <Comparison />
        </div>
      </section>

      <section className="slide">
        <div className="slide__inner text-center">
          <p className="text-text-muted text-sm">
            基于 Benjamin Bloom 的 2 Sigma 研究 · 用 AI 实现一对一辅导
          </p>
        </div>
      </section>
    </main>
  );
}
