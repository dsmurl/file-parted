// var fs = require("fs");
var fs = require('graceful-fs')
var rimraf = require('rimraf');
var forEach = require("lodash/forEach");





var sampleName = [
    "James",
    "Carl",
    "Taylor",
    "Jane",
    "Cindy",
    "David",
    "Larry",
    "Mark",
    "Sue",
    "Sam",
    "Lance",
    "Carla",
    "Dean",
    "Robert"
];


////////////////////////////////////////////////////////////
//////////////////////////////     File IO

var totalFilesWritten = 0;

function writeArrayToDisk(user, fileName, dataString) {
    var file = fs.createWriteStream(`./server/file-store/${user}/${fileName}`);
    file.on('error', function(err) {
        console.log(err);
    });

    file.write(dataString + '\n');
    file.end();

    totalFilesWritten++;
}

function createUserDir(user) {
    var dir = `./server/file-store/${user}`;

    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir);
    }
}

function removeUserDir(user) {
    var dir = `./server/file-store/${user}`;

    if (fs.existsSync(dir)) {
        console.log(' - Removing old user data: ', dir);
        rimraf.sync(dir);
    }
}









////////////////////////////////////////////////////////////
//////////////////////////////     Data creation
function createRandomInt(max) {
    return Math.floor(Math.random() * Math.floor(max));
}

function createRandomWord() {

    var randomSize = createRandomInt(12) + 1;
    var randWord = Math.random().toString(36).replace(/[^a-z]+/g, '').substr(0, randomSize);

    return randWord;

}


function createRandomSentence() {

    var randomSize = createRandomInt(12) + 1;
    var randSentence = '';


    for (var index = 0; index <= randomSize; index++) {
        randSentence += createRandomWord();
        randSentence += (index === randomSize) ? '.  ' : ' ';
    }

    return randSentence;
}


function createRandomParagraph() {

    var randomSize = createRandomInt(12) + 1;
    var randParagraph = '';


    for (var index = 0; index <= randomSize; index++) {
        randParagraph += createRandomSentence();
    }

    randParagraph += '\n\n';

    return randParagraph;
}

function createRandomTextFile() {

    var randomSize = createRandomInt(12) + 1;
    var randTextFile = '';


    for (var index = 0; index <= randomSize; index++) {
        randTextFile += createRandomParagraph();
    }

    return randTextFile;
}



function padInteger(number, size) {
    var stringNumber = String(number);
    while (stringNumber.length < (size || 2)) {stringNumber = "0" + stringNumber;}
    return stringNumber;
}



function createUserAndFileSet(userName) {
    createUserDir(userName);

    console.log(' - Adding new user data: ', userName);

    var randomSize = createRandomInt(5000) + 1;

    for (var index = 0; index <= randomSize; index++) {
        writeArrayToDisk(userName, `${userName}_email_${padInteger(index, 5)}.txt`, createRandomTextFile());
    }
}

function removeDevDataSet() {
    forEach(sampleName, (name) => {
        removeUserDir(name);
    });

    console.log(` --- Cleaned dev data set.`);
}

function createDevDataSet() {
    forEach(sampleName, (name) => {
        createUserAndFileSet(name);
    });

    console.log(` --- Created ${totalFilesWritten} sample files for ${sampleName.length} users.`);
}





////////////////////////  MAIN

if (process.argv[2] && (process.argv[2] === '--remove'))  {
    removeDevDataSet();
} else {
    removeDevDataSet();
    createDevDataSet();
}



