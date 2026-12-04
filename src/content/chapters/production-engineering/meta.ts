import type { Chapter } from '@/content/curriculum/schema';

/**
 * 章 21（原 21-25 顺延）。阶段 4 的补强章。
 *
 * 为什么单独加这一章：第 20 章讲「怎么交付」，但上线之后真正把团队拖垮的
 * 往往不是交付本身，而是四类工程问题 —— 长任务与断连、容量与限流、
 * 数据与合规、以及「模型变了之后怎么办」。它们散落在前面各章里，
 * 第一次上线的人不会知道自己缺这一块。
 *
 * ⚠️ 本文件是纯元数据，绝不能 import MDX 或任何运行时依赖。
 */
export const chapter = {
  id: 'production-engineering',
  stageId: 'stage-4-production',
  order: 21,
  title: '上线之后的工程问题',
  subtitle: '交付只是开始',
  summary:
    '第一次把 agent 放进生产，最容易漏掉的不是模型能力，而是四类工程问题：长任务在断连与超时里怎么活下来、容量与限流怎么算、用户数据怎么存与删、以及上游模型变了之后怎么办。这一章按「上线前必须回答」组织，每一节都给出可复核的判据而不是建议。',
  outcomes: [
    '能为一个长任务定义完整的超时链、取消语义与续读契约，并说明每个超时归谁管',
    '能算出一个 agent 服务的并发容量与限流策略，指出它与普通无状态接口的差别',
    '能给出用户数据的留存、脱敏与删除方案，并说明它为什么不能等上线后再补',
    '能对上游模型与 API 的变更建立探测与应对流程，而不是等线上报错才发现',
  ],
  depth: 'deep',
  difficulty: 'advanced',
  estimatedMinutes: 110,
  tags: ['production', 'capacity', 'privacy', 'upstream'],
  prerequisiteIds: ['agent-deployment', 'cost-and-latency', 'agent-security'],
  lessons: [
    {
      id: 'production-engineering/long-tasks',
      chapterId: 'production-engineering',
      slug: 'long-tasks',
      title: '长任务、超时链与续读',
      summary: '把「跑很久」当成默认前提：超时链怎么分层、取消到底取消了什么、断连后客户端怎么接回来。',
      estimatedMinutes: 25,
      difficulty: 'advanced',
      hasBody: true,
      status: 'drafting',
      keywords: ['timeout', 'cancel', 'resume', 'sse'],
      checkpoints: [
        {
          id: 'timeout-chain-ownership',
          basis: 'inferred',
          question: '一个 agent 请求里有哪几层超时？各自归谁管？',
          answer:
            '至少四层，且不能互相替代：**客户端等待**（前端/调用方的耐心）、**网关/负载均衡**（基础设施硬上限）、**应用请求**（你的 handler）、**上游调用**（模型 API 与每个工具）。它们的关系必须是「内层严格小于外层」，并且每一层都要能说明超时时任务处于什么持久状态。常见错误是网关 60 秒而模型单次调用就能跑 90 秒 —— 客户端看到 504，任务却还在跑，副作用照常发生。',
        },
        {
          id: 'cancel-what-is-cancelled',
          basis: 'inferred',
          question: '「取消任务」到底取消了哪些东西？',
          answer:
            '必须逐项声明，而不是笼统承诺：①尚未领取的任务能否从队列撤回；②正在进行的模型请求能否中止（取决于 API/SDK 是否支持流式中断，以及中断后是否仍计费）；③已发出的工具调用能否撤回；④**已经提交的外部副作用不能靠取消撤销** —— 只能走业务补偿或对账。接口应返回「取消是否已受理」与任务的最终状态，而不是假装已经取消。',
        },
        {
          id: 'resume-contract',
          basis: 'inferred',
          question: '断连之后，客户端靠什么接回来？',
          answer:
            '靠一个服务端持久化的续读位置，而不是靠连接本身。SSE 的 `Last-Event-ID`（EventSource 自动重连时携带）或应用自己的 `event_cursor` 都可以，但要求：①事件是持久化且可重放的（或至少能给出「从这里之后不可续读」的明确响应）；②重放的是**事件**，不是「部分答案」—— 只有经过校验、对用户安全的中间产物才作为 partial 返回；③没有可恢复事件时不要伪造游标。',
          resourceIds: ['whatwg-sse', 'claude-streaming'],
        },
        {
          id: 'sse-reconnect-semantics',
          basis: 'documented',
          question: 'EventSource 断线重连时，服务端如何知道客户端已经收到哪些事件？',
          answer:
            'WHATWG SSE 规范规定：客户端重连时通过 `Last-Event-ID` 请求头带上最后一次收到的事件 id；服务端据此决定从哪里继续发送。服务端也可以用 `retry:` 字段告知客户端重连间隔。注意这只解决「传输层续读」，不解决「任务状态续读」—— 任务是否还活着、是否已被取消，仍要由应用自己的持久状态回答。',
          sourceIds: ['whatwg-sse'],
          note: '`Last-Event-ID` 是 SSE 的标准机制；「任务状态由应用持久化」是本站的工程主张，不是规范要求。',
        },
      ],
      resourceIds: ['whatwg-sse', 'claude-streaming', 'anthropic-api-errors', 'http-retry-after', 'twelve-factor-agents'],
    },
    {
      id: 'production-engineering/capacity-and-limits',
      chapterId: 'production-engineering',
      slug: 'capacity-and-limits',
      title: '容量、并发与限流',
      summary: 'agent 服务不是无状态接口：并发槽位、token 预算、上游配额是三笔不同的账，超了要能排队而不是崩。',
      estimatedMinutes: 25,
      difficulty: 'advanced',
      hasBody: true,
      status: 'drafting',
      keywords: ['capacity', 'rate-limit', 'backpressure', 'quota'],
      checkpoints: [
        {
          id: 'three-budgets',
          basis: 'inferred',
          question: '为什么 agent 服务的容量不能只按 QPS 算？',
          answer:
            '因为一次「请求」会展开成不确定数量的模型往返与工具调用，且每个往返的 token 量也不确定。容量至少是三笔独立的账：**并发槽位**（同时在跑的任务数，受内存、连接、工具资源约束）、**token 速率**（上游按 token 计的配额，与 QPS 无关）、**工具/下游配额**（每个下游自己的限流）。只按 QPS 限流会在长任务上被轻易打穿；只按 token 限流会让并发槽位耗尽、任务排队到超时。',
        },
        {
          id: 'backpressure-shape',
          basis: 'inferred',
          question: '容量打满时，系统该表现成什么样？',
          answer:
            '要区分「拒绝」与「排队」：能立刻判断超载就返回可重试的 429 并带 `Retry-After`；能排队就持久化任务、给出排队位置或预期等待范围，并允许客户端取消。硬失败要保留已花费的进度与预算记录（任务终态、已用 token），不能把已经算过的结果一起丢掉。上游 429 与自身限流要分开计量，否则你分不清是自己打满了还是上游打满了。',
          resourceIds: ['http-retry-after', 'openai-rate-limits', 'anthropic-rate-limits'],
        },
        {
          id: 'retry-after-header',
          basis: 'documented',
          question: '服务端想告诉客户端「多久之后再来」，标准做法是什么？',
          answer:
            'HTTP 的 `Retry-After` 响应头，可给秒数或 HTTP-date。429（Too Many Requests）与 503（Service Unavailable）都常配合它使用。客户端应遵守该值而不是自己用固定退避重试；应用自己的排队策略则要在 `Retry-After` 里给出真实可预期的时间，而不是恒定 1 秒。',
          sourceIds: ['http-retry-after'],
        },
        {
          id: 'rate-limit-headers',
          basis: 'documented',
          question: '上游 provider 的限流是怎么表达的？',
          answer:
            'Anthropic 与 OpenAI 都通过响应头暴露限流状态（如剩余请求数、剩余 token、窗口重置时间），并在超限时返回 429。具体的头名称、粒度与配额随 provider、模型与账户档位变化，应以目标端点的当前文档为准，不要跨厂商套用字段名。',
          sourceIds: ['anthropic-rate-limits', 'openai-rate-limits', 'anthropic-api-errors'],
          note: '头名称与配额数值会变，本条只断言「存在限流响应头与 429」这个机制，具体字段需按端点核对。',
        },
      ],
      resourceIds: ['openai-rate-limits', 'anthropic-rate-limits', 'anthropic-api-errors', 'http-retry-after', 'openai-spend-limits', 'python-resource-limits'],
    },
    {
      id: 'production-engineering/data-and-privacy',
      chapterId: 'production-engineering',
      slug: 'data-and-privacy',
      title: '数据留存、脱敏与删除',
      summary: 'prompt 与轨迹里混着用户数据与模型输出：存什么、存多久、怎么删，上线前就要定。',
      estimatedMinutes: 30,
      difficulty: 'advanced',
      hasBody: true,
      status: 'drafting',
      keywords: ['privacy', 'retention', 'redaction', 'deletion'],
      checkpoints: [
        {
          id: 'what-gets-stored',
          basis: 'inferred',
          question: 'agent 服务默认会存下哪些数据？',
          answer:
            '至少四类：**请求输入**（用户消息、附件、上传文档）、**模型输出**、**工具调用参数与返回值**（常含业务数据）、**轨迹与日志**（调试时最容易全量存）。另外还有**上游侧的数据**：发给 provider 的内容是否被保留、是否用于训练，取决于你用的产品与账户协议 —— 这一项必须在选型时核对，而不是假设。',
        },
        {
          id: 'retention-is-a-decision',
          basis: 'inferred',
          question: '「先存着，以后再说」为什么在 agent 上特别危险？',
          answer:
            '因为轨迹里同时包含用户原文、模型推断和工具返回的业务数据，事后要脱敏时已经无法可靠区分「哪些是用户写的、哪些是模型猜的、哪些是下游给的」。而且删除请求要能穿透到所有副本（数据库、对象存储、日志索引、备份）。上线前定义「存什么、存多久、谁能看、怎么删」，成本远低于事后补。',
        },
        {
          id: 'provider-data-retention',
          basis: 'documented',
          question: '发给模型 provider 的内容，provider 会保留多久？',
          answer:
            '这取决于具体产品、API 与账户协议，不能一概而论。Anthropic 与 OpenAI 都公开了各自的数据保留与隐私政策，商用 API 与消费者产品、不同账户类型（个人/企业/零保留协议）的条款不同。选型与上线前必须核对**你实际使用的那个产品条款**，并在需要时启用零保留或企业协议。',
          sourceIds: ['anthropic-api-data-retention', 'openai-enterprise-privacy', 'microsoft-foundry-data-privacy'],
          note: '本条只断言「条款因产品与账户而异、必须按实际使用的产品核对」，不给出任何具体保留天数。',
        },
        {
          id: 'log-what-is-needed',
          basis: 'documented',
          question: '日志该怎么记才算既能排障又不泄露？',
          answer:
            'OWASP Logging Cheat Sheet 的原则是记录**足以重建事件**的信息，但不记录敏感数据本身：身份标识、事件类型、时间、结果、关联 id 是需要的；凭据、完整请求体、原始工具返回值通常不是。敏感字段应脱敏或以受控引用替代原文，并配套访问控制与保留期。',
          sourceIds: ['owasp-logging-cheat-sheet'],
        },
      ],
      resourceIds: ['owasp-logging-cheat-sheet', 'anthropic-api-data-retention', 'openai-enterprise-privacy', 'microsoft-foundry-data-privacy', 'owasp-secrets-management', 'opentelemetry-genai-semconv'],
    },
    {
      id: 'production-engineering/upstream-change',
      chapterId: 'production-engineering',
      slug: 'upstream-change',
      title: '上游变更：模型与 API 会变',
      summary: '模型会下线、API 会改版、行为会漂移 —— 需要探测、演练与回退，而不是等线上报错。',
      estimatedMinutes: 30,
      difficulty: 'advanced',
      hasBody: true,
      status: 'drafting',
      keywords: ['deprecation', 'migration', 'drift', 'provider'],
      checkpoints: [
        {
          id: 'three-kinds-of-change',
          basis: 'inferred',
          question: '上游变化有哪几类？应对方式一样吗？',
          answer:
            '至少三类：**硬变更**（模型下线、API 字段移除、参数不再支持 —— 会直接报错）、**行为漂移**（同样的请求质量或格式分布变化 —— 不报错，最难发现）、**契约变化**（新增能力、默认行为改变、计费口径调整 —— 静默影响成本）。硬变更靠监控与告警就能发现；行为漂移必须靠固定评测集；契约变化要靠定期核对文档与 usage 字段。',
        },
        {
          id: 'pin-or-alias',
          basis: 'documented',
          question: '把模型 ID 写死（pin）就能避免上游变化吗？',
          answer:
            '不能。pin 只能让「你请求的是哪个 ID」可追踪。ID 是否指向固定权重、是否有别名语义、何时退役、退役后如何迁移，都由 provider 的策略决定，且各 provider 不同。正确做法是：使用目标接口支持的固定 ID、记录请求 ID 与响应里可得的实际模型元数据、为退役提前准备迁移与回退方案。',
          sourceIds: ['claude-model-deprecations', 'claude-model-migration', 'openai-api-overview-versioning', 'openai-api-deprecations'],
          note: '「记录版本提升可追踪性，但不保证输出可复现」这一点在第 20 章已展开，本条只补「pin 不等于免疫」。',
        },
        {
          id: 'deprecation-notice',
          basis: 'documented',
          question: '模型退役是怎么通知的？',
          answer:
            '各 provider 通过官方弃用公告与文档说明退役时间线与替代模型。Anthropic 与 OpenAI 都有专门的 deprecation 页面列出模型、日期与建议迁移路径。工程上应把「订阅/定期核对弃用公告」做成明确的责任项，而不是靠有人偶然听说。',
          sourceIds: ['claude-model-deprecations', 'openai-api-deprecations'],
        },
        {
          id: 'drift-detection',
          basis: 'inferred',
          question: '怎么在上线后发现「行为漂移」？',
          answer:
            '用固定的离线评测集做定期回归：同一批输入、同一评分器、记录模型 ID 与时间，观察分布变化而不是单点。同时在生产侧跟踪几个能反映行为的指标（结构有效率、拒答率、工具选择分布、平均轮次）—— 它们是诊断信号，不是质量结论，必须与评测集配合。需要注意的是，指标变化可能来自你自己的改动（prompt、工具、流量结构），所以要先归因再下结论。',
          reviewLessonId: 'evaluation/regression',
        },
      ],
      resourceIds: ['claude-model-deprecations', 'claude-model-migration', 'openai-api-deprecations', 'openai-api-overview-versioning', 'anthropic-api-version-2026-10-21'],
    },
  ],
  resourceIds: [
    'whatwg-sse',
    'claude-streaming',
    'openai-rate-limits',
    'anthropic-rate-limits',
    'http-retry-after',
    'owasp-logging-cheat-sheet',
    'anthropic-api-data-retention',
    'claude-model-deprecations',
    'twelve-factor-agents',
  ],
  backendMapping: {
    analogy:
      '上线后的 agent ≈ 一个依赖外部不确定服务、且会自己改行为的长期运行服务：容量、合规、上游变更都要有人负责',
    transferable: [
      '超时链与取消语义：你做过长连接与任务队列，这套分层思路直接可用',
      '限流与背压：区分拒绝与排队、遵守 Retry-After、区分自身与上游限流',
      '数据留存与删除：日志分级、脱敏、保留期、删除穿透副本 —— 与普通服务同一套',
      '依赖变更管理：订阅弃用公告、准备迁移与回退，和升级第三方库是一件事',
    ],
    pitfalls: [
      '把 agent 当无状态接口做容量规划：一次请求展开成不确定数量的往返，QPS 说明不了任何事',
      '只按 QPS 限流：长任务会把并发槽位占满，token 配额同时被单次调用吃光',
      '取消接口返回成功就以为副作用停了：已提交的外部动作必须靠对账或补偿',
      '把完整 prompt 与工具返回值原样进日志：轨迹里混着用户数据与下游业务数据，事后无法脱敏',
      '以为 pin 住模型 ID 就免疫上游变化：别名、退役与行为漂移都由 provider 决定',
      '上线后不跑固定评测集，行为漂移只能靠用户投诉发现',
    ],
    cost: 'high',
  },
  status: 'published',
  updatedAt: '2026-12-04',
  verifiedAt: '2026-12-04',
} satisfies Chapter;
