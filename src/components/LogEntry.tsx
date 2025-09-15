import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ExternalLink, Circle } from "lucide-react";
import type { LogEventData } from "./Terminal";

interface LogEntryProps {
  log: LogEventData;
  index: number;
}

// Utility functions for extracting data from logs
function extractEdge(url: string): string {
  try {
    const urlObj = new URL(url);
    return urlObj.searchParams.get('edge') || 'unknown';
  } catch {
    return 'unknown';
  }
}

function extractIpAddress(headers: Record<string, string>): string {
  // Try common IP header names
  const ipHeaders = [
    'x-forwarded-for',
    'x-real-ip',
    'x-client-ip',
    'cf-connecting-ip',
    'x-forwarded',
    'forwarded-for',
    'forwarded'
  ];
  
  for (const header of ipHeaders) {
    const value = headers[header.toLowerCase()];
    if (value) {
      // Handle comma-separated IPs (take the first one)
      const ip = value.split(',')[0].trim();
      if (ip && ip !== 'unknown') {
        return ip;
      }
    }
  }
  
  return 'unknown';
}

function extractValuesCount(body: any): number {
  if (!body) return 0;
  
  try {
    // If body is an object, count its properties
    if (typeof body === 'object' && body !== null) {
      // Special case for arrays
      if (Array.isArray(body)) {
        return body.length;
      }
      
      // Count object properties
      return Object.keys(body).length;
    }
    
    // If body is a string, try to parse as JSON
    if (typeof body === 'string') {
      const parsed = JSON.parse(body);
      if (Array.isArray(parsed)) {
        return parsed.length;
      }
      if (typeof parsed === 'object' && parsed !== null) {
        return Object.keys(parsed).length;
      }
    }
    
    return 0;
  } catch {
    return 0;
  }
}

export default function LogEntry({ log, index }: LogEntryProps) {
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const edge = extractEdge(log.request.url);
  const ipAddress = extractIpAddress(log.request.headers);
  const valuesCount = extractValuesCount(log.request.body);
  const timestamp = new Date(log.at).toLocaleTimeString();

  // Extract timestamp from body if available
  const bodyTimestamp = log.request.body != undefined ? log.request.body.timestamp : '--';
  // ? new Date(log.request.body.timestamp).toLocaleTimeString()
  // : '--';

  const formatJsonForDisplay = (obj: any): string => {
    return JSON.stringify(obj, null, 2);
  };

  return (
    <div
      className="flex items-center gap-4 py-1 px-3 font-mono text-sm hover-elevate border-l-2 border-l-transparent hover:border-l-primary/30"
      data-testid={`log-entry-${index}`}
    >
      {/* Status indicator */}
      <div className="flex items-center gap-2 w-16 flex-shrink-0">
        <Circle
          className={`h-2 w-2 flex-shrink-0 ${
            log.status === "success"
              ? "fill-terminal-success text-terminal-success"
              : "fill-terminal-error text-terminal-error"
          }`}
          data-testid={`status-dot-${log.status}`}
        />
        <span
          className={`text-xs ${
            log.status === "success"
              ? "text-terminal-success"
              : "text-terminal-error"
          }`}
        >
          {log.status.toUpperCase()}
        </span>
      </div>

      {/* Timestamp from log */}
      <span
        className="text-muted-foreground text-xs w-20 flex-shrink-0"
        data-testid="log-timestamp"
      >
        {timestamp}
      </span>

      {/* Edge */}
      <span
        className="text-primary font-medium w-24 flex-shrink-0"
        data-testid="log-edge"
      >
        [{edge}]
      </span>

      {/* IP Address */}
      <span
        className="text-muted-foreground w-32 flex-shrink-0"
        data-testid="log-ip"
      >
        {ipAddress}
      </span>

      {/* Body timestamp */}
      <span
        className="text-muted-foreground text-xs w-24 flex-shrink-0"
        data-testid="log-body-timestamp"
      >
        {bodyTimestamp}
      </span>

      {/* Values count */}
      <span
        className="text-terminal-info w-16 flex-shrink-0"
        data-testid="log-values-count"
      >
        {valuesCount}
      </span>

      {/* Details button */}
      <div className="flex-1 flex justify-start">
        {(log.error || log.data ) && (
          <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
            <DialogTrigger asChild>
              <Button
                size="sm"
                variant="ghost"
                className="h-6 px-2 text-xs font-mono"
                data-testid="button-details"
              >
                <ExternalLink className="h-3 w-3 mr-1" />
                Детали
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[80vh] bg-card">
              <DialogHeader>
                <DialogTitle className="font-mono text-lg">
                  Детали лога - {log.status.toUpperCase()} в {timestamp}
                </DialogTitle>
              </DialogHeader>
              <ScrollArea className="h-[60vh] w-full">
                <div className="space-y-4">
                  {/* Complete log object */}
                  <div>
                    <h3 className="font-mono text-sm font-semibold mb-2 text-foreground">Полный объект лога:</h3>
                    <pre className="bg-muted p-4 rounded-md text-xs font-mono overflow-x-auto text-foreground whitespace-pre-wrap">
                      {formatJsonForDisplay(log)}
                    </pre>
                  </div>
                  
                  {/* Request details */}
                  <div>
                    <h3 className="font-mono text-sm font-semibold mb-2 text-foreground">Детали запроса:</h3>
                    <pre className="bg-muted p-4 rounded-md text-xs font-mono overflow-x-auto text-foreground whitespace-pre-wrap">
                      {formatJsonForDisplay(log.request)}
                    </pre>
                  </div>
                  
                  {/* Response data or error */}
                  {log.data && (
                    <div>
                      <h3 className="font-mono text-sm font-semibold mb-2 text-terminal-success">Данные ответа:</h3>
                      <pre className="bg-muted p-4 rounded-md text-xs font-mono overflow-x-auto text-foreground whitespace-pre-wrap">
                        {formatJsonForDisplay(log.data)}
                      </pre>
                    </div>
                  )}
                  
                  {log.error && (
                    <div>
                      <h3 className="font-mono text-sm font-semibold mb-2 text-terminal-error">Детали ошибки:</h3>
                      <pre className="bg-muted p-4 rounded-md text-xs font-mono overflow-x-auto text-foreground whitespace-pre-wrap">
                        {formatJsonForDisplay(log.error)}
                      </pre>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}
