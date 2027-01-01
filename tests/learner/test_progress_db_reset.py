"""A reset reaches every thread: a server thread kept from before it must not keep writing to the old file.
(2027-01-01: anyio 4.17 reuses its worker threads, and ~100 learner tests read the previous test's database.)"""
from concurrent.futures import ThreadPoolExecutor

from backend.services.learner import progress_db


def test_a_thread_opened_before_a_reset_moves_to_the_new_file(tmp_path, monkeypatch):
    def file_of():
        return progress_db.connection().execute("PRAGMA database_list").fetchone()["file"]

    with ThreadPoolExecutor(1) as worker:  # one thread, reused as a server's would be
        monkeypatch.setattr(progress_db, "data_path", lambda _name: tmp_path / "old.db")
        progress_db.reset_connection()
        assert worker.submit(file_of).result().endswith("old.db")
        monkeypatch.setattr(progress_db, "data_path", lambda _name: tmp_path / "new.db")
        progress_db.reset_connection()
        assert worker.submit(file_of).result().endswith("new.db")
    progress_db.reset_connection()
