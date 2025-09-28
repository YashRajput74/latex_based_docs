"use client"

import { useEffect, useRef } from "react"

interface MathRendererProps {
  expression: string
  inline?: boolean
}

export function MathRenderer({ expression, inline = false }: MathRendererProps) {
  const containerRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (containerRef.current) {
      // Simple math rendering - could be enhanced with KaTeX or MathJax
      const rendered = renderMathExpression(expression)
      containerRef.current.innerHTML = rendered
    }
  }, [expression])

  const renderMathExpression = (expr: string): string => {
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

  return (
    <span
      ref={containerRef}
      className={`font-mono ${inline ? "bg-accent px-1.5 py-0.5 rounded text-sm" : "block bg-accent p-3 rounded my-2 text-center"}`}
    />
  )
}
