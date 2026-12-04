import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

import { glossary } from '@/content/curriculum/glossary';
import type { LessonId, TermId } from '@/content/curriculum/schema';
import { getAllPages } from '@/lib/curriculum/pages';

/**
 * 术语首现位置 —— 让词汇表能给出「首现页码」。
 *
 * 为什么需要单独算：glossary.ts 里没有位置信息（schema 的 Term 也没有），
 * 而书的词汇表惯例是每个词条带页码，读者可以回到首次定义处。
 *
 * 实现上刻意保守：
 * - 匹配的是**正文里真实出现的写法**，不是词条 id。十个词条的英文原词在正文里
 *   并不字面出现（例如 `context engineering` 正文写的是「上下文工程」、
 *   `rag` 写的是「RAG」），所以每个词条显式列出候选形态。
 * - 只在当前模块内读文件，且仅在服务端调用（词汇表是构建期固定的静态数据）。
 * - 找不到时返回 undefined，由 UI 如实显示「正文未出现」——
 *   **不猜、不回退到第一章**。猜测出来的首现页比没有更糟。
 */
const VARIANTS: Partial<Record<TermId, readonly string[]>> = {
  'context-engineering': ['上下文工程'],
  'tool-use': ['tool use', 'function calling'],
  'chain-of-thought': ['chain-of-thought', 'chain of thought', '思维链'],
  'few-shot': ['few-shot', '少样本'],
  rag: ['RAG', '检索增强'],
  orchestration: ['orchestration', '编排'],
  trajectory: ['trajectory', '轨迹'],
  'human-in-the-loop': ['human-in-the-loop', '人机协作'],
  'denial-of-wallet': ['denial of wallet', '钱包拒绝'],
  'model-context-protocol': ['model context protocol', 'MCP'],
  'pass-k': ['pass@k', 'pass^k'],
  'lost-in-the-middle': ['lost in the middle', '中间遗忘'],
  'structured-output': ['structured output', '结构化输出'],
};

function variantsOf(id: TermId): readonly string[] {
  return VARIANTS[id] ?? [glossary[id]?.en ?? id];
}

/** 章节目录按 order 排序后展平 —— 与 pages.ts 的页码顺序必须一致。 */
function orderedMdxFiles(): { lessonId: LessonId; body: string }[] {
  const root = path.join(process.cwd(), 'src/content/chapters');
  const byChapter = new Map<string, string[]>();

  for (const dir of readdirSync(root)) {
    const dirPath = path.join(root, dir);
    if (!statSync(dirPath).isDirectory()) continue;
    byChapter.set(
      dir,
      readdirSync(dirPath)
        .filter((f) => f.endsWith('.mdx'))
        .sort(),
    );
  }

  return getAllPages().flatMap(({ lesson }) => {
    const files = byChapter.get(lesson.chapterId) ?? [];
    const file = files.find((f) => f.replace(/^\d+-/, '').replace(/\.mdx$/, '') === lesson.slug);
    if (!file) return [];
    const raw = readFileSync(path.join(root, lesson.chapterId, file), 'utf8');
    // frontmatter 不算正文 —— 标题里的术语不算「首现」
    return [{ lessonId: lesson.id, body: raw.replace(/^---[\s\S]*?---/, '').toLowerCase() }];
  });
}

let cache: Map<TermId, LessonId | undefined> | undefined;

function buildIndex(): Map<TermId, LessonId | undefined> {
  const files = orderedMdxFiles();
  const index = new Map<TermId, LessonId | undefined>();

  for (const id of Object.keys(glossary)) {
    const variants = variantsOf(id).map((v) => v.toLowerCase());
    const hit = files.find((f) => variants.some((v) => f.body.includes(v)));
    index.set(id, hit?.lessonId);
  }
  return index;
}

export interface TermWithPage {
  id: TermId;
  en: string;
  zh: string;
  definition: string;
  discouraged?: string[];
  /** 首现页码。正文里从未出现时为 undefined —— UI 必须如实显示，不要补 0。 */
  firstPage?: number;
  /** 首现的节。正文里从未出现时为 undefined。 */
  firstLessonId?: LessonId;
}

export function getTermsWithPages(): TermWithPage[] {
  cache ??= buildIndex();
  const pages = new Map(getAllPages().map((p) => [p.lesson.id, p.page]));

  return Object.values(glossary).map((term) => {
    const lessonId = cache!.get(term.id);
    return {
      id: term.id,
      en: term.en,
      zh: term.zh,
      definition: term.definition,
      discouraged: term.discouraged,
      firstLessonId: lessonId,
      firstPage: lessonId ? pages.get(lessonId) : undefined,
    };
  });
}

/** 某一节里「首次出现」的术语 —— 用作正文页的边注。 */
export function getTermsFirstAppearingIn(lessonId: LessonId): TermWithPage[] {
  return getTermsWithPages().filter((t) => t.firstLessonId === lessonId);
}
