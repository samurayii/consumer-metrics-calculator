import { convertTime } from "../_tools/convert_time";
import { ILocalLogger } from "../local-logger";
import got, { OptionsOfTextResponseBody }  from "got";
import chalk from "chalk";
import { getErrorMessageHelper, getErrorStackHelper } from "../_helpers/error_helpers";
import { IMetric, IMetricsExtractor, IMetricsExtractorConfig, IVictoriaMetricsQueryResponse } from "./interfaces";

export * from "./interfaces";

export class MetricsExtractor implements IMetricsExtractor {

    constructor (
        private readonly _config: IMetricsExtractorConfig,
        private readonly _logger: ILocalLogger
    ) {

    }

    async request (query: string): Promise<IMetric[]> {

        return new Promise( async (resolve) => {

//fin_ops:product_amount:24h{}[360d]

console.log(query);



            const sendRequest = async (attempts_number: number): Promise<void> => {

                const url = `${this._config.protocol}://${this._config.host}:${this._config.port}${this._config.path}?query=${query}`;

                const request_config: OptionsOfTextResponseBody = {
                    method: "GET",
                    headers: {
                        "Content-Type": "text/plain",
                        ...this._config.headers
                    },
                    timeout: {
                        request: convertTime(this._config.timeout)*1000
                    }
                };

                try {                  

                    this._logger.debug(`Request to ${chalk.cyan(url)}`);

                    const response = await got(url, request_config);
                    const response_body: IVictoriaMetricsQueryResponse = JSON.parse(response.body);
                    const metrics: IMetric[] = [];

                    if (response_body.status === "error") {
                        this._logger.error(`Query ${chalk.red(query)} is FAIL.\nRequest response:\n${JSON.stringify(response_body, null, 2)}`);
                        return resolve(metrics);
                    }

                    if (response_body.data.resultType === "scalar") {
                        if (response_body.data.result[1] === "NaN") {
                            return resolve(metrics);
                        }
                        return resolve([{
                            metric: {},
                            points: [
                                response_body.data.result[0],
                                parseFloat(response_body.data.result[1])
                            ]
                        }]);
                    }

                    if (response_body.data.resultType === "vector") {

                        for (const record of response_body.data.result) {
                            if (record.value[1] === "NaN") {
                                continue;
                            }
                            metrics.push({
                                metric: record.metric,
                                points: [{
                                    value: parseFloat(record.value[1]),
                                    timestamp: record.value[0]
                                }]
                            });
                        }

                    }

                    if (response_body.data.resultType === "matrix") {

                        for (const record of response_body.data.result) {

                            const metric: IMetric = {
                                metric: record.metric,
                                points: []
                            };

                            for (const point of record.values) {
                                if (point[1] === "NaN") {
                                    continue;
                                }
                                metric.points.push({
                                    value: parseFloat(point[1]),
                                    timestamp: point[0]
                                });
                            }

                            if (metric.points.length > 0) {
                                metrics.push(metric);
                            }

                        }

                    }

                    resolve(metrics);

                } catch (error) {

                    if (attempts_number < this._config.repeat.count) {
                        this._logger.error(`Request to ${chalk.red(url)}, attempt#${attempts_number}. Error: ${chalk.red(getErrorMessageHelper(error))}`);
                        this._logger.trace(getErrorStackHelper(error));
                        setTimeout( () => {
                            const current_attempt = attempts_number + 1;
                            sendRequest(current_attempt);
                        }, convertTime(this._config.repeat.interval)*1000);
                        this._logger.warn(`Resend request after ${chalk.yellow(chalk.cyan(this._config.repeat.interval))}`);
                    } else {
                        this._logger.error(`Request to ${chalk.red(url)}, attempts is over. Error: ${chalk.red(getErrorMessageHelper(error))}`);
                        this._logger.trace(getErrorStackHelper(error));
                        resolve([]);
                    }
                }
                
            };

            sendRequest(1);

        });

    }

}