"use client"

import * as React from "react"
import { Bot, User, Clock, Search } from "lucide-react"

import { cn } from "@/lib/utils"
import type { TranscriptEntry } from "@/lib/types"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"

interface TranscriptPanelProps {
  transcript: TranscriptEntry[]
  className?: string
}

export function TranscriptPanel({ transcript, className }: TranscriptPanelProps) {
  const [searchQuery, setSearchQuery] = React.useState("")

  const filteredTranscript = React.useMemo(() => {
    if (!searchQuery.trim()) return transcript

    const query = searchQuery.toLowerCase()
    return transcript.filter((entry) =>
      entry.text.toLowerCase().includes(query)
    )
  }, [transcript, searchQuery])

  return (
    <Card className={cn("flex flex-col", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Visit Transcript</CardTitle>
          <Badge variant="secondary" className="font-mono text-xs">
            {transcript.length} messages
          </Badge>
        </div>
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input
            placeholder="Search transcript..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 h-9"
          />
        </div>
      </CardHeader>
      <CardContent className="flex-1 pt-0">
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-4">
            {filteredTranscript.map((entry, index) => (
              <TranscriptMessage key={entry.id} entry={entry} index={index} />
            ))}
            {filteredTranscript.length === 0 && (
              <p className="text-center text-sm text-muted-foreground py-8">
                No messages match your search.
              </p>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

function TranscriptMessage({
  entry,
  index,
}: {
  entry: TranscriptEntry
  index: number
}) {
  const isAgent = entry.speaker === "agent"

  return (
    <div
      className={cn(
        "flex gap-3",
        isAgent ? "items-start" : "items-start flex-row-reverse"
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-full",
          isAgent ? "bg-accent text-accent-foreground" : "bg-primary text-primary-foreground"
        )}
      >
        {isAgent ? <Bot className="size-4" /> : <User className="size-4" />}
      </div>

      {/* Message */}
      <div
        className={cn(
          "flex-1 space-y-1",
          isAgent ? "text-left" : "text-right"
        )}
      >
        <div
          className={cn(
            "flex items-center gap-2 text-xs text-muted-foreground",
            !isAgent && "justify-end"
          )}
        >
          <span className="font-medium">
            {isAgent ? `AI Agent${entry.agentType ? ` (${entry.agentType})` : ""}` : "You"}
          </span>
          <div className="flex items-center gap-1">
            <Clock className="size-3" />
            <span>{formatTimestamp(entry.timestamp)}</span>
          </div>
        </div>
        <div
          className={cn(
            "rounded-lg px-3 py-2 text-sm",
            isAgent
              ? "bg-muted/50 rounded-tl-none"
              : "bg-primary/10 rounded-tr-none"
          )}
        >
          {entry.text}
        </div>
      </div>
    </div>
  )
}

function formatTimestamp(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, "0")}`
}
