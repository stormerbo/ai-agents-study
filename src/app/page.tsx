import Link from 'next/link';
import type { CSSProperties } from 'react';

import { getChaptersByStage, getStages, getStats } from '@/content/curriculum';
import { TOTAL_PAGES } from '@/lib/curriculum/pages';

/**
 * 封面。
 *
 * 书的封面只做一件事：确认你拿对了书。
 * 因此这里**不放**阶段列表、不放读法、不放进度条 —— 那些属于目录页与正文页。
 * 站点版首页同时承担「介绍 / 导航 / 统计 / 说服」四件事，首屏信息过载；
 * 拆成「封面 + 目录」之后，封面只留一个入口。
 *
 * 页面顺序（窄屏与桌面一致，因为封面本来就是一页）：
 * 封面 → 凡例（三种读法 + 阅读约定）→ 出口链接
 */
export default function Home() {
  const stages = getStages();
  const stats = getStats();

  const statsItems = [
    { label: '学习阶段', value: stats.stageCount },
    { label: '章节', value: stats.chapterCount },
    { label: '页', value: TOTAL_PAGES },
    { label: '精选资源', value: stats.resourceCount },
    { label: '代码实验', value: stats.labCount },
    { label: '实战作业', value: stats.projectCount },
  ];

  return (
    <main className="mx-auto max-w-4xl px-4 sm:px-6">
      {/* ---------------- 封面 ---------------- */}
      <section className="flex min-h-[calc(100dvh-3.5rem)] flex-col justify-center py-16">
        <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
          AI Agent 工程手册
        </p>
        <h1 className="mt-5 max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          把 AI Agent 当成一种新的工程依赖来学
        </h1>
        <p className="mt-6 max-w-2xl leading-relaxed text-body">
          写给已经写过生产代码的人 —— 后端、客户端、数据、平台都算。
          你不缺工程经验，缺的是知道哪些经验可以直接搬、哪些直觉会反过来咬人。
        </p>
        <p className="mt-3 max-w-2xl leading-relaxed text-body">
          全书按<strong className="font-medium text-foreground">依赖顺序</strong>
          组织，每一章都对照你已有的工程直觉，并明确标出失效的那几条。
          上线相关的工程问题（灰度、取消语义、副作用对账、容量与限流）单独成章，
          不混在「跑通 demo」的部分里。
        </p>

        <div className="mt-8">
          <Link
            href="/toc"
            className="inline-flex min-h-11 items-center rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-transform active:translate-y-px"
          >
            开始阅读
          </Link>
        </div>

        {/* 版次信息 —— 书的元数据，不是营销文案 */}
        <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-3 lg:grid-cols-6">
          {statsItems.map((item) => (
            <div key={item.label} className="bg-background px-4 py-3">
              <dt className="text-xs text-muted-foreground">{item.label}</dt>
              <dd className="mt-1 font-mono text-lg font-semibold tabular-nums">{item.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-xs text-muted-foreground">
          数字由注册表实时统计，不是写死的宣传数。
        </p>
      </section>

      {/* ---------------- 凡例 ---------------- */}
      <section className="border-t border-border py-14">
        <h2 className="text-lg font-semibold">凡例</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          书的惯例是「凡例」在目录之前。这两页说清怎么读，以及本书对准确性的处理方式。
        </p>

        <h3 className="mt-8 text-sm font-medium">三种读法</h3>
        <p className="mt-1.5 text-xs text-muted-foreground">
          同一个站，三种读法。都不需要从头读到尾。
        </p>
        <dl className="mt-4 grid gap-6 sm:grid-cols-3">
          <div>
            <dt className="text-sm font-medium">写过服务端 / 分布式</dt>
            <dd className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              阶段 1 与阶段 4 是你的主场：上下文、工具契约、评估、灰度、副作用对账。
              阶段 2 的原语可以快速扫过。
            </dd>
          </div>
          <div>
            <dt className="text-sm font-medium">写过客户端 / 前端</dt>
            <dd className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              从「工具调用」与「人机协作」切入最顺：流式、审批、断点恢复、
              界面状态与服务端工作流状态的边界。
            </dd>
          </div>
          <div>
            <dt className="text-sm font-medium">只想先跑通一个循环</dt>
            <dd className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              直接走「第一轮动手路径」：四节读完就能看到一次真实的
              <code className="mx-1 rounded bg-muted px-1 py-0.5 font-mono text-[0.85em]">
                tool_use → tool_result → end_turn
              </code>
              往返。
            </dd>
          </div>
        </dl>

        <h3 className="mt-10 text-sm font-medium">阅读约定</h3>
        <dl className="mt-4 space-y-4">
          <div className="border-t border-border/70 pt-4">
            <dt className="text-sm font-medium">依据标注</dt>
            <dd className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              每条自检答案都标注依据类型：有文档依据（附可点来源）、经验判断、
              未能核实（说明为什么核实不了）。AI 领域的技术细节变化极快，
              而错误的断言与正确的断言在语气上没有任何区别。
            </dd>
          </div>
          <div className="border-t border-border/70 pt-4">
            <dt className="text-sm font-medium">实跑状态</dt>
            <dd className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              代码示例标注是否实际跑过。没跑过的不写成实测 —— 这个标注让读者知道该信到什么程度。
            </dd>
          </div>
          <div className="border-t border-border/70 pt-4">
            <dt className="text-sm font-medium">具体数字</dt>
            <dd className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              会过期的数字（模型价格、基准分数、GitHub star 数、token 倍率）不写进正文，
              只教估算方法，把数字留给读者现查。
            </dd>
          </div>
          <div className="border-t border-border/70 pt-4">
            <dt className="text-sm font-medium">术语</dt>
            <dd className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              技术术语保留英文原词，正文首现时给中文解释。完整对照与首现页码见
              <Link href="/glossary" className="mx-1 text-accent underline-offset-4 hover:underline">
                词汇表
              </Link>
              。
            </dd>
          </div>
          <div className="border-t border-border/70 pt-4">
            <dt className="text-sm font-medium">页码</dt>
            <dd className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              全书连续编号，页码是全局坐标 —— 「见 p.122」在任何位置都成立。
              翻页按页码连续，不按章分组。
            </dd>
          </div>
        </dl>
      </section>

      {/* ---------------- 全书结构（一张图说完） ---------------- */}
      <section className="border-t border-border py-14">
        <h2 className="text-lg font-semibold">全书结构</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          六个阶段按依赖顺序排列。箭头表示前置关系，不是难度递进。
        </p>
        <ol className="mt-6 space-y-3">
          {stages.map((stage) => {
            const chapters = getChaptersByStage(stage.id);
            const stageStyle = {
              '--stage-color': `var(--color-${stage.colorToken})`,
            } as CSSProperties;

            return (
              <li
                key={stage.id}
                style={stageStyle}
                className="border-l-2 pl-4"
                // 阶段色只用于 3px 竖条，文字一律 muted（DESIGN.md §2）
              >
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-mono text-xs text-muted-foreground">
                    阶段 {stage.order}
                  </span>
                  <span className="text-sm font-medium">{stage.title}</span>
                  <span className="text-xs text-muted-foreground">{stage.tagline}</span>
                  <span className="ml-auto font-mono text-xs text-muted-foreground tabular-nums">
                    {chapters.length} 章
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <nav className="flex flex-wrap gap-4 border-t border-border py-8 text-sm">
        <Link href="/toc" className="text-muted-foreground hover:text-foreground">
          目录 →
        </Link>
        <Link href="/chapters" className="text-muted-foreground hover:text-foreground">
          按阶段浏览 →
        </Link>
        <Link href="/map" className="text-muted-foreground hover:text-foreground">
          知识地图 →
        </Link>
        <Link href="/glossary" className="text-muted-foreground hover:text-foreground">
          词汇表 →
        </Link>
        <Link href="/resources" className="text-muted-foreground hover:text-foreground">
          资源库 →
        </Link>
        <Link href="/about" className="text-muted-foreground hover:text-foreground">
          内容说明与局限 →
        </Link>
      </nav>
    </main>
  );
}
