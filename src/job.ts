import { IJobConfig } from "./lib/interfaces";
import { ILocalLogger } from "./lib/local-logger";
import { MetricsExtractor } from "./lib/metrics-extractor";
import { Sender } from "./lib/sender";

export async function jobStartup(
    config: IJobConfig,
    logger: ILocalLogger
) {

    const sender = new Sender(config.sender, logger.child("sender"));
    const extractor = new MetricsExtractor(config.extractor, logger.child("extractor"));



    

    


}