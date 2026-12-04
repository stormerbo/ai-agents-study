import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';

import { SiteHeader } from '@/components/layout/site-header';
import { ThemeProvider } from '@/components/layout/theme-provider';

import './globals.css';

/**
 * 拉丁字符与数字用自托管的 Geist / Geist Mono（next/font 自动内联，无外部请求）。
 * 中文不打包字体 —— 走 globals.css 里的系统栈（完整 CJK woff2 有数 MB）。
 * 这两个 CSS 变量在 @theme 里被 --font-sans / --font-mono 引用。
 */
const geistSans = Geist({
  subsets: ['latin'],
  variable: '--font-geist-sans',
  display: 'swap',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'AI Agent 学习路径',
    template: '%s · AI Agent 学习路径',
  },
  description:
    '面向有工程经验的研发的 AI Agent 手册。从 LLM API 调用到生产化上线，按依赖顺序组织，每一节都对照你已经掌握的工程经验，并标出哪些直觉会失效。',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    // suppressHydrationWarning 是 next-themes 要求的：它在客户端脚本里改
    // <html> 的 class，服务端渲染的结果必然与之不同。
    <html
      lang="zh-CN"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <ThemeProvider>
          <SiteHeader />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
