// Production logging utility

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  context?: Record<string, any>;
  error?: Error;
}

class Logger {
  private logs: LogEntry[] = [];
  private maxLogs = 100; // Keep last 100 logs in memory
  
  private log(level: LogLevel, message: string, context?: Record<string, any>, error?: Error): void {
    const entry: LogEntry = {
      level,
      message,
      timestamp: new Date().toISOString(),
      context,
      error,
    };
    
    // Add to in-memory log
    this.logs.push(entry);
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }
    
    // Console output (in production, you might want to send to external service)
    const logMethod = level === 'error' ? console.error : 
                     level === 'warn' ? console.warn :
                     level === 'debug' ? console.debug : console.log;
    
    const logMessage = `[${entry.timestamp}] [${level.toUpperCase()}] ${message}`;
    
    if (error) {
      logMethod(logMessage, context, error);
    } else if (context) {
      logMethod(logMessage, context);
    } else {
      logMethod(logMessage);
    }
  }
  
  debug(message: string, context?: Record<string, any>): void {
    if (process.env.NODE_ENV === 'development') {
      this.log('debug', message, context);
    }
  }
  
  info(message: string, context?: Record<string, any>): void {
    this.log('info', message, context);
  }
  
  warn(message: string, context?: Record<string, any>): void {
    this.log('warn', message, context);
  }
  
  error(message: string, error?: Error, context?: Record<string, any>): void {
    this.log('error', message, context, error);
  }
  
  getLogs(level?: LogLevel, limit?: number): LogEntry[] {
    let filtered = this.logs;
    
    if (level) {
      filtered = filtered.filter(log => log.level === level);
    }
    
    if (limit) {
      filtered = filtered.slice(-limit);
    }
    
    return filtered;
  }
  
  clear(): void {
    this.logs = [];
  }
}

export const logger = new Logger();


