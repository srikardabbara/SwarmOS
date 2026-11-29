"""Tell agents apart from the LangGraph steps that run inside one agent."""

from swarmos.core.models import EventType, Trace

_GENERIC = {
    "langgraph",
    "runnablesequence",
    "runnablelambda",
    "runnableparallel",
    "call_model",
    "agent",
    "tools",
    "model",
    "chatprompttemplate",
    "prompt",
}
_HOOKS = {"before_agent", "after_agent", "before_model", "after_model"}


def is_inside_step(name: str | None) -> bool:
    lowered = (name or "").strip().lower()
    if not lowered or lowered in {"__start__", "__end__"}:
        return True
    if lowered in _GENERIC or "middleware" in lowered:
        return True
    return lowered.rsplit(".", 1)[-1] in _HOOKS


def agents_on_trace(trace: Trace) -> list[str]:
    """Agents that ran or took part in a handoff, in order of appearance."""
    names: list[str] = []
    for event in trace.events:
        candidates = [event.agent]
        if event.event_type == EventType.HANDOFF:
            candidates += [event.data.get("from_agent"), event.data.get("to_agent")]
        for name in candidates:
            if isinstance(name, str) and not is_inside_step(name) and name not in names:
                names.append(name)
    return names
