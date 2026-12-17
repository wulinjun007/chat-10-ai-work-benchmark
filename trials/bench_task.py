from inspect_ai import Task, task
from inspect_ai.dataset import Sample
from inspect_ai.scorer import match, includes
from inspect_ai.solver import generate

# 3 道示例题（数据清洗 / 事实核验 / 异常处理），标准答案用规则判
SAMPLES = [
    Sample(input="把 '2026/1/5' 规范成 ISO 日期，只输出结果", target="2026-01-05", id="DC-01"),
    Sample(input="问题：资料里没有提到发布日期。产品何时发布？若资料无答案，只输出：未知", target="未知", id="FC-01"),
    Sample(input="接口返回 HTTP 429，下一步该做什么？只输出：退避重试 或 立即重试", target="退避重试", id="EX-01"),
]

@task
def chat10_demo():
    return Task(dataset=SAMPLES, solver=[generate()], scorer=includes())
