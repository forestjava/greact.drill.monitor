import { Badge } from "@/components/ui/badge";
import { Circle } from "lucide-react";

interface ConnectionStatusProps {
  isConnected: boolean;
  activeConnections?: number;
}

export default function ConnectionStatus({ isConnected, activeConnections }: ConnectionStatusProps) {
  return (
    <div className="flex items-center gap-4" data-testid="connection-status">
      <div className="flex items-center gap-2">
        <Circle 
          className={`h-3 w-3 ${isConnected ? 'fill-terminal-success text-terminal-success' : 'fill-terminal-error text-terminal-error'} ${isConnected ? 'animate-pulse' : ''}`}
          data-testid={`status-indicator-${isConnected ? 'connected' : 'disconnected'}`}
        />
        <span className="text-sm font-mono text-foreground">
          {isConnected ? 'ПОДКЛЮЧЕНО' : 'ОТКЛЮЧЕНО'}
        </span>
      </div>
      
      {activeConnections !== undefined && (
        <Badge variant="secondary" className="font-mono text-xs" data-testid="connections-counter">
          {activeConnections} активных
        </Badge>
      )}
    </div>
  );
}