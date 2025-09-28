"use client"

interface CodeBlockProps {
  code: string
  language?: string
  inline?: boolean
}

export function CodeBlock({ code, language, inline = false }: CodeBlockProps) {
  if (inline) {
    return <code className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono text-accent-foreground">{code}</code>
  }

  return (
    <div className="my-4">
      {language && (
        <div className="bg-muted px-3 py-1 text-xs text-muted-foreground font-mono border-b border-border rounded-t">
          {language}
        </div>
      )}
      <pre className={`bg-muted p-4 overflow-x-auto text-sm font-mono ${language ? "rounded-b" : "rounded"}`}>
        <code className="text-foreground">{code}</code>
      </pre>
    </div>
  )
}
