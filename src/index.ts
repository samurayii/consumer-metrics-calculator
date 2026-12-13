import config from "./lib/init";
import chalk from "chalk";
import { findPackageHelper } from "./lib/_helpers/find_package";
import { LocalLogger } from "./lib/local-logger";
import { jobStartup } from "./job";

const pkg = findPackageHelper();
const logger = new LocalLogger(config.logger);

logger.info(`Initialization job ${chalk.green(config.job.name)}, version: ${chalk.green(pkg.version)}`);
logger.debug(`CONFIG:\n${JSON.stringify(config, null, 4)}`);

if (config.job.enable === true) {

    logger.info(`Job ${chalk.green(config.job.name)} ENABLED`);

    const stop_app = () => {
        setImmediate( () => {
            process.exit();
        });
    };
    process.on("SIGTERM", () => {
        logger.info(`Signal ${chalk.cyan("SIGTERM")} received`);
        stop_app();
    });
    process.on("SIGINT", () => {
        logger.info(`Signal ${chalk.cyan("SIGINT")} received`);
        stop_app();
    });

    jobStartup(config, logger.child("job"));

} else {
    logger.info(`Job ${chalk.green(config.job.name)} DISABLED`);
}