export interface ISenderConfig {
    timeout: string
    port: number
    protocol: "http" | "https"
    host: string
    path: string
    buffer: number
    headers: {
        [key: string]: string
    }
    repeat: {
        count: number
        interval: string
    }
}

export interface ISender {
    push: (record: string) => Promise<void>
    flush: () => Promise<void>
}