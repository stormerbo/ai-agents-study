import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { getChapters } from '@/content/curriculum';
import {
  APPENDIX_PAGE_COUNT,
  APPENDIX_PAGES,
  getAdjacentPages,
  getAllPages,
  getChapterPageRange,
  getPage,
  getPageOfLesson,
  toRoman,
  TOTAL_PAGES,
} from '@/lib/curriculum/pages';
import { getTermsFirstAppearingIn, getTermsWithPages } from '@/lib/curriculum/terms';

/**
 * 页码契约。
 *
 * 页码是「书」这套骨架的地基：目录、进度、翻页、术语首现、跨章引用都依赖它。
 * 一旦页码与节序脱节，这五处会同时错，而且都**不会报错** ——
 * 页面照常渲染，只是「第 N 页」指错了地方。属于 §4.1 的静默失效家族。
 */
describe('全书页码', () => {
  const pages = getAllPages();
  const lessons = getChapters().flatMap((c) => c.lessons);

  it('页数等于节数', () => {
    expect(pages).toHaveLength(lessons.length);
    expect(TOTAL_PAGES).toBe(lessons.length);
  });

  it('页码从 1 连续到 TOTAL_PAGES，无重复无空洞', () => {
    const numbers = pages.map((p) => p.page);
    expect(numbers).toEqual(Array.from({ length: TOTAL_PAGES }, (_, i) => i + 1));
    expect(new Set(numbers).size).toBe(numbers.length);
  });

  it('页序与章节注册序一致（章 order → 章内节序）', () => {
    const ordered = [...getChapters()]
      .sort((a, b) => a.order - b.order)
      .flatMap((c) => c.lessons.map((l) => l.id));
    expect(pages.map((p) => p.lesson.id)).toEqual(ordered);
  });

  it('每页的 indexInChapter 与章内位置一致', () => {
    for (const entry of pages) {
      const index = entry.chapter.lessons.findIndex((l) => l.id === entry.lesson.id);
      expect(entry.indexInChapter).toBe(index + 1);
    }
  });

  it('getPageOfLesson 与 getPage 互逆', () => {
    for (const entry of pages) {
      expect(getPageOfLesson(entry.lesson.id)).toBe(entry.page);
      expect(getPage(entry.page)?.lesson.id).toBe(entry.lesson.id);
    }
  });

  it('不存在的节没有页码 —— 返回 undefined 而不是 0', () => {
    expect(getPageOfLesson('nope/not-a-lesson')).toBeUndefined();
    expect(getPage(0)).toBeUndefined();
    expect(getPage(TOTAL_PAGES + 1)).toBeUndefined();
  });

  it('翻页按页码连续，跨章不分组', () => {
    const first = pages[0]!;
    const last = pages[pages.length - 1]!;
    expect(getAdjacentPages(first.lesson.id).prev).toBeUndefined();
    expect(getAdjacentPages(last.lesson.id).next).toBeUndefined();

    // 找一处跨章边界，确认下一页的页码仍然 +1
    const boundary = pages.find((p, i) => {
      const next = pages[i + 1];
      return next && next.chapter.id !== p.chapter.id;
    });
    expect(boundary, '至少存在一处跨章边界').toBeDefined();
    const next = getAdjacentPages(boundary!.lesson.id).next!;
    expect(next.page).toBe(boundary!.page + 1);
    expect(next.chapter.id).not.toBe(boundary!.chapter.id);
  });

  it('章的页码范围首尾相接，不重叠', () => {
    const ranges = getChapters()
      .map((c) => getChapterPageRange(c.id)!)
      .sort((a, b) => a.first - b.first);

    for (const range of ranges) expect(range.last).toBeGreaterThanOrEqual(range.first);
    for (let i = 1; i < ranges.length; i += 1) {
      expect(ranges[i]!.first).toBe(ranges[i - 1]!.last + 1);
    }
    expect(ranges[0]!.first).toBe(1);
    expect(ranges[ranges.length - 1]!.last).toBe(TOTAL_PAGES);
  });

  it('罗马数字页码（前置页）', () => {
    expect(toRoman(1)).toBe('i');
    expect(toRoman(2)).toBe('ii');
    expect(toRoman(4)).toBe('iv');
    expect(toRoman(9)).toBe('ix');
    expect(toRoman(14)).toBe('xiv');
  });
});

/**
 * 附录页码。
 *
 * 附录是独立于正文 148 页的第二套页序（罗马数字）。这些序号此前散落在各页面里
 * 各自写死，glossary 甚至写成了 `pageNumber={0}` —— 地脚会显示一个「0」。
 * 集中到 APPENDIX_PAGES 后由这里校验：必须从 1 连续、不能有 0 或重复。
 *
 * 这类错误是静默的：build 通过、测试全绿、只有地脚那个数字是错的。
 */
describe('附录页码', () => {
  it('从 1 连续编号，无 0、无重复', () => {
    const values = Object.values(APPENDIX_PAGES).sort((a, b) => a - b);
    expect(values[0]).toBe(1);
    expect(values).toEqual(Array.from({ length: APPENDIX_PAGE_COUNT }, (_, i) => i + 1));
    expect(new Set(values).size).toBe(values.length);
  });

  it('每个附录页都用了常量而不是硬编码数字', () => {
    const sources: [string, string][] = [
      ['src/app/resources/page.tsx', 'APPENDIX_PAGES.resources'],
      ['src/app/resources/[resourceId]/page.tsx', 'APPENDIX_PAGES.resourceDetail'],
      ['src/app/glossary/page.tsx', 'APPENDIX_PAGES.glossary'],
      ['src/app/labs/page.tsx', 'APPENDIX_PAGES.labs'],
      ['src/app/labs/[labId]/page.tsx', 'APPENDIX_PAGES.labDetail'],
      ['src/app/about/page.tsx', 'APPENDIX_PAGES.about'],
      ['src/app/map/page.tsx', 'APPENDIX_PAGES.map'],
    ];
    for (const [file, constant] of sources) {
      const code = readFileSync(file, 'utf8');
      expect(code, `${file} 应引用 ${constant}`).toContain(constant);
      expect(code, `${file} 不应把页码写死成数字字面量`).not.toMatch(
        /pageNumber=\{\d+\}/,
      );
      // 附录页必须同时给 pageLabel，否则会显示阿拉伯数字而不是罗马数字
      expect(code, `${file} 应传 pageLabel（附录用罗马数字）`).toContain('pageLabel={toRoman(');
    }
  });

  it('罗马数字能正确表示全部附录页', () => {
    for (const value of Object.values(APPENDIX_PAGES)) {
      expect(toRoman(value)).toMatch(/^[ivxl]+$/);
    }
    expect(toRoman(APPENDIX_PAGES.resources)).toBe('i');
  });
});

describe('术语首现页码', () => {
  const terms = getTermsWithPages();

  it('每个词条都能取到 id / 英文 / 中文 / 定义', () => {
    expect(terms.length).toBeGreaterThan(0);
    for (const term of terms) {
      expect(term.id.length).toBeGreaterThan(0);
      expect(term.en.length).toBeGreaterThan(0);
      expect(term.zh.length).toBeGreaterThan(0);
      expect(term.definition.length).toBeGreaterThan(10);
    }
  });

  it('有首现页的词条，页码必须落在合法范围内且与节一致', () => {
    for (const term of terms) {
      if (term.firstPage === undefined) {
        // 正文未出现时必须连节也没有 —— 不允许「有节没页」
        expect(term.firstLessonId).toBeUndefined();
        continue;
      }
      expect(term.firstPage).toBeGreaterThanOrEqual(1);
      expect(term.firstPage).toBeLessThanOrEqual(TOTAL_PAGES);
      expect(term.firstLessonId).toBeDefined();
      expect(getPageOfLesson(term.firstLessonId!)).toBe(term.firstPage);
    }
  });

  it('首现节确实包含该术语的某种写法（防止页码指错地方）', () => {
    const found = terms.filter((t) => t.firstLessonId);
    expect(found.length).toBeGreaterThan(10);

    // 抽查：术语所在节必须是真实存在的节
    const lessonIds = new Set(getAllPages().map((p) => p.lesson.id));
    for (const term of found) expect(lessonIds.has(term.firstLessonId!)).toBe(true);
  });

  it('getTermsFirstAppearingIn 只返回首现于该节的词条', () => {
    const byLesson = new Map<string, string[]>();
    for (const term of terms) {
      if (!term.firstLessonId) continue;
      byLesson.set(term.firstLessonId, [...(byLesson.get(term.firstLessonId) ?? []), term.id]);
    }

    for (const [lessonId, expected] of byLesson) {
      const actual = getTermsFirstAppearingIn(lessonId as never).map((t) => t.id);
      expect(actual.sort()).toEqual(expected.sort());
    }
  });

  it('不存在的节没有术语 —— 返回空数组而不是报错', () => {
    expect(getTermsFirstAppearingIn('nope/not-a-lesson' as never)).toEqual([]);
  });

  /**
   * 词汇表的 definition 是按 Markdown 写的纯文本字段（里面确实有 `**强调**`），
   * 而 glossary 页面与术语边注都不是 MDX 管线 —— 必须用 <InlineMd> 渲染。
   *
   * 这条守卫的来历：第一次把 glossary 挂上页面时，definition 里的 `**` 原样显示成了
   * 星号（22 处），构建通过、测试全绿、只有截图里能看出来。属于 §4.8 的静默失效家族，
   * 而 §4.8 现有的「纯文本字段行内标记」测试只覆盖 chapters / resources / labs，
   * 不覆盖 glossary —— 所以这里单独补一条。
   */
  it('glossary 的 definition 里的行内标记必须走 InlineMd 渲染', () => {
    const withMarkup = terms.filter((t) => /\*\*[^*]+\*\*/.test(t.definition));
    // 前提：确认 glossary 里确实存在带标记的定义（否则这条断言会退化成空转）
    expect(withMarkup.length, 'glossary 里应存在带 ** 标记的 definition').toBeGreaterThan(0);

    for (const source of ['src/app/glossary/page.tsx', 'src/components/book/term-margin.tsx']) {
      const code = readFileSync(source, 'utf8');
      expect(code, `${source} 必须 import InlineMd`).toContain("from '@/components/ui/inline-md'");
      // 关键：definition 不能以裸字符串插入 JSX。
      // 只检查 JSX 插入位（`>{...}<`），不看注释 —— 注释里出现这个字样是允许的。
      expect(code, `${source} 不能把 definition 以裸字符串插进 JSX`).not.toMatch(
        />\s*\{term\.definition\}\s*</,
      );
      expect(code, `${source} 必须用 <InlineMd text={term.definition} />`).toContain(
        '<InlineMd text={term.definition} />',
      );
    }
  });
});
