<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

---

# 项目交接文档（入口）

> 最后更新：2026-10-23

这是一个**中文 AI Agent 学习路径站**。本文件是入口，只放「接手时立刻要知道的东西」。
更细的参考材料拆成了四份，按**你什么时候需要它**分类：

| 什么时候读           | 读哪一份                             | 里面有什么                                     |
| -------------------- | ------------------------------------ | ---------------------------------------------- |
| **动笔写内容之前**   | [docs/PITFALLS.md](docs/PITFALLS.md) | 18 条真实踩过的坑（原 §4）                     |
| **引用实测数字时**   | [docs/DATA.md](docs/DATA.md)         | 全部实测数据 +「未复现」清单（原 §6.3 / §6.4） |
| **决定接下来做什么** | [docs/PROGRESS.md](docs/PROGRESS.md) | 各章完成情况 + 逐节进度表（原 §6.1 / §6.2）    |
| **规划与设计依据**   | [docs/ROADMAP.md](docs/ROADMAP.md)   | 章节大纲、未实现功能、推进策略（原 §7）        |

另外两份仍在根目录：[CONTENT_GUIDE.md](CONTENT_GUIDE.md)（内容规范，硬性要求）与 [VERIFY.md](VERIFY.md)（待验证清单与验证方法）。

Stage 5 正式盲测、registry、身份授权与 verifier wire contracts 属于专项设计，入口见[Stage 5 设计索引](docs/superpowers/specs/stage5-registry-audit-integrity-index.md)；它与课程章节路线图分开维护。

> **为什么拆分**：本文档长到 67,810 字节时超过了工作区指令的 **65,536 字节注入预算**，会被静默截断 ——
> 也就是结尾的「给接手的会话的话」一度读不到。拆完之后入口约 15KB，四份参考文档按需读取，
> 既回到预算内，也让「先读什么」变得明确。
>
> 拆分时**保留了原来的 § 编号**（§4 仍是那 16 条坑、§6.3 仍是实测数据），因为源码与测试里
> 有多处「见 AGENTS.md §4.9」这类引用 —— 改编号会让它们全部失效。

---

## 0. 快速上手

```bash
pnpm dev          # 本地开发，http://localhost:3001
pnpm build        # 构建（当前 428 个静态页面；随课程与资源变化）
pnpm build-search # 生成搜索索引（必须在 build 之后跑）
pnpm typecheck    # next typegen && tsc --noEmit
pnpm test         # vitest，内容完整性 + SSE 编解码
pnpm test:links   # 外链提取器合同测试（不访问网络）
pnpm lint         # eslint
node scripts/content-stats.mjs  # 每节中文/说明文字/图/代码块，对照 §3.2 验收标准
node scripts/check-links.mjs   # 巡检所有外链可用性
pnpm depth-check  # 深度门禁：五要素（定义/产物/判据/步骤/失败形态），见 docs/CONTENT-DEPTH.md
pnpm verify:depth # 对比 HEAD 基线：确认没有删改既有内容、没有字数下降
```

**实跑 API 需要的凭据**：写在 `.env.local`（已被 `.gitignore` 覆盖）。`scripts/verify-api.mjs` 会从那里读，且**不会打印 Key**。

## 1. 项目是什么

**目标读者**：作者本人 —— 一个有 Java/Python/Go 背景、正在转 AI Agent 开发的后端工程师。

**要解决的问题**：市面教程有两个通病 ——（一）知识点没有依赖顺序，学完不知道下一步；（二）假设读者从零开始，把有多年工程经验的人当新手教。

**差异化主线**：每一章都有「后端视角对照」，明确列出**哪些已有经验可以直接迁移**、**哪些直觉会失效**。后者是真正值钱的部分。

**当前定位**：先本地自用，架构保证可静态导出、随时可上线。不做营销页与 SEO。

## 2. 已确认的决策（不要推翻）

| 维度     | 决策                                                                                |
| -------- | ----------------------------------------------------------------------------------- |
| 技术栈   | Next.js 16 App Router + React 19 + Tailwind 4 + TypeScript                          |
| 内容格式 | 每章一目录：`meta.ts`（纯元数据）+ `body.ts`（server-only 加载器）+ 每节一个 `.mdx` |
| 产品形态 | 第一版纯静态内容站，无账号无数据库；进度存储预留服务端扩展接口                      |
| 内容生产 | 正文手工精编，外部资源精确外链；**资源全文翻译例外**（见下）                        |
| 模型厂商 | 多厂商，Claude 为主，DeepSeek 有 Anthropic 兼容端点                                 |
| API Key  | BYOK + 服务端中转；Key 只存浏览器 localStorage                                      |
| 语言     | 简体中文正文，技术术语保留英文原词                                                  |
| 代码示例 | Python 为主，涉及浏览器/MCP/Node 时补 TypeScript                                    |

> **关于「不做爬虫抓取」**（2026-10-09 变更）：原决策是「外部资源精确外链，不做爬虫抓取」。
> 用户明确要求「站内直接给中文全文，而不是导读」，因此改为：**抓取 48 条资源的正文并机器翻译**。
> 译文存在 `src/content/reading/<id>.zh.md`，**仅供个人学习**，页面顶部有声明与原文链接。
> ⚠️ **若要公开部署，这批译文需要先解决授权问题。**

## 3. 内容标准（核心）

### 3.1 准确性机制

`Checkpoint.basis` 是**必填字段**，三种取值没有中间态：

| 取值         | 含义               | 强制要求                                                   |
| ------------ | ------------------ | ---------------------------------------------------------- |
| `documented` | 官方文档明确写着   | **必须**有 `sourceIds`，且只能引用 `resources.ts` 里的条目 |
| `inferred`   | 基于工程经验的判断 | 建议用 `note` 说明                                         |
| `unverified` | 无法核实           | **必须**用 `note` 说明为什么核实不了                       |

`tests/curriculum.test.ts` 会强制这些规则。**`sourceIds` 只能引用资源库条目**，是为了保证每条依据都经过链接巡检。

### 3.2 篇幅与内容结构

**验收标准（2026-10-08 用户明确确认）：四块齐全 + 中文 ≥1500 字 + 说明文字 ≥3000 字。**

> **2026-10-12 追加：五要素深度标准**（原因：当时 134/134 节四块全达标，但一个「有后端经验、零 AI Agent 经验」的读者会在大量小节卡住 —— 四块测的是证据密度，不是可教学性）。
> 每节还必须满足 **定义 / 产物 / 判据 / 步骤 / 失败形态** 五要素，规则与样板见 [docs/CONTENT-DEPTH.md](docs/CONTENT-DEPTH.md)，全站进度见 [docs/DEPTH-FIX-TRACKER.md](docs/DEPTH-FIX-TRACKER.md)。
> 机器可判的部分由 `pnpm depth-check`（占位符 / 代码块语言 / 自包含 / 术语首现 / 产物示例）与 `tests/depth.test.ts` 把关；`pnpm verify:depth` 用 HEAD 基线防止「修深度」时删掉已有实测。

> 这里此前写的是「每节 4000–6000 字」。那个数字不是门槛 —— 现有 24 节里只有标杆 1-1 到过 3922，而它恰好是标杆；用 4000 当门槛会把已经验收过的 23 节全判为不合格。真正决定质量的是下面四块，字数只是它们的结果。下限定在 1500 / 3000，是为了拦住「看起来写了一节、其实没讲透」。

标杆是 `llm-api-basics/01-tokens-and-context.mdx`（中文字符 3922 / 说明文字 6704）。它的四块内容是可复用的模板：

1. **一组实测数据** —— 最好有反直觉的地方（如「7 个字符要 35 个 token」）
2. **Mermaid 图** —— 把机制画出来
3. **完整可运行的代码** —— 读者能直接复制执行
4. **真实错误案例** —— 有原始报错、有排查过程

**缺两块以上就该补，靠注水凑字数是错的。** 统计时同时看「中文」与「说明文字」以及代码块数 —— 单看中文字符会误导（§4.4）。

**指标口径**（用标杆 1-1 校准过，`node scripts/content-stats.mjs` 就是按它实现的）：

| 指标     | 算法                               | 标杆 1-1 应为 |
| -------- | ---------------------------------- | ------------- |
| 中文     | 剔除围栏代码块后的 CJK 字符数      | 3922          |
| 说明文字 | 剔除围栏代码块后的**非空白**字符数 | 6704          |

> 两者都排除 frontmatter，但**不**排除行内代码与 Mermaid 组件 —— 早期手工统计就是这个口径，脚本必须复现它，否则新旧数据不可比。

### 3.3 具体数字的处理

**要么标注来源与核实日期，要么不写。** 不写进正文的：模型价格、基准分数、GitHub star 数、token 倍率。

替代做法：教**估算方法**，把数字留给读者现查。

### 3.4 代码示例

必须实际跑过才写；跑不了的标注「**实跑状态**」。这个标注不能省 —— 它让读者知道该信到什么程度。

## 5. 已建立的机制

### 5.1 内容完整性测试

`tests/curriculum.test.ts`（63 个测试用例）：id 唯一性、引用完整性、依赖无环、依据标注合规、资源质量、纯文本字段与 MDX 正文的**行内标记渲染等价性**（见 §4.8）、**正文登记四方一致性**（见 §4.9），以及项目交付要求与能力矩阵映射。

`tests/sse.test.ts`（15 个断言）：SSE 编解码，含跨分片、多行 data、按 7 字符随机切分的往返一致性。

`tests/inline-md.test.ts`（5 个断言）：`InlineMd` 的**渲染契约** —— 必须只返回一个顶层元素，否则在 flex/grid 父容器里会被拆成并排几列（见 §4.15）。用 `renderToStaticMarkup` 断言，不需要 DOM 环境。

`tests/image-tokens.test.ts`（4 个断言）：图像 token 估算函数与第 8 章**实测阶梯**的一致性 —— 锚定两个结构上确定的边界（≤512px 取下限 186、≥1280px 取上限 996），中间段给 2% 容差。

### 5.2 视觉验证流程（重要）

**构建通过 ≠ 看起来是对的。** §4.1 的两个 bug 都是「构建成功、页面正常、但看不见」。

```bash
export PWCLI="$HOME/.codex/skills/playwright/scripts/playwright_cli.sh"
npx next start -p 3100 &   # 换端口跑视觉验证（脚本里默认是 3001，用 -p 覆盖）
"$PWCLI" open "http://localhost:3100/chapters/..."
"$PWCLI" resize 1300 1000
"$PWCLI" eval "() => { document.documentElement.className='light'; ... }"   # 切主题
"$PWCLI" screenshot
```

然后用 Read 工具查看生成的 PNG。**每写完一节都该做一次，深浅两种模式各一张。**

注意 `eval` 的限制：playwright-cli 会把结果再包一层引号并转义，**不要返回 JSON**（解析极易出错），用 `|` 或 `;;` 分隔的简单格式。另外**不要用 `\n` 做分隔符** —— 它会在跨层传递时被解释成真实换行，让 eval 源码里出现裸换行而语法错误。

**`playwright_cli.sh` 会回显它执行的代码，参数一并打印。** 用它 `fill` 填 API Key 会把 Key 明文写进日志 ——
本次端到端验证时就发生了。**凡是涉及密钥的操作，不要走会回显参数的 CLI 路径**（改成人工操作，或用不回显的方式注入）。

**切主题必须走 next-themes，不能直接改 `className`。** 两种做法对 CSS 类驱动的样式都有效，但对**依赖 React 状态的组件无效** —— `mermaid.tsx` 是根据 `resolvedTheme` 重绘的，`document.documentElement.className = 'dark'` 不会触发它重绘，你截图看到的仍是浅色图，会误判成 bug（本次就误判了一次）。正确做法：

```bash
"$PWCLI" eval "() => { localStorage.setItem('theme','dark'); location.reload(); return 'ok'; }"
sleep 3   # 等 next-themes 水合 + mermaid 重新渲染
# 验证确实生效：document.documentElement.className 应为 'dark'
```

另外，**低分辨率截图里的反引号不可信** —— `<code>` 元素的内联样式看起来很像反引号，我据此误判过两次。要确认是否有字面标记残留，读 DOM：

```bash
"$PWCLI" eval "() => { const c=document.querySelector('.prose').cloneNode(true); c.querySelectorAll('pre,code').forEach(n=>n.remove()); const t=c.textContent; return 'STAR='+(t.match(/\*\*/g)||[]).length+' TICK='+(t.match(/\`/g)||[]).length; }"
```

### 5.3 实测数据采集

`scripts/verify-api.mjs` 采集真实数据（凭据、认证方式、流式事件、token 计数、错误响应），输出到 `verify-output/`（已 gitignore）。

**认证方式**：DeepSeek 的 Anthropic 兼容端点用 **`x-api-key`**，不是 `Authorization: Bearer`（文档说两种都支持，实测只有前者可用）。

### 5.4 链接巡检

`scripts/check-links.mjs` 检查所有外链可用性。**它只能验证「页面还在」，验证不了「内容还对」。**

首轮核实中就修正了三处二手资料带来的错误：一个仓库已归档、一个仓库改了组织、一个只有 2 star 的仓库被描述成「知名教程」。

## 8. 待办清单

**书籍骨架（2026-12-04）：** 全站改为「一本书」的骨架 —— 封面（`/`）+ 凡例 → 目录（`/toc`）→ 阶段扉页 → 章首页 → 正文页（天头 / 版心 68ch / 边注 / 地脚页码）→ 书末附录。
附录共 7 页，用**罗马数字**（第二套页序，不参与正文 148 页）：附录 A 资源索引 `/resources`（i）与详情 `/resources/[id]`（ii）、附录 B 词汇表 `/glossary`（iii）、
附录 C 实验 `/labs`（iv）与详情 `/labs/[id]`（v）、附录 D 关于 `/about`（vi）、附录 E 依赖图 `/map`（vii）。
附录序号集中在 `APPENDIX_PAGES`（`src/lib/curriculum/pages.ts`），**不要在页面里写死数字** —— 曾出现过 `pageNumber={0}`（地脚显示「0」）与各页各自写死导致的漏改，
`tests/pages.test.ts` 现在会拦住这两类问题。
页码是**全局坐标**：第 N 页 = 全局节序号（全书 148 页），由 `src/lib/curriculum/pages.ts` 计算，正文里不写死数字；
翻页按页码连续跨章。术语首现页码由 `src/lib/curriculum/terms.ts` 按正文真实写法匹配得出，找不到时如实标「正文未出现」，不猜。
页码与术语契约由 `tests/pages.test.ts`（15 项）守卫 —— 页码错位是静默失效（页面照常渲染，只是「第 N 页」指错地方）。

**课程正文基线（2026-12-04 更新）：** 全书 **27 章 / 148 节**已达到篇幅与深度门禁（`node scripts/content-stats.mjs` 148/148）。新增第 21 章「上线之后的工程问题」4 节，原 21–25 章顺延为 22–26 章；新增 4 节在逐节台账中为 `not-reviewed`，尚未纳入 W6 口径。定位由「后端工程师」扩展为「有工程经验的研发」，视觉与排版的唯一真源是根目录 `DESIGN.md`。

**原 W6 基线：** 全书 26 章 / 144 节已达到篇幅与深度门禁。W6 唯一全节复核截至 2026-10-22 为 144/144（100%）；具体逐节审计台账覆盖 144/144（100%），当前为 37 节 `corrected`、0 节 `reviewed-ok`、107 节 `in-review`（按台账逐行计数）。W6 覆盖数与逐节有依据台账是两种不同口径。`reviewed-ok` 也不表示历史付费实验全部重跑；篇幅与深度门禁通过不等于事实已全部验证或可公开发布。详见 [准确性审计](docs/CURRICULUM-ACCURACY-AUDIT-2026-10-20.md) 与 [逐节台账](docs/CURRICULUM-REVIEW-TRACKER.md)。

> 2026-10-10 按 [docs/GAP-ANALYSIS.md](docs/GAP-ANALYSIS.md) 补齐五项缺口：评估章 5→11 节、新增 Coding Agent 章（5 节）、
> 上下文工程补机制层 3 节（Chat Template / KV Cache / Agent Skills）、多 Agent 补协作层失败模式、新增持续进化章（2 节）。
> 章序相应调整：coding-agent=23、continuous-evolution=24、capstone=25。
> 改章号可用 `node verify-output/check-refs.mjs` 核对「第 N 章」引用，当前悬空引用为 0。

**之后：**

- [x] **章 5「结构化输出」**（4 节正文，2026-10-08 完成）
- [x] **第 21-23 章正文**（2026-10-09 完成）—— 含新增的「工具与上手」章（工具地图 + LangGraph 动手 + 界面实现）—— **全书 24 章 / 117 节全部完成**
- [x] **章 0-5 全部 28 节补到新验收标准**（2026-10-08）：字数、真实报错案例、以及章 3 的四处静默失效排查
- [x] **章 6「检索」5 节正文**（2026-10-08 完成）：用本站 28 篇正文当语料，跑出 5 组实测（语料 8.9 万 token、切分四策略对照、改写查询失败与重排天花板、完美检索上界、单次 vs 多轮检索）
- [x] **章 7「记忆」5 节正文**（2026-10-08 完成）：6 组实测（上下文上限 104 万 token、13 万 token 海捞针、12 轮成本 6.5 倍、写入策略对照、误召回静默改写、冲突裁决各跑 3 次）
- [x] **给 Playground 加图像上传 + 第 8 章的视觉实验 `lab-vision-extract`**（2026-10-09）
- [x] **章 8「多模态输入」5 节正文**（2026-10-08 完成）：6 组实测（图像 token 阶梯 186→996、URL 图服务端下载 400、PDF 三路线 59/337/123、分辨率 290↔1061 准确率相同、对比度与 JPEG 未复现、一致性校验召回 67% 精确 100%）
- [x] **实现学习进度**（2026-10-09）—— localStorage + `ProgressAdapter` 服务端扩展点；节页面标记、章页面与知识地图进度条
- [x] **全文搜索**（2026-10-09）—— Pagefind，索引 158 页；`pnpm build-search`（须在 `pnpm build` 之后跑）；⌘K 打开
- [x] **按 `VERIFY.md` 验证**（2026-10-09）—— ch1 的 SDK 脚本已实跑，修掉 3 个真实缺陷（详见 `VERIFY.md` 顶部）；prompt caching 等 4 项受限于兼容端点，待官方 Key

**工具链现状（2026-10-23 更新）**：本次复验 `pnpm test`（132 项 / 17 个文件）与 `pnpm verify:evidence`（16 项）通过；最近完整工具链记录为 `pnpm typecheck`、`pnpm lint`、`pnpm verify:examples`、`pnpm build`（428 个静态页面）与 `pnpm build-search`（428 页 / 15,608 词）均通过；`pnpm depth-check` 零硬错误、2 条既有建议；`pnpm verify:depth` 通过（相对 HEAD 净增 273,320 字符）。`reading-source/trace-one-task` 深浅主题全页截图 `output/playwright/reading-source-trace-one-task-w6-20261022-{light,dark}.png` 均为 1300×11,312，viewport/document=1300px、article=792px、代码溢出=0、Mermaid=1；浏览器唯一错误为既有 favicon.ico 404。本次 W6 复核 `prompt-engineering/structure-and-separation` 的浅/深主题整页截图位于 `output/playwright/prompt-structure-separation-w6-20261022-{light,dark}.png`，1300×13,076，viewport/scrollWidth=1300px、article=792px、代码溢出=0、Mermaid=1、重载后 console errors=0。本次 `tooling/agent-ui` 浅/深主题整页截图 `output/playwright/tooling-agent-ui-w6-20261022-{light,dark}.png` 均 1300×11384，viewport/document=1300px、article=792px、代码溢出=0、Mermaid=1；初次加载仅有 favicon.ico 404。

本次 `tooling/first-agent` 浅/深主题整页图 `output/playwright/tooling-first-agent-w6-20261022-{light,dark}.png` 均 1300×8963，viewport/document=1300px、article=792px、代码溢出=0、Mermaid=1；重载后 console errors=0，首次加载仅有 favicon.ico 404。课程 **26 章 / 144 节**篇幅与深度门禁已通过；W6 唯一全节复核 144/144（100%），具体逐节审计依据覆盖 144/144（100%；37 corrected、107 in-review）。章节内容的历史模型结果、生产授权、用户体验或外部副作用不会因离线检查通过而自动验证；当前完整状态见 [审计台账](docs/CURRICULUM-REVIEW-TRACKER.md)。阶段 2 的离线检索参考实现与阶段 3 的 MCP stdio/DeepSeek 工具往返仍按各自限制记录；阶段 4/5 的生产 IdP/RLS、高可用、正式 holdout 与独立交接状态以对应阶段文档和 `docs/PROGRESS.md` 为准。

> 2026-10-12 完成一轮全站深度修复：按 [docs/CONTENT-DEPTH.md](docs/CONTENT-DEPTH.md) 的五要素（定义／产物／判据／步骤／失败形态）逐节补齐，净增约 33.7 万字符；进度与例外见 [docs/DEPTH-FIX-TRACKER.md](docs/DEPTH-FIX-TRACKER.md)。

**端口**：`pnpm dev` / `pnpm start` 默认 **3001**（脚本里写死 `-p 3001`）。要换端口用 `npx next start -p 3100` ——
**不要用 `PORT=3100 pnpm start`**，CLI 参数会压过环境变量。

## 9. 给接手的会话的话

**先建立视觉验证能力**（§5.2 的 playwright 流程）。这个项目最耗时的不是写内容，而是**发现「构建通过但看起来是错的」**。我在这上面猜错了三次、浪费了大量轮次。

**端口检查是第一步**：`pnpm start` 起不来时会 `EADDRINUSE`，而**你看到的仍是旧构建的页面** —— 这会让你误判改动没生效（本次就踩了）。启动后先确认日志里有 `Local:`。

**实测数据是内容质量的支点。** 每一节如果有真实数据支撑，说服力会完全不同。凭据在 `.env.local`，采集脚本可以照 `scripts/verify-api.mjs` 的模式写。

**答案键尽量让代码算。** 我在章 2 手工写答案键，**错了两次，而且两次都"自查"通过** —— 用同一套直觉检查同一套直觉，查不出错。能由程序生成的题目与答案，就交给程序。

**长上下文任务必须给足 `max_tokens`，并且永远检查 `stop_reason`。** 这是一个在本次写作里**撞了三次**的陷阱：模型会先思考再回答，而长上下文让它思考更久 —— 输出预算不够时返回的是**空文本 + `stop_reason=max_tokens`**，看起来就像「模型做不到」。章 3 第 1 节和第 5 节都差点因此写出错误结论。判据很简单：**没确认 `stop_reason` 之前，不要解释任何「没答出来」的结果。**

**同一个实验结论可能因为对照组选得不同而完全反转。** 章 3 第 5 节里，「子智能体贵不贵」在两种对照下给出 8.1 倍与 0.4 倍两个相反答案。写「A 比 B 好/差」之前，先问清楚**你在跟什么比**。

**对照组里必须有正确答案。** 章 4 第 5 节我第一次按「3 / 8 / 20 / 43 个工具」分组测选择准确率，结果 3 个工具那组只有 3/8 —— 因为问发票、优惠券时**那些工具压根没提供**。那不是选择失败，是题目超出了工具集。测「能力类」指标时，先确认每一题在对照组里都有解。

**测量缺陷在这几轮写作里累计出现八类**（答案键写错两次、`max_tokens` 截断多次、对照组缺答案、测试数据漏字段、解析器只认对象不认顶层数组、**解析器贪婪匹配把解析失败记成「模型全错」**见 §4.16、判分口径不一致见 §4.12、把未复现当噪声丢掉见 §3.4）。它们的共同点是：**看起来都像「模型的行为异常」**。所以每当你要解释一个反直觉结果时，先用一句话自问 ——「这有没有可能是我这边的 bug？」

**如实报告「未复现」的结果。** 本项目记录了多项历史未复现实验（§6.4）。先核验逐次样本和评分依据；例如结构化输出提示实验缺少原始响应与 scorer，已从“未复现”降为“无法独立复核”。这类边界本身也有教学价值。第 17 章那 7 次注入全部失败后，我写下的是「不能读成注入不管用」，并列出了我的注入形态为什么不够 —— 这个写法比删掉它们有价值得多。

**不要为了字数注水。** 用 §3.2 的四块内容检查清单代替字数指标。

**用户很在意两件事**：内容的准确性与可验证性（所以有 `basis` 标注机制），以及页面的实际观感（所以要截图验证，并 curl 页面剔除 `<pre>`/`<code>` 后 grep 字面 `**`，见 §4.8）。


2026-10-22 W6 收尾：全节复核 144/144；最终 `reading-source/why-and-how` verifier 37/37，课程合同测试 51/51。全站 tests 115/115、evidence 14/14、typecheck、lint、verify:examples、depth-check（0 硬错误 / 2 条既有建议）、verify:depth（+273,320 字符）、content-stats（144/144）、build/Pagefind（428 页 / 15,594 词）通过。末节浅/深截图 `output/playwright/reading-source-why-and-how-w6-20261022-{light,dark}.png` 均 1300×9,930，viewport/document=1300px、article=792px、代码溢出=0、Mermaid=1；仅有既有 favicon.ico 404。Stage 4 人工审查与 Stage 5 验收/独立交接仍开放。
