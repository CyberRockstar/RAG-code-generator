# Reference: Mistral token management with character-budget history trim
#
# Rules encoded here (used as RAG context for the code generator):
# 1. usable_budget = 75% of the model token/request limit (margin for TPM).
# 2. Split usable_budget: part for AI output, part for conversation history.
# 3. Trim history by CHARACTER budget (newest first), not by message count —
#    one huge file is truncated instead of blowing the whole window.
# 4. Changing model_name recalculates every budget from model limits.
# 5. Keep original full content in `originals`; only trimmed text goes to the LLM.

```python
from __future__ import annotations

from typing import Any


MODEL_LIMITS = {
    "codestral-latest": 32000,
    "mistral-small-latest": 32000,
    "mistral-large-latest": 32000,
    "llama-3.1-8b-instant": 6000,
}


class MistralTokenManager:
    """Token / history budget manager for Mistral (and similar) models."""

    def __init__(self, model_name: str = "codestral-latest", usable_fraction: float = 0.75):
        self.model_name = model_name
        self.usable_fraction = usable_fraction
        self.originals: dict[str, str] = {}
        self._recalculate()

    def _model_limit(self) -> int:
        key = self.model_name.lower().strip()
        if key in MODEL_LIMITS:
            return MODEL_LIMITS[key]
        for name, limit in MODEL_LIMITS.items():
            if name in key or key in name:
                return limit
        return 32000

    def _recalculate(self) -> None:
        self.model_limit = self._model_limit()
        self.usable_budget = max(512, int(self.model_limit * self.usable_fraction))
        # Split usable budget: ~30% reserved for AI output, rest for history/input.
        self.max_output_tokens = max(128, int(self.usable_budget * 0.30))
        self.history_token_budget = max(256, self.usable_budget - self.max_output_tokens)
        # Character budget for trimming (~3 chars/token; not message-count based).
        self.history_char_budget = self.history_token_budget * 3

    def set_model(self, model_name: str) -> None:
        """Switch models — all budgets auto-recalculate."""
        self.model_name = model_name
        self._recalculate()

    def save_original(self, key: str, content: str) -> None:
        """Store the full original separately; LLM only sees trimmed text."""
        self.originals[key] = content

    def get_original(self, key: str) -> str:
        return self.originals.get(key, "")

    def trim_messages_by_char_budget(
        self,
        messages: list[dict[str, Any]],
        *,
        char_budget: int | None = None,
    ) -> list[dict[str, Any]]:
        """Trim by character budget from newest → oldest (not by message count)."""
        budget = char_budget if char_budget is not None else self.history_char_budget
        if budget <= 0 or not messages:
            return []

        kept_rev: list[dict[str, Any]] = []
        used = 0
        for msg in reversed(messages):
            role = msg.get("role", "")
            if role not in ("user", "assistant", "system"):
                continue
            content = msg.get("content", "") or ""
            if not isinstance(content, str):
                content = str(content)

            remaining = budget - used
            if remaining <= 0:
                break

            if len(content) > remaining:
                cut = max(0, remaining - 1)
                content = content[:cut].rstrip() + "…"
                if len(content) > remaining:
                    content = content[:remaining]

            kept_rev.append({"role": role, "content": content})
            used += len(content)

        return list(reversed(kept_rev))
```
