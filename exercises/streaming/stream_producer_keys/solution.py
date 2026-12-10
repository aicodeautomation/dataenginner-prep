"""Assign events to topic partitions so every key keeps its order."""

import zlib
from collections import defaultdict


def partition_for(key: str, num_partitions: int) -> int:
    # Python's hash() is salted per process, so it would move keys between runs.
    # A stable hash (Kafka uses murmur2; crc32 here) keeps a key on one partition.
    return zlib.crc32(key.encode("utf-8")) % num_partitions


def route(events: list[dict], num_partitions: int) -> dict[int, list[dict]]:
    out: dict[int, list[dict]] = defaultdict(list)
    for event in events:
        out[partition_for(event["key"], num_partitions)].append(event)
    return dict(out)
