import Link from 'next/link';

import type { LessonId } from '@/content/curriculum/schema';
import { InlineMd } from '@/components/ui/inline-md';
import { getTermsFirstAppearingIn } from '@/lib/curriculum/terms';

/**
 * 术语边注 —— 本节首次出现的术语。
 *
 * 为什么放边注而不是正文：术语解释属于「查阅型」内容，读者读到时需要，
 * 不读时不该打断阅读流。正文里的首现解释仍然保留（CONTENT-DEPTH 要求），
 * 这里只是把同一批词的定位信息集中到一处。
 *
 * 这一栏也解决了 glossary.ts 全站 0 处使用的问题 —— 词汇表终于有了出口。
 */
export function TermMargin({ lessonId }: { lessonId: LessonId }) {
  const terms = getTermsFirstAppearingIn(lessonId);
  if (terms.length === 0) return null;

  return (
    <section className="mt-4 rounded-xl border border-border bg-card px-3.5 py-3">
      <h2 className="text-sm font-medium">本节新术语</h2>
      <dl className="mt-2.5 space-y-3">
        {terms.map((term) => (
          <div key={term.id} className="border-t border-border/70 pt-2.5 first:border-t-0 first:pt-0">
            <dt className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="font-mono text-xs font-medium text-foreground">{term.en}</span>
              <span className="text-xs text-muted-foreground">{term.zh}</span>
              {term.firstPage !== undefined && (
                <span className="ml-auto font-mono text-[10px] text-muted-foreground tabular-nums">
                  p.{term.firstPage}
                </span>
              )}
            </dt>
            <dd className="mt-1 text-xs leading-relaxed text-muted-foreground">
              <InlineMd text={term.definition} />
            </dd>
            {term.discouraged && term.discouraged.length > 0 && (
              <p className="mt-1 text-[10px] text-muted-foreground/70">
                不推荐译法：{term.discouraged.join(' / ')}
              </p>
            )}
          </div>
        ))}
      </dl>
      <Link
        href="/glossary"
        className="mt-3 inline-block text-xs text-accent underline-offset-4 hover:underline"
      >
        完整词汇表 →
      </Link>
    </section>
  );
}
