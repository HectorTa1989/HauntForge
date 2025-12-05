// Logger - Structured logging with severity levels
export enum LogLevel { DEBUG = 0, INFO = 1, WARN = 2, ERROR = 3 }

export interface LogEntry {
  timestamp: number;
  level: LogLevel;
  message: string;
  meta?: any;
}

export interface Logger {
  debug(message: string, meta?: any): void;
  info(message: string, meta?: any): void;
  warn(message: string, meta?: any): void;
  error(message: string, meta?: any): void;
}

export class ConsoleLogger implements Logger {
  constructor(private minLevel: LogLevel = LogLevel.INFO) {}

  private log(level: LogLevel, message: string, meta?: any): void {
    if (level < this.minLevel) return;
    const entry: LogEntry = { timestamp: Date.now(), level, message, ...(meta !== undefined && { meta }) };
    console.log(JSON.stringify({ ...entry, level: LogLevel[level] }));
  }

  debug(message: string, meta?: any): void { this.log(LogLevel.DEBUG, message, meta); }
  info(message: string, meta?: any): void { this.log(LogLevel.INFO, message, meta); }
  warn(message: string, meta?: any): void { this.log(LogLevel.WARN, message, meta); }
  error(message: string, meta?: any): void { this.log(LogLevel.ERROR, message, meta); }
}
