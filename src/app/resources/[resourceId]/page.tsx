import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { BookPage } from '@/components/book/book-page';
import { getResourceCitations } from '@/components/book/resource-citations';
import { InlineMd, plainText } from '@/components/ui/inline-md';
import { Markdown } from '@/components/ui/markdown';
import { curriculum, getResource } from '@/content/curriculum';
import { getReading, getTranslation, hasReading, hasTranslation } from '@/lib/content/reading';
import { APPENDIX_PAGES, toRoman } from '@/lib/curriculum/pages';
import {
  DIFFICULTY_LABEL,
  RESOURCE_KIND_LABEL,
  RESOURCE_LANG_LABEL,
  RESOURCE_STATUS_LABEL,
} from '@/lib/labels';

/**
 * 附录 A 的详情页 —— 站内精读。
 *
 * 存在的理由：资源库 48 条里 42 条是英文外链，每读一条都要跳出去再过语言关。
 * 这一页把「它讲了什么、该读哪部分」用中文放在站内，原文链接保留在顶部。
 *
 * 没有精读的条目也会生成页面 —— 那样列表页的链接才是统一的，
 * 页面里会明确写「还没有站内精读」并给出原文链接，而不是 404。
 *
 * 作为附录页的两处差异：
 * 1. 页码用罗马数字 —— 附录取第二套页序，与正文 148 页的阿拉伯数字坐标分开。
 * 2. 「哪些章引用了它」带正文页码，并区分「章级引用（给页码区间）」与
 *    「节级引用（精确到页）」—— 页码一律由 `getPageOfLesson` 计算。
 */


export function generateStaticParams() {
  return Object.keys(curriculum.resources).map((resourceId) => ({ resourceId }));
}

export async function generateMetadata(
  props: PageProps<'/resources/[resourceId]'>,
): Promise<Metadata> {
  const { resourceId } = await props.params;
  const resource = getResource(resourceId);
  if (!resource) return {};
  return {
    title: `${resource.title} —— 精读`,
    description: plainText(resource.why),
  };
}

export default async function ReadingPage(props: PageProps<'/resources/[resourceId]'>) {
  const { resourceId } = await props.params;
  const resource = getResource(resourceId);
  if (!resource) notFound();

  const Body = hasReading(resourceId) ? await getReading(resourceId) : undefined;
  const Translation = hasTranslation(resourceId) ? await getTranslation(resourceId) : undefined;

  // 哪些章 / 节引用了它 —— 读完精读之后最自然的下一步是去那一页。
  // 页码由 resource-citations 经 getPageOfLesson 计算；没有被任何章节引用时
  // isCited 为 false，下面如实写「未被章节引用」，不编造位置。
  const citations = getResourceCitations(resource.id);

  return (
    <main className="mx-auto max-w-[96rem] px-4 pb-10 sm:px-6">
      <BookPage
        headerLeft={
          <>
            <Link href="/resources" className="hover:text-foreground">
              附录 A · 资源索引
            </Link>
            <span aria-hidden className="mx-1.5">
              ›
            </span>
            {/* 窄屏截断：长标题不能把天头撑成两行。
             * 用 truncate 而不是 line-clamp-1 —— 后者是 display:-webkit-box，
             * 会把这个 span 变成块级盒、把「附录 A ›」挤到上一行。 */}
            <span className="inline-block max-w-[14rem] truncate align-bottom sm:max-w-[32rem]">
              {resource.title}
            </span>
          </>
        }
        headerRight={RESOURCE_KIND_LABEL[resource.kind]}
        pageNumber={APPENDIX_PAGES.resourceDetail}
        pageLabel={toRoman(APPENDIX_PAGES.resourceDetail)}
        footerLeft={`附录 A · ${resource.title}`}
        footerRight="正文页码见文末引用"
      >
        <div className="max-w-[68ch]">
          <nav className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <Link href="/resources" className="hover:text-foreground">
              资源索引
            </Link>
            <span aria-hidden>/</span>
            <span className="line-clamp-1">{resource.title}</span>
          </nav>

          <header className="mt-5">
            <div className="flex flex-wrap items-center gap-x-2.5 text-[11px] text-muted-foreground/70">
              <span>{RESOURCE_KIND_LABEL[resource.kind]}</span>
              <span aria-hidden>·</span>
              <span>{RESOURCE_LANG_LABEL[resource.lang]}</span>
              <span aria-hidden>·</span>
              <span>{DIFFICULTY_LABEL[resource.difficulty]}</span>
              {resource.estimatedMinutes && (
                <>
                  <span aria-hidden>·</span>
                  <span>原文约 {resource.estimatedMinutes} 分钟</span>
                </>
              )}
              {resource.status !== 'active' && (
                <>
                  <span aria-hidden>·</span>
                  <span className="text-amber-600 dark:text-amber-500">
                    {RESOURCE_STATUS_LABEL[resource.status]}
                  </span>
                </>
              )}
            </div>

            <h1 className="mt-3 text-2xl font-semibold tracking-tight">{resource.title}</h1>
            {resource.author && (
              <p className="mt-1.5 text-sm text-muted-foreground">{resource.author}</p>
            )}

            {/* 原文链接始终在顶部 —— 精读是入口，不是替代品 */}
            <a
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm transition-colors hover:bg-muted"
            >
              看原文
              <span aria-hidden className="text-xs text-muted-foreground">
                ↗
              </span>
            </a>
            {resource.mirrors?.map((m) => (
              <a
                key={m}
                href={m}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-2 text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
              >
                镜像
              </a>
            ))}
          </header>

          <section className="mt-8 border-y border-border py-4">
            <p className="text-sm leading-relaxed">
              <span className="text-muted-foreground">为什么值得读 —— </span>
              <InlineMd text={resource.why} />
            </p>
          </section>

          {/* 中文全文优先 —— 这是这一页的主内容 */}
          {Translation ? (
            <>
              <p className="mt-8 border-l-2 border-border/60 pl-3 text-xs leading-relaxed text-muted-foreground/70">
                <strong className="font-medium">机器翻译</strong>，仅供个人学习参考；
                版权归原作者所有，需要准确表述时请对照
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mx-0.5 underline-offset-2 hover:underline"
                >
                  原文
                </a>
                。术语与代码标识符保留英文原词。
              </p>
              <article className="prose mt-8 max-w-none prose-zinc dark:prose-invert">
                <Markdown>{Translation}</Markdown>
              </article>
            </>
          ) : Body ? (
            <article className="prose mt-10 max-w-none prose-zinc dark:prose-invert">
              <Body />
            </article>
          ) : (
            <section className="mt-10 rounded-xl border border-border bg-card p-5">
              <h2 className="text-sm font-medium">这条还没有站内内容</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                中文全文还在逐步补。这条目前只有上面那段「为什么值得读」，
                需要完整内容请用顶部的「看原文」链接。
              </p>
            </section>
          )}

          {/* 导读：译文之上的判断（该读哪节、可跳哪节）。有译文时默认折叠，不抢主内容。 */}
          {Body && Translation && (
            <details className="group mt-14 overflow-hidden rounded-xl border border-border bg-card">
              <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm font-medium marker:hidden hover:bg-muted/50">
                <span
                  aria-hidden
                  className="font-mono text-xs text-muted-foreground/40 transition-transform group-open:rotate-90"
                >
                  ▸
                </span>
                导读：这篇讲什么、该读哪节
              </summary>
              <div className="border-t border-border/70 px-4 py-5">
                <article className="prose prose-sm max-w-none prose-zinc dark:prose-invert">
                  <Body />
                </article>
              </div>
            </details>
          )}

          {/* 引用回链 —— 读完精读之后最自然的下一步是去正文那一页。
           * 章级引用只说「这一章用到它」，落到某一节只是猜测，所以给区间；
           * 节级引用才精确到页。两种情况都如实标出，没有引用就写没有。 */}
          <section className="mt-12">
            <h2 className="text-sm font-medium">哪些章引用了它</h2>
            {citations.isCited ? (
              <>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              页码是正文全局坐标，「见 p.122」在任何位置都成立。
              <br />
              标「本章」的是章级引用 —— 这一章用到它，但没有落到具体某一节，所以给页码区间；
              标 p.N 的是节级引用，精确到页。
                </p>
                <ul className="mt-3 space-y-3">
                  {citations.chapters.map((c) => (
                    <li
                      key={c.chapterId}
                      className="border-t border-border/70 pt-2.5 first:border-t-0 first:pt-0"
                    >
                      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 text-xs">
                        <Link
                          href={c.href}
                          className="font-medium underline-offset-4 hover:text-accent hover:underline"
                        >
                          第 {c.chapterOrder} 章《{c.chapterTitle}》
                        </Link>
                        {c.first !== undefined && c.last !== undefined && (
                          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                            本章 p.{c.first}–{c.last}
                          </span>
                        )}
                      </div>
                      {c.lessons.length > 0 && (
                        <ul className="mt-1.5 space-y-1">
                          {c.lessons.map((lesson) => (
                            <li key={lesson.lessonId} className="flex items-baseline gap-2 text-xs">
                              {lesson.page !== undefined ? (
                                <Link
                                  href={`/chapters/${lesson.lessonId}`}
                                  className="w-12 shrink-0 font-mono text-[11px] text-accent tabular-nums underline-offset-2 hover:underline"
                                >
                                  p.{lesson.page}
                                </Link>
                              ) : (
                                <span className="w-12 shrink-0 font-mono text-[11px] text-muted-foreground/60">
                                  —
                                </span>
                              )}
                              <span className="min-w-0 text-muted-foreground">
                                {lesson.lessonTitle}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                目前没有任何章节引用这条资源，所以没有对应的正文页码。
              它留在索引里是因为「为什么值得读」本身成立 ——
              后续章节引用它时，这里会出现页码。
              </p>
            )}
          </section>
        </div>
      </BookPage>
    </main>
  );
}
