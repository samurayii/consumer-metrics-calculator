const child_process = require("child_process");
const path = require("path");

const command = `docker push ${pkg.name}:latest`;

console.log(`[PUSH-LATEST] cwd:  ${__dirname}`);
console.log(`[PUSH-LATEST] exec:  ${command}`);

child_process.spawn(command, [], {
    shell: true,
    stdio: ["inherit", "inherit", "inherit"]
});