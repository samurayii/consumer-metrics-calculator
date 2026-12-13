import { ILocalLogger, ILocalLoggerConfig, ILocalLoggerLabels } from "./interfaces";
import chalk from "chalk";

export * from "./interfaces";

type TOutputType = "error" | "log"
interface IJsonMessage {
    [key: string]: string
}

export class LocalLogger implements ILocalLogger {

    private _log_level_color: { 
        [key: string]: string
    };
    private readonly _fn_timestamp_text: () => string;
    private readonly _fn_timestamp_json: (message: IJsonMessage) => IJsonMessage;
    private _log_levels_fn: { 
        [key: string]: (output_type: TOutputType, message_type: ILocalLoggerConfig["level"], ...messages: unknown[]) => void
    };
    private _log_levels_fn_enabled: { 
        [key: string]: (output_type: TOutputType, message_type: ILocalLoggerConfig["level"], ...messages: unknown[]) => void
    };
    private _log_levels_fn_disabled: { 
        [key: string]: (output_type: TOutputType, message_type: ILocalLoggerConfig["level"], ...messages: unknown[]) => void
    };
    private readonly _name: string;

    constructor (
        private readonly _config: ILocalLoggerConfig
    ) {
        if (this._config.format === "json") {
            chalk.level = 0;
        } else {
            chalk.level = 3;
        }
        
        const log_levels: { 
            [key: string]: number
        } = {
            fatal: 0,
            error: 1,
            warn: 2,
            info: 3,
            debug: 4,
            trace: 5,
        };

        this._log_levels_fn_enabled = {
            fatal: this._printNone,
            error: this._printNone,
            warn: this._printNone,
            info: this._printNone,
            debug: this._printNone,
            trace: this._printNone
        };

        this._log_levels_fn_disabled = {
            fatal: this._printNone,
            error: this._printNone,
            warn: this._printNone,
            info: this._printNone,
            debug: this._printNone,
            trace: this._printNone
        };

        this._log_level_color = {
            fatal: chalk.bgRedBright(" FATAL "),
            error: chalk.red("ERROR"),
            warn: chalk.yellow("WARNING"),
            info: chalk.green("INFO"),
            debug: chalk.cyan("DEBUG"),
            trace: "TRACE",
        };

        let fn_print: (output_type: TOutputType, message_type: ILocalLoggerConfig["level"], ...messages: unknown[]) => void;

        if (this._config.format === "json") {
            fn_print = this._printJson;
        } else {
            fn_print = this._printText;
        }

        for (const type_name in log_levels) {
            const type_level = log_levels[type_name];
            if (type_level <= log_levels[this._config.level]) {
                this._log_levels_fn_enabled[type_name] = fn_print;
            }
        }

        if (this._config.timestamp === "none") {
            this._fn_timestamp_text = this._noneTimestampText;
            this._fn_timestamp_json = this._noneTimestampJson;
        } else {
            if (this._config.timestamp === "unix") {
                this._fn_timestamp_text = this._unixTimestampText;
                this._fn_timestamp_json = this._unixTimestampJson;
            } else {
                this._fn_timestamp_text = this._isoTimestampText;
                this._fn_timestamp_json = this._isoTimestampJson;
            }
        }

        if (this._config.name === "") {
            this._name = "";
        } else {
            this._name = ` [${this._config.name}]`;
        }

        this._log_levels_fn = this._log_levels_fn_disabled;

        if (this._config.enable === true) {
            this.enable();
        } else {
            this.disable();
        }

    }

    get name (): string {
        return this._config.name;
    }
    get configuration (): ILocalLoggerConfig {
        return JSON.parse(JSON.stringify(this._config));
    }
    get enabled (): boolean {
        return this._config.enable;
    }

    enable (): void {
        this._config.enable = true;
        this._log_levels_fn = this._log_levels_fn_enabled;
    }
    disable (): void {  
        this._config.enable = false;
        this._log_levels_fn = this._log_levels_fn_disabled;
    }
    child (name: string, labels: ILocalLoggerLabels = {}): ILocalLogger {
        if (this._config.name === "") {
            return new LocalLogger({
                ...this._config,
                name: name,
                labels: {
                    ...this._config.labels,
                    ...labels
                }
            });
        } else {
            return new LocalLogger({
                ...this._config,
                name: `${this._config.name}${this._config.separator}${name}`,
                labels: {
                    ...this._config.labels,
                    ...labels
                }
            });
        }
    }

    fatal (...messages: unknown[]): void {
        this._log_levels_fn["fatal"].call(this, "error", "fatal", ...messages);
    }
    error (...messages: unknown[]): void {
        this._log_levels_fn["error"].call(this, "error", "error", ...messages);
    }
    warn (...messages: unknown[]): void {
        this._log_levels_fn["error"].call(this, "log", "warn", ...messages);
    }
    info (...messages: unknown[]): void {
        this._log_levels_fn["info"].call(this, "log", "info", ...messages);
    }
    debug (...messages: unknown[]): void {
        this._log_levels_fn["debug"].call(this, "log", "debug", ...messages);
    }
    trace (...messages: unknown[]): void {
        this._log_levels_fn["trace"].call(this, "log", "trace", ...messages);
    }

    private _printText (output_type: TOutputType, message_type: ILocalLoggerConfig["level"], ...messages: unknown[]): void {
        console[output_type](`${this._log_level_color[message_type]}${this._fn_timestamp_text()}${this._name}`, ...messages);
    }
    private _printJson (output_type: TOutputType, message_type: ILocalLoggerConfig["level"], ...messages: unknown[]): void {
        const message = {
            ...this._config.labels,
            logger: this._config.name,
            level: message_type,
            output: output_type,
            message: messages.join(" ")
        };
        console.log(JSON.stringify(this._fn_timestamp_json(message)));
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    private _printNone (output_type: TOutputType, message_type: ILocalLoggerConfig["level"], ...messages: unknown[]): void {
        return;
    }

    private _isoTimestampText (): string {
        return ` ${(new Date()).toISOString()}`;
    }
    private _unixTimestampText (): string {
        return ` ${Date.now()}`;
    }
    private _noneTimestampText (): string {
        return "";
    }

    private _isoTimestampJson (message: IJsonMessage): IJsonMessage {
        message.timestamp = `${(new Date()).toISOString()}`;
        return message;
    }
    private _unixTimestampJson (message: IJsonMessage): IJsonMessage {
        message.timestamp = `${Date.now()}`;
        return message;
    }
    private _noneTimestampJson (message: IJsonMessage): IJsonMessage {
        return message;
    }

} 