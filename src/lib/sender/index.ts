import { convertTime } from "../_tools/convert_time";
import { ILocalLogger } from "../local-logger";
import { ISender, ISenderConfig } from "./interfaces";
import got, { OptionsOfTextResponseBody }  from "got";
import chalk from "chalk";
import { getErrorMessageHelper, getErrorStackHelper } from "../_helpers/error_helpers";

export * from "./interfaces";

export class Sender implements ISender {

    private _buffer: string[];

    constructor (
        private readonly _config: ISenderConfig,
        private readonly _logger: ILocalLogger
    ) {
        this._buffer = [];
    }

    async push (record: string): Promise<void> {
        this._buffer.push(record);
        if (this._buffer.length >= this._config.buffer) {
            return this.flush();
        }
    }

    flush (): Promise<void> {

        return new Promise( async (resolve) => {

            if (this._buffer.length === 0) {
                resolve();
                return;
            }

            const body = this._buffer.join("\n");
            this._buffer = [];

            const sendRequest = async (attempts_number: number): Promise<void> => {

                const url = `${this._config.protocol}://${this._config.host}:${this._config.port}${this._config.path}`;

                const request_config: OptionsOfTextResponseBody = {
                    method: "POST",
                    headers: {
                        "Content-Type": "text/plain",
                        ...this._config.headers
                    },
                    timeout: {
                        request: convertTime(this._config.timeout)*1000
                    },
                    body: body
                };

                try {                  

                    this._logger.debug(`Request to ${chalk.cyan(url)}`);

                    await got(url, request_config);

                    resolve();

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
                        resolve();
                    }
                }
                
            };

            sendRequest(1);

        });
    }

}