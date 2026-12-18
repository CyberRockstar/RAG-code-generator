import { createFileRoute } from "@tanstack/react-router";
import AppLayout from "@/components/app-layout";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "RAG Code Generator — AI Powered Code Assistant" },
      { name: "description", content: "Premium AI developer platform for RAG-augmented code generation, debugging, and security analysis." },
      { property: "og:title", content: "RAG Code Generator" },
      { property: "og:description", content: "AI Powered Code Generation Assistant with RAG pipeline, vector search, and real-time analytics." },
    ],
  }),
  component: AppLayout,
});
