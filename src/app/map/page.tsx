import type { Metadata } from 'next';
import Link from 'next/link';

import { BookPage } from '@/components/book/book-page';
import { KnowledgeMap } from '@/components/map/knowledge-map';
import { getChapters, getChaptersByStage, getStages } from '@/content/curriculum';
import { APPENDIX_PAGES, getChapterPageRange, toRoman, TOTAL_PAGES } from '@/lib/curriculum/pages';

export const metadata: Metadata = {
  title: '知识地图',
  description:
    'AI Agent 开发的完整学习路径：6 个阶段、按依赖顺序组织的章节，以及它们之间的前置关系。',
};

/**
 * 知识地图 —— 书的「附录 E · 依赖图」。
 *
 * 书没有依赖图，所以这一页定位为书外的工具页：它是目录的**图形视图**，
 * 而不是第三套导航。节点上的页码让图与正文坐标系对齐 ——
 * 在图上看到「p.122–125」，可以直接翻到那一页。
 *
 * 窄屏下这张图需要横向滚动（图的性质决定），所以下面额外给一份
 * 纵向等价列表 —— 不强迫手机用户横向拖动。
 */
export default function MapPage() {
  const chapters = getChapters();
  const stages = getStages();
  const written = chapters.filter((c) => c.lessons.some((l) => l.hasBody)).length;

  return (
    <main className="mx-auto max-w-[96rem] px-4 pb-10 sm:px-6">
      <BookPage
        headerLeft="附录 E · 依赖图"
        headerRight={`${chapters.length} 章 · ${TOTAL_PAGES} 页`}
        pageNumber={APPENDIX_PAGES.map}
        pageLabel={toRoman(APPENDIX_PAGES.map)}
        footerLeft="附录 E · 依赖图"
        footerRight="目录的图形视图"
      >
        <header>
          <h1 className="text-2xl font-semibold tracking-tight">知识地图</h1>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            箭头表示<strong className="font-medium text-foreground">前置关系</strong>
            ：箭头指向的章节，假设你已经理解了它的来源章节。顺序不是难度递进，而是依赖递进 ——
            跳过前置直接读后面的，通常不是读不懂，而是会踩到一些“早知道就好了”的坑。
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            这是<Link href="/toc" className="mx-1 text-accent underline-offset-4 hover:underline">目录</Link>
            的图形视图，不是第三套导航。节点上的页码与正文坐标系一致 ——
            看到「p.122–125」可以直接翻到那一页。
          </p>
        </header>

        <div className="mt-8">
          <KnowledgeMap chapters={chapters} stages={stages} />
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-2">
            <span className="inline-block h-3 w-[3px] rounded-full bg-accent" aria-hidden />
            已有正文
          </span>
          <span className="flex items-center gap-2">
            <span
              className="inline-block h-3 w-6 rounded border border-border bg-transparent"
              aria-hidden
            />
            仅大纲（正文待写）
          </span>
          <span className="ml-auto font-mono tabular-nums">
            共 {chapters.length} 章，其中 {written} 章已有正文
          </span>
        </div>

        {/* 纵向等价视图 —— 窄屏下图的替代，而不是强迫横向拖动 */}
        <section className="mt-10 border-t border-border pt-8">
          <h2 className="text-sm font-medium">纵向视图（窄屏等价）</h2>
          <p className="mt-1.5 text-xs text-muted-foreground">
            上面的图在窄屏需要横向滚动。这里是同一份信息的纵向版本，链接完全一致。
          </p>
          <div className="mt-4 space-y-5">
            {stages.map((stage) => {
              const stageChapters = getChaptersByStage(stage.id);
              if (stageChapters.length === 0) return null;
              return (
                <div key={stage.id}>
                  <div className="flex flex-wrap items-baseline gap-x-2 border-b border-border pb-1.5">
                    <span className="font-mono text-xs text-muted-foreground">
                      阶段 {stage.order}
                    </span>
                    <h3 className="text-sm font-medium">{stage.title}</h3>
                    <span className="text-xs text-muted-foreground">{stage.tagline}</span>
                  </div>
                  <ul className="mt-1">
                    {stageChapters.map((chapter) => {
                      const range = getChapterPageRange(chapter.id);
                      return (
                        <li key={chapter.id}>
                          <Link
                            href={`/chapters/${chapter.id}`}
                            className="flex min-h-11 items-baseline gap-3 py-1.5 transition-colors hover:bg-muted/50"
                          >
                            <span className="w-6 shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                              {String(chapter.order).padStart(2, '0')}
                            </span>
                            <span className="min-w-0 flex-1 text-sm">{chapter.title}</span>
                            {range && (
                              <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
                                p.{range.first}–{range.last}
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        <nav className="mt-10 flex flex-wrap gap-4 border-t border-border pt-6 text-sm">
          <Link href="/toc" className="text-muted-foreground hover:text-foreground">
            目录 →
          </Link>
          <Link href="/chapters" className="text-muted-foreground hover:text-foreground">
            按阶段浏览 →
          </Link>
        </nav>
      </BookPage>
    </main>
  );
}
