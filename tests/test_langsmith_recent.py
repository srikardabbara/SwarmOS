"""Several recent runs, and watching for new ones, without calling LangSmith."""

from contextlib import contextmanager

from click.testing import CliRunner

from swarmos.cli import main as cli_main
from swarmos.langsmith import import_trace

_PROJECT = "22222222-2222-4222-8222-222222222222"


def _root(trace_id: str, minute: int, finished: bool = True) -> dict:
    root = {
        "id": trace_id,
        "trace_id": trace_id,
        "name": f"agent-{trace_id}",
        "run_type": "chain",
        "start_time": f"2026-11-29T10:{minute:02d}:00Z",
        "inputs": {"messages": [{"type": "human", "content": "Plan my week"}]},
        "outputs": {"messages": [{"type": "ai", "content": "Here is the plan."}]},
    }
    if finished:
        root["end_time"] = f"2026-11-29T10:{minute:02d}:30Z"
    return root


@contextmanager
def _langsmith(roots: list[dict]):
    """Serve ``roots`` from the runs query; each trace is just its root run."""
    original = import_trace._query_runs

    def fake_query(client, base, headers, project_id=None, trace_id=None, filter_string=None, is_root=None, limit=100):
        if is_root:
            return list(roots)
        return [root for root in roots if root["trace_id"] == trace_id]

    import_trace._query_runs = fake_query
    try:
        yield
    finally:
        import_trace._query_runs = original


def test_last_returns_the_newest_finished_runs_newest_first():
    roots = [_root("a", 1), _root("b", 2), _root("c", 3), _root("d", 4)]
    with _langsmith(roots):
        traces = import_trace.import_recent_langsmith("ls-key", _PROJECT, last=3)
    assert [trace.metadata["langsmith"]["trace_id"] for trace in traces] == ["d", "c", "b"]


def test_a_run_still_in_progress_is_skipped():
    roots = [_root("a", 1), _root("b", 2), _root("running", 3, finished=False)]
    with _langsmith(roots):
        traces = import_trace.import_recent_langsmith("ls-key", _PROJECT, last=1)
        latest = import_trace.import_latest_langsmith("ls-key", _PROJECT)
    assert [trace.metadata["langsmith"]["trace_id"] for trace in traces] == ["b"]
    assert latest.metadata["langsmith"]["trace_id"] == "b"


def test_seen_runs_are_left_out_and_older_runs_are_not_pulled_in():
    roots = [_root("a", 1), _root("b", 2)]
    with _langsmith(roots):
        traces = import_trace.import_recent_langsmith("ls-key", _PROJECT, last=1, seen={"b"})
    assert traces == []


def test_finished_trace_ids_lists_without_reviewing():
    roots = [_root("a", 1), _root("b", 2), _root("running", 3, finished=False)]
    with _langsmith(roots):
        assert import_trace.finished_trace_ids("ls-key", _PROJECT, 10) == ["b", "a"]


def test_watch_analyzes_only_runs_that_finish_after_it_starts():
    roots = [_root("a", 1), _root("b", 2)]
    posted: list[str] = []
    sleeps = {"count": 0}

    def fake_sleep(seconds):
        sleeps["count"] += 1
        if sleeps["count"] == 1:
            roots.append(_root("c", 3))
            return
        raise KeyboardInterrupt

    def fake_post(trace, api_url, api_key):
        posted.append(trace.metadata["langsmith"]["trace_id"])
        return True

    original_post = cli_main._post_trace
    cli_main._post_trace = fake_post
    import time

    original_sleep = time.sleep
    time.sleep = fake_sleep
    env = {
        "LANGSMITH_API_KEY": "ls-key",
        "LANGSMITH_PROJECT": _PROJECT,
        "SWARMOS_API_KEY": "swarmos_test",
    }
    try:
        with _langsmith(roots):
            result = CliRunner().invoke(cli_main.cli, ["langsmith", "--watch", "--every", "15"], env=env)
    finally:
        cli_main._post_trace = original_post
        time.sleep = original_sleep

    assert result.exit_code == 0, result.output
    assert posted == ["b", "c"]
    assert "Stopped watching." in result.output


def test_last_prints_one_line_per_run_and_a_total():
    roots = [_root("a", 1), _root("b", 2), _root("c", 3)]
    original_post = cli_main._post_trace
    cli_main._post_trace = lambda trace, api_url, api_key: True
    env = {
        "LANGSMITH_API_KEY": "ls-key",
        "LANGSMITH_PROJECT": _PROJECT,
        "SWARMOS_API_KEY": "swarmos_test",
    }
    try:
        with _langsmith(roots):
            result = CliRunner().invoke(cli_main.cli, ["langsmith", "--last", "3"], env=env)
    finally:
        cli_main._post_trace = original_post

    assert result.exit_code == 0, result.output
    assert "Analyzed 3 runs." in result.output
    lines = [line for line in result.output.splitlines() if "/traces/" in line]
    assert [line.split()[3] for line in lines] == ["agent-a", "agent-b", "agent-c"]
