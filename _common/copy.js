const path = require("path");
const fs = require("fs");
const config = require(`./copy.json`);

const copyFile = (from_full_file_path, to_full_file_path) => {
    const dirname = path.dirname(to_full_file_path);
    if (fs.existsSync(dirname) === false) {
        fs.mkdirSync(dirname, {
            recursive: true
        });
    }
    console.log(`[COPY] Copy file from "${from_full_file_path}" to "${to_full_file_path}"`);
    fs.copyFileSync(from_full_file_path, to_full_file_path);
}

const getFilesList = (dir, files_list = []) => {

    const files = fs.readdirSync(dir);

    for (const file_path of files) {

        const full_file_path = path.resolve(dir, file_path);

        if (fs.statSync(full_file_path).isFile() === true) {
            files_list.push(full_file_path);
        } else {
            getFilesList(full_file_path, files_list);
        }

    }

    return files_list;

}

const copyDir = (from_full_file_path, to_full_file_path) => {
    const files_list = getFilesList(from_full_file_path);
    for (const target_full_path of files_list) {
        const file_path = target_full_path.replace(from_full_file_path, "").replace(/^(\/|\\)/,"").replace(/(\/|\\)$/,"");
        const destination_full_path = path.resolve(to_full_file_path, file_path);
        copyFile(target_full_path, destination_full_path);
    }
}

for (const record of config) {
    const from_full_file_path = path.resolve(process.cwd(), record.from);
    const to_full_file_path = path.resolve(process.cwd(), record.to);
    if (fs.existsSync(from_full_file_path) === false) {
        console.error(`[ERROR] Path "${from_full_file_path}" not exist`);
    }
    if (fs.statSync(from_full_file_path).isDirectory() === false) {
        copyFile(from_full_file_path, to_full_file_path);
    } else {
        copyDir(from_full_file_path, to_full_file_path);
    }
}