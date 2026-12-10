"""An idempotent sink: at-least-once delivery plus dedupe gives effectively-once results."""


class IdempotentSink:
    """Keeps a running total per account from events {"event_id", "account", "amount"}.
    The consumer may deliver a batch again after a crash; totals must not double count."""

    def __init__(self) -> None:
        self.totals: dict[str, float] = {}

    def apply(self, batch: list[dict]) -> None:
        raise NotImplementedError
