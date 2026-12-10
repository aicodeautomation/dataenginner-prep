"""Assign events to topic partitions so every key keeps its order."""


def partition_for(key: str, num_partitions: int) -> int:
    """A partition in [0, num_partitions) that is the same for a key on every run and every machine."""
    raise NotImplementedError


def route(events: list[dict], num_partitions: int) -> dict[int, list[dict]]:
    """Group events ({"key", "seq"}) into partitions, keeping arrival order inside each partition."""
    raise NotImplementedError
