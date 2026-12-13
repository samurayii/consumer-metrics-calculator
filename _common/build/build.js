const child_process = require("child_process");
const path = require("path");
const pkg = require(path.resolve(process.cwd(),`package.json`));

const command = `docker build -t ${pkg.name}:${pkg.version} .`;

console.log(`[BUILD] cwd:  ${__dirname}`);
console.log(`[BUILD] exec:  ${command}`);

child_process.spawn(command, [], {
    shell: true,
    stdio: ["inherit", "inherit", "inherit"]
});