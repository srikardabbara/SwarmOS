"""Review how agents communicated during a run."""

import os
from typing import Any

from swarmos.core.models import Trace
from swarmos.review.heuristics import heuristic_findings
from swarmos.review.llm import llm_findings
from swarmos.review.models import CommunicationFinding


def review_trace(trace: Trace, expectations: list[dict[str, Any]] | None = None) -> dict[str, Any]:
    """Run deterministic checks, then an LLM review when an API key is set.

    A missing key or a failed model call does not drop the heuristic findings.
    YAML pass/fail stays independent of this review. Model findings that could
    not be checked against the trace are kept with ``verified`` set to False and
    are left out of the counts.
    """
    expectations = expectations or []
    findings = heuristic_findings(trace, expectations)
    status = "complete"
    note = None

    api_key = os.environ.get("SWARMOS_LLM_API_KEY", "").strip()
    if not api_key:
        status = "skipped"
        note = "SWARMOS_LLM_API_KEY is not set"
    else:
        extra, error = llm_findings(trace, expectations)
        if error:
            status = "partial"
            note = f"LLM review failed: {error}"
        else:
            findings = merge_findings(findings, extra)

    return _payload(findings, status, note)


def merge_findings(
    existing: list[CommunicationFinding],
    extra: list[CommunicationFinding],
) -> list[CommunicationFinding]:
    """Fold a model finding into the matching finding instead of listing it twice.

    Two findings match when they share a category and the same agents. Evidence
    from a confirmed model finding is added to the match. An unconfirmed repeat
    adds nothing and is dropped.
    """
    merged = list(existing)
    for item in extra:
        key = (item.category, frozenset(item.agents))
        match = next((found for found in merged if (found.category, frozenset(found.agents)) == key), None)
        if match is None:
            merged.append(item)
            continue
        if not item.verified or not match.verified:
            continue
        known = {(entry.event_id, entry.quote) for entry in match.evidence}
        match.evidence.extend(entry for entry in item.evidence if (entry.event_id, entry.quote) not in known)
    return merged


def _payload(
    findings: list[CommunicationFinding],
    status: str,
    note: str | None,
) -> dict[str, Any]:
    confirmed = [item for item in findings if item.verified]
    payload: dict[str, Any] = {
        "status": status,
        "findings": [item.model_dump() for item in findings],
        "error_count": sum(1 for item in confirmed if item.severity == "error"),
        "waste_count": sum(1 for item in confirmed if item.severity == "waste"),
        "unconfirmed_count": len(findings) - len(confirmed),
    }
    if note:
        payload["note"] = note
    return payload
