var express = require('express');
var bodyParser = require('body-parser');
var { exec } = require('child_process');
var path = require('path');
var forEach = require('lodash/forEach');
var router = express.Router();
var {
    writeDataFile,
    getManifestData,
    setFileState,
    getUserManifestData
} = require('../utils/fileUtils');
var {
    readdirSync,
    statSync,
    existsSync,
    readFileSync
} = require('fs');



router.get('/config', function(req, res) {

    console.log('hit GET /config');

    try {
        res.setHeader('Content-Type', 'application/json');
        res.sendFile(path.join(__dirname, '../file-store/config.json'));
    } catch (e) {
        res.setHeader('Content-Type', 'application/json');
        res.status(500).send({ error: e.toString() });
    }
});


router.get('/users', (req, res) => {

    console.log('hit GET /users');

    try {
        var getDirs = p => readdirSync(p).filter(f => statSync(path.join(p, f)).isDirectory());
        var dirs = getDirs(path.join(__dirname, '../file-store'));

        res.setHeader('Content-Type', 'application/json');
        res.send(JSON.stringify({
            users: dirs,
        }));
    } catch (e) {
        res.setHeader('Content-Type', 'application/json');
        res.status(500).send({ error: e.toString() });
    }
});


router.get('/file-store', (req, res) => {

    console.log('hit GET /file-store');

    try {
        const allFiles = {};

        //  Get Dirs/Users
        var getDirs = p => readdirSync(p).filter(f => statSync(path.join(p, f)).isDirectory());
        var dirs = getDirs(path.join(__dirname, '../file-store'));
        forEach(dirs, (dir) => {

            //  Get Users Files
            var source = path.join(__dirname, '../file-store/' + dir);
            var getFiles = source => readdirSync(source).filter(file => statSync(path.join(source, file)));
            var userFiles = getFiles(source).filter((file) => {
                return file.toLowerCase().endsWith(".txt");
            });

            // Aggregate results
            allFiles[`${dir}`] = {
               user: dir,
               userFiles: userFiles,
            };
        });

        res.setHeader('Content-Type', 'application/json');
        res.send(JSON.stringify(allFiles));
    } catch (e) {
        res.setHeader('Content-Type', 'application/json');
        res.status(500).send({ error: e.toString() });
    }
});


function getUserFiles(userName) {
    var source = path.join(__dirname, '../file-store/' + userName);
    var getFiles = source => readdirSync(source).filter(file => statSync(path.join(source, file)));
    var userFiles = getFiles(source).filter((file) => {
        return file.toLowerCase().endsWith(".txt");
    });

    return userFiles;
}


router.get('/file-store/:user', (req, res) => {

    console.log('hit GET /file-store/' + req.params.user);

    try {
        var userName = req.params.user;
        var source = path.join(__dirname, '../file-store/' + userName);

        if (!existsSync(source)) {
            res.setHeader('Content-Type', 'application/json');
            res.status(404).send(JSON.stringify({
                user: userName,
                userFiles: [],
                error: "User " + userName + " doesn't exist!"
            }));
        } else {
            var userFiles = getUserFiles(userName);
            var userManifestData = getManifestData(userName);

            res.setHeader('Content-Type', 'application/json');
            res.send(JSON.stringify({
                user: userName,
                userFiles: userFiles,
                userManifestData: userManifestData
            }));
        }
    } catch (e) {
        res.setHeader('Content-Type', 'application/json');
        res.status(500).send({ error: e.toString() });
    }
});


router.post('/file-store/:user/:userFile', bodyParser.urlencoded(), bodyParser.json(), (req, res) => {

    console.log('hit POST /file-store/' + req.params.user + '/' + req.params.userFile);

    try {
        var user = req.params.user;
        var userFile = req.params.userFile;

        const outputData = {
            id: `${user}/${userFile}`,
            meta: {},
            denotations: req.body.parts,
            wrapper: 'plaintext',
            text: req.body.text,
        };

        const fileWriteResponse = writeDataFile(user, userFile + '.ann', JSON.stringify(outputData, null, 4));
        setFileState(user, userFile, req.body.fileState);

        res.send(JSON.stringify(fileWriteResponse));
    } catch (e) {
        res.setHeader('Content-Type', 'application/json');
        res.status(500).send({ error: e.toString() });
    }
});


function getNextPrev(fileList, fileName) {
    for (var index = 0; index < fileList.length; index++) {
        if (fileList[index] === fileName) {
            const prev = (index > 0)
                ? fileList[index - 1] : "";
            const next = (index === (fileList.length - 1))
                ? "" : fileList[index + 1];

            return { next, prev };
        }
    }
}


router.get('/file-store/:user/:userFile', (req, res) => {

    console.log('hit GET /file-store/' + req.params.user + '/' + req.params.userFile);

    try {
        var userName = req.params.user;
        var userFile = req.params.userFile;
        var filePath = path.join(__dirname, '../file-store/' + userName + '/' + userFile);
        var partsPath = filePath + ".ann";

        if (!existsSync(filePath)) {
            res.setHeader('Content-Type', 'application/json');
            res.status(404).send(JSON.stringify({
                error: "File " + filePath + " doesn't exist!"
            }));
        } else {
            // Get File list and Next and Prev
            var userFiles = getUserFiles(userName);
            var nextPrev = getNextPrev(userFiles, userFile);

            // Get the file data
            var userFileData = readFileSync(filePath, { encoding: 'utf-8' });
            userFileData = userFileData.replace(/^\uFEFF/, '');
            if (!userFileData) {
                throw new Error(`Couldn't read file ${filePath}.`);
            }

            // Get the parts data
            let denotations = [];
            if (existsSync(partsPath)) {
                var partsFileData = JSON.parse(readFileSync(partsPath, { encoding: 'utf-8' }));
                denotations = partsFileData.denotations
            }

            // Push a response
            if (userFileData) {
                res.setHeader('Content-Type', 'application/json');
                res.send(JSON.stringify({
                    user: userName,
                    userFile: userFile,
                    nextFile: nextPrev.next,
                    prevFile: nextPrev.prev,
                    fileData: userFileData,
                    parts: JSON.stringify(denotations),
                    fileState: getUserManifestData(userName, userFile)
                }));
            } else {
                throw new Error("Couldn't read file.");
            }
        }
    } catch (e) {
        res.setHeader('Content-Type', 'application/json');
        res.status(500).send({ error: e.toString() });
    }
});


router.get('/backup', (req, res) => {

    console.log('hit GET /backup');

    try {
        var date = new Date();
        var fileName =
            'file-parted-backup_' +
            date.getFullYear() + '-' +
            (date.getMonth() + 1) + '-' +
            date.getDate() + '_' +
            date.getHours() + '-' +
            date.getMinutes() + '-' +
            date.getSeconds() +
            '.zip';
        var backupPath =
            './server/backup/' + fileName;

        exec(`tar -czf "${backupPath}" ./server/file-store`, (err, stdout, stderr) => {
            if (err) {
                res.setHeader('Content-Type', 'application/json');
                res.status(500).send(err);
            } else {
                res.send(JSON.stringify({
                    status: 'OK',
                    fileName: backupPath
                }));
            }
        });
    } catch(e) {
        res.setHeader('Content-Type', 'application/json');
        res.status(500).send(e.toString());
    }
});



module.exports = router;
