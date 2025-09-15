import { useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import LogEntry from "./LogEntry";
import type { LogEventData } from "./Terminal";

interface LogDisplayProps {
  logs: LogEventData[];
  autoScroll: boolean;
  isPaused: boolean;
}

export default function LogDisplay({ logs, autoScroll, isPaused }: LogDisplayProps) {
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (autoScroll && scrollAreaRef.current) {
      // Find the actual scrollable viewport within the ScrollArea
      const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]') as HTMLElement;
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  }, [logs, autoScroll]);

  return (
    <div className="flex-1 bg-card border border-card-border rounded-md overflow-hidden">
      <ScrollArea ref={scrollAreaRef} className="h-full" data-testid="log-display">
        <div className="p-2">
          {logs.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-muted-foreground text-sm font-mono">
              Ожидание записей логов...
            </div>
          ) : (
            <>
              {logs.map((log, index) => (
                <LogEntry key={`${log.at}-${index}`} log={log} index={index} />
              ))}
              {isPaused && (
                <div className="flex items-center justify-center py-2 text-terminal-warning text-sm font-mono border-t border-muted/20 mt-2">
                  ⏸ Вывод логов приостановлен - новые записи пропускаются
                </div>
              )}
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}