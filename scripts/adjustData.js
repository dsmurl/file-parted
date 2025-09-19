var { adjustFileDataFromPastTool } = require('../server/utils/fileUtils');
var {
    existsSync,
    readFileSync,
    writeFileSync,
    readdirSync,
    statSync,
    existsSync,
    readFileSync
} = require("fs");
var path = require('path');
var forEach = require('lodash/forEach');


var getDirs = p => readdirSync(p).filter(f => statSync(path.join(p, f)).isDirectory());
var dirs = getDirs(path.join(__dirname, '../server/file-store'));

forEach(dirs, (dir) => {
    console.log('**************');
    console.log('   dir: ', dir);

    //  Get Users Files
    var source = path.join(__dirname, '../server/file-store/' + dir);
    var getFiles = source => readdirSync(source).filter(file => statSync(path.join(source, file)));


    var userFiles = getFiles(source).filter((file) => {
        return file.toLowerCase().endsWith(".ann");
    });

    forEach(userFiles, (userFile) => {
        console.log('       Adjusting userFile: ', userFile);

        adjustFileDataFromPastTool(dir, userFile);
    })
});




