import { LaTeXParser } from "./latex-parser"

export class DocumentExporter {
  private static instance: DocumentExporter
  private parser: LaTeXParser

  constructor() {
    this.parser = LaTeXParser.getInstance()
  }

  static getInstance(): DocumentExporter {
    if (!DocumentExporter.instance) {
      DocumentExporter.instance = new DocumentExporter()
    }
    return DocumentExporter.instance
  }

  // Export as plain text with LaTeX markup preserved
  exportAsText(content: string, filename = "document.txt"): void {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" })
    this.downloadBlob(blob, filename)
  }

  // Export as HTML with styling
  exportAsHTML(content: string, filename = "document.html"): void {
    const elements = this.parser.parse(content)
    const htmlContent = this.parser.toHTML(elements)

    const fullHTML = this.generateFullHTML(htmlContent, "LaTeX Document")
    const blob = new Blob([fullHTML], { type: "text/html;charset=utf-8" })
    this.downloadBlob(blob, filename)
  }

  // Export as Markdown
  exportAsMarkdown(content: string, filename = "document.md"): void {
    const markdownContent = this.convertToMarkdown(content)
    const blob = new Blob([markdownContent], { type: "text/markdown;charset=utf-8" })
    this.downloadBlob(blob, filename)
  }

  // Export as PDF (using HTML to PDF conversion)
  exportAsPDF(content: string, filename = "document.pdf"): void {
    const elements = this.parser.parse(content)
    const htmlContent = this.parser.toHTML(elements)
    const fullHTML = this.generateFullHTML(htmlContent, "LaTeX Document", true)

    // Create a new window for printing
    const printWindow = window.open("", "_blank")
    if (printWindow) {
      printWindow.document.write(fullHTML)
      printWindow.document.close()

      // Wait for content to load, then print
      printWindow.onload = () => {
        setTimeout(() => {
          printWindow.print()
          printWindow.close()
        }, 500)
      }
    }
  }

  private generateFullHTML(content: string, title: string, forPrint = false): string {
    const printStyles = forPrint
      ? `
        @media print {
          body { margin: 0; padding: 20px; }
          .no-print { display: none !important; }
        }
        @page { margin: 1in; }
      `
      : ""

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            background: white;
        }
        
        h1, h2, h3, h4, h5, h6 {
            font-weight: 600;
            margin-top: 2rem;
            margin-bottom: 1rem;
            line-height: 1.25;
        }
        
        h1 { font-size: 2rem; }
        h2 { font-size: 1.5rem; }
        h3 { font-size: 1.25rem; }
        h4 { font-size: 1.125rem; }
        h5 { font-size: 1rem; }
        h6 { font-size: 0.875rem; }
        
        p {
            margin-bottom: 1rem;
            line-height: 1.7;
        }
        
        ul, ol {
            margin-bottom: 1rem;
            padding-left: 2rem;
        }
        
        li {
            margin-bottom: 0.25rem;
        }
        
        code {
            background: #f5f5f5;
            padding: 0.125rem 0.375rem;
            border-radius: 0.25rem;
            font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
            font-size: 0.875rem;
        }
        
        pre {
            background: #f8f8f8;
            padding: 1rem;
            border-radius: 0.5rem;
            overflow-x: auto;
            margin: 1rem 0;
            border: 1px solid #e5e5e5;
        }
        
        pre code {
            background: none;
            padding: 0;
        }
        
        strong {
            font-weight: 600;
        }
        
        em {
            font-style: italic;
        }
        
        u {
            text-decoration: underline;
        }
        
        .math {
            font-family: 'Times New Roman', serif;
            background: #f0f8ff;
            padding: 0.125rem 0.375rem;
            border-radius: 0.25rem;
        }
        
        sup {
            font-size: 0.75rem;
            vertical-align: super;
        }
        
        sub {
            font-size: 0.75rem;
            vertical-align: sub;
        }
        
        .fraction {
            display: inline-flex;
            flex-direction: column;
            text-align: center;
            vertical-align: middle;
        }
        
        .fraction > span:first-child {
            border-bottom: 1px solid currentColor;
            padding-bottom: 0.125rem;
        }
        
        .fraction > span:last-child {
            padding-top: 0.125rem;
        }
        
        ${printStyles}
    </style>
</head>
<body>
    ${content}
</body>
</html>`
  }

  private convertToMarkdown(content: string): string {
    return (
      content
        // Convert LaTeX bold to Markdown
        .replace(/\\textbf\{([^}]+)\}/g, "**$1**")
        // Convert LaTeX italic to Markdown
        .replace(/\\emph\{([^}]+)\}/g, "*$1*")
        // Convert LaTeX underline to HTML (Markdown doesn't have native underline)
        .replace(/\\underline\{([^}]+)\}/g, "<u>$1</u>")
        // Math expressions stay the same (many Markdown processors support LaTeX math)
        .replace(/\$([^$]+)\$/g, "$$$1$$")
    )
    // Code blocks are already in Markdown format
    // Lists and headings are already in Markdown format
  }

  private downloadBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  // Get document statistics
  getDocumentStats(content: string): {
    characters: number
    charactersNoSpaces: number
    words: number
    paragraphs: number
    lines: number
  } {
    const lines = content.split("\n").length
    const paragraphs = content.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length
    const words = content
      .trim()
      .split(/\s+/)
      .filter((w) => w.length > 0).length
    const characters = content.length
    const charactersNoSpaces = content.replace(/\s/g, "").length

    return {
      characters,
      charactersNoSpaces,
      words,
      paragraphs,
      lines,
    }
  }
}
