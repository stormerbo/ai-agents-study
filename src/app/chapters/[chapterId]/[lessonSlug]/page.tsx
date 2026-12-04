import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { BookPage } from '@/components/book/book-page';
import { TermMargin } from '@/components/book/term-margin';
import { CheckpointList } from '@/components/chapter/checkpoint-list';
import { CurriculumNavigation } from '@/components/chapter/curriculum-navigation';
import { LessonToggle } from '@/components/progress/lesson-toggle';
import { ResourceSidebar } from '@/components/resource/resource-sidebar';
import { InlineMd, plainText } from '@/components/ui/inline-md';
import { getChapters, getLesson, getResources, getStage } from '@/content/curriculum';
import { getLessonBody } from '@/lib/content/body';
import { getAdjacentPages, getPageOfLesson, TOTAL_PAGES } from '@/lib/curriculum/pages';
import { DIFFICULTY_LABEL } from '@/lib/labels';

export function generateStaticParams() {
  return getChapters().flatMap((chapter) =>
    chapter.lessons.map((lesson) => ({
      chapterId: chapter.id,
      lessonSlug: lesson.slug,
    })),
  );
}

export async function generateMetadata(
  props: PageProps<'/chapters/[chapterId]/[lessonSlug]'>,
): Promise<Metadata> {
  const { chapterId, lessonSlug } = await props.params;
  const entry = getLesson(`${chapterId}/${lessonSlug}`);
  if (!entry) return {};
  return { title: entry.lesson.title, description: plainText(entry.lesson.summary) };
}

/**
 * 正文页 —— 全书 148 页中的一页。
 *
 * 书的骨架与站点版的三处差异：
 * 1. 天头地脚 + 页码承担位置感，滚动到长文中段也知道自己在哪
 * 2. 页码是全局坐标（「见 p.122」在任何位置成立），翻页按页码连续
 * 3. 边注栏合并了延伸阅读与术语首现 —— 查阅型内容集中在一处，不与正文争夺注意力
 *
 * 课程目录仍然保留：书可以跳着读，目录是跳转入口。
 */
export default async function LessonPage(props: PageProps<'/chapters/[chapterId]/[lessonSlug]'>) {
  const { chapterId, lessonSlug } = await props.params;
  const entry = getLesson(`${chapterId}/${lessonSlug}`);
  if (!entry) notFound();

  const { lesson, chapter } = entry;
  const { prev, next } = getAdjacentPages(lesson.id);
  const resources = getResources(lesson.resourceIds ?? chapter.resourceIds ?? []);
  const lessonIndex = chapter.lessons.findIndex((l) => l.id === lesson.id);
  const pageNumber = getPageOfLesson(lesson.id) ?? 0;
  const stage = getStage(chapter.stageId);
  // 正文可能还没写 —— 那时渲染大纲占位，而不是给一个空白页
  const Body = lesson.hasBody ? await getLessonBody(chapter.id, lesson.slug) : undefined;

  return (
    <main className="mx-auto max-w-[96rem] px-4 pb-10 sm:px-6">
      {/* 窄屏目录在正文前；桌面端靠左。书脊信息由天头承担，这里只做跳转 */}
      <div className="lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:items-start lg:gap-x-8 xl:grid-cols-[15rem_minmax(0,1fr)] xl:gap-x-10">
        <aside
          data-lesson-curriculum-rail
          className="lesson-directory-auxiliary mt-6 lg:mt-0 lg:self-start"
        >
          <CurriculumNavigation
            key={lesson.id}
            currentStageId={chapter.stageId}
            currentChapterId={chapter.id}
            currentLessonId={lesson.id}
          />
        </aside>

        <div className="min-w-0">
          <BookPage
            headerLeft={
              <>
                {stage && (
                  <>
                    <span>阶段 {stage.order} · {stage.title}</span>
                    <span aria-hidden className="mx-1.5">
                      ›
                    </span>
                  </>
                )}
                <Link href={`/chapters/${chapter.id}`} className="hover:text-foreground">
                  第 {chapter.order} 章 {chapter.title}
                </Link>
              </>
            }
            headerRight={`第 ${lessonIndex + 1} 节 / 共 ${chapter.lessons.length} 节`}
            pageNumber={pageNumber}
            footerLeft={`第 ${chapter.order} 章 · ${chapter.title}`}
            footerRight={`全书 ${TOTAL_PAGES} 页`}
            margin={
              <>
                {resources.length > 0 && (
                  <div data-lesson-recommendations-rail>
                    <ResourceSidebar
                      resources={resources}
                      title="本节延伸阅读"
                      scrollContent={false}
                    />
                  </div>
                )}
                <TermMargin lessonId={lesson.id} />
              </>
            }
          >
            <header>
              <div className="flex flex-wrap items-center gap-x-2.5 text-[11px] text-muted-foreground">
                <span>{DIFFICULTY_LABEL[lesson.difficulty]}</span>
                <span aria-hidden>·</span>
                <span>约 {lesson.estimatedMinutes} 分钟</span>
                <span aria-hidden>·</span>
                <span className="font-mono tabular-nums">p.{pageNumber}</span>
              </div>
              <h1 className="mt-3 text-2xl font-semibold tracking-tight">{lesson.title}</h1>
              {lesson.summary && (
                <p className="mt-3 leading-relaxed text-muted-foreground">
                  <InlineMd text={lesson.summary} />
                </p>
              )}
            </header>

            {/* 正文区域 */}
            <div className="mt-8">
              {Body ? (
                <article className="prose max-w-none prose-zinc dark:prose-invert">
                  <Body />
                </article>
              ) : (
                <div className="rounded-xl border border-border bg-muted/40 px-5 py-6">
                  <h2 className="text-sm font-medium">这一节的正文还在撰写中</h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    不过下面这些内容现在就能用：本节要讲的核心问题、需要你自己回答的自检题、
                    以及值得读的原始资料。你可以先按标题去查，再用自检题验证自己是否真的理解了。
                  </p>
                  {chapter.backendMapping && (
                    <p className="mt-4 border-t border-border pt-4 text-sm leading-relaxed text-muted-foreground">
                      <span className="font-medium text-foreground">对照你的工程经验：</span>
                      {chapter.backendMapping.analogy}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* 自检 */}
            {lesson.checkpoints && lesson.checkpoints.length > 0 && (
              <section className="mt-12">
                <h2 className="text-sm font-medium">自检清单</h2>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  先自己回答，再展开对照。直接看答案等于没做。每条答案都标注了依据类型。
                </p>
                <div className="mt-4">
                  <CheckpointList
                    checkpoints={lesson.checkpoints}
                    currentLessonId={lesson.id}
                    currentChapterId={chapter.id}
                  />
                </div>
              </section>
            )}

            {/* 学完标记 —— 进度存在浏览器本地，不上传 */}
            <div className="mt-12 flex flex-wrap items-center gap-3 border-t border-border pt-6">
              <LessonToggle lessonId={lesson.id} />
              <span className="text-xs text-muted-foreground">
                进度只存在这台设备上。换设备或清缓存会重置。
              </span>
            </div>

            {/* 翻页 —— 按页码连续，跨章不分组 */}
            <nav
              aria-label="课程翻页"
              className="mt-14 grid gap-3 border-t border-border pt-6 sm:grid-cols-2"
            >
              {prev ? (
                <Link
                  href={`/chapters/${prev.chapter.id}/${prev.lesson.slug}`}
                  className="rounded-lg border border-border p-3.5 transition-colors hover:bg-muted/50"
                >
                  <span className="block font-mono text-[11px] text-muted-foreground tabular-nums">
                    上一页 · p.{prev.page}
                  </span>
                  <span className="mt-1 block text-sm">{prev.lesson.title}</span>
                </Link>
              ) : (
                <span />
              )}
              {next && (
                <Link
                  href={`/chapters/${next.chapter.id}/${next.lesson.slug}`}
                  className="rounded-lg border border-border p-3.5 text-right transition-colors hover:bg-muted/50 sm:col-start-2"
                >
                  <span className="block font-mono text-[11px] text-muted-foreground tabular-nums">
                    下一页 · p.{next.page}
                  </span>
                  <span className="mt-1 block text-sm">{next.lesson.title}</span>
                </Link>
              )}
            </nav>
          </BookPage>
        </div>
      </div>
    </main>
  );
}
