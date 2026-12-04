import type { Metadata } from 'next';
import Link from 'next/link';

import { BookPage } from '@/components/book/book-page';
import { InlineMd } from '@/components/ui/inline-md';
import { APPENDIX_PAGES, toRoman } from '@/lib/curriculum/pages';
import { getTermsWithPages } from '@/lib/curriculum/terms';

export const metadata: Metadata = {
  title: '词汇表',
  description:
    '术语中英对照、定义与首现页码。技术术语保留英文原词 —— 你要读的文档、论文和报错信息都是英文。',
};

/**
 * 词汇表 —— 书末附录 B。
 *
 * 每个词条带「首现页码」，读者可以回到首次定义处。这解决了 glossary.ts
 * 长期存在却全站 0 处使用的问题。
 *
 * 术语在正文里从未出现时，如实显示「正文未出现」—— 不猜首现页。
 */
export default function GlossaryPage() {
  const terms = getTermsWithPages().sort((a, b) => (a.firstPage ?? 9999) - (b.firstPage ?? 9999));
  const missing = terms.filter((t) => t.firstPage === undefined);

  return (
    <main className="mx-auto max-w-[96rem] px-4 pb-10 sm:px-6">
      <BookPage
        headerLeft="附录 B · 词汇表"
        headerRight={`${terms.length} 个词条`}
        pageNumber={APPENDIX_PAGES.glossary}
        pageLabel={toRoman(APPENDIX_PAGES.glossary)}
        footerLeft="附录 B · 词汇表"
        footerRight={missing.length > 0 ? `${missing.length} 个词条正文未出现` : undefined}
      >
        <header>
          <h1 className="text-2xl font-semibold tracking-tight">词汇表</h1>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            技术术语保留英文原词 —— 你要读的文档、论文和报错信息都是英文，
            把术语翻成中文反而会增加搜索时的阻力。正文在术语第一次出现时会给出中文解释，
            这里给完整对照与<strong className="font-medium text-foreground">首现页码</strong>。
          </p>
        </header>

        <div className="mt-8 overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-3 text-left font-mono text-[11px] font-medium tracking-wide text-muted-foreground">
                  英文
                </th>
                <th className="px-4 py-3 text-left font-mono text-[11px] font-medium tracking-wide text-muted-foreground">
                  中文
                </th>
                <th className="px-4 py-3 text-left font-mono text-[11px] font-medium tracking-wide text-muted-foreground">
                  定义
                </th>
                <th className="px-4 py-3 text-right font-mono text-[11px] font-medium tracking-wide text-muted-foreground">
                  首现
                </th>
              </tr>
            </thead>
            <tbody>
              {terms.map((term) => (
                <tr key={term.id} className="border-b border-border/70 last:border-b-0">
                  <td className="px-4 py-3 align-top font-mono text-xs whitespace-nowrap">
                    {term.en}
                  </td>
                  <td className="px-4 py-3 align-top whitespace-nowrap">{term.zh}</td>
                  <td className="px-4 py-3 align-top leading-relaxed text-muted-foreground">
                    {/* definition 是按 Markdown 写的纯文本字段，必须走 InlineMd ——
                        否则 `**强调**` 会原样显示成星号（§4.8 的静默失效家族）。 */}
                    <InlineMd text={term.definition} />
                    {term.discouraged && term.discouraged.length > 0 && (
                      <span className="mt-1 block text-xs text-muted-foreground/70">
                        不推荐译法：{term.discouraged.join(' / ')}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right align-top font-mono text-xs whitespace-nowrap tabular-nums">
                    {term.firstLessonId && term.firstPage !== undefined ? (
                      <Link
                        href={`/chapters/${term.firstLessonId}`}
                        className="text-accent underline-offset-2 hover:underline"
                      >
                        p.{term.firstPage}
                      </Link>
                    ) : (
                      <span className="text-muted-foreground/60">正文未出现</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
          页码按全局节序连续编号（第 1 页 = 第 0 章第 1 节）。
          {missing.length > 0 && (
            <>
              {' '}
              其中 {missing.length} 个词条在当前正文里没有出现，因此没有首现页码 ——
              这种情况如实标出，不推测位置。
            </>
          )}
        </p>
      </BookPage>
    </main>
  );
}
