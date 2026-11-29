"""Check a model finding against the trace it claims to describe."""

import re
from typing import Any

from swarmos.core.models import EventType, TraceEvent

_NUMBER = re.compile(r"\d+(?:\.\d+)?")


def event_text(event: TraceEvent) -> str:
    """Every string recorded on an event, joined."""
    parts: list[str] = []
    _collect(event.data, parts, 0)
    return " ".join(parts)


def speaker(event: TraceEvent) -> str | None:
    """The agent whose words are on the event. A handoff speaks for the sender."""
    if event.event_type == EventType.HANDOFF:
        name = event.data.get("from_agent")
        if isinstance(name, str):
            return name
    return event.agent


def normalized(text: str) -> str:
    return " ".join(text.lower().split())


def verify_finding(
    category: str,
    agents: list[str],
    evidence: list[dict[str, str]],
    field: str | None,
    refs: dict[str, TraceEvent],
    allowed_agents: list[str],
) -> bool:
    """True only when every cited event, agent, and quote is on the trace."""
    allowed = set(allowed_agents)
    if any(name not in allowed for name in agents):
        return False
    if not evidence:
        return False
    for entry in evidence:
        event = refs.get(entry.get("ref", ""))
        quote = normalized(entry.get("quote", ""))
        if event is None or not quote:
            return False
        if quote not in normalized(event_text(event)):
            return False
    if category == "misread":
        return _misread_holds(evidence, refs)
    if category == "unused_context":
        return _unused_holds(evidence, field, refs)
    return True


def _misread_holds(evidence: list[dict[str, str]], refs: dict[str, TraceEvent]) -> bool:
    if len(evidence) < 2:
        return False
    speakers = {speaker(refs[entry["ref"]]) for entry in evidence}
    if len(speakers) < 2:
        return False
    numbers = [frozenset(_NUMBER.findall(entry["quote"])) for entry in evidence]
    if not all(numbers):
        return False
    return len(set(numbers)) > 1


def _unused_holds(evidence: list[dict[str, str]], field: str | None, refs: dict[str, TraceEvent]) -> bool:
    if not field:
        return False
    events = [refs[entry["ref"]] for entry in evidence]
    handoffs = [
        event
        for event in events
        if event.event_type == EventType.HANDOFF
        and isinstance(event.data.get("passed_fields"), dict)
        and field in event.data["passed_fields"]
    ]
    if not handoffs:
        return False
    receivers = {event.data.get("to_agent") for event in handoffs}
    return any(event.event_type != EventType.HANDOFF and event.agent in receivers for event in events)


def _collect(value: Any, parts: list[str], depth: int) -> None:
    if depth > 6:
        return
    if isinstance(value, str):
        parts.append(value)
    elif isinstance(value, dict):
        for item in value.values():
            _collect(item, parts, depth + 1)
    elif isinstance(value, list):
        for item in value:
            _collect(item, parts, depth + 1)
