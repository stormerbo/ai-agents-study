import type { Chapter } from '@/content/curriculum/schema';

export const chapter = {
  id: 'continuous-evolution',
  stageId: 'stage-5-practice',
  order: 25,
  title: '持续进化',
  subtitle: '上线之后，它怎么变更好',
  summary:
    '前面的章节讲怎么把 agent 做出来，这一章讲做出来之后的事。已记录的线上轨迹是观察真实任务表现的重要来源之一，但并非真实分布的完整记录；从中可以提炼出四种形态的产物。闭环只优化它能观测的东西。',
  outcomes: [
    '能判断一条经验该写成哪种形态：知识、指令、程序还是参数',
    '能从失败轨迹里提炼规则，区分逐条留出与格式族留出，并说清旧实验为何无法复核',
    '能说清可验证闭环的边界在哪，以及为什么它会自信地跑偏',
  ],
  depth: 'deep',
  difficulty: 'expert',
  estimatedMinutes: 108,
  tags: ['continuous-improvement', 'distillation', 'closed-loop'],
  prerequisiteIds: ['evaluation', 'memory'],
  lessons: [
    {
      id: 'continuous-evolution/from-traces',
      chapterId: 'continuous-evolution',
      slug: 'from-traces',
      title: '从轨迹里能学到什么',
      summary: '从轨迹提取改进候选；区分知识、指令、程序与参数的边界，并落实来源、访问控制和评测。',
      estimatedMinutes: 24,
      difficulty: 'advanced',
      hasBody: true,
      status: 'published',
      keywords: ['traces', 'learning-loops', 'distillation'],
      checkpoints: [
        {
          id: 'four-forms',
          basis: 'inferred',
          question: '从轨迹里学到的经验，可以写成哪四种形态？怎么判断该用哪种？',
          answer:
            '四种形态是分类，不是通用成本序列：**知识**需来源、范围、时效与访问控制；**指令**需审查、冲突检查和回归，且不保证模型必然遵守；**程序/工作流**需可信执行、测试、发布和副作用治理；**参数**需数据治理、评测及版本回退。选择前先明确目标指标、风险和责任边界，并比较验证成本。可审查偏好可作为提示，硬约束须由可信策略/代码强制；事实写入知识库之前需要验证来源与范围。参数更新不是其他方式难以表达时的默认兜底。保留旧模型/适配器版本支持回到已发布版本，但不等于能精确撤销某一类行为变化。',
        },
        {
          id: 'trace-hit-count-limit',
          basis: 'inferred',
          question: '为什么不能仅凭知识条目的 hit_count 或低命中阈值自动删除条目？',
          answer:
            'hit_count 记录检索次数，不直接衡量知识是否正确、有用或对高风险决策重要。低命中可能反映低频任务、检索召回缺陷、权限范围或采样偏差；应结合命中上下文、决策影响、风险和目标流量做候选复核，再由治理流程决定保留、更新或淘汰。被新事实替代时保留 superseded_by 关系，便于回溯。',
        },
        {
          id: 'non-failure-sources',
          basis: 'inferred',
          question: '除了失败案例，轨迹里还有哪三类同样有价值的信号？',
          answer:
            '**一、人的修正** —— 审批中的修改/拒绝可作为调查线索，但修正成本和优先级需结合风险、频率与用户影响判断。**二、成功但绕远路** —— 按同一任务类型比较成本和步骤分布尾部，作为候选优化信号，不直接等同于可改善性。**三、重复运行不稳定** —— Pass^k 衡量同一任务 k 次全部成功；有时成功有时失败表示在当前模型、提示词、工具、采样和评测条件下不稳定，不单独证明它位于能力边界，也不证明优化收益最高。应固定任务集与判分标准，区分模型随机性、环境变化、工具故障和评测噪声。',
        },
        {
          id: 'retrieval-trust-boundary',
          basis: 'documented',
          sourceIds: ['owasp-authorization-cheat-sheet', 'owasp-llm-prompt-injection'],
          question: '把检索到的记忆交给模型前，哪些安全边界不能交给模型自行保证？',
          answer:
            '服务端须依据已认证身份和可信租户上下文执行对象级访问控制，不能把向量相似度、不可猜测 ID 或模型生成的过滤条件当授权。检索文档可能包含间接 prompt injection；应把文档作为不可信数据处理。提示词不能形成可靠隔离；应以检索前授权、最小工具权限和写操作服务端重新授权作为边界。参考 OWASP Authorization Cheat Sheet 与 GenAI LLM01:2025 Prompt Injection。',
        },
      ],
      resourceIds: [
    'open-deep-research', 'ai-engineering-huyen', 'owasp-authorization-cheat-sheet', 'owasp-llm-prompt-injection',
    'owasp-authorization-cheat-sheet',
    'self-refine-paper',
    'reflexion-paper',
    'anthropic-demystifying-evals',
    'openai-evaluation-best-practices',
    'twelve-factor-agents',
  ],
    },
    {
      id: 'continuous-evolution/distill-and-test',
      chapterId: 'continuous-evolution',
      slug: 'distill-and-test',
      title: '从失败里提炼规则：历史数据与评测边界',
      summary: '旧实验档案计数与明细冲突，无法独立复核效果；本节补齐规则评估与闭环治理边界。',
      estimatedMinutes: 26,
      difficulty: 'expert',
      hasBody: true,
      status: 'published',
      keywords: ['rule-distillation', 'generalization', 'closed-loop'],
      checkpoints: [
        {
          id: 'distill-no-gain',
          basis: 'inferred',
          question: '现存历史档案能否证明从失败提炼规则带来提升？重新设计评估时要补什么？',
          answer:
            '不能。旧正文记 A 7/7、B 与对照组各 4/4；存档日志却记 A 6/7，并有一条“错”项的可见期望与实际相同。日志没有逐次原始响应、stop_reason、usage、响应标识或 scorer 版本，且当前脚本修改时间晚于日志，不能证明它就是产生日志的版本。当前脚本还会把截断标记拼进输出后继续用子串匹配打分。因此旧分数和“max_tokens 太小导致假发现”的解释都无法独立确认，实验效果未知。新评估应在同一任务集上比较规则组与对照组，保存任务/标签/版本/scorer/完整响应状态，拒绝未完成或协议不符的样本，分开报告代表性主集与定向压力切片，并报告不确定性与未完成数。候选规则先达到预先约定的离线验收标准，再经人工审批和受控发布；命中后结果相关联只能用于诊断，因果效果需匹配比较设计。',
        },
        {
          id: 'distill-dataset-boundary',
          basis: 'inferred',
          question: '这 4 条留出输入能否证明跨格式族泛化？设计日期任务时如何处理歧义标签？',
          answer:
            '不能。四条都未参与规则提炼，但都属于已见的宽泛格式族：日-月-年只换分隔符、年-月-日只换分隔符、紧凑 YYYYMMDD 重复已有模式、英文月份只在缩写与全称之间变化。因此只能检查这些已见格式族内的变体泛化，不能称为格式族隔离评测。日期 scorer 还需先定义顺序、locale 与时区；例如本节固定 fixture 将 12-10-2026 按 DD-MM-YYYY 解释，带时区时间转为 UTC 日期。这个新契约不能反向推断旧请求的提示词。',
        },
        {
          id: 'distill-stop-reason-contract',
          basis: 'documented',
          sourceIds: ['anthropic-stop-reasons', 'anthropic-extended-thinking', 'deepseek-anthropic-api'],
          question: '为什么不能仅凭输出文本或一个 stop_reason 字段判断样本有效？',
          answer:
            'Anthropic 当前 Messages API 文档列出 end_turn、max_tokens、stop_sequence、tool_use、pause_turn、refusal 与 model_context_window_exceeded 等 stop_reason；当前轮 thinking token 计入 max_tokens。评分器还应验证任务协议、完整输出、解析与标签。对 DeepSeek Anthropic-compatible endpoint，应以该 endpoint 当前文档和实际响应验证兼容范围，不能把 Anthropic 所有语义自动推广过去。stop_reason 是必要诊断信息，但不是唯一有效性判据。',
        },
        {
          id: 'distill-promotion-gate',
          basis: 'inferred',
          question: '从规则草案到受控发布，离线评测、人工审批和灰度分别要留下什么证据？',
          answer:
            '离线评测先冻结规则、任务集与 scorer，预先写通过标准，再分别报告代表性主集、目标压力切片和回归集的逐题结果、无效/未完成数、分层指标及不确定性；未通过时保留为草案，不发布。人工审批记录范围、标签质量、副作用、评测结论、审批人及批准/驳回。通过后再做受控发布，记录规则版本、曝光分母、命中与结果指标、停止条件和回滚责任。影子运行可以验证触发与兼容性，不能单独证明用户效果。',
        },
        {
          id: 'closed-loop-boundary',
          basis: 'inferred',
          question: '可验证闭环的边界在哪？为什么说它会「自信地跑偏」？',
          answer:
            '闭环的形态是「运行 → 收集 → 提炼 → 上线 → 再运行」，它有一个隐含假设：**「这次做得对」等于「系统变好了」**。两件事在三种情况下会分开：**一、目标被改写** —— 如果规则本身是错的，闭环会高效地把错误固化下来，而从失败提炼的规则，其质量取决于「失败原因的判断」，那个判断通常也是模型做的；**二、反馈被稀释** —— 如果规则只作用于少量流量，它对总体指标的影响可能被稀释；仍可在命中切片上积累可比较结果。能否回滚取决于是否有版本、开关和责任流程；**三、指标被优化而目标没有** —— 通过率涨了，但涨的是你测的那个通过率，不是用户满意度。所以结论是：**闭环能优化的只有它能观测的东西；对观测不到的部分，它不会保守，它会自信地跑偏。** 三个闸门：规则必须能被人读懂、必须能回滚、必须有独立于它的指标。',
        },
      ],
      resourceIds: ['open-deep-research', 'ai-engineering-huyen', 'anthropic-stop-reasons', 'anthropic-extended-thinking', 'deepseek-anthropic-api'],
    },
    {
      id: 'continuous-evolution/self-improve-prompt',
      chapterId: 'continuous-evolution',
      slug: 'self-improve-prompt',
      title: '自我改进的最小闭环：改提示词与工具描述',
      summary: '把「改写 → 重测 → 只留变好的」跑成确定性闭环；用受限编辑算子而非模型自由改写，并防住评测集污染。',
      estimatedMinutes: 30,
      difficulty: 'advanced',
      hasBody: true,
      status: 'drafting',
      keywords: ['self-improvement', 'rsi', 'prompt-optimization', 'holdout'],
      checkpoints: [
        {
          id: 'why-only-prompt-layer',
          basis: 'inferred',
          question: '为什么自我改进的第一层只改提示词与工具描述？',
          answer:
            '判据不是「哪个更聪明」，而是同时满足三条：可回滚、验证成本低、出错半径小。按改动对象排序，提示词措辞是唯一三项全满足的 —— 改字符串即可回滚、一次评测集即可验证、只影响该 agent。工具集合增删会改变授权边界，流程编排会改变副作用顺序，harness 代码会破坏执行层约束，这三层都不满足。',
        },
        {
          id: 'strictly-better-criterion',
          basis: 'inferred',
          question: '接受候选时为什么必须「严格优于」而不是「不差于」基线？',
          answer:
            '「不差于」会让随机漂移累积 —— 每次都接受一个没变差的版本，最终会在无关措辞上漂远，且无法归因。严格优于保证了每次接受都有可观察的收益。配套要求是必须记录被拒绝的候选：否则下次会重复尝试同一个失败方向，也无法判断闭环是否在盲跑。',
        },
        {
          id: 'bounded-edit-operators',
          basis: 'inferred',
          question: '候选为什么不能让模型自由改写自己的提示词？',
          answer:
            '自由改写不可控、不可复现、无法归因（出问题无法定位是哪一次改写导致的）。可用的算子必须输出空间有限且可枚举：字段替换（同义词表）、场景追加（判别词表）、长度裁剪（只删不加）。判据是「输出空间能否被枚举或计数」—— 做不到的「改写」不是算子，是不可复现的黑盒。',
        },
        {
          id: 'eval-contamination-signals',
          basis: 'inferred',
          question: '闭环跑久了评测集会怎么失效？有哪些可观察信号？',
          answer:
            '三个信号：① 得分涨但线上没变好（拟合评测集）；② 候选越来越长（加关键词是提分最简单的路径）；③ 拒绝率趋近 0（评测集失去区分度）。对策是必须有 holdout：只参与合入决策、不参与候选筛选，用完必须换 —— 否则它就变成训练集。区分「真改进」与「拟合」的方法是看 holdout 是否也涨。',
          reviewLessonId: 'evaluation/contamination',
        },
        {
          id: 'fixture-proves-control-flow-only',
          basis: 'inferred',
          question: '本节 fixture 里 50% → 100% 能说明自我改进有效吗？',
          answer:
            '不能。它只证明闭环的四个部件（基线、候选、重测、接受判据）能确定性跑通，以及「严格优于」确实拦住了无效改动。假选择器的规则是本节写死的，它的「提升」只反映那套关键词匹配规则；站内没有任何 RSI 的实测数据，本节也不给出任何真实模型的提升幅度。要评估效果必须在自己的评测集与模型上跑，并配 holdout 验证。',
          note: '本节刻意不引用任何 RSI 的效果数字 —— 资源库没有 RSI 一手资料，按 §3.3「要么标注来源与核实日期，要么不写」。',
        },
      ],
      resourceIds: ['self-refine-paper', 'reflexion-paper', 'anthropic-demystifying-evals', 'openai-evaluation-best-practices'],
    },
    {
      id: 'continuous-evolution/self-improve-boundary',
      chapterId: 'continuous-evolution',
      slug: 'self-improve-boundary',
      title: '自我改进的边界：什么必须人工把关',
      summary: '五层改动的把关方式；为什么第 3 层（改授权边界）开始必须人工，以及提案队列该带什么。',
      estimatedMinutes: 28,
      difficulty: 'advanced',
      hasBody: true,
      status: 'drafting',
      keywords: ['boundary', 'authorization', 'review', 'audit'],
      checkpoints: [
        {
          id: 'the-one-criterion',
          basis: 'inferred',
          question: '判断一次改动能不能自动合入，那一条判据是什么？',
          answer:
            '**这次改动会不会改变「系统被允许做什么」？** 会 → 必须人工评审 + 人工实现；不会 → 才可能进自动闭环，且必须配 holdout。典型易错情形：给工具加可选参数若不引入新数据源属第 2 层，若能选「查全部租户」则属第 3 层；调 max_tokens 不改授权但改成本上限与失控半径，归第 5 层人工把关。',
        },
        {
          id: 'why-adding-tool-is-layer-3',
          basis: 'inferred',
          question: '新增一个工具为什么不能自动合入？',
          answer:
            '它引入四个评测集无法覆盖的问题：① 数据边界（能否访问其他租户数据）；② 副作用（只读还是可写、是否计费）；③ 授权（哪些角色可调用、现有权限模型是否覆盖）；④ 失败语义（超时如何降级）。评测集只测「任务完成得对不对」，不测「有没有越权」—— 这些答案在安全模型与业务约束里，只能由人回答。自动闭环可以提提案，但不能自己实现。',
        },
        {
          id: 'approval-must-bind-content',
          basis: 'inferred',
          question: '批准记录为什么要绑定变更内容摘要，而不是只记目标名？',
          answer:
            '只记「批准改 tools」时，批准后内容被替换（例如下发范围从单租户变成全部租户）就失去防护。绑定内容摘要后，内容一变摘要就变，旧批准自动失效。fixture 里「批准后改内容」那行正是这个验证：同为目标 tools 的改动，换了内容后必须重新批准。',
        },
        {
          id: 'orchestration-side-effect-order',
          basis: 'inferred',
          question: '流程编排的改动为什么也不能自动？',
          answer:
            '编排决定副作用的数量与次序。改顺序在只读场景无害，但有副作用时：失败语义变了（改前已发邮件 vs 改后没发）、重试代价变了（重试可能重复建单）、补偿路径变了（撤邮件 vs 撤工单）。评测集测结果不测过程的可恢复性，所以必须人工过一遍副作用清单：每步的外部效果、失败终态、重试是否安全。',
        },
        {
          id: 'audit-three-questions',
          basis: 'inferred',
          question: '事故之后，系统必须能回答哪三个问题？',
          answer:
            '① 哪些改动是系统自己做的（靠 mode 字段区分 auto / human）；② 谁批准了改变授权边界的改动（靠 approver + 绑定的内容摘要）；③ 被拒绝的改动是什么、为什么拒绝（靠提案队列保留全部记录）。第 3 问答不出来说明闭环在盲跑 —— 无法判断它是否在反复尝试同一失败方向，也无法发现它在慢慢把改动推向边界。',
        },
      ],
      resourceIds: ['owasp-authorization-cheat-sheet', 'anthropic-demystifying-evals', 'twelve-factor-agents'],
    },
  ],
  resourceIds: ['open-deep-research', 'ai-engineering-huyen', 'anthropic-context-engineering'],
  backendMapping: {
    analogy:
      '持续进化 ≈ 一个不能只靠改配置、还要靠运行数据自我修正的服务：慢是慢的，但停下来就会落后',
    transferable: [
      '线上反馈驱动改进的整套习惯：收集、归因、灰度、回滚',
      '回归测试的思路：改动的风险主要来自副作用，而不是它本身没生效',
      '配置与代码的边界判断：能写死的就别做成可配置的',
    ],
    pitfalls: [
      '只从失败里学，忽略人的修正、成功但绕远路和重复运行不稳定等候选调查信号',
      '把授权与业务不变量只写进提示词，没有在可信执行路径强制检查',
      '不断追加规则却不检查适用范围、冲突、回归和回滚关系',
      '用同一套指标准备优化又用来评价，于是它开始失真',
      '规则上线后没有「命中」信号，看不出有没有用，也无法回滚',
      '在解释「模型没做到」之前不看 stop_reason —— 空输出会被读成能力问题',
    ],
    cost: 'high',
  },
  status: 'published',
  updatedAt: '2026-10-10',
  verifiedAt: '2026-10-10',
} satisfies Chapter;
