"use client"

import { useState } from "react"
import { Button } from "./ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog"
import { Input } from "./ui/input"
import { Label } from "./ui/label"
import { RadioGroup, RadioGroupItem } from "./ui/radio-group"
import { DocumentExporter } from "@/lib/export-utils"
import { Download, FileText, Code, Printer, BarChart3 } from "lucide-react"

interface ExportDialogProps {
  content: string
}

export function ExportDialog({ content }: ExportDialogProps) {
  const [exportFormat, setExportFormat] = useState("txt")
  const [filename, setFilename] = useState("document")
  const [isOpen, setIsOpen] = useState(false)
  const exporter = DocumentExporter.getInstance()

  const handleExport = () => {
    const fullFilename = `${filename}.${exportFormat}`

    switch (exportFormat) {
      case "txt":
        exporter.exportAsText(content, fullFilename)
        break
      case "html":
        exporter.exportAsHTML(content, fullFilename)
        break
      case "md":
        exporter.exportAsMarkdown(content, fullFilename)
        break
      case "pdf":
        exporter.exportAsPDF(content, `${filename}.pdf`)
        break
    }

    setIsOpen(false)
  }

  const stats = exporter.getDocumentStats(content)

  const formatOptions = [
    {
      value: "txt",
      label: "Plain Text",
      description: "LaTeX markup preserved",
      icon: FileText,
    },
    {
      value: "html",
      label: "HTML",
      description: "Styled web page",
      icon: Code,
    },
    {
      value: "md",
      label: "Markdown",
      description: "Markdown format",
      icon: FileText,
    },
    {
      value: "pdf",
      label: "PDF",
      description: "Print to PDF",
      icon: Printer,
    },
  ]

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="flex items-center gap-2">
          <Download className="w-4 h-4" />
          Export
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Export Document</DialogTitle>
          <DialogDescription>Choose your export format and filename.</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Document Statistics */}
          <div className="bg-muted p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-3">
              <BarChart3 className="w-4 h-4" />
              <h4 className="font-medium">Document Statistics</h4>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Words:</span>
                <span className="ml-2 font-medium">{stats.words.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Characters:</span>
                <span className="ml-2 font-medium">{stats.characters.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Paragraphs:</span>
                <span className="ml-2 font-medium">{stats.paragraphs}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Lines:</span>
                <span className="ml-2 font-medium">{stats.lines}</span>
              </div>
            </div>
          </div>

          {/* Export Format Selection */}
          <div className="space-y-3">
            <Label>Export Format</Label>
            <RadioGroup value={exportFormat} onValueChange={setExportFormat}>
              {formatOptions.map((option) => (
                <div key={option.value} className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-muted/50">
                  <RadioGroupItem value={option.value} id={option.value} />
                  <div className="flex items-center gap-3 flex-1">
                    <option.icon className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <Label htmlFor={option.value} className="font-medium cursor-pointer">
                        {option.label}
                      </Label>
                      <p className="text-sm text-muted-foreground">{option.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </RadioGroup>
          </div>

          {/* Filename Input */}
          <div className="space-y-2">
            <Label htmlFor="filename">Filename</Label>
            <div className="flex items-center gap-2">
              <Input
                id="filename"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                placeholder="document"
                className="flex-1"
              />
              <span className="text-sm text-muted-foreground">.{exportFormat}</span>
            </div>
          </div>

          {/* Export Button */}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleExport} disabled={!filename.trim()}>
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
