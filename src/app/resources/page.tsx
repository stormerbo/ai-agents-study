import type { Metadata } from 'next';
import Link from 'next/link';

import { BookPage } from '@/components/book/book-page';
import { ResourceCitationPages } from '@/components/book/resource-citation-pages';
import { getCitedResourceIds, getResourceCitations } from '@/components/book/resource-citations';
import { ResourceCard } from '@/components/resource/resource-card';
import { curriculum, getChapters } from '@/content/curriculum';
import type { Resource, ResourcePriority } from '@/content/curriculum/schema';
import { APPENDIX_PAGES, getChapterPageRange, toRoman } from '@/lib/curriculum/pages';
import { RESOURCE_KIND_LABEL, RESOURCE_PRIORITY_LABEL } from '@/lib/labels';

export const metadata: Metadata = {
  title: '资源索引',
  description:
    '书末附录 A：按「读它的理由」组织的外部资源清单 —— 官方文档、论文、书籍、开源项目与中文资料，每条都写明为什么值得读，并给出引用它的正文页码。',
};

const PRIORITY_ORDER: Record<ResourcePriority, number> = {
  must: 0,
  recommended: 1,
  optional: 2,
};


/**
 * 资源索引 —— 书末附录 A。
 *
 * 为什么全部 241 条都收进附录：书的做法是把**查阅型内容放书末** ——
 * 正文页用边注给最小够用的引用（`ResourceSidebar` 已经在做这件事），
 * 完整清单在附录，读者一次查完，不必读完正文跳出去再跳回来。
 *
 * 与站点版资源库的三处差异：
 * 1. 每条资源给出**引用它的正文页码** —— 这是从查阅回到阅读的桥，也是书末索引的核心价值。
 *    页码全部由 `getPageOfLesson` 计算（见 `components/book/resource-citations.ts`），
 *    没有任何章节引用的条目如实显示「未被章节引用」，不编造位置。
 * 2. 新增「按主题回到正文」：章 → 页码区间 → 该章引用的资源数。
 * 3. 三个优先级分组用原生 `<details>` 折叠（必读默认展开）—— 241 条全量渲染是
 *    静态 HTML，零客户端 JS；折叠只为首屏可读，不影响查得到。
 */
export default function ResourcesPage() {
  const resources = Object.values(curriculum.resources).sort(
    (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority],
  );

  const byPriority = {
    must: resources.filter((r) => r.priority === 'must'),
    recommended: resources.filter((r) => r.priority === 'recommended'),
    optional: resources.filter((r) => r.priority === 'optional'),
  };

  const cited = getCitedResourceIds();
  const uncitedCount = resources.filter((r) => !cited.has(r.id)).length;

  // 按主题回到正文：章 → 页码区间 → 该章引用的资源数（章级 ∪ 节级，去重）
  const themeIndex = getChapters().map((chapter) => {
    const ids = new Set<string>(chapter.resourceIds);
    for (const lesson of chapter.lessons) {
      for (const id of lesson.resourceIds ?? []) ids.add(id);
    }
    const range = getChapterPageRange(chapter.id);
    return { chapter, count: ids.size, first: range?.first, last: range?.last };
  });

  return (
    <main className="mx-auto max-w-[96rem] px-4 pb-10 sm:px-6">
      <BookPage
        headerLeft="附录 A · 资源索引"
        headerRight={`${resources.length} 条`}
        pageNumber={APPENDIX_PAGES.resources}
        pageLabel={toRoman(APPENDIX_PAGES.resources)}
        footerLeft="附录 A · 资源索引"
        footerRight="页码为正文全局坐标"
        margin={
          <section className="rounded-xl border border-border bg-card px-3.5 py-3">
            <h2 className="text-sm font-medium">怎么用这份索引</h2>
            <dl className="mt-2.5 space-y-2.5 text-xs leading-relaxed text-muted-foreground">
              <div>
                <dt className="font-mono text-[10px] tracking-wide text-muted-foreground/70 uppercase">
                  条目
                </dt>
                <dd className="mt-0.5">
                  {resources.length} 条，其中 {resources.length - uncitedCount} 条被正文引用、
                  {uncitedCount} 条尚未被章节引用。
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] tracking-wide text-muted-foreground/70 uppercase">
                  页码
                </dt>
                <dd className="mt-0.5">
                  每条资源下方给「正文 p.N」—— 引用它的那几页。页码是全局坐标， 「见
                  p.122」在任何位置都成立，可以直接翻回正文。
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] tracking-wide text-muted-foreground/70 uppercase">
                  分组
                </dt>
                <dd className="mt-0.5">
                  必读默认展开；推荐与选读折叠，点标题展开。全部条目都在这一页里，
                  折叠只为首屏可读。
                </dd>
              </div>
            </dl>
            <Link
              href="/glossary"
              className="mt-3 inline-block text-xs text-accent underline-offset-4 hover:underline"
            >
              附录 B · 词汇表 →
            </Link>
          </section>
        }
      >
        <header className="max-w-[68ch]">
          <h1 className="text-2xl font-semibold tracking-tight">资源索引</h1>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            每条资源都写明了<strong className="font-medium text-foreground">为什么值得读</strong>
            、该读哪一部分、以及它是什么语言和难度。没有说明的链接不会出现在这里 ——
            一份没有判断依据的链接列表，价值约等于零。
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            正文页的边注只给最小够用的引用，完整清单在书末这一份里。 每条资源下方标出
            <strong className="font-medium text-foreground">引用它的正文页码</strong>
            —— 从查阅回到阅读，不需要再翻目录找位置。
          </p>
        </header>

        <div className="mt-6 max-w-[68ch] rounded-lg border border-border bg-muted/40 px-4 py-3">
          <p className="text-xs leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">关于时效性：</span>
            每条都标注了最近核实日期。标着「未逐页打开」的条目来自搜索结果的交叉印证，
            用之前请自行确认。AI 领域的外链腐化很快 —— 仓库归档、模型下线、
            课程过期都很常见（这份清单首轮核实时就修正了三处这类错误）。
            站内有巡检脚本定期检查链接可用性，但它只能验证页面还在，验证不了内容还对。
          </p>
        </div>

        {/* 分类索引 —— 书末索引的惯例：按主题 + 相关正文页码 */}
        <section className="mt-10">
          <h2 className="text-lg font-semibold">按主题回到正文</h2>
          <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-muted-foreground">
            每一章引用的资源数与它在正文里的页码区间。查到一条资源之后，
            从这里可以回到讲它的那一章。
          </p>
          <div className="mt-4 overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-4 py-3 text-left font-mono text-[11px] font-medium tracking-wide text-muted-foreground">
                    章
                  </th>
                  <th className="px-4 py-3 text-left font-mono text-[11px] font-medium tracking-wide text-muted-foreground">
                    主题
                  </th>
                  <th className="px-4 py-3 text-right font-mono text-[11px] font-medium tracking-wide text-muted-foreground">
                    资源
                  </th>
                  <th className="px-4 py-3 text-right font-mono text-[11px] font-medium tracking-wide text-muted-foreground">
                    正文页码
                  </th>
                </tr>
              </thead>
              <tbody>
                {themeIndex.map(({ chapter, count, first, last }) => (
                  <tr key={chapter.id} className="border-b border-border/70 last:border-b-0">
                    <td className="px-4 py-2.5 align-top font-mono text-xs whitespace-nowrap tabular-nums">
                      {String(chapter.order).padStart(2, '0')}
                    </td>
                    <td className="px-4 py-2.5 align-top">
                      <Link
                        href={`/chapters/${chapter.id}`}
                        className="underline-offset-4 hover:text-accent hover:underline"
                      >
                        {chapter.title}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5 text-right align-top font-mono text-xs whitespace-nowrap tabular-nums">
                      {count > 0 ? (
                        `${count} 条`
                      ) : (
                        <span className="text-muted-foreground/60">—</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-right align-top font-mono text-xs whitespace-nowrap tabular-nums">
                      {first !== undefined && last !== undefined ? (
                        <Link
                          href={`/chapters/${chapter.id}`}
                          className="text-accent underline-offset-2 hover:underline"
                        >
                          p.{first}–{last}
                        </Link>
                      ) : (
                        <span className="text-muted-foreground/60">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {(['must', 'recommended', 'optional'] as const).map((priority) => {
          const items = byPriority[priority];
          if (items.length === 0) return null;
          const uncited = items.filter((r) => !getResourceCitations(r.id).isCited).length;

          return (
            <section key={priority} className="mt-10">
              {/* 原生 details：零客户端 JS、键盘可达、无水合不一致。
               *  必读默认展开 —— 它是「不知道读什么就先读这些」的那一组。 */}
              <details open={priority === 'must'} className="group">
                <summary className="flex min-h-11 cursor-pointer list-none flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-foreground pb-2 marker:hidden hover:bg-muted/50">
                  <span
                    aria-hidden
                    className="shrink-0 font-mono text-xs text-muted-foreground/40 transition-transform group-open:rotate-90"
                  >
                    ▸
                  </span>
                  <h2 className="text-lg font-semibold">{RESOURCE_PRIORITY_LABEL[priority]}</h2>
                  <span className="font-mono text-xs text-muted-foreground tabular-nums">
                    {items.length} 条
                  </span>
                  {uncited > 0 && (
                    <span className="ml-auto font-mono text-[11px] text-muted-foreground/70 tabular-nums">
                      {uncited} 条未被章节引用
                    </span>
                  )}
                </summary>

                <div className="mt-4 space-y-3">
                  {items.map((resource) => (
                    <AppendixEntry key={resource.id} resource={resource} />
                  ))}
                </div>
              </details>
            </section>
          );
        })}

        <p className="mt-12 border-t border-border pt-6 text-xs leading-relaxed text-muted-foreground">
          资源类型覆盖：{Object.values(RESOURCE_KIND_LABEL).join(' / ')}。 页码由{' '}
          <code className="font-mono">lib/curriculum/pages.ts</code> 按全局节序计算，
          正文中不写死数字；新增一节会让其后所有页码 +1。
        </p>
      </BookPage>
    </main>
  );
}

/**
 * 附录里的一条资源：ResourceCard + 引用页码。
 *
 * `ResourceCard` 的根元素是 `<li>`，所以外层用 `<div>` + 内层单条 `<ul>` 包住，
 * 页码那行作为卡片下方的小注 —— 语义合法（div > ul > li），也避免改动共用组件。
 */
function AppendixEntry({ resource }: { resource: Resource }) {
  return (
    <div>
      <ul>
        <ResourceCard resource={resource} />
      </ul>
      <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 pl-1 text-[11px] text-muted-foreground/70">
        <span className="font-mono tracking-wide uppercase">正文</span>
        <ResourceCitationPages resourceId={resource.id} />
      </p>
    </div>
  );
}
