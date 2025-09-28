"use client"

import { Button } from "./ui/button"
import { Separator } from "./ui/separator"
import { ExportDialog } from "./export-dialog"
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Code,
  Code2,
  Hash,
  Calculator,
  Type,
  FileText,
  Undo,
  Redo,
} from "lucide-react"
import { useState } from "react"

interface EditorToolbarProps {
  content: string
  setContent: (content: string) => void
}

export function EditorToolbar({ content, setContent }: EditorToolbarProps) {
  const [history, setHistory] = useState<string[]>([content])
  const [historyIndex, setHistoryIndex] = useState(0)

  const getTextarea = (): HTMLTextAreaElement | null => {
    return document.querySelector("textarea")
  }

  const addToHistory = (newContent: string) => {
    const newHistory = history.slice(0, historyIndex + 1)
    newHistory.push(newContent)
    setHistory(newHistory)
    setHistoryIndex(newHistory.length - 1)
  }

  const insertMarkup = (before: string, after = "", placeholder = "") => {
    const textarea = getTextarea()
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selectedText = content.substring(start, end)
    const textToInsert = selectedText || placeholder

    const newContent = content.substring(0, start) + before + textToInsert + after + content.substring(end)

    addToHistory(newContent)
    setContent(newContent)

    // Restore cursor position
    setTimeout(() => {
      textarea.focus()
      const newCursorPos = start + before.length + textToInsert.length
      textarea.setSelectionRange(newCursorPos, newCursorPos)
    }, 0)
  }

  const insertAtCursor = (text: string) => {
    const textarea = getTextarea()
    if (!textarea) return

    const start = textarea.selectionStart
    const newContent = content.substring(0, start) + text + content.substring(start)

    addToHistory(newContent)
    setContent(newContent)

    setTimeout(() => {
      textarea.focus()
      textarea.setSelectionRange(start + text.length, start + text.length)
    }, 0)
  }

  const insertHeading = (level: number) => {
    const hashes = "#".repeat(level)
    insertAtCursor(`\n${hashes} Heading ${level}\n`)
  }

  const insertMathExpression = () => {
    insertMarkup("$", "$", "x^2 + y^2 = z^2")
  }

  const insertCodeBlock = () => {
    insertAtCursor("\n```javascript\n// Your code here\nconsole.log('Hello, World!');\n```\n")
  }

  const undo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1
      setHistoryIndex(newIndex)
      setContent(history[newIndex])
    }
  }

  const redo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1
      setHistoryIndex(newIndex)
      setContent(history[newIndex])
    }
  }

  const exportAsText = () => {
    const blob = new Blob([content], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "document.txt"
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex items-center gap-1 px-4 py-2 border-b border-border bg-card">
      {/* History Controls */}
      <div className="flex items-center gap-1 mr-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={undo}
          disabled={historyIndex <= 0}
          className="flex items-center gap-1"
          title="Undo"
        >
          <Undo className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={redo}
          disabled={historyIndex >= history.length - 1}
          className="flex items-center gap-1"
          title="Redo"
        >
          <Redo className="w-4 h-4" />
        </Button>
      </div>

      <Separator orientation="vertical" className="h-6 mx-2" />

      {/* Text Formatting */}
      <div className="flex items-center gap-1 mr-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => insertMarkup("\\textbf{", "}", "bold text")}
          className="flex items-center gap-1"
          title="Bold (\\textbf{})"
        >
          <Bold className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => insertMarkup("\\emph{", "}", "italic text")}
          className="flex items-center gap-1"
          title="Italic (\\emph{})"
        >
          <Italic className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => insertMarkup("\\underline{", "}", "underlined text")}
          className="flex items-center gap-1"
          title="Underline (\\underline{})"
        >
          <Underline className="w-4 h-4" />
        </Button>
      </div>

      <Separator orientation="vertical" className="h-6 mx-2" />

      {/* Headings */}
      <div className="flex items-center gap-1 mr-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => insertHeading(1)}
          className="flex items-center gap-1"
          title="Heading 1"
        >
          <Hash className="w-4 h-4" />
          <span className="text-xs">1</span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => insertHeading(2)}
          className="flex items-center gap-1"
          title="Heading 2"
        >
          <Hash className="w-4 h-4" />
          <span className="text-xs">2</span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => insertHeading(3)}
          className="flex items-center gap-1"
          title="Heading 3"
        >
          <Hash className="w-4 h-4" />
          <span className="text-xs">3</span>
        </Button>
      </div>

      <Separator orientation="vertical" className="h-6 mx-2" />

      {/* Lists and Code */}
      <div className="flex items-center gap-1 mr-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => insertAtCursor("\n- List item\n")}
          className="flex items-center gap-1"
          title="Bullet List"
        >
          <List className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => insertAtCursor("\n1. Numbered item\n")}
          className="flex items-center gap-1"
          title="Numbered List"
        >
          <ListOrdered className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => insertMarkup("`", "`", "code")}
          className="flex items-center gap-1"
          title="Inline Code"
        >
          <Code className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={insertCodeBlock}
          className="flex items-center gap-1"
          title="Code Block"
        >
          <Code2 className="w-4 h-4" />
        </Button>
      </div>

      <Separator orientation="vertical" className="h-6 mx-2" />

      {/* Math */}
      <div className="flex items-center gap-1 mr-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={insertMathExpression}
          className="flex items-center gap-1"
          title="Math Expression"
        >
          <Calculator className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => insertMarkup("$\\frac{", "}{denominator}$", "numerator")}
          className="flex items-center gap-1"
          title="Fraction"
        >
          <Type className="w-4 h-4" />
          <span className="text-xs">f</span>
        </Button>
      </div>

      <Separator orientation="vertical" className="h-6 mx-2" />

      {/* Export */}
      <div className="flex items-center gap-1 ml-auto">
        <Button
          variant="ghost"
          size="sm"
          onClick={exportAsText}
          className="flex items-center gap-1"
          title="Quick Export as Text"
        >
          <FileText className="w-4 h-4" />
          <span className="text-xs">TXT</span>
        </Button>

        <ExportDialog content={content} />
      </div>
    </div>
  )
}
