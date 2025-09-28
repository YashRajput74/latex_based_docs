"use client"

import { useMemo } from "react"
import { LaTeXParser } from "@/lib/latex-parser"

interface PreviewPaneProps {
  content: string
}

export function PreviewPane({ content }: PreviewPaneProps) {
  const parser = LaTeXParser.getInstance()

  const renderedHTML = useMemo(() => {
    try {
      const elements = parser.parse(content)
      return parser.toHTML(elements)
    } catch (error) {
      console.error("Parse error:", error)
      return '<p class="text-destructive">Error parsing document</p>'
    }
  }, [content, parser])

  return (
    <div className="h-full flex flex-col">
      <div className="px-4 py-2 border-b border-border bg-card">
        <h3 className="text-sm font-medium text-muted-foreground">Preview</h3>
      </div>

      <div className="flex-1 p-6 overflow-auto bg-card">
        <div
          className="prose prose-invert max-w-none"
          dangerouslySetInnerHTML={{
            __html: renderedHTML,
          }}
        />
      </div>
    </div>
  )
}
