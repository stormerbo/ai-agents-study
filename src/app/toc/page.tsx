import type { Metadata } from 'next';
import Link from 'next/link';

import { ProgressBar } from '@/components/progress/progress-bar';
import { getChaptersByStage, getStages } from '@/content/curriculum';
import { getAllPages, getChapterPageRange, TOTAL_PAGES } from '@/lib/curriculum/pages';

export const metadata: Metadata = {
  title: '目录',
  description:
    '全书目录：27 章、148 页，按 6 个阶段组织。页码是全局坐标，「见 p.122」在任何位置都成立。',
};

/**
 * 目录 —— 全局定位入口。
 *
 * 书的目录承担「全局定位」职责，所以把「章 + 节 + 页码」一次摊开，
 * 而不是像站点版那样把节列表藏进章详情页。
 *
 * 节列表用原生 details 折叠（默认展开首阶段），避免 148 行淹没首屏。
 * 折叠用原生元素而不是 useState —— 零客户端 JS、键盘可达、无水合不一致。
 */
export default function TocPage() {
  const stages = getStages();
  const allLessonIds = getAllPages().map((p) => p.lesson.id);

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <header className="max-w-3xl">
        <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">目录</p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">目录</h1>
        <p className="mt-3 leading-relaxed text-muted-foreground">
          全书 {getAllPages().length} 页，页码按节序连续编号。
          <strong className="font-medium text-foreground">页码是全局坐标</strong> ——
          「见 p.122」在任何位置都成立。阶段是建议顺序，不是硬门槛，任意一页都可直接进入。
        </p>
        <div className="mt-5 max-w-md">
          <ProgressBar lessonIds={allLessonIds} />
          <p className="mt-2 text-xs text-muted-foreground/70">
            进度只存在这台设备的浏览器里，不上传、不需要账号。
          </p>
        </div>
      </header>

      <div className="mt-10 space-y-8">
        {stages.map((stage) => {
          const chapters = getChaptersByStage(stage.id);
          if (chapters.length === 0) return null;

          const first = getChapterPageRange(chapters[0]!.id)?.first;
          const last = getChapterPageRange(chapters[chapters.length - 1]!.id)?.last;

          return (
            <section key={stage.id}>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-foreground pb-2">
                <span className="font-mono text-xs text-muted-foreground">
                  阶段 {stage.order}
                </span>
                <h2 className="text-lg font-semibold">{stage.title}</h2>
                <span className="text-sm text-muted-foreground">{stage.tagline}</span>
                {first !== undefined && last !== undefined && (
                  <span className="ml-auto font-mono text-xs text-muted-foreground tabular-nums">
                    p.{first}–{last}
                  </span>
                )}
              </div>

              <div className="mt-2">
                {chapters.map((chapter, chapterIndex) => {
                  const range = getChapterPageRange(chapter.id);
                  return (
                    <details
                      key={chapter.id}
                      // 首阶段首章默认展开，其余折叠 —— 首屏可读，长列表不淹没
                      open={stage.order === 0 && chapterIndex === 0}
                      className="group border-b border-border/70"
                    >
                      <summary className="flex min-h-11 cursor-pointer list-none items-baseline gap-3 py-2.5 marker:hidden hover:bg-muted/50">
                        <span
                          aria-hidden
                          className="shrink-0 font-mono text-xs text-muted-foreground/40 transition-transform group-open:rotate-90"
                        >
                          ▸
                        </span>
                        <span className="w-6 shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                          {String(chapter.order).padStart(2, '0')}
                        </span>
                        <Link
                          href={`/chapters/${chapter.id}`}
                          className="min-w-0 flex-1 text-sm font-medium underline-offset-4 hover:text-accent hover:underline"
                        >
                          {chapter.title}
                        </Link>
                        <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
                          {chapter.lessons.length} 节
                        </span>
                        {range && (
                          <span className="w-10 shrink-0 text-right font-mono text-[11px] text-muted-foreground tabular-nums">
                            {range.first}
                          </span>
                        )}
                      </summary>

                      <ol className="mb-2 ml-9 space-y-0.5">
                        {chapter.lessons.map((lesson, index) => {
                          const page = getAllPages().find((p) => p.lesson.id === lesson.id)?.page;
                          return (
                            <li key={lesson.id}>
                              <Link
                                href={`/chapters/${chapter.id}/${lesson.slug}`}
                                className="flex min-h-11 items-baseline gap-3 rounded-sm px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
                              >
                                <span className="w-4 shrink-0 font-mono text-xs tabular-nums">
                                  {index + 1}
                                </span>
                                <span className="min-w-0 flex-1">{lesson.title}</span>
                                {page !== undefined && (
                                  <span className="shrink-0 font-mono text-[11px] tabular-nums">
                                    {page}
                                  </span>
                                )}
                              </Link>
                            </li>
                          );
                        })}
                      </ol>
                    </details>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <nav className="mt-12 flex flex-wrap gap-4 border-t border-border pt-6 text-sm">
        <Link href="/chapters" className="text-muted-foreground hover:text-foreground">
          按阶段浏览 →
        </Link>
        <Link href="/glossary" className="text-muted-foreground hover:text-foreground">
          词汇表 →
        </Link>
        <Link href="/resources" className="text-muted-foreground hover:text-foreground">
          资源库 →
        </Link>
      </nav>

      <p className="mt-6 text-xs text-muted-foreground">
        共 {TOTAL_PAGES} 页。新增一节会让其后所有页码 +1 —— 站内页码一律由{' '}
        <code className="font-mono">lib/curriculum/pages.ts</code> 计算，正文里不写死数字。
      </p>
    </main>
  );
}
