import { getChapters } from '@/content/curriculum';
import type { Chapter, ChapterId, LessonId, ResourceId } from '@/content/curriculum/schema';
import { getChapterPageRange, getPageOfLesson } from '@/lib/curriculum/pages';

/**
 * 资源 → 正文页码的反向索引。
 *
 * 这是书末索引的核心价值：**从查阅回到阅读**。资源库是查阅型内容，
 * 读者从正文跳到附录查一条资源之后，需要能跳回去 —— 而「回到哪一页」
 * 只能由页码回答（页码是全局单级坐标，「见 p.122」在任何位置都成立）。
 *
 * 三条规则，都是为了不编造：
 *
 * 1. **节级引用给页码，章级引用给页码区间。** 章级 `resourceIds` 是「这一章
 *    用到它」，落到某一节只是我的猜测 —— 所以给区间（本章 p.5–10），不给具体页。
 * 2. **页码一律经 `getPageOfLesson` / `getChapterPageRange` 计算**，不写死数字。
 *    这两个函数对不存在的 id 返回 `undefined`，调用方必须处理 —— 不要回退成 0。
 * 3. **没有被任何章/节引用的资源如实标「未被章节引用」**，不推测它「应该属于」哪一章。
 */
export interface LessonCitation {
  lessonId: LessonId;
  lessonTitle: string;
  chapterId: ChapterId;
  chapterOrder: number;
  chapterTitle: string;
  /** 引用它的正文页码。由 getPageOfLesson 计算；算不出来时为 undefined（调用方须处理） */
  page?: number;
}

export interface ChapterCitation {
  chapterId: ChapterId;
  chapterOrder: number;
  chapterTitle: string;
  /** 章首页链接 */
  href: string;
  /** 本章页码区间。getChapterPageRange 返回 undefined 时为 undefined */
  first?: number;
  last?: number;
  /**
   * 这一章里**有节明确引用**该资源的节 —— 章级引用本身只说「本章用到」，
   * 这里额外标出精确到页的位置。
   */
  lessons: LessonCitation[];
}

export interface ResourceCitations {
  /** 引用它的章（含章级引用与节级引用），按章序 */
  chapters: ChapterCitation[];
  /** 引用它的节，按页码升序 */
  lessons: LessonCitation[];
  /** 是否被任何章或节引用。为 false 时 UI 必须如实显示「未被章节引用」 */
  isCited: boolean;
}

const chapters = getChapters();

/** 全书反向索引，模块加载时算一次。241 条资源 × 148 节，构建期完全可接受。 */
const index = new Map<ResourceId, ResourceCitations>();

function lessonCitation(chapter: Chapter, lessonIndex: number): LessonCitation {
  const lesson = chapter.lessons[lessonIndex]!;
  return {
    lessonId: lesson.id,
    lessonTitle: lesson.title,
    chapterId: chapter.id,
    chapterOrder: chapter.order,
    chapterTitle: chapter.title,
    page: getPageOfLesson(lesson.id),
  };
}

for (const chapter of chapters) {
  // 章级引用：这一章用到它，但没落到具体某一节
  for (const resourceId of chapter.resourceIds) {
    const entry = index.get(resourceId) ?? { chapters: [], lessons: [], isCited: false };
    if (!entry.chapters.some((c) => c.chapterId === chapter.id)) {
      const range = getChapterPageRange(chapter.id);
      entry.chapters.push({
        chapterId: chapter.id,
        chapterOrder: chapter.order,
        chapterTitle: chapter.title,
        href: `/chapters/${chapter.id}`,
        first: range?.first,
        last: range?.last,
        lessons: [],
      });
    }
    entry.isCited = true;
    index.set(resourceId, entry);
  }

  // 节级引用：精确到页
  chapter.lessons.forEach((lesson, lessonIndex) => {
    for (const resourceId of lesson.resourceIds ?? []) {
      const entry = index.get(resourceId) ?? { chapters: [], lessons: [], isCited: false };
      const citation = lessonCitation(chapter, lessonIndex);
      entry.lessons.push(citation);

      const chapterEntry = entry.chapters.find((c) => c.chapterId === chapter.id);
      if (chapterEntry) {
        chapterEntry.lessons.push(citation);
      } else {
        const range = getChapterPageRange(chapter.id);
        entry.chapters.push({
          chapterId: chapter.id,
          chapterOrder: chapter.order,
          chapterTitle: chapter.title,
          href: `/chapters/${chapter.id}`,
          first: range?.first,
          last: range?.last,
          lessons: [citation],
        });
      }

      entry.isCited = true;
      index.set(resourceId, entry);
    }
  });
}

// 排序：章按章序，节按页码（页码算不出来的排最后，绝不混进有效页码里）
for (const entry of index.values()) {
  entry.chapters.sort((a, b) => a.chapterOrder - b.chapterOrder);
  entry.lessons.sort(
    (a, b) => (a.page ?? Number.MAX_SAFE_INTEGER) - (b.page ?? Number.MAX_SAFE_INTEGER),
  );
}

/**
 * 一条资源被哪些章 / 节引用，以及对应的正文页码。
 *
 * 没有任何章节引用时返回 `isCited: false` 且两个数组为空 ——
 * 调用方必须据此如实显示，不要拿空数组去编造页码。
 */
export function getResourceCitations(resourceId: ResourceId): ResourceCitations {
  return index.get(resourceId) ?? { chapters: [], lessons: [], isCited: false };
}

/** 引用它的节的页码（升序、去重）。只含算得出页码的节。 */
export function getCitedPages(resourceId: ResourceId): number[] {
  const pages = getResourceCitations(resourceId)
    .lessons.map((l) => l.page)
    .filter((p): p is number => p !== undefined);
  return [...new Set(pages)].sort((a, b) => a - b);
}

/** 全部被引用过的资源 id。给附录的「按主题回到正文」分组用。 */
export function getCitedResourceIds(): Set<ResourceId> {
  return new Set(index.keys());
}
