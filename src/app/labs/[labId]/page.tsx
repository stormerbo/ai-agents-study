import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { BookPage } from '@/components/book/book-page';
import { Playground } from '@/components/lab/playground';
import { InlineMd, plainText } from '@/components/ui/inline-md';
import { curriculum, getChapter, getLab } from '@/content/curriculum';
import { APPENDIX_PAGES, getPageOfLesson, toRoman } from '@/lib/curriculum/pages';
import { getPublicProviderList } from '@/lib/llm/registry';
import { isCustomBaseUrlAllowed } from '@/lib/llm/url-guard';

export function generateStaticParams() {
  return Object.keys(curriculum.labs).map((labId) => ({ labId }));
}

export async function generateMetadata(props: PageProps<'/labs/[labId]'>): Promise<Metadata> {
  const { labId } = await props.params;
  const lab = getLab(labId);
  if (!lab) return {};
  return { title: lab.title, description: plainText(lab.goal) };
}

export default async function LabPage(props: PageProps<'/labs/[labId]'>) {
  const { labId } = await props.params;
  const lab = getLab(labId);
  if (!lab) notFound();

  const chapter = getChapter(lab.chapterId);
  // provider 清单在服务端算好再传给客户端组件 —— 它读环境变量，
  // 不能让客户端自己去读
  const providers = getPublicProviderList();

  // 实验归属的正文页码 —— 跑完实验可以回到讲这个机制的那一页
  const lessonPage = lab.lessonId ? getPageOfLesson(lab.lessonId) : undefined;

  return (
    <main className="mx-auto max-w-[96rem] px-4 pb-10 sm:px-6">
      <BookPage
        headerLeft={
          <>
            <span>附录 C · 实验</span>
            {chapter && (
              <>
                <span aria-hidden className="mx-1.5">
                  ›
                </span>
                <Link href={`/chapters/${chapter.id}`} className="hover:text-foreground">
                  {chapter.title}
                </Link>
              </>
            )}
          </>
        }
        headerRight={lessonPage !== undefined ? `正文 p.${lessonPage}` : undefined}
        pageNumber={APPENDIX_PAGES.labDetail}
        pageLabel={toRoman(APPENDIX_PAGES.labDetail)}
        footerLeft={`附录 C · ${lab.title}`}
        footerRight="需要你自己的 API Key"
      >
      <nav className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/labs" className="hover:text-foreground">
          实验
        </Link>
        {chapter && (
          <>
            <span aria-hidden>/</span>
            <Link href={`/chapters/${chapter.id}`} className="hover:text-foreground">
              {chapter.title}
            </Link>
          </>
        )}
      </nav>

      <header className="mt-5">
        <h1 className="text-2xl font-semibold tracking-tight">{lab.title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          <InlineMd text={lab.goal} />
        </p>
        <p className="mt-2 text-xs text-muted-foreground/70">
          约 {lab.estimatedMinutes} 分钟 · 需要你自己的 API Key
        </p>
      </header>

      {/* 「应该观察到什么」必须在运行之前 —— 跑完再看等于没做 */}
      {lab.objectives.length > 0 && (
        <section className="mt-6 rounded-xl border border-border bg-card p-4">
          <h2 className="text-sm font-medium">跑之前：应该观察到什么</h2>
          <p className="mt-1.5 text-xs text-muted-foreground">
            先看这几点再点运行。跑完才看等于没做 —— 你会不知道该在轨迹里找什么。
          </p>
          <ol className="mt-3 space-y-2">
            {lab.objectives.map((objective, index) => (
              <li key={objective} className="flex gap-2.5 text-sm leading-relaxed">
                <span
                  aria-hidden
                  className="mt-px shrink-0 font-mono text-xs text-muted-foreground tabular-nums"
                >
                  {index + 1}
                </span>
                <InlineMd text={objective} />
              </li>
            ))}
          </ol>
          {lessonPage !== undefined && (
            <p className="mt-3 border-t border-border pt-3 text-xs text-muted-foreground">
              这个实验对应的正文在
              <Link
                href={`/chapters/${lab.lessonId}`}
                className="mx-1 font-mono text-accent underline-offset-4 hover:underline"
              >
                p.{lessonPage}
              </Link>
              —— 跑完可以回去对照机制。
            </p>
          )}
        </section>
      )}

      <div className="mt-6">
        <Playground
          lab={lab}
          providers={providers}
          allowCustomEndpoint={isCustomBaseUrlAllowed()}
        />
      </div>

      {lab.troubleshooting && lab.troubleshooting.length > 0 && (
        <section className="mt-10">
          <h2 className="text-sm font-medium">遇到问题时</h2>
          <ul className="mt-3 space-y-2">
            {lab.troubleshooting.map((t) => (
              <li key={t.symptom} className="rounded-lg border border-border bg-card p-3 text-xs">
                <p className="font-medium">{t.symptom}</p>
                <p className="mt-1.5 text-muted-foreground">
                  <span className="text-foreground/70">可能原因：</span>
                  {t.cause}
                </p>
                <p className="mt-1 text-muted-foreground">
                  <span className="text-foreground/70">怎么办：</span>
                  {t.fix}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
      </BookPage>
    </main>
  );
}
