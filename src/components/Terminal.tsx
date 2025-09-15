import { useState, useEffect, useRef, useCallback } from "react";
import TerminalHeader from "./TerminalHeader";
import LogDisplay from "./LogDisplay";

export interface LogEventData {
  at: string;
  status: 'success' | 'error';
  request: {
    url: string;
    headers: Record<string, string>;
    body?: Record<string, string>;
  };
  data?: any; // возвращаемый в случае 'success' объект
  error?: any; // возвращаемый в случае 'error' объект
}

const SSE_URL = 'https://drill.greact.ru/api/log';
const MAX_LOGS = 1000; // Limit logs to prevent memory issues

export default function Terminal() {
  const [logs, setLogs] = useState<LogEventData[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [autoScroll, setAutoScroll] = useState(true);
  
  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isPausedRef = useRef(false);

  // Keep ref in sync with state
  isPausedRef.current = isPaused;

  const addLog = useCallback((logData: LogEventData) => {
    // Use ref to avoid stale closure - simply skip adding logs when paused
    if (!isPausedRef.current) {
      setLogs(prev => {
        const newLogs = [...prev, logData];
        // Keep only the last MAX_LOGS entries for performance
        return newLogs.length > MAX_LOGS ? newLogs.slice(-MAX_LOGS) : newLogs;
      });
    }
    // When paused, logs are completely ignored/skipped
  }, []); // No dependencies to avoid callback recreation

  const connectToSSE = useCallback(() => {
    // Close existing connection if any
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }

    // Clear any pending reconnection to prevent multiple timers
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    try {
      console.log(`Attempting SSE connection to ${SSE_URL}...`);
      const eventSource = new EventSource(SSE_URL);
      eventSourceRef.current = eventSource;

      eventSource.onopen = () => {
        console.log('SSE connection established');
        setIsConnected(true);
        
      };

      eventSource.onmessage = (event) => {
        try {
          const logData: LogEventData = JSON.parse(event.data);
          addLog(logData);
        } catch (error) {
          console.error('Failed to parse SSE message:', error, 'Raw data:', event.data);
        }
      };

      eventSource.onerror = (error) => {
        console.log('SSE connection error:', error);
        setIsConnected(false);
        

      };

    } catch (error) {
      console.error('Failed to create SSE connection:', error);
      setIsConnected(false);
      
    }
  }, [addLog]);

  // Event handlers - declared before useEffect hooks
  const handleTogglePause = useCallback(() => {
    setIsPaused(!isPaused);
    console.log(`Logs ${!isPaused ? 'paused' : 'resumed'}`);
  }, [isPaused]);

  const handleClearLogs = useCallback(() => {
    setLogs([]);
    console.log('Logs cleared');
  }, []);

  const handleToggleAutoScroll = useCallback(() => {
    setAutoScroll(!autoScroll);
    console.log(`Auto-scroll ${!autoScroll ? 'enabled' : 'disabled'}`);
  }, [autoScroll]);

  // Manual connection trigger function
  const handleManualConnect = useCallback(() => {
    console.log('Manual reconnection triggered');
    connectToSSE();
  }, [connectToSSE]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      // Space bar to toggle pause/resume
      if (event.code === 'Space' && !event.ctrlKey && !event.altKey && !event.metaKey) {
        // Only trigger if not focused on an input or button
        if (document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'BUTTON') {
          event.preventDefault();
          handleTogglePause();
        }
      }
      // R key for manual reconnect
      if (event.code === 'KeyR' && !event.ctrlKey && !event.altKey && !event.metaKey) {
        if (document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'BUTTON') {
          event.preventDefault();
          handleManualConnect();
        }
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, [handleTogglePause, handleManualConnect]);

  // Initialize SSE connection on mount
  useEffect(() => {
    connectToSSE();

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
    };
  }, []); // Only run once on mount

  return (
    <div className="min-h-screen bg-background flex justify-center items-start p-4" data-testid="terminal">
      <div className="flex flex-col h-screen w-fit min-w-96 max-w-full">
        <TerminalHeader
          isConnected={isConnected}
          isPaused={isPaused}
          onTogglePause={handleTogglePause}
          onClearLogs={handleClearLogs}
          autoScroll={autoScroll}
          onToggleAutoScroll={handleToggleAutoScroll}
          onManualConnect={handleManualConnect}
        />
        <LogDisplay logs={logs} autoScroll={autoScroll} isPaused={isPaused} />
      </div>
    </div>
  );
}