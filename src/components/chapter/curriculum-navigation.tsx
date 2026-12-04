import Link from 'next/link';

import { CurriculumNavigationShell } from './curriculum-navigation-shell';

import { getChapters, getChaptersByStage, getStages } from '@/content/curriculum';
import type { Chapter, Stage } from '@/content/curriculum/schema';
import { getPageOfLesson } from '@/lib/curriculum/pages';

type CurriculumData = {
  stages: Stage[];
  chapters: Chapter[];
};

type CurriculumNavigationProps = {
  currentStageId: string;
  currentChapterId: string;
  currentLessonId: string;
  /** Injectable registry-shaped fixture for the synchronous SSR contract tests. */
  curriculum?: CurriculumData;
};

export function CurriculumNavigation({
  currentStageId,
  currentChapterId,
  currentLessonId,
  curriculum,
}: CurriculumNavigationProps) {
  const stages = curriculum?.stages ?? getStages();
  const chapters = curriculum?.chapters ?? getChapters();

  return (
    <CurriculumNavigationShell>
      <nav aria-label="课程目录" className="text-sm">
        <ul className="space-y-0.5">
          {stages.map((stage) => {
            const stageChapters = curriculum
              ? chapters.filter((chapter) => chapter.stageId === stage.id)
              : getChaptersByStage(stage.id);

            return (
              <li key={stage.id}>
                <details
                  data-stage-id={stage.id}
                  open={stage.id === currentStageId}
                  className="group border-l-2 pl-1.5"
                  style={{ borderInlineStartColor: 'var(--color-' + stage.colorToken + ')' }}
                >
                  {/* 不渲染 tagline：它是一整句话，会把目录撑到两倍高。
                      阶段定位交给目录页与阶段扉页，这里只留名字与章数。 */}
                  <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-sm px-2 py-1.5 leading-6 font-medium marker:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:min-h-8">
                    <span
                      aria-hidden
                      className="shrink-0 font-mono text-[11px] font-normal text-muted-foreground tabular-nums"
                    >
                      {stage.order}
                    </span>
                    <span className="min-w-0 truncate">{stage.title}</span>
                    <span className="ml-auto shrink-0 font-mono text-[11px] font-normal text-muted-foreground tabular-nums">
                      {stageChapters.length}
                    </span>
                  </summary>
                  <ul className="space-y-0.5 pl-1.5">
                    {stageChapters.map((chapter) => (
                      <li key={chapter.id} className="border-l border-border/70 pl-1.5">
                        {/* details 不能放进 flex 容器：展开后它的小节列表会与章名链接
                            一起成为 flex 项，把章号挤进小节列表里（实测截图发现）。
                            所以章名与折叠钮并排，小节列表单独占一行。 */}
                        <details
                          data-chapter-id={chapter.id}
                          open={chapter.id === currentChapterId}
                        >
                          {/* summary 必须是 details 的第一个子元素，否则浏览器不认它是
                              disclosure 开关，会渲染出默认的「Details」占位文字（实测截图发现）。
                              <a> 属于 phrasing content，HTML 规范允许放在 summary 内。 */}
                          {/* summary 是 details 的第一个子元素（否则浏览器不认它是
                              disclosure 开关，会渲染出「Details」占位文字）。
                              整行都是 summary 的可点区 —— 点哪里都展开/折叠，
                              不再出现「想展开却跳到章页」的意外。
                              章页入口在展开后的小节列表顶部（见下方）。 */}
                          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-sm px-2 py-1 marker:hidden hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:min-h-8">
                            <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
                              {String(chapter.order).padStart(2, '0')}
                            </span>
                            <span className="min-w-0 truncate text-foreground">{chapter.title}</span>
                            <span aria-hidden className="min-w-0 flex-1" />
                            <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
                              {chapter.lessons.length}
                            </span>
                            <span aria-hidden className="shrink-0 text-[10px] text-muted-foreground">
                              ▾
                            </span>
                          </summary>
                          <ul className="space-y-0 border-l border-border/70 pl-2">
                            {/* 章页入口：整行点击是展开，章页链接放在展开后的列表顶部 */}
                            <li>
                              <Link
                                href={'/chapters/' + chapter.id}
                                data-chapter-link
                                className="flex min-h-11 items-center gap-2 rounded-sm px-2 py-0.5 leading-5 text-foreground underline-offset-4 hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:min-h-7"
                              >
                                <span className="min-w-0 truncate">第 {chapter.order} 章概览</span>
                                <span aria-hidden className="ml-auto shrink-0 text-[10px]">→</span>
                              </Link>
                            </li>
                            {chapter.lessons.map((lesson) => {
                              const isCurrent = lesson.id === currentLessonId;
                              const lessonPage = getPageOfLesson(lesson.id);
                              return (
                                <li key={lesson.id}>
                                  <Link
                                    href={'/chapters/' + chapter.id + '/' + lesson.slug}
                                    data-lesson-link
                                    aria-current={isCurrent ? 'page' : undefined}
                                    className="flex min-h-11 items-center gap-2 rounded-sm px-2 py-0.5 leading-5 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent aria-[current=page]:font-medium aria-[current=page]:text-accent lg:min-h-7"
                                  >
                                    <span className="min-w-0 truncate">{lesson.title}</span>
                                    {lessonPage !== undefined && (
                                      <span
                                        aria-hidden
                                        className="ml-auto shrink-0 font-mono text-[10px] text-muted-foreground/60 tabular-nums"
                                      >
                                        {lessonPage}
                                      </span>
                                    )}
                                  </Link>
                                </li>
                              );
                            })}
                          </ul>
                        </details>
                      </li>
                    ))}
                  </ul>
                </details>
              </li>
            );
          })}
        </ul>
      </nav>
    </CurriculumNavigationShell>
  );
}
