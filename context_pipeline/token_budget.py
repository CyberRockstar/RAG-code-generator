# context_pipeline/token_budget.py
"""Utilities for managing token budgets in the RAG pipeline.

The pipeline needs to stay within the model's context window. This module
calculates how many tokens are available for each part of the prompt and
provides helpers to count tokens and assemble the final message list.
"""

from __future__ import annotations

import os
from dataclasses import dataclass
from typing import List, Dict, Any

# Optional tiktoken import – fall back to a naive word count if unavailable
try:
    import tiktoken
except Exception:  # pragma: no cover
    tiktoken = None


@dataclass(frozen=True)
class TokenBudget:
    """Token allocation for the different sections of a request.

    * ``system`` – tokens reserved for the system instruction.
    * ``history`` – tokens for prior chat messages.
    * ``documents`` – tokens for retrieved and compressed context.
    * ``query`` – tokens for the current user query.
    * ``input_total`` – total tokens available for *input* (everything
      except the model's output).
    """

    system: int
    history: int
    documents: int
    query: int
    input_total: int

    def as_dict(self) -> Dict[str, int]:
        return {
            "system": self.system,
            "history": self.history,
            "documents": self.documents,
            "query": self.query,
            "input_total": self.input_total,
        }


def _get_encoder(model: str):
    """Return a tiktoken encoder for *model* or ``None`` if unavailable."""
    if tiktoken is None:
        return None
    try:
        return tiktoken.encoding_for_model(model)
    except Exception:
        # Some models use the same encoding (e.g., ``gpt-3.5-turbo``)
        try:
            return tiktoken.get_encoding("cl100k_base")
        except Exception:
            return None


def _llama_safety_multiplier(model: str) -> float:
    """Groq Llama tokenizers often count higher than GPT encodings — pad estimates."""
    m = model.lower()
    if "llama" in m or "mixtral" in m or "gemma" in m:
        return 1.35
    return 1.0


# Per-model request / TPM ceilings. Changing model_name auto-recalculates budgets.
_MODEL_REQUEST_LIMITS: dict[str, int] = {
    "codestral-latest": 32000,
    "mistral-small-latest": 32000,
    "mistral-medium-latest": 32000,
    "mistral-large-latest": 32000,
    "open-mistral-nemo": 32000,
    "llama-3.1-8b-instant": 6000,
    "llama-3.3-70b-versatile": 6000,
    "mixtral-8x7b-32768": 5500,
}


def get_model_request_limit(model: str | None = None) -> int:
    """Hard ceiling for a single LLM request, keyed by *model* when possible."""
    m = (model or os.environ.get("MISTRAL_MODEL") or os.environ.get("GROQ_MODEL") or "").strip().lower()
    if m in _MODEL_REQUEST_LIMITS:
        return _MODEL_REQUEST_LIMITS[m]
    for key, limit in _MODEL_REQUEST_LIMITS.items():
        if key in m or m in key:
            return limit

    limit_str = os.environ.get("MISTRAL_MAX_REQUEST_TOKENS") or os.environ.get("GROQ_MAX_REQUEST_TOKENS")
    if limit_str is not None:
        try:
            return max(1024, int(limit_str))
        except ValueError:
            pass

    is_mistral = bool(os.environ.get("MISTRAL_API_KEY") or not os.environ.get("GROQ_API_KEY"))
    return 32000 if is_mistral else 5500


def get_groq_request_limit() -> int:
    """Backward-compatible alias — prefers current env model."""
    return get_model_request_limit()


def get_usable_budget(model: str | None = None, *, fraction: float = 0.75) -> int:
    """Safe usable budget = ``fraction`` of the model limit (default 75% margin)."""
    raw = get_model_request_limit(model)
    frac = min(0.95, max(0.1, fraction))
    return max(512, int(raw * frac))


def split_usable_budget(
    usable: int,
    *,
    output_frac: float = 0.30,
) -> tuple[int, int]:
    """Split usable budget into (max_output_tokens, history_char_budget_tokens).

    History budget is later converted to characters for trimming so one huge
    file cannot consume the whole window.
    """
    output_frac = min(0.7, max(0.1, output_frac))
    max_output = max(128, int(usable * output_frac))
    history = max(256, usable - max_output)
    return max_output, history


def tokens_to_char_budget(token_budget: int) -> int:
    """Conservative chars≈tokens*3 (matches count_tokens fallback of //3)."""
    return max(256, int(token_budget) * 3)


def trim_messages_by_char_budget(
    messages: List[Dict[str, Any]],
    *,
    char_budget: int,
    per_message_cap: int | None = None,
) -> List[Dict[str, Any]]:
    """Trim chat history by **character budget**, not message count.

    Walks newest → oldest. A single oversized message is character-truncated
    to fit the remaining budget (so one huge file never blows the limit).
    Original full content should be saved separately by the caller when needed.
    """
    if char_budget <= 0 or not messages:
        return []

    cap = per_message_cap if per_message_cap is not None else max(256, char_budget)
    kept_rev: List[Dict[str, Any]] = []
    used = 0

    for msg in reversed(messages):
        role = msg.get("role", "")
        if role not in ("user", "assistant", "system", "tool"):
            continue
        content = msg.get("content", "") or ""
        if not isinstance(content, str):
            content = str(content)

        remaining = char_budget - used
        if remaining <= 0:
            break

        allowed = min(len(content), remaining, cap)
        if allowed <= 0:
            break

        if len(content) > allowed:
            # Reserve one character for the ellipsis when truncating.
            cut = max(0, allowed - 1)
            content = content[:cut].rstrip() + "…"
            if len(content) > allowed:
                content = content[:allowed]

        slim = {"role": role, "content": content}
        if "ts" in msg:
            slim["ts"] = msg.get("ts")
        kept_rev.append(slim)
        used += len(content)

    return list(reversed(kept_rev))


def count_tokens(text: str, model: str) -> int:
    """Count the tokens used by *text* for the given *model*.

    If ``tiktoken`` cannot be imported we fall back to a conservative char
    estimate (Llama tends to use more tokens per character than GPT).
    """
    if not text:
        return 0
    encoder = _get_encoder(model)
    if encoder:
        return int(len(encoder.encode(text)) * _llama_safety_multiplier(model))
    # ~3 chars/token is safer for Llama than word-count or /4 heuristics
    return max(1, len(text) // 3)


def truncate_text_to_tokens(text: str, max_tokens: int, model: str) -> str:
    """Truncate *text* so ``count_tokens`` stays within *max_tokens*."""
    if max_tokens <= 0 or not text:
        return ""
    if count_tokens(text, model) <= max_tokens:
        return text
    # Binary search on character length (fast enough for RAG context sizes)
    lo, hi = 0, len(text)
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if count_tokens(text[:mid], model) <= max_tokens:
            lo = mid
        else:
            hi = mid - 1
    trimmed = text[:lo].rstrip()
    return trimmed + ("…" if lo < len(text) else "")


def count_messages_tokens(messages: List[Dict[str, Any]], model: str) -> int:
    """Estimate total prompt tokens for a Groq chat payload."""
    total = 0
    for msg in messages:
        content = msg.get("content", "") or ""
        if isinstance(content, str):
            total += count_tokens(content, model)
        tool_calls = msg.get("tool_calls")
        if tool_calls:
            total += count_tokens(str(tool_calls), model)
    # Per-message ChatML overhead
    total += max(0, len(messages) * 4)
    return total


def enforce_request_token_limit(
    messages: List[Dict[str, Any]],
    *,
    model: str,
    max_output_tokens: int,
    request_limit: int | None = None,
) -> List[Dict[str, Any]]:
    """Shrink *messages* so prompt + reserved completion fit Groq's per-request cap."""
    limit = request_limit if request_limit is not None else get_groq_request_limit()
    safety = 96
    input_budget = max(512, limit - max_output_tokens - safety)
    if count_messages_tokens(messages, model) <= input_budget:
        return messages

    out = [dict(m) for m in messages]
    # Pass 1: cap individual bloated fields (history / tool observations)
    for i, msg in enumerate(out):
        role = msg.get("role", "")
        content = msg.get("content", "")
        if not isinstance(content, str):
            continue
        per_msg_cap = input_budget // 3 if role in ("assistant", "tool") else input_budget // 6
        if role == "system":
            per_msg_cap = min(per_msg_cap, 400)
        if count_tokens(content, model) > per_msg_cap:
            out[i] = {**msg, "content": truncate_text_to_tokens(content, per_msg_cap, model)}

    if count_messages_tokens(out, model) <= input_budget:
        return out

    # Pass 2: drop oldest non-system messages until the latest user turn fits
    while len(out) > 2 and count_messages_tokens(out, model) > input_budget:
        drop_idx = next(
            (i for i, m in enumerate(out) if m.get("role") != "system"),
            None,
        )
        if drop_idx is None:
            break
        out.pop(drop_idx)

    # Pass 3: truncate the largest remaining non-user message
    while count_messages_tokens(out, model) > input_budget:
        candidates = [
            (i, count_tokens((m.get("content") or ""), model))
            for i, m in enumerate(out)
            if m.get("role") not in ("user", "system")
        ]
        if not candidates:
            break
        idx = max(candidates, key=lambda x: x[1])[0]
        content = out[idx].get("content", "") or ""
        current = count_tokens(content, model)
        target = max(32, int(current * 0.55))
        out[idx] = {**out[idx], "content": truncate_text_to_tokens(content, target, model)}
        if target <= 32:
            out.pop(idx)

    # Last resort: truncate system + latest user query
    if count_messages_tokens(out, model) > input_budget:
        for i, msg in enumerate(out):
            if msg.get("role") == "system":
                out[i] = {
                    **msg,
                    "content": truncate_text_to_tokens(msg.get("content", "") or "", 200, model),
                }
    if count_messages_tokens(out, model) > input_budget:
        for i in range(len(out) - 1, -1, -1):
            if out[i].get("role") == "user":
                out[i] = {
                    **out[i],
                    "content": truncate_text_to_tokens(
                        out[i].get("content", "") or "",
                        max(64, input_budget // 4),
                        model,
                    ),
                }
                break

    return out


def compute_token_budget(cfg, model: str) -> TokenBudget:
    """Compute a token budget based on the pipeline configuration.

    Mistral / model limits:
      1. Take the model request/TPM ceiling (auto-recalculates when *model* changes).
      2. Use **75%** as the safe usable budget (margin for rate limits).
      3. Reserve a slice for AI output; remaining usable tokens are the input window.
      4. Split the input window into system / history / documents / query fractions.
    """
    safety = 128
    usable = get_usable_budget(model, fraction=0.75)
    max_output, _ = split_usable_budget(usable, output_frac=0.30)
    max_output = min(max_output, max(128, cfg.max_output_tokens))

    model_window = max(512, cfg.model_context_tokens - max_output - safety)
    provider_window = max(512, usable - max_output - safety)
    input_total = min(model_window, provider_window)

    fs, fh, fd, fq = cfg.normalized_fracs()
    system = int(input_total * fs)
    history = int(input_total * fh)
    documents = int(input_total * fd)
    query = int(input_total * fq)
    allocated = system + history + documents + query
    if allocated < input_total:
        system += input_total - allocated
    return TokenBudget(system=system, history=history, documents=documents, query=query, input_total=input_total)


def _truncate_history(messages: List[Dict[str, Any]], token_budget: int, model: str) -> List[Dict[str, Any]]:
    """Trim *messages* by character budget derived from *token_budget*.

    Character-based (not message-count) so one huge turn is truncated instead
    of blowing the whole history window.
    """
    char_budget = tokens_to_char_budget(token_budget)
    return trim_messages_by_char_budget(messages, char_budget=char_budget)


def build_messages_within_budget(
    *,
    system_instruction: str,
    history_messages: List[Dict[str, Any]],
    compressed_context: str,
    query: str,
    budget: TokenBudget,
    model: str,
) -> List[Dict[str, Any]]:
    """Assemble the final message list respecting the token budget.

    The message order follows the typical Groq/ChatML format:

    1. System instruction.
    2. Prior chat *history* (truncated if necessary).
    3. The retrieved *compressed_context* as an assistant message.
    4. The current user *query*.
    """
    system_instruction = truncate_text_to_tokens(system_instruction, budget.system, model)
    query = truncate_text_to_tokens(query, budget.query, model)

    messages: List[Dict[str, Any]] = []
    # System
    messages.append({"role": "system", "content": system_instruction})

    # History – truncate to fit the allocated budget
    if budget.history > 0:
        trimmed = _truncate_history(history_messages, budget.history, model)
        # Keep only role and content to avoid unsupported fields
        sanitized = [
            {
                "role": m.get("role", "assistant"),
                "content": truncate_text_to_tokens(m.get("content", "") or "", budget.history, model),
            }
            for m in trimmed
        ]
        messages.extend(sanitized)

    # Documents / context – treat as an assistant message
    if budget.documents > 0 and compressed_context:
        compressed_context = truncate_text_to_tokens(compressed_context, budget.documents, model)
        messages.append({"role": "assistant", "content": compressed_context})

    # Query – always included
    messages.append({"role": "user", "content": query})

    return enforce_request_token_limit(
        messages,
        model=model,
        max_output_tokens=int(os.environ.get("RAG_MAX_OUTPUT_TOKENS", "256")),
    )


