var {
    existsSync,
    readFileSync,
    writeFileSync
} = require("fs");
var map = require('lodash/map');


/**
 * This library is all the file IO the api uses.  It doesn't catch
 * anything and all errors generate new throws.  These calls should
 * be try/catch wrapped.
 */

var manifestFileName = 'aManifest.json';    // aManifest is an alphabetical choice
var fileStoreDir = './server/file-store';


function readFile(filePath) {
    return readFileSync(filePath, { encoding: 'utf-8' });
}

function writeDataFile(userName, fileName, data) {

    var dir = `${fileStoreDir}/${userName}`;

    if (!existsSync(dir)) {
        throw new Error('Fail:  User doesn\'t exist');
    }

    const filePath = `${dir}/${fileName}`;
    writeFileSync(filePath, data);

    return {
        status: 'OK',
        message: `OK:  Wrote ${filePath}`
    }
}

function getManifestData(userName) {
    var dir = `${fileStoreDir}/${userName}`;

    if (!existsSync(dir)) {
        throw new Error('Fail:  User doesn\'t exist');
    }

    var manifestFile = dir + '/' + manifestFileName;

    if (!existsSync(manifestFile)) {
        // Init the aManifest file
        writeDataFile(userName, manifestFileName, JSON.stringify({}, null, 4));
    }

    const fileData = JSON.parse(readFile(manifestFile));

    return fileData;
}

function getUserManifestData(userName, fileName) {
    var dir = `${fileStoreDir}/${userName}`;

    if (!existsSync(dir)) {
        throw new Error('Fail:  User doesn\'t exist');
    }

    var manifestFile = dir + '/' + manifestFileName;

    if (!existsSync(manifestFile)) {
        // Init the aManifest file
        writeDataFile(userName, manifestFileName, JSON.stringify({}, null, 4));
    }

    const fileData = JSON.parse(readFile(manifestFile));
    const targetFileState = fileData[`${userName}/${fileName}`];

    return targetFileState ? targetFileState.state : 'UnReviewed';
}

function setFileState(userName, fileName, state) {

    var dir = `${fileStoreDir}/${userName}`;

    if (!existsSync(dir)) {
        throw new Error('Fail:  User doesn\'t exist');
    }

    var manifestFile = dir + '/' + manifestFileName;
    var newFileState = {
        id: `${userName}/${fileName}`,
        state: state,
        updateUser: userName
    };

    if (!existsSync(manifestFile)) {
        // Init the aManifest file
        var newFileStateData = {};
        newFileStateData[`${userName}/${fileName}`] = newFileState;
        writeDataFile(userName, manifestFileName, JSON.stringify(newFileStateData, null, 4));
    }

    const fileData = JSON.parse(readFile(manifestFile));

    fileData[`${userName}/${fileName}`] = newFileState;
    writeDataFile(userName, manifestFileName, JSON.stringify(fileData, null, 4));

    return fileData;
}

function adjustFileDataFromPastTool(userName, fileName) {
    var filePath = `${fileStoreDir}/${userName}/${fileName}`;
    var fileData = JSON.parse(readFileSync(filePath));
    var denotations = fileData.denotations;
    var fileText = readFileSync(filePath.replace('.ann', '')).toString();

    denotations = map(denotations, (denote) => {
        // Find line numbers
        const startLineNumber = countNewLines(fileText, denote.start);
        const endLineNumber = countNewLines(fileText, denote.end - 1);

        return {
            ...denote,
            type: (denote.type === 'Disclaimer/Confidentiality') ? 'Disclaimer' : denote.type,
            start: denote.start + startLineNumber,
            end: denote.end - 1 + endLineNumber,
            startLine: startLineNumber,
            endLine: endLineNumber
        }
    });

    fileData.denotations = denotations;

    writeDataFile(userName, fileName, JSON.stringify(fileData, null, 4));
}

function countNewLines(fileText, targetIndex) {

    var lineIndex = 0;

    for (var index = 0; index < targetIndex; index++) {
        if (fileText.charAt(index) === '\n') {
            lineIndex++;
        }
    }

    return lineIndex;
}


module.exports = {
    writeDataFile,
    getManifestData,
    getUserManifestData,
    setFileState,
    adjustFileDataFromPastTool
};
