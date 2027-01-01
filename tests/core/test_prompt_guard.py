"""No rulings: every system prompt the AI backends send carries the guard (services/ai/prompts.py)."""
from backend.services.ai import prompts


def test_every_system_prompt_forbids_rulings():
    systems = [prompts.system_prompt(), prompts.SENTENCE_SYSTEM, prompts.RENDER_ARABIC_SYSTEM, prompts.READ_SYSTEM]
    for text in systems:
        assert prompts.NO_RULINGS in text
    assert "qualified scholar" in prompts.NO_RULINGS


def test_every_system_constant_is_covered():
    # A new *_SYSTEM added without the guard fails here.
    for name in dir(prompts):
        if name.endswith("_SYSTEM") or name == "SYSTEM_BASE":
            assert prompts.NO_RULINGS in getattr(prompts, name), name
