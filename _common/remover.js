const path = require("path");
const fs = require("fs");
const config = require(`./remover.json`);

const target_full_path = path.resolve(process.cwd(), config.target);
const destination_full_path = path.resolve(process.cwd(), config.destination);

console.log(`[REMOVER] Read target file "${target_full_path}"`);

const body = JSON.parse(fs.readFileSync(target_full_path).toString());

for (const key_name of config.remove) {
    if (body[key_name] !== undefined) {
        console.log(`[REMOVER] remove key "${key_name}"`)
        delete body[key_name];
    }
}

console.log(`[REMOVER] Write destination file to "${destination_full_path}"`);
fs.writeFileSync(destination_full_path, JSON.stringify(body, null, 4));