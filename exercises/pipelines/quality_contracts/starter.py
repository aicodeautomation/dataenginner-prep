"""Validate records against a data contract, and check a contract change for compatibility.

A contract: {"fields": {name: {"type": "int"|"str"|"float", "required": bool, "min": number?, "allowed": list?}}}
"""


def violations(record: dict, contract: dict) -> list[str]:
    """Human-readable problems, e.g. "amount_cents: missing", "currency: 'GBP' not allowed",
    "amount_cents: -5 < min 0", "amount_cents: expected int". Unknown extra fields are allowed."""
    raise NotImplementedError


def breaking_changes(old: dict, new: dict) -> list[str]:
    """Changes that would break existing consumers: a removed field, a changed type,
    or a new field that is required. Return sorted messages like "removed: amount_cents"."""
    raise NotImplementedError
