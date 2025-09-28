"use client"

import type React from "react"

import { useRef, useEffect } from "react"

interface TextEditorProps {
  content: string
  setContent: (content: string) => void
}

export function TextEditor({ content, setContent }: TextEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (textareaRef.current) {
      // Auto-resize textarea
      textareaRef.current.style.height = "auto"
      textareaRef.current.style.height = textareaRef.current.scrollHeight + "px"
    }
  }, [content])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Handle Tab key for indentation
    if (e.key === "Tab") {
      e.preventDefault()
      const textarea = e.currentTarget
      const start = textarea.selectionStart
      const end = textarea.selectionEnd

      // Insert tab character
      const newContent = content.substring(0, start) + "  " + content.substring(end)
      setContent(newContent)

      // Move cursor
      setTimeout(() => {
        textarea.setSelectionRange(start + 2, start + 2)
      }, 0)
    }

    // Handle Ctrl+Z for undo (will be handled by toolbar)
    if (e.ctrlKey && e.key === "z") {
      e.preventDefault()
      // Undo functionality handled by toolbar
    }

    // Handle Ctrl+Y for redo (will be handled by toolbar)
    if (e.ctrlKey && e.key === "y") {
      e.preventDefault()
      // Redo functionality handled by toolbar
    }
  }

  return (
    <div className="h-full flex flex-col">
      <div className="px-4 py-2 border-b border-border bg-card">
        <h3 className="text-sm font-medium text-muted-foreground">Source</h3>
      </div>

      <div className="flex-1 p-4 bg-muted/30">
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full h-full min-h-[500px] bg-transparent text-foreground font-mono text-sm leading-relaxed resize-none outline-none placeholder:text-muted-foreground"
          placeholder="Start typing your document with LaTeX-style markup..."
          spellCheck={false}
        />
      </div>
    </div>
  )
}
