"""Find the quotation. One question in, passages out, no opinion attached."""
from __future__ import annotations

import asyncio
from typing import Annotated

import time

from fastapi import APIRouter, Path, Query, Response
from pydantic import StringConstraints

from backend.config import get_settings
from backend.models.daleel import DaleelBook, DaleelHit, DaleelResponse
from backend.services.core import provenance
from backend.services.daleel import catalogue, search
from backend.services.daleel.index.connection import is_built
from backend.services.dictionary import roots
from backend.utils import Timings, search_query

router = APIRouter(prefix="/api/daleel", tags=["daleel"])

# On each name, not the list: max_length on the list capped how many, not how long.
BookName = Annotated[str, StringConstraints(max_length=get_settings().daleel_max_book_chars)]


@router.get("/books", response_model=list[DaleelBook])
async def list_books() -> list[DaleelBook]:
    """Every book the index holds, for the picker to offer.

    Read from the index itself, so a book can only be offered if searching it
    would actually find something. Empty before the index is built, which the
    panel already has a way of saying.
    """
    found = await asyncio.to_thread(catalogue.books)
    return [
        DaleelBook(
            name=name,
            source=source,
            category=provenance.category_of(source),
            english=catalogue.english_of(name),
        )
        for name, source in found
    ]


@router.get("", response_model=DaleelResponse)
async def find(
    q: str = Query("", max_length=get_settings().search_max_query_chars),
    books: list[BookName] = Query(default=[]),
    limit: int = Query(0, ge=0),
    response: Response = None,
) -> DaleelResponse:
    """Passages from the app's books that match what was asked.

    Runs off a prebuilt index, so this is a read, not a search of the books
    themselves. Nothing here calls an AI: this endpoint quotes and stops.
    `limit` is how many passages, the page's own size when left out; "Show
    more" asks the same question again with a bigger one, never past the most
    one page may hold, so the screen need not know that number.
    """
    query = search_query(q)
    if not query:
        return DaleelResponse(query="", hits=[], ready=is_built())

    root = await asyncio.to_thread(roots.query_root, query)
    if not is_built():
        return DaleelResponse(query=query, hits=[], ready=False, root=root)

    timings = Timings()
    with timings.step("books"):
        chosen = await asyncio.to_thread(catalogue.known_books, books)

    # Each step of the search, timed where it ends, so one curl of the live
    # server names the slow step: `curl -sI ... | grep -i server-timing`.
    # Inside candidates, "lists" is the champion lists answering (or not) and
    # "scored" appears only when they could not and every match was scored.
    since = [time.perf_counter()]

    def lap(step: str) -> None:
        now = time.perf_counter()
        timings.ms[step] = (now - since[0]) * 1000
        since[0] = now

    settings = get_settings()
    limit = min(limit or settings.daleel_result_limit, settings.daleel_result_limit_max)
    hits = await asyncio.to_thread(search.search, query, limit, chosen, lap)
    if response is not None:  # FastAPI always passes it; a direct call (tests, scripts) may not
        response.headers["Server-Timing"] = timings.header()

    return DaleelResponse(
        query=query,
        root=root,
        books=list(chosen),
        # A full page may have more behind it; a short one was all there was.
        more=len(hits) >= limit and limit < settings.daleel_result_limit_max,
        hits=[_reply(hit) for hit in hits],
    )


@router.get("/around/{passage_id}", response_model=list[DaleelHit])
async def around(passage_id: int = Path(gt=0)) -> list[DaleelHit]:
    """A passage with its neighbours in the same book, so it is read where it stands."""
    return [_reply(hit) for hit in await asyncio.to_thread(search.around, passage_id)]


def _reply(hit: search.Hit) -> DaleelHit:
    return DaleelHit(
        id=hit.id,
        answers=hit.answers,
        locator=hit.locator,
        arabic=hit.arabic,
        english=hit.english,
        match=hit.match,
        arabic_marks=list(hit.arabic_marks),
        english_marks=list(hit.english_marks),
        book=hit.book,
        source=provenance.of(hit.source),
    )
