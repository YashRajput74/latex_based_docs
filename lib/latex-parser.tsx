// LaTeX-style markup parser for the word processor

export interface ParsedElement {
  type:
    | "text"
    | "bold"
    | "italic"
    | "underline"
    | "heading"
    | "list"
    | "code"
    | "codeblock"
    | "math"
    | "paragraph"
    | "linebreak"
  content: string
  level?: number
  language?: string
  children?: ParsedElement[]
}

export class LaTeXParser {
  private static instance: LaTeXParser

  static getInstance(): LaTeXParser {
    if (!LaTeXParser.instance) {
      LaTeXParser.instance = new LaTeXParser()
    }
    return LaTeXParser.instance
  }

  parse(text: string): ParsedElement[] {
    const lines = text.split("\n")
    const elements: ParsedElement[] = []
    let currentParagraph: string[] = []
    let inCodeBlock = false
    let codeBlockContent: string[] = []
    let codeBlockLanguage = ""

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]
      const trimmedLine = line.trim()

      // Handle code blocks
      if (trimmedLine.startsWith("```")) {
        if (inCodeBlock) {
          // End code block
          elements.push({
            type: "codeblock",
            content: codeBlockContent.join("\n"),
            language: codeBlockLanguage,
          })
          codeBlockContent = []
          codeBlockLanguage = ""
          inCodeBlock = false
        } else {
          // Start code block
          // Finish current paragraph first
          if (currentParagraph.length > 0) {
            elements.push({
              type: "paragraph",
              content: currentParagraph.join(" "),
              children: this.parseInlineElements(currentParagraph.join(" ")),
            })
            currentParagraph = []
          }

          codeBlockLanguage = trimmedLine.substring(3).trim()
          inCodeBlock = true
        }
        continue
      }

      if (inCodeBlock) {
        codeBlockContent.push(line)
        continue
      }

      if (trimmedLine === "") {
        // Empty line - end current paragraph
        if (currentParagraph.length > 0) {
          elements.push({
            type: "paragraph",
            content: currentParagraph.join(" "),
            children: this.parseInlineElements(currentParagraph.join(" ")),
          })
          currentParagraph = []
        }
        continue
      }

      // Check for headings
      if (trimmedLine.startsWith("#")) {
        // Finish current paragraph first
        if (currentParagraph.length > 0) {
          elements.push({
            type: "paragraph",
            content: currentParagraph.join(" "),
            children: this.parseInlineElements(currentParagraph.join(" ")),
          })
          currentParagraph = []
        }

        const level = trimmedLine.match(/^#+/)?.[0].length || 1
        const content = trimmedLine.replace(/^#+\s*/, "")
        elements.push({
          type: "heading",
          content,
          level: Math.min(level, 6),
          children: this.parseInlineElements(content),
        })
        continue
      }

      // Check for lists
      if (trimmedLine.match(/^(\d+\.|-|\*)\s+/)) {
        // Finish current paragraph first
        if (currentParagraph.length > 0) {
          elements.push({
            type: "paragraph",
            content: currentParagraph.join(" "),
            children: this.parseInlineElements(currentParagraph.join(" ")),
          })
          currentParagraph = []
        }

        const content = trimmedLine.replace(/^(\d+\.|-|\*)\s+/, "")
        elements.push({
          type: "list",
          content,
          children: this.parseInlineElements(content),
        })
        continue
      }

      // Regular text - add to current paragraph
      currentParagraph.push(trimmedLine)
    }

    // Handle remaining paragraph
    if (currentParagraph.length > 0) {
      elements.push({
        type: "paragraph",
        content: currentParagraph.join(" "),
        children: this.parseInlineElements(currentParagraph.join(" ")),
      })
    }

    return elements
  }

  private parseInlineElements(text: string): ParsedElement[] {
    const elements: ParsedElement[] = []
    let currentIndex = 0

    // Regex patterns for different markup types
    const patterns = [
      { type: "bold", regex: /\\textbf\{([^}]+)\}/g },
      { type: "italic", regex: /\\emph\{([^}]+)\}/g },
      { type: "underline", regex: /\\underline\{([^}]+)\}/g },
      { type: "code", regex: /`([^`]+)`/g },
      { type: "math", regex: /\$([^$]+)\$/g },
    ]

    // Find all matches and their positions
    const matches: Array<{
      type: string
      match: RegExpMatchArray
      start: number
      end: number
      content: string
    }> = []

    patterns.forEach((pattern) => {
      let match
      const regex = new RegExp(pattern.regex.source, "g")
      while ((match = regex.exec(text)) !== null) {
        matches.push({
          type: pattern.type,
          match,
          start: match.index!,
          end: match.index! + match[0].length,
          content: match[1],
        })
      }
    })

    // Sort matches by position
    matches.sort((a, b) => a.start - b.start)

    // Process text with matches
    matches.forEach((match) => {
      // Add text before this match
      if (currentIndex < match.start) {
        const textContent = text.substring(currentIndex, match.start)
        if (textContent) {
          elements.push({
            type: "text",
            content: textContent,
          })
        }
      }

      // Add the formatted element
      elements.push({
        type: match.type as any,
        content: match.content,
      })

      currentIndex = match.end
    })

    // Add remaining text
    if (currentIndex < text.length) {
      const textContent = text.substring(currentIndex)
      if (textContent) {
        elements.push({
          type: "text",
          content: textContent,
        })
      }
    }

    return elements.length > 0 ? elements : [{ type: "text", content: text }]
  }

  // Convert parsed elements to HTML
  toHTML(elements: ParsedElement[]): string {
    return elements.map((element) => this.elementToHTML(element)).join("")
  }

  private elementToHTML(element: ParsedElement): string {
    switch (element.type) {
      case "heading":
        const tag = `h${element.level || 1}`
        const classes = this.getHeadingClasses(element.level || 1)
        return `<${tag} class="${classes}">${this.childrenToHTML(element.children || [])}</${tag}>`

      case "paragraph":
        return `<p class="mb-4 leading-relaxed">${this.childrenToHTML(element.children || [])}</p>`

      case "list":
        return `<li class="ml-6 mb-1 list-disc">${this.childrenToHTML(element.children || [])}</li>`

      case "codeblock":
        const langLabel = element.language
          ? `<div class="bg-muted px-3 py-1 text-xs text-muted-foreground font-mono border-b border-border rounded-t">${element.language}</div>`
          : ""
        const roundedClass = element.language ? "rounded-b" : "rounded"
        return `<div class="my-4">${langLabel}<pre class="bg-muted p-4 overflow-x-auto text-sm font-mono ${roundedClass}"><code class="text-foreground">${this.escapeHtml(element.content)}</code></pre></div>`

      case "bold":
        return `<strong class="font-semibold">${element.content}</strong>`

      case "italic":
        return `<em class="italic">${element.content}</em>`

      case "underline":
        return `<u class="underline">${element.content}</u>`

      case "code":
        return `<code class="bg-muted px-1.5 py-0.5 rounded text-sm font-mono text-accent-foreground">${this.escapeHtml(element.content)}</code>`

      case "math":
        return `<span class="font-mono bg-accent px-1.5 py-0.5 rounded text-sm">${this.renderMath(element.content)}</span>`

      case "text":
        return this.escapeHtml(element.content)

      default:
        return this.escapeHtml(element.content)
    }
  }

  private childrenToHTML(children: ParsedElement[]): string {
    return children.map((child) => this.elementToHTML(child)).join("")
  }

  private getHeadingClasses(level: number): string {
    const baseClasses = "font-semibold text-balance mb-4"
    switch (level) {
      case 1:
        return `text-3xl ${baseClasses}`
      case 2:
        return `text-2xl ${baseClasses}`
      case 3:
        return `text-xl ${baseClasses}`
      case 4:
        return `text-lg ${baseClasses}`
      case 5:
        return `text-base ${baseClasses}`
      case 6:
        return `text-sm ${baseClasses}`
      default:
        return `text-3xl ${baseClasses}`
    }
  }

  private renderMath(expr: string): string {
    return (
      expr
        // Fractions
        .replace(
          /\\frac\{([^}]+)\}\{([^}]+)\}/g,
          '<span class="inline-flex flex-col text-center"><span class="border-b border-current pb-0.5">$1</span><span class="pt-0.5">$2</span></span>',
        )
        // Superscripts
        .replace(/([a-zA-Z0-9]+)\^(\{[^}]+\}|[a-zA-Z0-9])/g, '$1<sup class="text-xs">$2</sup>')
        // Subscripts
        .replace(/([a-zA-Z0-9]+)_(\{[^}]+\}|[a-zA-Z0-9])/g, '$1<sub class="text-xs">$2</sub>')
        // Remove curly braces from superscripts/subscripts
        .replace(/\{([^}]+)\}/g, "$1")
        // Greek letters
        .replace(/\\alpha/g, "α")
        .replace(/\\beta/g, "β")
        .replace(/\\gamma/g, "γ")
        .replace(/\\delta/g, "δ")
        .replace(/\\epsilon/g, "ε")
        .replace(/\\pi/g, "π")
        .replace(/\\sigma/g, "σ")
        .replace(/\\theta/g, "θ")
        .replace(/\\lambda/g, "λ")
        .replace(/\\mu/g, "μ")
        // Mathematical symbols
        .replace(/\\infty/g, "∞")
        .replace(/\\sum/g, "∑")
        .replace(/\\int/g, "∫")
        .replace(/\\sqrt/g, "√")
        .replace(/\\pm/g, "±")
        .replace(/\\times/g, "×")
        .replace(/\\div/g, "÷")
    )
  }

  private escapeHtml(text: string): string {
    const div = document.createElement("div")
    div.textContent = text
    return div.innerHTML
  }

  // Export functions
  toPlainText(elements: ParsedElement[]): string {
    return elements.map((element) => this.elementToPlainText(element)).join("\n\n")
  }

  private elementToPlainText(element: ParsedElement): string {
    switch (element.type) {
      case "heading":
        const hashes = "#".repeat(element.level || 1)
        return `${hashes} ${element.content}`

      case "paragraph":
        return element.content

      case "list":
        return `- ${element.content}`

      case "codeblock":
        const lang = element.language ? element.language : ""
        return `\`\`\`${lang}\n${element.content}\n\`\`\``

      case "bold":
        return `\\textbf{${element.content}}`

      case "italic":
        return `\\emph{${element.content}}`

      case "underline":
        return `\\underline{${element.content}}`

      case "code":
        return `\`${element.content}\``

      case "math":
        return `$${element.content}$`

      default:
        return element.content
    }
  }
}
