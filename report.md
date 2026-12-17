# 对话 10｜AI 模型工作能力基准：公开题 + 私有保留题，同条件复测

在线页面：https://wulinjun007.github.io/chat-10-ai-work-benchmark/  
仓库：https://github.com/wulinjun007/chat-10-ai-work-benchmark  
原对话：https://grok.com/c/a8c11cb2-38f7-4700-9903-699c3acc795c

> 时间均为上海时间。站内运行数据是虚构示例，只演示计分方法。阈值和权重是建议值，判断标推断。

## 01 需求：专家 4 问，再用 ①–⑤ 重写

用户在 Grok 里的原需求：建一套比较 AI 模型真实工作能力的公开基准和私有保留测试集，覆盖信息检索、数据清洗、设计审查、文档生成、网页制作、事实核验、异常处理 7 类；首批 100 项任务，每项有输入、目标、标准答案或独立评价规则、隐藏缺陷和失败案例；统一记录完成时间、费用、正确率、返工次数、人工审核时间；新模型发布后同条件复测，不靠厂商宣传做决定。

Grok 给了框架、10 个示例任务和一个 Excel（13 KB，文件没有随对话导出，这里看不到）。这个站把框架做成能用的工具，先放 14 张样题（10 公开、4 私有），离 100 项还差 86 项，补题方法写在 ⑤。

### 专家会先问的 4 个问题

| 问题 | 回答 |
|---|---|
| 比的是谁的「工作」？ | 你自己的：产品、交互、文档、网页类任务。所以题目从你真实做过的活里改编，不照搬学术基准。 |
| 私有题怎么保证不泄露？ | 输入和答案只放本机；公开的只有类别、目标和指纹（哈希）。指纹能证明题目没被偷偷改过。每半年换掉约 1/3（建议值）。 |
| 「同条件」具体锁什么？ | 提示词版本、温度、最大步数、预算上限 4 项。任何一项不同的记录不进计分板，单独标灰。 |
| 正确率以外的指标怎么合成一个分？ | 不强求一个分。计分板给综合分，但权重可调，并且原始 5 项指标都列出来。示例数据里，正确率最高的模型并不是综合第一。 |

### 重写后的需求

① 题库：7 类 × 每类首批 2 题样题（现在 14 题），目标 100 题；每题必须有隐藏缺陷和一个典型失败，没有缺陷的题区分不出模型。  
② 评价：能用脚本判的先用脚本（精确匹配、断言、自动测试），其次结构化评审清单；评审清单要写清扣分规则。  
③ 记录：每次运行记 5 项指标 + 4 项条件；条件不一致自动排除。  
④ 复测：新模型或新版本跑同一批题，逐题对比，列出退步的题。  
⑤ 扩题：每周从自己的真实工作里改编 5 题（建议值），先写隐藏缺陷再写题面；私有题只在本机保存原文。

## 02 不同年薪层级怎么想这件事（全部为推断）

| 层级 | 关注点 | 评估闭环 | 对抗检查 | 目标函数 |
|---|---|---|---|---|
| 30–80 万 | 选一个好用的模型 | 每次换模型用同 10 题试一遍 | 看厂商榜单之外自己的题结果是否一致 | 最大化：自己任务上的正确率 |
| 100–300 万 | 团队里哪类活交给哪个模型 | 每月复测，按类别看成本和返工 | 故意放有缺陷的题，看模型会不会指出 | 最小化：每件合格产出的总成本（模型费 + 人工审核 + 返工） |
| 500 万–千万 | 模型选择变成流程决策 | 私有集轮换 + 新版本上线门禁（退步题数 ≤ 建议值 1） | 防止题库被间接优化：轮换、指纹、只看相对排名 | 最大化：上线后的稳定性，而不是单次高分 |
| 上亿 | 评测能力本身是资产 | 跨部门共享基准，持续积累 | 审计评测本身的偏差 | 最大化：决策质量与速度 |

推断：你现在用第一、二层就够，重点是「自己的题 + 隐藏缺陷 + 记审核时间」。

## 03 GitHub 仓库：17 个，逐个核验

核验方式：2026-12-17 14:40–14:55（上海时间）用 GitHub API 逐个读取仓库信息和默认分支最新提交；API 许可证为 NOASSERTION 的，读 LICENSE 原文确认。Star 为当时读数。评分按「给个人建私有工作基准」这个用途打，属于推断。

| 排名 | 仓库 | 最新提交（上海时间） | 许可证 | Star | 适配 | 协同 | 追踪恢复 | 维护许可 | 总分 | 标注 | 用途 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | [UKGovernmentBEIS/inspect_ai](https://github.com/UKGovernmentBEIS/inspect_ai) | fff36dc · 2026-12-17 08:59 | MIT | 3,556 | 37 | 22 | 19 | 10 | **88** | 实测通过 | 评测框架：任务、求解器、评分器分开写，每次运行存完整日志 |
| 2 | [promptfoo/promptfoo](https://github.com/promptfoo/promptfoo) | 3b1fd4b · 2026-12-17 14:31 | MIT | 28,526 | 36 | 24 | 17 | 10 | **87** | 实测通过 | 声明式断言评测，YAML 写用例，支持多模型并排比较 |
| 3 | [langfuse/langfuse](https://github.com/langfuse/langfuse) | 10899e6 · 2026-12-17 05:39 | MIT（ee 目录另有商业许可） | 38,730 | 28 | 26 | 18 | 7 | **79** | 实测受限 | LLM 可观测与人工标注队列，记录费用和时延 |
| 4 | [confident-ai/deepeval](https://github.com/confident-ai/deepeval) | aefa741 · 2026-12-15 09:50 | Apache-2.0 | 20,295 | 32 | 20 | 14 | 9 | **75** | 源码或文档可见 | 类似单元测试的 LLM 评测，指标多依赖评审模型 |
| 5 | [comet-ml/opik](https://github.com/comet-ml/opik) | e60bc8b · 2026-12-17 02:11 | Apache-2.0 | 23,645 | 27 | 22 | 17 | 9 | **75** | 源码或文档可见 | 追踪 + 评测 + 人工反馈，Apache-2.0 |
| 6 | [EleutherAI/lm-evaluation-harness](https://github.com/EleutherAI/lm-evaluation-harness) | 3f99f33 · 2026-12-17 02:46 | MIT | 14,689 | 30 | 14 | 16 | 10 | **70** | 实测通过 | 学术基准统一跑法，适合能力摸底，不适合工作流任务 |
| 7 | [Arize-ai/phoenix](https://github.com/Arize-ai/phoenix) | 9aecdec · 2026-12-17 10:29 | Elastic License 2.0 | 12,698 | 26 | 22 | 17 | 4 | **69** | 源码或文档可见 | 追踪与评测，Elastic License 2.0 限制托管服务 |
| 8 | [open-compass/opencompass](https://github.com/open-compass/opencompass) | e644b1c · 2026-12-16 16:41 | Apache-2.0 | 7,698 | 29 | 14 | 15 | 9 | **67** | 源码或文档可见 | 大规模基准平台，中文任务多 |
| 9 | [stanford-crfm/helm](https://github.com/stanford-crfm/helm) | 63754d0 · 2026-06-06 04:23 | Apache-2.0 | 2,991 | 28 | 14 | 16 | 7 | **65** | 源码或文档可见 | 整体评测方法论，多维指标 |
| 10 | [huggingface/lighteval](https://github.com/huggingface/lighteval) | b97a653 · 2026-10-29 22:15 | MIT | 2,609 | 27 | 12 | 15 | 9 | **63** | 源码或文档可见 | 轻量评测工具，接 HF 生态 |
| 11 | [openai/evals](https://github.com/openai/evals) | 8eac7a7 · 2026-04-14 23:29 | MIT（API 返回 NOASSERTION，LICENSE 原文为 MIT） | 19,933 | 28 | 14 | 12 | 5 | **59** | 源码或文档可见 | 早期评测注册表，提交频率已明显下降 |
| 12 | [explodinggradients/ragas](https://github.com/explodinggradients/ragas) | 8c63f10 · 2026-11-14 10:30 | Apache-2.0 | 16,623 | 26 | 14 | 10 | 8 | **58** | 源码或文档可见 | 专门评 RAG 的检索和回答质量 |
| 13 | [SWE-bench/SWE-bench](https://github.com/SWE-bench/SWE-bench) | 02e7a74 · 2026-09-02 09:50 | MIT | 6,346 | 24 | 10 | 14 | 8 | **56** | 源码或文档可见 | 真实 GitHub 问题修复基准，任务设计可借鉴 |
| 14 | [sierra-research/tau-bench](https://github.com/sierra-research/tau-bench) | 59a200c · 2026-03-19 01:36 | MIT | 1,533 | 26 | 12 | 12 | 6 | **56** | 源码或文档可见 | 带工具调用和用户模拟的代理基准 |
| 15 | [braintrustdata/autoevals](https://github.com/braintrustdata/autoevals) | 35c7e7d · 2026-12-13 10:39 | MIT | 1,100 | 25 | 12 | 8 | 9 | **54** | 源码或文档可见 | 常用评分器合集（相似度、JSON 校验等） |
| 16 | [THUDM/AgentBench](https://github.com/THUDM/AgentBench) | d1e4a10 · 2026-02-09 01:00 | Apache-2.0 | 3,860 | 24 | 10 | 12 | 6 | **52** | 源码或文档可见 | 多环境代理基准 |
| 17 | [web-arena-x/webarena](https://github.com/web-arena-x/webarena) | dce0468 · 2025-11-27 05:15 | Apache-2.0 | 1,658 | 26 | 10 | 12 | 4 | **52** | 源码或文档可见 | 网页操作代理基准；最新提交距今一年以上 |

### 每个仓库一张评分卡

<div class="cards"><figure><img src="media/repo-01.svg" alt="UKGovernmentBEIS/inspect_ai 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-02.svg" alt="promptfoo/promptfoo 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-03.svg" alt="langfuse/langfuse 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-04.svg" alt="confident-ai/deepeval 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-05.svg" alt="comet-ml/opik 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-06.svg" alt="EleutherAI/lm-evaluation-harness 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-07.svg" alt="Arize-ai/phoenix 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-08.svg" alt="open-compass/opencompass 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-09.svg" alt="stanford-crfm/helm 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-10.svg" alt="huggingface/lighteval 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-11.svg" alt="openai/evals 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-12.svg" alt="explodinggradients/ragas 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-13.svg" alt="SWE-bench/SWE-bench 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-14.svg" alt="sierra-research/tau-bench 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-15.svg" alt="braintrustdata/autoevals 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-16.svg" alt="THUDM/AgentBench 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-17.svg" alt="web-arena-x/webarena 评分卡" loading="lazy" width="360" height="260"></figure></div>

### 三分支图：正常 / 超时 / 人工退回

<figure class="wide"><img src="media/branch.svg" alt="正常、超时、人工退回三条路径" width="900" height="380"></figure>

### Top 3 试跑（另加 1 个）

| 仓库 | 结果 | 做了什么 |
|---|---|---|
| inspect_ai | **实测通过** | uv 装 inspect-ai 0.3.298，写 3 道样题（数据清洗 / 事实核验 / 异常处理，includes 评分器），用内置 mockllm/model 跑：inspect eval 正常结束，3/3 样本完成，accuracy 0.000（mock 模型只回固定文本，所以 0 分是预期），生成 .eval 日志。说明流程和日志可用，不代表任何真实模型成绩。 |
| promptfoo | **实测通过** | npm 装 promptfoo 0.128.0，用 echo 提供方（不调用模型，原样返回输入）跑 4 条断言用例：3 通过 1 失败。失败那条就是故意埋的隐藏缺陷（资料无答案却编了日期），断言 contains「未知」把它抓了出来。退出码 100 表示有失败用例，属预期。 |
| langfuse | **实测受限** | 官方自托管要 Docker Compose（含 Postgres、ClickHouse 等），这台机器没有 Docker，没跑。只核验了 LICENSE（MIT + ee 目录商业许可）。 |
| lm-evaluation-harness（加试） | **实测通过** | 装 lm-eval 0.4.13，用内置 dummy 模型跑 arithmetic_2da 前 5 题：正常结束并写出结果 JSON，acc=0（dummy 模型随机输出，属预期）。题目数据从 Hugging Face 下载了 1 次。 |

复现命令：

```bash
# inspect_ai（无需 API key 的演示）
pip install inspect-ai
inspect eval trials/bench_task.py --model mockllm/model

# promptfoo（echo 提供方，不调用模型）
npx promptfoo@latest eval -c trials/promptfooconfig.yaml --no-cache

# langfuse（需要 Docker）
git clone --depth 1 https://github.com/langfuse/langfuse.git && cd langfuse
docker compose up -d   # 然后打开 http://localhost:3000
```

### 最值得移植的机制

**inspect_ai 的「每次运行一份完整日志」**：日志里有任务、模型、配置和每个样本的输入输出与评分，事后可以重放和复核。移植到基准台：每条运行记录都带条件键（提示词版本 / 温度 / 步数 / 预算），条件不一致的记录自动排除；导出 JSON 时私有题只带指纹。promptfoo 的断言写法（equals / contains / regex / is-json）适合当作公开题的标准答案格式。

## 04 第一性原理 7 问

1. **为什么不能只看厂商榜单？** 榜单题和你的工作不同。公开题还可能已经进了训练数据。
2. **一道好题的最小构成是什么？** 输入、目标、判分规则、一个隐藏缺陷。没有缺陷的题，大部分模型都能做对，比不出差别。
3. **「真实工作能力」由什么决定？** 不只是答对，还包括要多久、花多少钱、要返工几次、人要看多久才能放心用。
4. **为什么要记人工审核时间？** 模型越便宜但越需要人盯，总成本可能更高。示例数据里模型乙费用最低，但审核时间最长。
5. **私有集为什么要轮换？** 用久了会被间接优化（你自己也会不自觉地按模型喜好写题）。
6. **复测最容易出错在哪？** 条件没锁：换了提示词或温度，结果差异不是模型造成的。
7. **多少题才够？** 每类至少 10 题才看得出差异（建议值）；14 题只能演示流程，不能下结论。

### 结论行动

- 本周：把站内 10 道公开样题换成你自己最近做过的 10 件真实任务，每题先写隐藏缺陷。
- 下次换模型前：锁定 4 项条件，每个候选模型跑完同一批题，看计分板和逐题对比。
- 每月：补 5 题，私有题达到 30 题后开始按半年轮换。

## 05 网站与交互工具

- 交互工具：工作能力基准台。4 个标签页：任务卡库（7 类 14 张，私有题只显示指纹）；记录运行（锁定 4 项条件，记 5 项指标）；计分板（权重可调，题数不足不排名，新旧版本逐题对比并列出退步题）；导入导出（CSV / JSON，可清除示例数据）。
- 视觉风格：瑞士国际主义版式（纯白底 + 信号红 + 黑色无衬线大字号 + 12 栏网格 + 粗黑分隔线）。大号数字做节标，红色只用于需要注意的地方（退步、超时、私有题轮换）。
- 图片：3 张为 AI 生成（页面上都标了「AI 生成」），只做氛围示意。
- 代码：零依赖原生 JS。lib/bench-core.js（指纹、条件过滤、计分、对比、轮换、CSV）可在 Node 里单独测试。
- 部署：public 仓库 chat-10-ai-work-benchmark，main 放源码，gh-pages 放站点，Pages 只从 gh-pages 分支提供，没有 Actions，有 .nojekyll。

## 06 100× 分析（只分析，不改代码）

| 方面 | 现在 | 放大 100 倍（1,400 题、几十个模型、上万条记录） | 建议改法（未实施） |
|---|---|---|---|
| 存储 | 浏览器 localStorage | 上限约 5MB，会写满 | 导出 JSON 归档，或改用 IndexedDB |
| 判分 | 人工填 0/0.5/1 | 人工判不过来 | 接 inspect_ai 或 promptfoo 跑自动判分，结果再导入 |
| 私有集安全 | 原文只在本机，指纹用 FNV-1a | FNV-1a 不是密码学哈希，可被刻意碰撞 | 指纹改用 SHA-256；私有原文加密存放 |
| 统计 | 平均值 | 题少时差异是噪声 | 加置信区间或 bootstrap，题数不够不排名 |
| 条件 | 4 项 | 工具权限、系统提示、上下文长度也会影响 | 条件键扩展为完整配置的哈希 |
| 多人评审 | 无 | 评审口径不一致 | 双人评审 + 一致率统计 |
| 版本管理 | 无 | 题目修订后旧记录不可比 | 题目指纹写进每条运行记录，指纹不同自动分组 |

## 07 对照 HMI 主线的 20 个风险

| # | 风险 | 级别 | 应对 |
|---|---|---|---|
| 1 | 做题库占用作品集时间 | 高 | 每周 2 小时上限（建议值） |
| 2 | 题目和座舱 HMI 无关，面试用不上 | 高 | 「设计审查」类优先放车机界面题 |
| 3 | 把示例虚构数据当真实结论引用 | 高 | 页面和导出都标「示例」，可一键清除 |
| 4 | 私有题原文误传到公开仓库 | 高 | 仓库只放样题；私有原文只存本机 |
| 5 | 题数太少就下结论 | 中 | 题数不足 5 不排名 |
| 6 | 权重主观，结论被质疑 | 中 | 原始 5 项指标全部列出，权重可调 |
| 7 | 模型 API 费用超预算 | 中 | 条件里锁预算上限 |
| 8 | 评审口径随心情变化 | 中 | 每题写清扣分规则 |
| 9 | 厂商条款禁止公开基准结果 | 中 | 公开前查对应服务条款 |
| 10 | 题目泄露进训练数据 | 中 | 私有集半年轮换 1/3 |
| 11 | 被认为在做「AI 工具测评号」，偏离设计师定位 | 中 | 作品集里讲评测体系的交互设计，不讲排名 |
| 12 | 驾驶场景的异常处理与办公不同 | 中 | 异常处理类加车机题（断网、语音误识别） |
| 13 | Excel 原文件没导出，部分 Grok 内容丢失 | 低 | 已在 01 说明，需要时请从 Grok 下载 |
| 14 | FNV-1a 指纹被误当成安全措施 | 低 | 100× 分析中已注明 |
| 15 | 浏览器清缓存丢记录 | 中 | 定期导出 CSV |
| 16 | Phoenix 等许可限制 | 低 | 只自用；表中已标许可 |
| 17 | 新模型发布太频繁，复测成本高 | 中 | 只在准备切换时复测 |
| 18 | 只测文字任务，漏掉多模态 | 低 | 设计审查题允许截图输入 |
| 19 | 对话中个人信息泄露 | 低 | 已检查，无个人信息 |
| 20 | 和副业 22「提示词评估台」重复 | 低 | 22 管单个模板输出检查；本站管跨模型比较 |

## 08 20 个心智模型 + 额外模型

| # | 模型 | 用在这里 |
|---|---|---|
| 1 | 古德哈特定律 | 指标一旦成为目标就失真，所以私有集要轮换 |
| 2 | 控制变量 | 锁定 4 项条件 |
| 3 | 样本量 | 14 题只能演示，不能下结论 |
| 4 | 回归均值 | 一次高分可能是运气，要复测 |
| 5 | 总拥有成本 | 模型费 + 审核 + 返工 |
| 6 | 帕累托前沿 | 正确率和成本之间没有唯一最优 |
| 7 | 红队思维 | 每题埋隐藏缺陷 |
| 8 | 盲测 | 评审时隐藏模型名（建议做法） |
| 9 | 基础比率 | 先看全部模型在某题的平均分，再看单个 |
| 10 | 幸存者偏差 | 厂商只发布赢的榜单 |
| 11 | 激励 | 厂商宣传数据的动机 |
| 12 | 地图不是领土 | 基准分不等于你的工作表现 |
| 13 | 林迪效应 | 长期有效的题比热点题更值得保留 |
| 14 | 可逆性 | 切换模型前小范围试用 |
| 15 | 复利 | 题库每月补 5 题，一年就是 60 题 |
| 16 | 二阶效应 | 便宜模型 → 更多审核 → 总成本上升 |
| 17 | 奥卡姆剃刀 | 能用脚本判的不用模型判 |
| 18 | 逆向思维 | 先写失败案例，再写题 |
| 19 | 安全边际 | 新模型要明显更好才切换（如综合分高 5 分，建议值） |
| 20 | 反馈回路 | 人工改判的原因回流到判分规则 |

额外模型：**污染检测**（同一题公开版和改写版分数差距过大，说明可能见过原题）；**门禁思维**（复测时退步题数超过阈值就不上线）。

## 09 五轮去 AI 味

完整记录在 iterations/ROUND_LOG.md，摘要：

| 轮次 | 发现的问题 | 怎么改的 | 改前 → 改后 |
|---|---|---|---|
| R1 | 私有题卡片里指纹出现两次（说明文字一次、卡片底部一次），读起来像机器拼接 | 说明文字改成「输入、标准答案和隐藏缺陷只存在本机……下方指纹可用来证明题目没被改过」，指纹只留底部一处 | 每张私有卡重复指纹 1 处 × 4 张 → 0 |
| R2 | 截图复查：「私有」红色标签被 flex 拉成高块，和同行的编号、类别不对齐 | 卡片头改为基线对齐，标签固定行高、单独居中 | 错位标签 4 个 → 0 |
| R3 | 首屏标题在「私 / 有保留题」中间断行；粗黑分隔线只有内容宽，和全宽导航线对不齐 | 标题在冒号后手动换行；粗线移到导航上沿，跟导航一起全宽 | 断词 1 处 → 0；两条线宽度不一致 → 一致 |
| R4 | 手机宽度下首屏大号数字贴着屏幕上沿：排查发现手机端 .grid 的 padding 简写把首屏上边距覆盖成了 0 | 节标行高 0.9→1；手机端改用左右 padding，首屏单独给 32px 上边距，节标下加 12px | 390px 宽度首屏上边距 0 → 32px |
| R5 | deai_check 扫出 1 处连接词套话的长句；交互测试有 2 条断言写错（把说明文字里的「隐藏缺陷」当成泄露；改条件后的预期计数算错），测试本身不可信 | 句子拆成两句；断言改为检查私有卡里没有题目字段、没有缺陷原文，计数预期按 4 项条件重新核对 | 套话 1 → 0；交互测试 12/14 → 14/14 |

## 10 验证 {#verify}

| 检查项 | 结果 | 时间（上海时间） |
|---|---|---|
| curl HEAD https://wulinjun007.github.io/chat-10-ai-work-benchmark/ | HTTP/2 200 | 2026-12-17 15:14 |
| 线上文件与本地逐字节一致（index.html / app.js / styles.css 的 md5） | 3/3 一致 | 2026-12-17 15:15 |
| 核心逻辑单元测试 node tests/core.test.js | 20/20 通过 | 2026-12-17 15:16 |
| 线上页面交互测试（Playwright 无头，tests/ui.interact.mjs） | 14/14 通过，无脚本报错 | 2026-12-17 15:16 |
| 横向溢出（1366px 桌面 / 390px 手机） | 0 / 0 像素 | 2026-12-17 15:16 |
| deai_check.py 去 AI 味扫描 | 0 个问题 | 2026-12-17 15:05 |
| 部署方式 | public 仓库，Pages 来自 gh-pages 分支根目录，无 Actions，含 .nojekyll；首次上线提交 5b531c7 | 2026-12-17 15:13 |
| Top3 试跑 | inspect_ai、promptfoo 实测通过；langfuse 实测受限（无 Docker）；加试 lm-eval 实测通过 | 2026-12-17 14:55 |
| 仓库核验 | 17 个仓库最新提交与许可证逐个读取 | 2026-12-17 14:40–14:55 |

没有验证的：真实模型或真实业务数据上的效果；案例数字的逐条一手核验（见 01 与 03）。
