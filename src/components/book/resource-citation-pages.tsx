import Link from 'next/link';

import type { ResourceId } from '@/content/curriculum/schema';
import { getCitedPages, getResourceCitations } from '@/components/book/resource-citations';

/**
 * 一条资源「在正文哪一页被用到」—— 附录 A 的索引项。
 *
 * 这是从查阅回到阅读的桥：读者从正文跳到附录查一条资源，查完要能跳回去。
 * 页码全部由 `getPageOfLesson` 计算（见 `resource-citations.ts`），这里不写死任何数字。
 *
 * 三种如实的状态，不编造：
 * - 有节级引用 → 给页码（按页码升序，最多显示 max 个，其余折叠成「等 N 页」）
 * - 只有章级引用 → 给章首页链接与页码区间（章级引用只说「本章用到」，不落到某一节）
 * - 完全没有引用 → 「未被章节引用」
 */
export function ResourceCitationPages({
  resourceId,
  max = 6,
}: {
  resourceId: ResourceId;
  /** 最多列出几个页码。超出的部分只给数量，避免一条资源撑出十几行。 */
  max?: number;
}) {
  const citations = getResourceCitations(resourceId);
  const pages = getCitedPages(resourceId);
  // 页码 → 节。getCitedPages 会去重，这里按页取第一个节作为跳转目标
  const lessonByPage = new Map<number, string>();
  for (const lesson of citations.lessons) {
    if (lesson.page !== undefined && !lessonByPage.has(lesson.page)) {
      lessonByPage.set(lesson.page, lesson.lessonId);
    }
  }

  if (!citations.isCited) {
    return <span className="text-muted-foreground/60">未被章节引用</span>;
  }

  if (pages.length === 0) {
    // 只有章级引用：给区间，不猜具体页
    const chapter = citations.chapters[0];
    if (!chapter) return <span className="text-muted-foreground/60">未被章节引用</span>;
    return (
      <span className="font-mono text-[11px] tabular-nums">
        <Link href={chapter.href} className="hover:text-accent hover:underline">
          第 {chapter.chapterOrder} 章
          {chapter.first !== undefined && chapter.last !== undefined
            ? ` p.${chapter.first}–${chapter.last}`
            : ''}
        </Link>
      </span>
    );
  }

  const shown = pages.slice(0, max);
  const rest = pages.length - shown.length;

  return (
    <span className="font-mono text-[11px] tabular-nums">
      {shown.map((page, index) => (
        <span key={page}>
          {index > 0 && (
            <span aria-hidden className="text-muted-foreground/40">
              {' '}
              ·{' '}
            </span>
          )}
          <Link
            href={`/chapters/${lessonByPage.get(page) ?? ''}`}
            className="hover:text-accent hover:underline"
          >
            p.{page}
          </Link>
        </span>
      ))}
      {rest > 0 && <span className="text-muted-foreground/60"> 等 {rest} 页</span>}
    </span>
  );
}
