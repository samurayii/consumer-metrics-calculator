import { ILocalLoggerConfig } from "./local-logger";
import { IMetricsExtractorConfig } from "./metrics-extractor";
import { ISenderConfig } from "./sender";

export interface IJobConfig {
    job: {
        enable: boolean
        name: string
        last_month_count: number
        tags: {
            [key: string]: string
        }
    }
    logger: ILocalLoggerConfig
    sender: ISenderConfig
    extractor: IMetricsExtractorConfig
}