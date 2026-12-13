/* eslint-disable @typescript-eslint/no-unused-vars */
import TOML from "smol-toml";
import YAML from "yaml";

export function jtomler<T>(body: string, env_flag: boolean = true): T {

    if (env_flag === true) {
        for (const key in process.env) {
            if (process.env[key] !== undefined) {
                const value = process.env[key].trim();
                const reg_env = new RegExp(`(?<!\\\\)\\\${${key}}`, "gi");       
                body = body.replace(reg_env, value);
            }
        }
        body = body.replace(/\\\\\${/gi, "${");
    } 
    
    try {          
        const result_json = JSON.parse(body);
        return <T>result_json;
    } catch (error) {
        try {
            const result_json = TOML.parse(body);
            return <T>result_json;
        } catch (error) {
            try {
                const result_json = YAML.parse(body, { schema: "json" });
                return <T>result_json;
            } catch (error) {
                throw error;
            }
        }
    }
}