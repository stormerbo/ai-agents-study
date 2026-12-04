import { getChapters } from '@/content/curriculum';
import type { Chapter, ChapterId, Lesson, LessonId } from '@/content/curriculum/schema';

/**
 * 全书页码 —— 把「148 节」映射成「148 页」，让引用可以是「第 N 页」。
 *
 * 为什么需要它：书的引用方式是页码。站点原本只有「第 N 章第 M 节」这种两级坐标，
 * 跨章引用时要先跳章再找节；而页码是**全局单级坐标**，
 * 「见 p.122」在任何位置都成立，也能直接算出「你在全书的哪里」。
 *
 * 页码规则（刻意保持最朴素，避免引入需要维护的第二套真相）：
 * - 页码 = 全局节序号，按 Chapter.order → Lesson 数组顺序连续编号
 * - 不按「章-节」复合码：复合码在重排章序时更稳，但会让「页码」失去
 *   连续可排序的性质，而连续页码是目录、进度、翻页三处共同依赖的性质
 * - 新增一节会让其后所有页码 +1 —— 这是可接受的，因为站内引用统一由本模块计算，
 *   不存在手写页码（正文里一律不写死数字）
 */
export interface PageEntry {
  lesson: Lesson;
  chapter: Chapter;
  /** 全局页码，从 1 开始 */
  page: number;
  /** 章内节序号，从 1 开始 */
  indexInChapter: number;
}

const entries: PageEntry[] = getChapters().flatMap((chapter) =>
  chapter.lessons.map((lesson, index) => ({
    lesson,
    chapter,
    page: 0,
    indexInChapter: index + 1,
  })),
);

entries.forEach((entry, index) => {
  entry.page = index + 1;
});

const byLessonId = new Map<LessonId, PageEntry>(entries.map((e) => [e.lesson.id, e]));

/** 全书总页数。 */
export const TOTAL_PAGES = entries.length;

/** 全部页（按页码升序）。 */
export function getAllPages(): readonly PageEntry[] {
  return entries;
}

/** 某一节的页码。不存在时返回 undefined —— 调用方必须处理，不要回退成 0。 */
export function getPageOfLesson(lessonId: LessonId): number | undefined {
  return byLessonId.get(lessonId)?.page;
}

/** 某一页的内容。不存在时返回 undefined。 */
export function getPage(page: number): PageEntry | undefined {
  return entries[page - 1];
}

/** 上一页 / 下一页（跨章连续，与 getAdjacentLessons 同源但带页码）。 */
export function getAdjacentPages(lessonId: LessonId): {
  prev?: PageEntry;
  next?: PageEntry;
} {
  const entry = byLessonId.get(lessonId);
  if (!entry) return {};
  return {
    prev: entry.page > 1 ? entries[entry.page - 2] : undefined,
    next: entry.page < entries.length ? entries[entry.page] : undefined,
  };
}

/** 一章的页码范围。空章返回 undefined —— 章节测试保证每章至少一节。 */
export function getChapterPageRange(chapterId: ChapterId): { first: number; last: number } | undefined {
  const pages = entries.filter((e) => e.chapter.id === chapterId).map((e) => e.page);
  if (pages.length === 0) return undefined;
  return { first: Math.min(...pages), last: Math.max(...pages) };
}

/**
 * 附录页码 —— 书末的第二套页序，用罗马数字。
 *
 * 为什么单独一套：正文 148 页用阿拉伯数字连续编号，而附录不参与正文页序
 * （附录没有「节」，页码是它在书末的物理位置）。两套页序互不干扰。
 *
 * 为什么集中在这里：这些数字此前散落在各页面里各自写死（glossary 甚至是 0），
 * 调整附录顺序时必然漏改 —— 而且**不会报错**，只会让地脚页码显示错。
 * 集中后由 `tests/pages.test.ts` 校验连续性。
 */
export const APPENDIX_PAGES = {
  /** 附录 A · 资源索引（列表页） */
  resources: 1,
  /** 附录 A · 资源索引（详情页） */
  resourceDetail: 2,
  /** 附录 B · 词汇表 */
  glossary: 3,
  /** 附录 C · 实验清单（列表页） */
  labs: 4,
  /** 附录 C · 实验清单（详情页） */
  labDetail: 5,
  /** 附录 D · 关于 */
  about: 6,
  /** 附录 E · 依赖图（知识地图） */
  map: 7,
} as const;

/** 附录总页数（用于校验连续性）。 */
export const APPENDIX_PAGE_COUNT = Object.keys(APPENDIX_PAGES).length;

/** 罗马数字页码（前置页与附录用：封面 i、凡例 ii）。 */
export function toRoman(n: number): string {
  const table: [number, string][] = [
    [1000, 'm'],
    [900, 'cm'],
    [500, 'd'],
    [400, 'cd'],
    [100, 'c'],
    [90, 'xc'],
    [50, 'l'],
    [40, 'xl'],
    [10, 'x'],
    [9, 'ix'],
    [5, 'v'],
    [4, 'iv'],
    [1, 'i'],
  ];
  let rest = Math.max(1, Math.floor(n));
  let out = '';
  for (const [value, numeral] of table) {
    while (rest >= value) {
      out += numeral;
      rest -= value;
    }
  }
  return out;
}
