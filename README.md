m# Student Management & Code Generator RAG System

Welcome to the **Student Management & Code Generator RAG System**. This repository contains a complete, vector-database-driven Retrieval-Augmented Generation (RAG) system and automated code generator that processes student documents, generates query codegen, and runs automated CRUD operations.

---

## 🏛️ Project Architecture & Workflow

This system utilizes Gemini embedding models and a vector database structure to ingest student documents, generate dynamic database queries, and perform semantic RAG lookups:

```mermaid
graph LR
    Doc[Student Documents] -->|Embeddings| VS[(Vector Store)]
    Query[User Query / Question] -->|Semantic Search| VS
    VS -->|Relevant Context| Context[RAG Context Pipeline]
    Context -->|Augmented Prompt| Gemini[Gemini LLM]
    Gemini -->|Codegen SQL/DB Queries| Runner[Query Runner / DB]
    Runner -->|Results| Output[Output Report]
```

*   **Vector Store (`vector_store.py`):** Ingests, chunks, embeds, and indexes student profile text files into Weaviate / local storage.
*   **Query Codegen & Runner (`query_codegen.py` / `query_runner.py`):** Takes a natural language request, retrieves relevant metadata context, generates correct database action queries (CRUD), and executes them on `student_database.db`.

---

## 📂 Project Directory Structure

```text
├── student_management/          # Student Registry RAG Subsystem
│   ├── documents/               # Stored student registry txt records
│   ├── queries/                 # Automatically generated DB operations
│   ├── query_codegen.py         # Dynamic query generation pipeline
│   ├── query_runner.py          # Execution engine for database operations
│   └── student_management.py    # Subsystem core registry definitions
│
├── .gitignore                   # Workspace gitignore (protects secrets/venvs)
├── .env.example                 # Configuration template
├── vector_store.py              # Context ingestion & semantic indexer
├── student_registry.py          # Student registry schema & entities
└── requirements.txt             # Workspace dependencies
```

---

## ⚙️ Setup & Installation

### 1. Prerequisite Configuration
Create a `.env` file in the root workspace directory (use `.env.example` as a starting point) and add your Gemini API Key:

```env
GEMINI_API_KEY=your-actual-api-key-here
```

*(Note: `.env` is fully excluded from version control in `.gitignore` to keep credentials secure.)*

### 2. Install Dependencies
Initialize a virtual environment and install the required workspace dependencies:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

---

## 🚀 Running the Services

To run the Student Management & Code Generator platform:

```powershell
python web.py
```

Once running, you can access the applications at:
*   **Code Generator:** `http://localhost:7860/code`
*   **Query Explorer:** `http://localhost:7860/query-explorer`
*   **FastAPI backend:** `http://127.0.0.1:7860/api/students`
*   **Interactive Docs:** `http://127.0.0.1:7860/api/students/docs`
