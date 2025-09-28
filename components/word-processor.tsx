"use client"

import { useState } from "react"
import { EditorToolbar } from "./editor-toolbar"
import { TextEditor } from "./text-editor"
import { PreviewPane } from "./preview-pane"
import { Button } from "./ui/button"
import { PanelLeftClose, PanelLeftOpen } from "lucide-react"

export function WordProcessor() {
  const [content, setContent] = useState(`# LaTeX Word Processor

Welcome to your **LaTeX-style** word processor! 

## Features

- \\textbf{Bold text} using LaTeX commands
- \\emph{Italic text} for emphasis  
- \\underline{Underlined text}
- Mathematical expressions: $x^2 + y^2 = z^2$
- Advanced math: $\\frac{a}{b} = \\frac{c}{d}$
- Greek letters: $\\alpha + \\beta = \\gamma$
- Code blocks and inline \`code\`

### Code Example

\`\`\`javascript
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}
\`\`\`

### Lists

1. Numbered lists
2. Work automatically
3. Just like this

- Bullet points
- Are also supported
- With proper formatting

Try editing this text to see the real-time preview!`)

  const [isPreviewVisible, setIsPreviewVisible] = useState(true)

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-border bg-card">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-semibold text-foreground">LaTeX Writer</h1>
          <div className="text-sm text-muted-foreground">Plain text editor with LaTeX-style markup</div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsPreviewVisible(!isPreviewVisible)}
            className="flex items-center gap-2"
          >
            {isPreviewVisible ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
            {isPreviewVisible ? "Hide Preview" : "Show Preview"}
          </Button>
        </div>
      </header>

      {/* Toolbar */}
      <EditorToolbar content={content} setContent={setContent} />

      {/* Main Editor Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Text Editor */}
        <div className={`${isPreviewVisible ? "w-1/2" : "w-full"} border-r border-border`}>
          <TextEditor content={content} setContent={setContent} />
        </div>

        {/* Preview Pane */}
        {isPreviewVisible && (
          <div className="w-1/2">
            <PreviewPane content={content} />
          </div>
        )}
      </div>
    </div>
  )
}
