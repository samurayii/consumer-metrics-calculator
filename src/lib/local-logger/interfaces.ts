


export interface ILocalLoggerConfig {
    enable: boolean
    name: string
    level: "fatal" | "error" | "warn" | "info" | "debug" | "trace"
    timestamp: "none" | "unix" | "iso"
    format: "json" | "text"
    labels: ILocalLoggerLabels
    separator: string
}
export interface ILocalLoggerLabels {
    [key: string]: string
}
export interface ILocalLogger {
    readonly name: string
    readonly enabled: boolean
    readonly configuration: ILocalLoggerConfig
    enable: () => void
    disable: () => void
    child: (name: string, labels?: ILocalLoggerLabels) => ILocalLogger
    fatal: (...messages: unknown[]) => void
    error: (...messages: unknown[]) => void
    warn: (...messages: unknown[]) => void
    info: (...messages: unknown[]) => void
    debug: (...messages: unknown[]) => void
    trace: (...messages: unknown[]) => void
}



