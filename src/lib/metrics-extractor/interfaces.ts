export interface IMetricsExtractorConfig {
    timeout: string
    port: number
    protocol: "http" | "https"
    host: string
    path: string
    headers: {
        [key: string]: string
    }
    repeat: {
        count: number
        interval: string
    }
}

export interface IVictoriaMetricsQueryResponse {
    status: "success" | "error";
    data: {
        resultType: "vector" | "matrix" | "scalar";
/*
        result: {
            metric: {
                resource_id: string;
                [label: string]: string;
            };
            value: [number, string];
            values: [number, string][];
        }[] | [number, string];
*/
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        result: any[]
    };
    stats: {
        seriesFetched: string;
        executionTimeMsec: number;
    };
}

export interface IMetric {
    metric: {
        [key: string]: string
    }
    points: {
        value: number
        timestamp: number
    }[]
}

export interface IMetricsExtractor {
    request: (query: string) => Promise<IMetric[]>
}