import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

/**
 * 书页外壳 —— 天头 / 版心 / 边注 / 地脚。
 *
 * 这是「书」与「站点」在骨架上的分界线：站点只有顶部导航，滚动到长文中段就
 * 失去位置感；书把「第几章 / 第几节 / 第几页」固定在页眉页脚，视线不用移动。
 *
 * 三个刻意的约束：
 *
 * 1. **版心恒定 68ch**。边注栏不参与正文流，所以正文宽度不随侧栏内容变化。
 * 2. **边注只放查阅型内容**（延伸阅读 / 实验 / 术语），不放长说明 ——
 *    否则它会变成第二个正文，读者不知道该读哪一边。
 * 3. **地脚页码是全局坐标**，不是章内序号。翻页按页码连续，不按章分组。
 *
 * 窄屏（<1024px）下边注落到正文之后，但天头保留 —— 位置感不能丢。
 */
export function BookPage({
  headerLeft,
  headerRight,
  pageNumber,
  pageLabel,
  footerLeft,
  footerRight,
  margin,
  children,
  className,
}: {
  /** 天头左侧：面包屑（阶段 › 章 › 节） */
  headerLeft: ReactNode;
  /** 天头右侧：位置（第 N 节 / 共 M 节） */
  headerRight?: ReactNode;
  /**
   * 地脚页码。全局连续编号，由 lib/curriculum/pages.ts 计算。
   * 附录/前置页用罗马数字时，这里传阿拉伯数字的「位置序号」，显示值用 pageLabel 覆盖。
   */
  pageNumber: number;
  /**
   * 页码的显示值。附录页用罗马数字（i、ii、v）时传 `toRoman(pageNumber)`。
   * 不传则显示 pageNumber。
   */
  pageLabel?: string;
  /** 地脚左侧：章名 */
  footerLeft: ReactNode;
  /** 地脚右侧：全书位置 / 进度 */
  footerRight?: ReactNode;
  /** 边注栏。没有内容时整页退化为单栏，正文仍然居中限宽 */
  margin?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'mx-auto flex w-full max-w-[96rem] flex-col px-4 sm:px-6',
        className,
      )}
    >
      {/* 天头 —— sticky，长文滚动时位置感持续可见 */}
      <div className="sticky top-14 z-20 -mx-4 border-b border-border bg-background/90 px-4 backdrop-blur-sm sm:-mx-6 sm:px-6">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 py-2.5 text-[11px] text-muted-foreground">
          <span className="min-w-0 break-words">{headerLeft}</span>
          {headerRight && (
            <span className="ml-auto shrink-0 font-mono tabular-nums">{headerRight}</span>
          )}
        </div>
      </div>

      <div
        className={cn(
          'gap-x-10 py-8',
          margin ? 'lg:grid lg:grid-cols-[minmax(0,48rem)_15rem] lg:justify-center xl:gap-x-12' : '',
        )}
      >
        {/* 版心：正文限宽 68ch */}
        <div className="min-w-0">{children}</div>

        {margin && (
          <aside className="mt-10 min-w-0 lg:sticky lg:top-28 lg:mt-0 lg:self-start">
            {margin}
          </aside>
        )}
      </div>

      {/* 地脚 —— 页码是全局坐标 */}
      <div className="mt-auto border-t border-border py-3">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
          <span className="min-w-0 break-words">{footerLeft}</span>
          {footerRight && <span className="min-w-0 break-words">{footerRight}</span>}
          <span className="ml-auto shrink-0 font-mono text-xs text-foreground tabular-nums">
            {pageLabel ?? pageNumber}
          </span>
        </div>
      </div>
    </div>
  );
}
