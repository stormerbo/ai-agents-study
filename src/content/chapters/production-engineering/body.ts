// 编译期护栏：客户端组件导入这个模块会直接构建失败。
import 'server-only';

/** 章 21（上线之后的工程问题）的正文加载器。 */
export const bodies = {
  'long-tasks': () => import('./01-long-tasks.mdx'),
  'capacity-and-limits': () => import('./02-capacity-and-limits.mdx'),
  'data-and-privacy': () => import('./03-data-and-privacy.mdx'),
  'upstream-change': () => import('./04-upstream-change.mdx'),
} as const;
