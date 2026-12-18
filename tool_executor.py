"""
Centralized tool execution engine for RAG and Code Generator workspace.
Defines Groq tool schemas, registers python handler functions, and executes them.
"""

from __future__ import annotations

import json
import os
from typing import Any, Callable

from delegate_to_rag_agent import delegate_to_rag_agent

from context_pipeline.data_agent import _execute_python
from pathlib import Path

ToolHandler = Callable[[dict[str, Any]], Any]

# ---------------------------------------------------------------------------
# Groq function-calling schemas
# ---------------------------------------------------------------------------
TOOL_SCHEMAS: list[dict] = [
    {
        "type": "function",
        "function": {
            "name": "search_knowledge_base",
            "description": "Search indexed documents via the RAG pipeline and return grounded context.",
            "parameters": {
                "type": "object",
                "properties": {
                    "query": {"type": "string", "description": "Focused search query."},
                },
                "required": ["query"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "execute_python",
            "description": "Run a short Python snippet in a safe sandbox (math/statistics).",
            "parameters": {
                "type": "object",
                "properties": {
                    "code": {"type": "string"},
                },
                "required": ["code"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "finalize_answer",
            "description": "Return the final answer to the user after using other tools.",
            "parameters": {
                "type": "object",
                "properties": {
                    "answer": {"type": "string"},
                    "tools_used": {
                        "type": "array",
                        "items": {"type": "string"},
                    },
                },
                "required": ["answer"],
            },
        },
    },
]

# ---------------------------------------------------------------------------
# Tool Implementations
# ---------------------------------------------------------------------------
def _tool_search_knowledge_base(args: dict) -> str:
    query = (args.get("query") or "").strip()
    if not query:
        return "Error: query is required"
    return delegate_to_rag_agent(query)





def _tool_execute_python(args: dict) -> str:
    return _execute_python(args.get("code") or "")


def _tool_finalize_answer(args: dict) -> dict:
    return {"answer": args.get("answer", ""), "tools_used": args.get("tools_used", [])}

def _tool_save_query_file(args: dict) -> dict:
    filename = args.get("filename", "").strip()
    content = args.get("content", "")
    if not filename:
        return {"error": "filename is required"}
    base_dir = Path("query_files")
    base_dir.mkdir(parents=True, exist_ok=True)
    file_path = base_dir / filename
    try:
        file_path.write_text(content, encoding="utf-8")
        return {"status": "saved", "path": str(file_path)}
    except Exception as e:
        return {"error": str(e)}

def _tool_read_query_file(args: dict) -> dict:
    filename = args.get("filename", "").strip()
    if not filename:
        return {"error": "filename is required"}
    file_path = Path("query_files") / filename
    if not file_path.is_file():
        return {"error": f"File not found: {filename}"}
    try:
        content = file_path.read_text(encoding="utf-8")
        return {"content": content}
    except Exception as e:
        return {"error": str(e)}

def _tool_list_query_files(args: dict) -> dict:
    base_dir = Path("query_files")
    if not base_dir.is_dir():
        return {"files": []}
    files = [p.name for p in base_dir.iterdir() if p.is_file()]
    return {"files": files}

def _tool_internet_search(args: dict) -> dict:
    query = args.get("query", "").strip()
    if not query:
        return {"error": "query is required"}
    try:
        from langchain_community.tools import DuckDuckGoSearchRun
        tool = DuckDuckGoSearchRun()
        results = tool.run(query)
        return {"results": results}
    except ImportError:
        return {"error": "DuckDuckGoSearchRun is not available in this environment"}
    except Exception as e:
        return {"error": str(e)}

def _tool_wikipedia_query(args: dict) -> dict:
    query = args.get("query", "").strip()
    if not query:
        return {"error": "query is required"}
    try:
        from langchain_community.tools import WikipediaQueryRun
        tool = WikipediaQueryRun()
        results = tool.run(query)
        return {"results": results}
    except ImportError:
        return {"error": "WikipediaQueryRun is not available in this environment"}
    except Exception as e:
        return {"error": str(e)}

def _tool_google_drive_search(args: dict) -> dict:
    query = args.get("query", "").strip()
    if not query:
        return {"error": "query is required"}
    try:
        from langchain_community.tools import GoogleDriveSearch
        tool = GoogleDriveSearch()
        results = tool.run(query)
        return {"results": results}
    except ImportError:
        return {"error": "GoogleDriveSearch is not available in this environment"}
    except Exception as e:
        return {"error": str(e)}


TOOL_HANDLERS: dict[str, ToolHandler] = {
    "search_knowledge_base": _tool_search_knowledge_base,

    "execute_python": _tool_execute_python,
    "finalize_answer": _tool_finalize_answer,
    "save_query_file": _tool_save_query_file,
    "read_query_file": _tool_read_query_file,
    "list_query_files": _tool_list_query_files,
    "internet_search": _tool_internet_search,
    "wikipedia_query": _tool_wikipedia_query,
    "google_drive_search": _tool_google_drive_search,
}


def list_tool_names() -> list[str]:
    return list(TOOL_HANDLERS.keys())


def get_tool_schema(name: str) -> dict | None:
    for schema in TOOL_SCHEMAS:
        if schema["function"]["name"] == name:
            return schema
    return None


def execute_tool(name: str, arguments: dict[str, Any] | str | None) -> Any:
    """Dispatch a tool call to the correct handler."""
    if name not in TOOL_HANDLERS:
        raise ValueError(f"Unknown tool: {name}")
    if isinstance(arguments, str):
        arguments = json.loads(arguments) if arguments.strip() else {}
    arguments = arguments or {}
    result = TOOL_HANDLERS[name](arguments)
    if isinstance(result, (dict, list)):
        return result
    return {"result": str(result)}
