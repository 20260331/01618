// 日志分级工具

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  NONE = 4
}

// 根据环境设置默认日志级别
const defaultLevel = import.meta.env.PROD ? LogLevel.WARN : LogLevel.DEBUG

class Logger {
  private level: LogLevel = defaultLevel
  private prefix: string

  constructor(prefix = 'App') {
    this.prefix = prefix
  }

  setLevel(level: LogLevel) {
    this.level = level
  }

  private formatMessage(level: string, message: string): string {
    const timestamp = new Date().toISOString()
    return `[${timestamp}] [${level}] [${this.prefix}] ${message}`
  }

  debug(message: string, ...args: unknown[]) {
    if (this.level <= LogLevel.DEBUG) {
      console.debug(this.formatMessage('DEBUG', message), ...args)
    }
  }

  info(message: string, ...args: unknown[]) {
    if (this.level <= LogLevel.INFO) {
      console.info(this.formatMessage('INFO', message), ...args)
    }
  }

  warn(message: string, ...args: unknown[]) {
    if (this.level <= LogLevel.WARN) {
      console.warn(this.formatMessage('WARN', message), ...args)
    }
  }

  error(message: string, ...args: unknown[]) {
    if (this.level <= LogLevel.ERROR) {
      console.error(this.formatMessage('ERROR', message), ...args)
    }
  }

  // 创建子 logger
  child(prefix: string): Logger {
    const childLogger = new Logger(`${this.prefix}:${prefix}`)
    childLogger.setLevel(this.level)
    return childLogger
  }
}

// 导出默认 logger 实例
export const logger = new Logger('App')

// 导出工厂函数
export const createLogger = (prefix: string) => new Logger(prefix)
