import { Button } from "@/components/ui/button";
import { Pause, Play, Trash2, ScrollText, StopCircle, RefreshCw } from "lucide-react";

interface LogControlsProps {
  isPaused: boolean;
  onTogglePause: () => void;
  onClearLogs: () => void;
  autoScroll: boolean;
  onToggleAutoScroll: () => void;
  isConnected?: boolean;
  onManualConnect?: () => void;
}

export default function LogControls({ 
  isPaused, 
  onTogglePause, 
  onClearLogs, 
  autoScroll, 
  onToggleAutoScroll,
  isConnected = true,
  onManualConnect
}: LogControlsProps) {
  return (
    <div className="flex items-center gap-2" data-testid="log-controls">
      <Button
        size="sm"
        variant="secondary"
        onClick={onTogglePause}
        className="font-mono text-xs"
        data-testid={`button-${isPaused ? 'resume' : 'pause'}`}
      >
        {isPaused ? (
          <>
            <Play className="h-3 w-3 mr-1" />
            ПРОДОЛЖИТЬ
          </>
        ) : (
          <>
            <Pause className="h-3 w-3 mr-1" />
            ПАУЗА
          </>
        )}
      </Button>

      <Button
        size="sm"
        variant="secondary"
        onClick={onClearLogs}
        className="font-mono text-xs"
        data-testid="button-clear"
      >
        <Trash2 className="h-3 w-3 mr-1" />
        ОЧИСТИТЬ
      </Button>

      <Button
        size="sm"
        variant={autoScroll ? "default" : "secondary"}
        onClick={onToggleAutoScroll}
        className="font-mono text-xs"
        data-testid="button-autoscroll"
      >
        {autoScroll ? (
          <>
            <ScrollText className="h-3 w-3 mr-1" />
            АВТО-ПРОКРУТКА
          </>
        ) : (
          <>
            <StopCircle className="h-3 w-3 mr-1" />
            РУЧНОЙ
          </>
        )}
      </Button>

      {onManualConnect && (
        <Button
          size="sm"
          variant={isConnected ? "secondary" : "destructive"}
          onClick={onManualConnect}
          className="font-mono text-xs"
          data-testid="button-reconnect"
          title={isConnected ? "Принудительное переподключение" : "Переподключение"}
        >
          <RefreshCw className="h-3 w-3 mr-1" />
          ПЕРЕПОДКЛЮЧИТЬ
        </Button>
      )}
    </div>
  );
}