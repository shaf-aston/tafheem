"""Which few of many sorted files to read. Its own file so cloud.py, which runs on this computer without the
run's libraries, picks tlog's files exactly as sources.py picks the others."""


def evenly(files, want):
    """`want` of them, one from the middle of each equal stretch, so the last stretch is reached too.
    A whole-number step (to 2026-12-20) left the end out: 150 of 411 stopped at file 300."""
    n = min(want, len(files))
    return [files[int((i + 0.5) * len(files) / n)] for i in range(n)]
