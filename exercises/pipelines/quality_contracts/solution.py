"""Validate records against a data contract, and check a contract change for compatibility."""

TYPES = {"int": int, "str": str, "float": (int, float)}


def violations(record: dict, contract: dict) -> list[str]:
    problems = []
    for name, rule in contract["fields"].items():
        if name not in record or record[name] is None:
            if rule.get("required"):
                problems.append(f"{name}: missing")
            continue
        value = record[name]
        expected = TYPES[rule["type"]]
        # bool is a subclass of int in Python; it is not a valid int here.
        if isinstance(value, bool) or not isinstance(value, expected):
            problems.append(f"{name}: expected {rule['type']}")
            continue
        if "min" in rule and value < rule["min"]:
            problems.append(f"{name}: {value} < min {rule['min']}")
        if "allowed" in rule and value not in rule["allowed"]:
            problems.append(f"{name}: {value!r} not allowed")
    return problems


def breaking_changes(old: dict, new: dict) -> list[str]:
    out = []
    for name, rule in old["fields"].items():
        if name not in new["fields"]:
            out.append(f"removed: {name}")
        elif new["fields"][name]["type"] != rule["type"]:
            out.append(f"type changed: {name}")
    for name, rule in new["fields"].items():
        if name not in old["fields"] and rule.get("required"):
            out.append(f"new required: {name}")
    return sorted(out)
