"""Run a DAG of tasks in dependency order, with retries, the way a scheduler does."""


def run_order(deps: dict[str, list[str]]) -> list[str]:
    """deps maps task -> upstream tasks. Return an order where every task comes after its upstreams;
    among tasks that are ready at the same time, alphabetical. Raise ValueError on a cycle."""
    raise NotImplementedError


def run(deps: dict[str, list[str]], attempt, retries: int = 2) -> dict[str, str]:
    """Run tasks in run_order. attempt(task) returns True on success. Retry a failing task up to
    `retries` more times. A task whose upstream did not succeed is 'upstream_failed' and not attempted.
    Return {task: 'success' | 'failed' | 'upstream_failed'}."""
    raise NotImplementedError
