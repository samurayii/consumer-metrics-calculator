const child_process = require("child_process");
const path = require("path");
const pkg = require(path.resolve(process.cwd(),`package.json`));

const command = `docker push ${pkg.name}:${pkg.version}`;

console.log(`[PUSH-VERSION] cwd:  ${__dirname}`);
console.log(`[PUSH-VERSION] exec:  ${command}`);

child_process.spawn(command, [], {
    shell: true,
    stdio: ["inherit", "inherit", "inherit"]
});