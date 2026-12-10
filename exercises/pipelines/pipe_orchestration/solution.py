"""Run a DAG of tasks in dependency order, with retries, the way a scheduler does."""

import heapq


def run_order(deps: dict[str, list[str]]) -> list[str]:
    # Kahn's algorithm with a heap so ties come out alphabetically.
    tasks = set(deps) | {u for ups in deps.values() for u in ups}
    indegree = {t: 0 for t in tasks}
    children: dict[str, list[str]] = {t: [] for t in tasks}
    for task, ups in deps.items():
        for u in ups:
            indegree[task] += 1
            children[u].append(task)
    ready = [t for t, d in indegree.items() if d == 0]
    heapq.heapify(ready)
    order = []
    while ready:
        t = heapq.heappop(ready)
        order.append(t)
        for c in children[t]:
            indegree[c] -= 1
            if indegree[c] == 0:
                heapq.heappush(ready, c)
    if len(order) != len(tasks):
        raise ValueError("cycle in DAG")
    return order


def run(deps: dict[str, list[str]], attempt, retries: int = 2) -> dict[str, str]:
    state: dict[str, str] = {}
    for task in run_order(deps):
        if any(state.get(u) != "success" for u in deps.get(task, [])):
            state[task] = "upstream_failed"
            continue
        ok = False
        for _ in range(1 + retries):
            if attempt(task):
                ok = True
                break
        state[task] = "success" if ok else "failed"
    return state
