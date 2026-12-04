import type { Metadata } from 'next';
import Link from 'next/link';

import { BookPage } from '@/components/book/book-page';
import { getStats } from '@/content/curriculum';
import { APPENDIX_PAGES, toRoman, TOTAL_PAGES } from '@/lib/curriculum/pages';

export const metadata: Metadata = {
  title: '关于',
  description: '这本书的定位、内容生产方式、对时效性的处理原则，以及它目前做不到的事。',
};

/** 数字一律等宽 —— 高密度手册里数字必须对齐（DESIGN.md §3）。 */
function Num({ children }: { children: React.ReactNode }) {
  return <span className="font-mono tabular-nums">{children}</span>;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10 border-t border-border pt-8">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      <div className="mt-4 max-w-[68ch] space-y-4 leading-[1.85] text-body">{children}</div>
    </section>
  );
}

export default function AboutPage() {
  const stats = getStats();
  const allWritten = stats.lessonsWithBody === stats.lessonCount;

  return (
    <main className="mx-auto max-w-[96rem] px-4 pb-10 sm:px-6">
      <BookPage
        headerLeft="附录 · 关于"
        headerRight={`${stats.chapterCount} 章 · ${TOTAL_PAGES} 页`}
        pageNumber={APPENDIX_PAGES.about}
        pageLabel={toRoman(APPENDIX_PAGES.about)}
        footerLeft="附录 · 关于"
        footerRight="定位 / 生产方式 / 局限"
        margin={
          <section className="rounded-xl border border-border bg-card px-3.5 py-3">
            <h2 className="text-sm font-medium">版次信息</h2>
            <dl className="mt-2.5 space-y-2 text-xs">
              {[
                { label: '学习阶段', value: stats.stageCount },
                { label: '章', value: stats.chapterCount },
                { label: '页', value: TOTAL_PAGES },
                { label: '精选资源', value: stats.resourceCount },
                { label: '代码实验', value: stats.labCount },
                { label: '实战作业', value: stats.projectCount },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-baseline justify-between gap-3 border-t border-border/70 pt-2 first:border-t-0 first:pt-0"
                >
                  <dt className="text-muted-foreground">{item.label}</dt>
                  <dd className="font-mono tabular-nums">{item.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 border-t border-border/70 pt-2.5 text-[11px] leading-relaxed text-muted-foreground">
              数字由注册表实时统计，不是写死的宣传数。页码由{' '}
              <code className="font-mono">lib/curriculum/pages.ts</code> 按全局节序计算。
            </p>
          </section>
        }
      >
        <header>
          <h1 className="text-2xl font-semibold tracking-tight">关于这本书</h1>
          <p className="mt-3 max-w-[68ch] leading-[1.85] text-muted-foreground">
            这一页说明它要解决什么问题、内容是怎么生产出来的、对时效性的处理原则，
            以及它目前做不到的事。写在前面的部分在凡例里已经给过摘要，这里给完整版。
          </p>
        </header>

        <Section title="它要解决什么问题">
          <p>
            市面上的 AI Agent 教程大多有两个问题：一是散，知识点之间没有依赖顺序，学完仍然不知道
            下一步该看什么；二是假设读者从零开始，把一个已有多年工程经验的研发，当成刚学编程的人来教。
          </p>
          <p>
            这本书想做的是一条<strong className="font-medium text-foreground">有依赖顺序</strong>
            的路径， 并且承认你已经具备的能力：你懂并发、幂等、持久化、可观测性，这些在 agent
            开发里全都要用上。 真正需要重新学的，是那些会<em>反过来咬人</em>的直觉 ——
            比如“同样的输入应该得到同样的输出”。
          </p>
          <p>
            所以每一章都有一个固定的「工程视角对照」小节，明确列出哪些经验可以直接迁移、
            哪些直觉在这里会失效。
          </p>
        </Section>

        <Section title="内容是怎么生产出来的">
          <p>
            章节大纲与正文由 AI 辅助撰写。每条技术论断都标注了依据类型（有文档依据 / 经验判断 /
            未能核实），资源链接另有可用性巡检。即便如此，你仍需要保持正常的怀疑
            ——尤其是涉及具体版本、API 细节和数字的地方，第一手资料永远以官方文档为准。
          </p>
          <p>
            每一章的元数据里都记录了最近核实日期。资源库里的每一条都标注了核实方式：
            是实际打开过页面，还是仅来自搜索结果交叉印证。
          </p>
        </Section>

        <Section title="关于“具体数字”的处理原则">
          <p>
            凡是会过期的数字——模型价格、基准分数、token 倍率、star 数——本书的处理原则是：
            <strong className="font-medium text-foreground">要么标注来源与核实日期，要么不写</strong>
            。
          </p>
          <p>
            所以你不会在这里看到“某某模型每百万 token 多少钱”这类看起来很实用的信息。
            因为它在几周内就会变成误导。取而代之的是学会估算方法，价格到官方定价页现查。
          </p>
          <p>
            同理，资源库里没有任何硬编码的 star 数。GitHub star 数在二手资料里出入极大 ——
            首轮核实时就发现，同一个项目在不同来源里的 star 数能差出一倍。
          </p>
        </Section>

        <Section title="时效性：这类内容最大的敌人">
          <p>
            AI 领域的外链腐化速度远快于其他领域。在整理这份资源清单的首轮核实中，就修正了三处问题：
            一个被广泛推荐的仓库其实已经归档、一个仓库改了组织导致链接失效、 一个只有 2 个 star
            的仓库被二手资料描述成“知名教程”。
          </p>
          <p>
            书里有链接巡检脚本（
            <code className="font-mono text-[0.85em] whitespace-nowrap text-foreground">
              scripts/check-links.mjs
            </code>
            ）可以定期检查所有外链的可用性。但它只能回答“页面还在吗”，
            回答不了“内容还对吗”——后者只能靠人工复审。
          </p>
        </Section>

        <Section title="目前的状态与局限">
          <p>
            当前共 <Num>{stats.chapterCount}</Num> 章、<Num>{TOTAL_PAGES}</Num> 页
            （一页 = 一节），其中 <Num>{stats.lessonsWithBody}</Num> 节有完整正文
            {allWritten ? '，全书正文已全部写完。' : '，其余只有大纲。'}
          </p>
          <p>已经可用、并且是站内自己实现的部分：</p>
          <ul className="ml-4 list-disc space-y-2">
            <li>
              <strong className="font-medium text-foreground">代码实验</strong>——{' '}
              <Num>{stats.labCount}</Num> 个实验都能在页面里直接跑。填入你自己的 API Key，
              Key 只存在你的浏览器里，运行时经本站服务器转发给模型厂商，服务端不存储、不记录日志。
            </li>
            <li>
              <strong className="font-medium text-foreground">学习进度</strong>—— 每节末尾可以标记
              “已学完”，目录、章节列表与章首页都有进度条。进度存在这台设备的浏览器里，
              不上传、不需要账号；换设备或清缓存会重置。
            </li>
            <li>
              <strong className="font-medium text-foreground">全文搜索</strong>—— 按{' '}
              <code className="font-mono text-[0.85em] whitespace-nowrap text-foreground">⌘K</code>{' '}
              打开。
              索引由 Pagefind 在构建后生成，所以改了内容要重新跑{' '}
              <code className="font-mono text-[0.85em] whitespace-nowrap text-foreground">
                pnpm build-search
              </code>
              ，否则搜不到新写的字。
            </li>
          </ul>
          <p>目前做不到的部分：</p>
          <ul className="ml-4 list-disc space-y-2">
            <li>自检题的展开状态不记忆 —— 它是原生折叠，读完关掉就没了。</li>
            <li>没有账号，所以进度无法跨设备同步。</li>
            <li>
              链接巡检只能验证“页面还在”，验证不了“内容还对”。
              历史实测里有若干结论受限于当时的兼容端点与凭据，无法独立复核，站内按原样标注。
            </li>
          </ul>
        </Section>

        <Section title="阅读约定">
          <p>
            技术术语保留英文原词。原因很实际：你要读的文档、论文和报错信息都是英文，
            把术语翻成中文反而会增加你搜索时的阻力。正文在术语第一次出现时会给出中文解释，
            完整的对照表与首现页码在术语表中维护。
          </p>
        </Section>

        <nav className="mt-12 flex flex-wrap gap-4 border-t border-border pt-6 text-sm">
          <Link href="/toc" className="text-muted-foreground hover:text-foreground">
            目录 →
          </Link>
          <Link href="/map" className="text-muted-foreground hover:text-foreground">
            知识地图 →
          </Link>
          <Link href="/chapters" className="text-muted-foreground hover:text-foreground">
            全部章节 →
          </Link>
          <Link href="/resources" className="text-muted-foreground hover:text-foreground">
            资源库 →
          </Link>
          <Link href="/glossary" className="text-muted-foreground hover:text-foreground">
            词汇表 →
          </Link>
        </nav>
      </BookPage>
    </main>
  );
}
