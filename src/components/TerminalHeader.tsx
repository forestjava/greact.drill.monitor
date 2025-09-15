import ConnectionStatus from "./ConnectionStatus";
import LogControls from "./LogControls";

interface TerminalHeaderProps {
  isConnected: boolean;
  isPaused: boolean;
  onTogglePause: () => void;
  onClearLogs: () => void;
  autoScroll: boolean;
  onToggleAutoScroll: () => void;
  onManualConnect?: () => void;
}

export default function TerminalHeader({
  isConnected,
  isPaused,
  onTogglePause,
  onClearLogs,
  autoScroll,
  onToggleAutoScroll,
  onManualConnect,
}: TerminalHeaderProps) {
  return (
    <div className="flex items-center justify-between p-4 bg-card border-b border-card-border gap-4">
      <div className="flex items-center gap-4">
        <h1 className="text-lg font-bold font-mono text-foreground" data-testid="app-title">
          GReact.Drill BUS Монитор
        </h1>
        <ConnectionStatus isConnected={isConnected} />
      </div>
      
      <LogControls
        isPaused={isPaused}
        onTogglePause={onTogglePause}
        onClearLogs={onClearLogs}
        autoScroll={autoScroll}
        onToggleAutoScroll={onToggleAutoScroll}
        isConnected={isConnected}
        onManualConnect={onManualConnect}
      />
    </div>
  );
}