"""An idempotent sink: at-least-once delivery plus dedupe gives effectively-once results."""


class IdempotentSink:
    def __init__(self) -> None:
        self.totals: dict[str, float] = {}
        # In production this lives with the totals (same table or transaction),
        # so the dedupe state and the result commit together.
        self.applied: set[str] = set()

    def apply(self, batch: list[dict]) -> None:
        for event in batch:
            if event["event_id"] in self.applied:
                continue
            self.applied.add(event["event_id"])
            self.totals[event["account"]] = self.totals.get(event["account"], 0.0) + event["amount"]
