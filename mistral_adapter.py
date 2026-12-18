import os
import json
import requests
from mistralai.client import Mistral
try:
    from groq import Groq
except ImportError:
    Groq = None

class BadRequestError(Exception): 
    """Exception raised for validation or bad request errors in model calls."""
    pass

class ToolCallFunction:
    def __init__(self, name: str, arguments: str | dict):
        self.name = name
        # Convert dictionary to JSON string if it is not already a string
        if not isinstance(arguments, str):
            self.arguments = json.dumps(arguments)
        else:
            self.arguments = arguments

class ToolCallAdapter:
    def __init__(self, tc_id: str, tc_type: str, function_data):
        self.id = tc_id
        self.type = tc_type
        self.function = ToolCallFunction(function_data.name, function_data.arguments)

class MessageAdapter:
    def __init__(self, message):
        self.content = message.content
        self.role = message.role
        self.tool_calls = None
        if hasattr(message, "tool_calls") and message.tool_calls:
            self.tool_calls = [
                ToolCallAdapter(tc.id, tc.type, tc.function)
                for tc in message.tool_calls
            ]

class ChoiceAdapter:
    def __init__(self, choice):
        self.message = MessageAdapter(choice.message)

class UsageAdapter:
    def __init__(self, usage):
        self.prompt_tokens = getattr(usage, "prompt_tokens", 0) or 0
        self.completion_tokens = getattr(usage, "completion_tokens", 0) or 0
        self.total_tokens = getattr(usage, "total_tokens", 0) or 0

class ResponseAdapter:
    def __init__(self, response):
        self.choices = [ChoiceAdapter(c) for c in response.choices]
        self.usage = UsageAdapter(response.usage) if response.usage else UsageAdapter(None)

# ---------------------------------------------------------------------------
# Mock structures for Ollama compatibility
# ---------------------------------------------------------------------------
class MockFunction:
    def __init__(self, name: str, arguments: str | dict):
        self.name = name
        self.arguments = arguments if isinstance(arguments, str) else json.dumps(arguments)

class MockToolCall:
    def __init__(self, tc_id: str, tc_type: str, fn_name: str, fn_args: str | dict):
        self.id = tc_id
        self.type = tc_type
        self.function = MockFunction(fn_name, fn_args)

class MockMessage:
    def __init__(self, content: str | None, role: str, tool_calls_data: list | None = None):
        self.content = content
        self.role = role
        self.tool_calls = None
        if tool_calls_data:
            self.tool_calls = [
                MockToolCall(
                    tc.get("id", ""),
                    tc.get("type", "function"),
                    tc.get("function", {}).get("name", ""),
                    tc.get("function", {}).get("arguments", {})
                )
                for tc in tool_calls_data
            ]

class MockChoice:
    def __init__(self, message_data: dict):
        self.message = MockMessage(
            content=message_data.get("content"),
            role=message_data.get("role", "assistant"),
            tool_calls_data=message_data.get("tool_calls")
        )

class MockUsage:
    def __init__(self, usage_data: dict | None):
        if usage_data:
            self.prompt_tokens = usage_data.get("prompt_tokens", 0)
            self.completion_tokens = usage_data.get("completion_tokens", 0)
            self.total_tokens = usage_data.get("total_tokens", 0)
        else:
            self.prompt_tokens = 0
            self.completion_tokens = 0
            self.total_tokens = 0

class MockResponse:
    def __init__(self, choices_list: list, usage_data: dict | None = None):
        self.choices = [MockChoice(c) for c in choices_list]
        self.usage = MockUsage(usage_data)

# ---------------------------------------------------------------------------
# API clients
# ---------------------------------------------------------------------------
class ChatCompletions:
    def __init__(self, client: Mistral | None, use_ollama: bool = False):
        self._client = client
        self._use_ollama = use_ollama

    def create(
        self,
        model: str,
        messages: list[dict],
        tools: list[dict] | None = None,
        tool_choice: str | None = None,
        parallel_tool_calls: bool | None = None,
        temperature: float | None = None,
        max_tokens: int | None = None,
    ) -> ResponseAdapter:
        if self._use_ollama:
            ollama_url = os.environ.get("OLLAMA_HOST", "http://localhost:11434").strip()
            if not ollama_url.endswith("/v1"):
                ollama_url = ollama_url.rstrip("/") + "/v1"
            
            headers = {"Content-Type": "application/json"}
            payload = {
                "model": model,
                "messages": messages,
            }
            if tools is not None:
                payload["tools"] = tools
            if tool_choice is not None:
                payload["tool_choice"] = tool_choice
            if temperature is not None:
                payload["temperature"] = temperature
            if max_tokens is not None:
                payload["max_tokens"] = max_tokens

            try:
                r = requests.post(f"{ollama_url}/chat/completions", json=payload, headers=headers, timeout=180)
                if r.status_code != 200:
                    raise RuntimeError(f"Ollama API returned HTTP {r.status_code}: {r.text}")
                data = r.json()
                choices_list = data.get("choices", [])
                usage_data = data.get("usage", {})
                
                mock_resp = MockResponse(choices_list, usage_data)
                return ResponseAdapter(mock_resp)
            except Exception as exc:
                raise RuntimeError(f"Failed to call Ollama: {exc}")

        # Convert tool schemas/args and other parameters to Mistral expectations
        kwargs = {}
        if tools is not None:
            kwargs["tools"] = tools
        if tool_choice is not None:
            kwargs["tool_choice"] = tool_choice
        if temperature is not None:
            kwargs["temperature"] = temperature
        if max_tokens is not None:
            kwargs["max_tokens"] = max_tokens

        try:
            assert self._client is not None
            if hasattr(self._client, "chat") and hasattr(self._client.chat, "completions"):
                resp = self._client.chat.completions.create(
                    model=model,
                    messages=messages,
                    **kwargs
                )
            else:
                resp = self._client.chat.complete(
                    model=model,
                    messages=messages,
                    **kwargs
                )
            return ResponseAdapter(resp)
        except Exception as exc:
            err_str = str(exc).lower()
            if "validation" in err_str or "bad request" in err_str or "400" in err_str:
                raise BadRequestError(str(exc))
            raise exc

class Chat:
    def __init__(self, client: Mistral | None, use_ollama: bool = False):
        self.completions = ChatCompletions(client, use_ollama=use_ollama)

class MistralGroqAdapter:
    def __init__(self, api_key: str | None = None):
        self._use_ollama = os.environ.get("USE_OLLAMA", "").strip().lower() == "true"
        if self._use_ollama:
            self._mistral_client = None
        else:
            groq_key = os.environ.get("GROQ_API_KEY", "").strip()
            mistral_key = os.environ.get("MISTRAL_API_KEY", "").strip()
            key = (api_key or mistral_key or groq_key).strip()
            if key.startswith("gsk_") or (groq_key and not mistral_key and Groq):
                if Groq is None:
                    raise RuntimeError("groq package is not installed.")
                self._mistral_client = Groq(api_key=key or groq_key)
            elif key:
                self._mistral_client = Mistral(api_key=key)
            else:
                raise RuntimeError("Mistral or Groq API key not found. Please set MISTRAL_API_KEY or GROQ_API_KEY in environment or .env file.")
        self.chat = Chat(self._mistral_client, use_ollama=self._use_ollama)
