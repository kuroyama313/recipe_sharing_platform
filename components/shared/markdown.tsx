"use client";

import ReactMarkdown from "react-markdown";

interface MarkdownProps {
  markdown: string;
}

export function Markdown({ markdown }: MarkdownProps) {
  return <ReactMarkdown>{markdown}</ReactMarkdown>;
}

