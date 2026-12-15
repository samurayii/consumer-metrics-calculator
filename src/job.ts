/* eslint-disable quotes */
import chalk from "chalk";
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

    const start_job_time = Date.now();

    await sender.push({
        metric: {
            ...config.job.tags,
            exporter_job: config.job.name,
            "__name__": "tech:last_start_calculator_job"
        },
        points: [
            {
                value: start_job_time,
                timestamp: start_job_time
            }
        ]
    });

    let current_month = new Date().getMonth() + 1;
    let current_year = new Date().getFullYear();
    let month_complete = 0; 

    while (month_complete <= config.job.last_month_count) {

        logger.info(`Calculations metric ${chalk.green("fin_ops:consumer_object_amount:24h")}, month ${chalk.green(current_month)}, year ${chalk.green(current_year)} ....`);

        const metrics_consumer_object_amount = await extractor.request(`(sum by (tenant, tenant_name, provider, provider_name, money, yl, yl_name, month, month_name, year) (last_over_time(fin_ops:product_amount:24h{month="${current_month}", year="${current_year}"}[24h])))[365d:24h]`);
    
        if (metrics_consumer_object_amount.length > 0) {

            for (const record of metrics_consumer_object_amount) {

                record.metric["type"] = "day_cost";
                record.metric["scope"] = "general";
                record.metric["__name__"] = "fin_ops:consumer_object_amount:24h";

                let index_point = 0;

                for (const point of record.points) {

                    const day = new Date(point.timestamp*1000).getDate();
                    const month = new Date(point.timestamp*1000).getMonth() + 1;
                    const year = new Date(point.timestamp*1000).getFullYear();

                    record.points[index_point].timestamp = Math.floor(Date.UTC(year, month - 1, day, 12, 0, 0));

                    index_point += 1;

                }

                await sender.push(record);

            }

        }

        logger.info(`Calculations metric ${chalk.green("fin_ops:consumer_object_amount:24h")}, month ${chalk.green(current_month)}, year ${chalk.green(current_year)} COMPLETED`);
        logger.info(`Calculations metric ${chalk.green("fin_ops:consumer_object_amount_nds:24h")}, month ${chalk.green(current_month)}, year ${chalk.green(current_year)} ....`);

        const metrics_consumer_object_amount_nds = await extractor.request(`(sum by (tenant, tenant_name, provider, provider_name, money, yl, yl_name, month, month_name, year) (last_over_time(fin_ops:product_amount_nds:24h{month="${current_month}", year="${current_year}"}[24h])))[365d:24h]`);
    
        if (metrics_consumer_object_amount_nds.length > 0) {

            for (const record of metrics_consumer_object_amount_nds) {

                record.metric["type"] = "day_cost";
                record.metric["scope"] = "general";
                record.metric["__name__"] = "fin_ops:consumer_object_amount_nds:24h";

                let index_point = 0;

                for (const point of record.points) {

                    const day = new Date(point.timestamp*1000).getDate();
                    const month = new Date(point.timestamp*1000).getMonth() + 1;
                    const year = new Date(point.timestamp*1000).getFullYear();

                    record.points[index_point].timestamp = Math.floor(Date.UTC(year, month - 1, day, 12, 0, 0));

                    index_point += 1;

                }

                await sender.push(record);

            }

        }

        logger.info(`Calculations metric ${chalk.green("fin_ops:consumer_object_amount_nds:24h")}, month ${chalk.green(current_month)}, year ${chalk.green(current_year)} COMPLETED`);
        logger.info(`Calculations metric ${chalk.green("fin_ops:consumer_object_amount_total:1month")}, month ${chalk.green(current_month)}, year ${chalk.green(current_year)} ....`);

        const metrics_consumer_object_amount_total = await extractor.request(`sum by (tenant, tenant_name, provider, provider_name, money, yl, yl_name, month, month_name, year) (sum_over_time(fin_ops:product_amount:24h{month="${current_month}", year="${current_year}"}[365d]))`);

        if (metrics_consumer_object_amount_total.length > 0) {

            for (const record of metrics_consumer_object_amount_total) {

                record.metric["type"] = "month_cost";
                record.metric["scope"] = "general";
                record.metric["__name__"] = "fin_ops:consumer_object_amount_total:1month";

                let index_point = 0;

                for (const point of record.points) {

                    const day = new Date(point.timestamp*1000).getDate();
                    const month = new Date(point.timestamp*1000).getMonth() + 1;
                    const year = new Date(point.timestamp*1000).getFullYear();

                    record.points[index_point].timestamp = Math.floor(Date.UTC(year, month - 1, day, 12, 0, 0));

                    index_point += 1;

                }

                await sender.push(record);

            }

        }

        logger.info(`Calculations metric ${chalk.green("fin_ops:consumer_object_amount_total:1month")}, month ${chalk.green(current_month)}, year ${chalk.green(current_year)} COMPLETED`);
        logger.info(`Calculations metric ${chalk.green("fin_ops:consumer_object_amount_nds_total:1month")}, month ${chalk.green(current_month)}, year ${chalk.green(current_year)} ....`);

        const metrics_consumer_object_amount_nds_total = await extractor.request(`sum by (tenant, tenant_name, provider, provider_name, money, yl, yl_name, month, month_name, year) (sum_over_time(fin_ops:product_amount_nds:24h{month="${current_month}", year="${current_year}"}[365d]))`);

        if (metrics_consumer_object_amount_nds_total.length > 0) {

            for (const record of metrics_consumer_object_amount_nds_total) {

                record.metric["type"] = "month_cost";
                record.metric["scope"] = "general";
                record.metric["__name__"] = "fin_ops:consumer_object_amount_nds_total:1month";

                let index_point = 0;

                for (const point of record.points) {

                    const day = new Date(point.timestamp*1000).getDate();
                    const month = new Date(point.timestamp*1000).getMonth() + 1;
                    const year = new Date(point.timestamp*1000).getFullYear();

                    record.points[index_point].timestamp = Math.floor(Date.UTC(year, month - 1, day, 12, 0, 0));

                    index_point += 1;

                }

                await sender.push(record);

            }

        }

        logger.info(`Calculations metric ${chalk.green("fin_ops:consumer_object_amount_nds_total:1month")}, month ${chalk.green(current_month)}, year ${chalk.green(current_year)} COMPLETED`);

        month_complete += 1;
        current_month -= 1;

        if (current_month <= 0) {
            current_month = 12;
            current_year -= 2025; 
        }

    }

    const stop_job_time = Date.now();
    const diff_time = Math.round((stop_job_time - start_job_time)/1000);

    await sender.push({
        metric: {
            ...config.job.tags,
            exporter_job: config.job.name,
            "__name__": "tech:last_stop_calculator_job"
        },
        points: [
            {
                value: stop_job_time,
                timestamp: stop_job_time
            }
        ]
    });
    await sender.push({
        metric: {
            ...config.job.tags,
            exporter_job: config.job.name,
            "__name__": "tech:last_stop_calculator_job"
        },
        points: [
            {
                value: diff_time,
                timestamp: stop_job_time
            }
        ]
    });

    await sender.flush();

    logger.info(`Job ${chalk.green(config.job.name)} completed, time execution ${chalk.green(`${diff_time}`)} sec.`);

}