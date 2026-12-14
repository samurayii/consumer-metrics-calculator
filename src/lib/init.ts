import { Command } from "commander";
import chalk from "chalk";
import * as path from "path";
import * as fs from "fs";
import Ajv from "ajv";
import { findPackageHelper } from "./_helpers/find_package";
import { defaultJson } from "./_tools/default_json";
import { jtomler } from "./_tools/jtomler";
import * as config_schema from "./schemes/config.json";
import { IJobConfig } from "./interfaces";
import { AjvErrorHelper } from "./_helpers/ajv_error_helper";

type TOptions = {
    config: string
};

const ajv = new Ajv({
    allErrors: true, 
    strict: false
});

const program = new Command();
const pkg = findPackageHelper();

if (pkg === undefined) {
    console.error(`${chalk.bgRed(" FATAL ")} package.json not found`);
    process.exit(1);
}

program.version(`${pkg.name} version: ${pkg.version}`, "-v, --version", "output the current version.");
program.name(pkg.name);
program.option("-c, --config <type>", "Path to config file.");

program.parse(process.argv);

const options = program.opts<TOptions>();

if (process.env["CMC_CONFIG_PATH"] === undefined) {
	if (options.config === undefined) {
		console.error(`[${chalk.bgRedBright(" FATAL ")}] Not set --config key`);
		process.exit(1);
	}
} else {
	options.config = process.env["CMC_CONFIG_PATH"];
}

const full_config_path = path.resolve(process.cwd(), options.config.trim());

console.log(`[${chalk.green("INFO")}] Loading config file ${chalk.green(full_config_path)}`);

const body = fs.readFileSync(full_config_path).toString();
const config = <IJobConfig>(defaultJson(jtomler(body), config_schema));

const validate = ajv.compile(config_schema);

if (validate(config) === false) {
    const error_text = AjvErrorHelper(validate);
    console.error(`[${chalk.bgRedBright(" FATAL ")}] Config schema errors:\n${error_text}`);
    process.exit(1);
}

config.sender.path = `/${config.sender.path.replace(/(^\/|\/$)/g,"")}`;
config.extractor.path = `/${config.extractor.path.replace(/(^\/|\/$)/g,"")}`;

export default config;