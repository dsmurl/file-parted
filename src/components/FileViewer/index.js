import React from 'react';
import PropTypes from 'prop-types';    // eslint-disable-line
import withRouter from 'react-router-dom/withRouter';

import forEach from 'lodash/forEach';
import get from 'lodash/get';
import map from 'lodash/map';
import slice from 'lodash/slice';
import sortBy from 'lodash/sortBy';
import remove from 'lodash/remove';

import { toast } from 'react-toastify';
import { Button, Loading, Select } from 'element-react';
import 'element-theme-default';

import PartSelectionTool from './PartSelectionTool'
import request from "../../utils/requestService";
import { guid } from '../../utils/utils';


/**
 *
 *
 *      FileViewer
 *
 *
 **/

class FileViewer extends React.Component {

    /**
     *
     *
     *      Guts
     *
     *
     **/


    // printableCharRegex = /^[\u0020-\u007e\u00a0-\u00ff]*$/;
    specialChar = /[^ -~]+/g;

    static propTypes = {
        // fileData: PropTypes.string,
        // parts: PropTypes.array,
        // fileStates: PropTypes.array,
        // user: PropTypes.string,
        // userFile: PropTypes.string,
    };


    static defaultProps = {
        // fileData: '',
        // fileDataMatrix: [],
        // fileStates: [],
        // parts:  [],
        // user: "",
        // userFile: ""
    };

    getBlankState = () => ({
        fileData: '',
        fileDataMatrix: [],
        fileDecorationMatrix: [],
        fileStates: [],
        fileState: '',
        partOptions:  {},
        parts:  [],
        user: '',
        userFile: '',
        nextFile: '',
        prevFile: '',
        nextLocation: ''
    });

    constructor(props) {

        super(props);

        this.state = this.getBlankState();
    }

    async componentDidMount() {
        const locationQuery = get(this.props, ['location', 'search'], "" );
        const params = new URLSearchParams(locationQuery);
        const userName = params.get('user');
        const userFile = params.get('file');

        this.initViewer(userName, userFile);
    };

    async initViewer(userName, userFile) {

        try {
            let [fileResponse, configResponse] = await Promise.all([
                request(`api/file-store/${userName}/${userFile}`),
                request('api/config')
            ]);

            // Reap data from responses
            const fileData = fileResponse.fileData || '';
            const fileStates = configResponse.fileStates || [];
            const prevFile = fileResponse.prevFile || '';
            const nextFile = fileResponse.nextFile || '';
            const parts = JSON.parse(fileResponse.parts);
            const partOptions = configResponse.partOptions;
            const fileState = fileResponse.fileState || 'UnReviewed';

            // Make sure last part doesn't go past the end of the file.
            forEach(parts, (part) => {
                part.end = (part.end > (fileData.length - 1)) ? (fileData.length - 1) : part.end;
            });

            // calculate the file data matrix
            const fileDataMatrix = this.createFileDataMatrix(fileData);

            // calculate the decoration matrix
            const fileDecorationMatrix = this.createFileDecorationMatrixFromParts(fileDataMatrix, parts);

            // Index the part options
            const indexedPartOptions = {};
            let partIndex = 1;
            forEach(partOptions, (partOption) => {
                partOption.index = partIndex++;
                indexedPartOptions[partOption.type] = partOption;
            });

            this.setState({
                user: userName,
                userFile,
                nextFile,
                prevFile,
                fileData: fileData,
                fileDataMatrix: fileDataMatrix,
                fileDecorationMatrix: fileDecorationMatrix,
                fileStates: fileStates,
                fileState: fileState,
                partOptions: indexedPartOptions,
                parts: parts,
            });
        } catch (e) {
            toast.error('Error: componentDidMount network calls. ' + e.toString());
        }
    }


    /**
     *
     *
     *      Business Logic
     *
     *
     */

    // Allows for control over special characters that should be rendered differently in html than they
    // are in ascii text

    findRenderChar = (char) => {

        switch (char) {
            case ' ':
                return '&nbsp';
            case '…':
                return '…';
            case '<':
                return '<pre><</pre>';
            case '>':
                return '<pre>></pre>';
            case '\n':
                return '↵</br>';
            default:
                if (this.specialChar.test(char)) {
                    return '&nbsp';
                } else return char;
        }
    };

    // Return a new range that reflects the realistic range of char in the
    // file data.  To do this, we must add 1 to each range coordinate (start & end) for each newLine
    // before that point.  This adjustment must be made because the method of getting char index
    // (getSelectionCharOffsetsWithin) does not consider new line char as countable characters.

    // adjustRangeForNewLine = (range) => {   // Added charageReturn char to the UI so may not be needed
    //
    //     if ((range === null) || (range.start > range.end)) {
    //         console.log('       Bad range (adjustRangeForNewLine): ', range);
    //         return null;
    //     }
    //
    //     const startFileNode = this.state.fileDataMatrix[range.start];
    //     const endFileNode = this.state.fileDataMatrix[range.end];
    //
    //     return {
    //         start: range.start + startFileNode.lineNumber,
    //         end: range.end + endFileNode.lineNumber,
    //     }
    // };

    // Trim down the range so that white space and other
    // typed/highlighted sections

    trimfileDataSlice = (fileDecorationMatrix, range) => {

        try {
            if (range.start > range.end) {
                console.warn('       Bad range (trimfileDataSlice): ', range);
                return null;
            }

            if (this.specialChar.test(this.state.fileDataMatrix[range.start].char) ||
                this.state.fileDataMatrix[range.start].char === ' ' ||
                this.state.fileDataMatrix[range.start].char === '\n' ||
                fileDecorationMatrix[range.start].isTyped
            ) {
                return this.trimfileDataSlice(fileDecorationMatrix, {
                    start: range.start + 1,
                    end: range.end
                });
            }

            if (this.specialChar.test(this.state.fileDataMatrix[range.end].char) ||
                this.state.fileDataMatrix[range.end].char === ' ' ||
                this.state.fileDataMatrix[range.end].char === '\n' ||
                fileDecorationMatrix[range.end].isTyped
            ) {
                return this.trimfileDataSlice(fileDecorationMatrix, {
                    start: range.start,
                    end: range.end - 1
                });
            }
        } catch (e) {
            console.warn('Bad Trim: ',range);
            toast.info('Select some text');
            return null;
        }

        return range;
    };

    // Set a part in the contained part list and update the file data
    //  matrix so that highlight html tags are present for rendering

    setPart = (passedRange, type) => {

        let adjustedRange = this.trimfileDataSlice(this.state.fileDecorationMatrix, passedRange);

        if (!adjustedRange) {
            return;
        }

        if (this.isRangeTyped(this.state.fileDecorationMatrix, adjustedRange)) {
            toast.info('Denotations can\'t overlap');
            return;
        }

        const newPartGuid = guid();

        // Manifest a new parts store
        let newParts = Object.assign([], this.state.parts);
        newParts.push({
            id: newPartGuid,
            start: adjustedRange.start,
            end: adjustedRange.end,
            startLine: this.state.fileDataMatrix[adjustedRange.start].lineNumber,
            endLine: this.state.fileDataMatrix[adjustedRange.end].lineNumber,
            text: this.state.fileData.substring(adjustedRange.start, adjustedRange.end + 1),
            user: this.state.user,
            type: type,
            meta: null
        });

        newParts = sortBy(newParts, [(part) => (part.start)]);

        // Manifest the fileDataMatrix
        const fileDecorationMatrix = this.createFileDecorationMatrixFromParts(this.state.fileDataMatrix, newParts);

        // Do the update for new parts and derived decorations
        this.setState({
            fileDecorationMatrix: fileDecorationMatrix,
            parts: newParts,
        });
    };

    clearPart = (passedPart) => {

        // Manifest a new parts store
        let newParts = Object.assign([], this.state.parts);

        remove(newParts, (part) => (part.id === passedPart.id));

        // Manifest the fileDataMatrix
        const fileDecorationMatrix = this.createFileDecorationMatrixFromParts(this.state.fileDataMatrix, newParts);

        // Do the update for new parts and derived decorations
        this.setState({
            fileDecorationMatrix: fileDecorationMatrix,
            parts: newParts,
        });
    };

    setFileState = (fileState) => {
        this.setState({
            fileState: fileState,
        });
    };

    // Return true if any of the char in the range are already
    //  typed/highlighted

    isRangeTyped(fileDecorationMatrix, adjustedRange) {

        let isTyped = false;

        forEach(slice(fileDecorationMatrix, adjustedRange.start, adjustedRange.end ), (fileNode) => {
            if (fileNode.isTyped) {
                isTyped = true;
                return false;  // End forEach
            }
        });

        return isTyped;
    }

    // Combine the char from the fileDataMatrix and the highlight data from the fileDecorationMatrix to formulate html
    // to render to the paper div

    getRenderText = (fileDecorationMatrix) => {

        let renderText = '';
        const fileDataMatrix = this.state.fileDataMatrix;

        for (let index = 0; index < fileDataMatrix.length; index++) {
            renderText += fileDecorationMatrix[index].htmlBefore;
            renderText += fileDataMatrix[index].renderChar;
            renderText += fileDecorationMatrix[index].htmlAfter;
        }

        return renderText;
    };


    /**
     *
     *
     *      Handlers
     *
     *
     */

    onSaveClick = async (gotoFile) => {

        try {
            // Bunch the file text and the parts/denotations
            const data = {
                text: this.state.fileData,
                parts: this.state.parts,
                fileState: (this.state.fileState === 'UnReviewed')
                    ? 'Under Way' : this.state.fileState
            };

            await Promise.all([
                request(`api/file-store/${this.state.user}/${this.state.userFile}`, {
                    method: 'POST',
                    body: JSON.stringify(data),
                    headers: {
                        "Content-Type": "application/json; charset=utf-8",
                    },
                })
            ]);

            toast.success('Saved ' + this.state.userFile);

            let pageLocation = `/?user=${this.state.user}`;
            if (gotoFile) {
                pageLocation = `/fileViewer?user=${this.state.user}&file=${gotoFile}`;
                this.props.history.push(pageLocation);
                this.initViewer(this.state.user, gotoFile);
            }

            this.props.history.push(pageLocation);
        } catch (e) {
            toast.error('Error: ' + e.toString());
        }
    };

    onCancelClick = async (gotoFile) => {

        let pageLocation = `/?user=${this.state.user}`;
        if (gotoFile) {
            pageLocation = `/fileViewer?user=${this.state.user}&file=${gotoFile}`;
            this.props.history.push(pageLocation);
            this.initViewer(this.state.user, gotoFile);
        }

        this.props.history.push(pageLocation);
    };


    /**
     *
     *
     *      Business Logic
     *
     *
     */

    // Styles for each of the partsOptions/denotation types are created dynamically for classNames to use as
    // background-colors and such

    createDynamicStyles = () => {

        let newStyles = '';
        forEach(this.state.partOptions, (part) => {
            newStyles += " .part-color-" + part.type + " { background-color: " + part.color + "; user-select: none; } ";
        });

        return newStyles;
    };


    // The fileDataMatrix is made as an array of object, one per txt file char, which contains data about each
    // character like how it would be rendered in html and what line in the txt file on which it appears.  This data
    // doesn't change as a result any user action and is directly derived from the char in the txt file with a map.

    createFileDataMatrix = (fileData) => {

        const fileDataMatrix = [];
        let currentLineNumber = 0;

        forEach(fileData, (character) => {
            fileDataMatrix.push({
                char: character,
                renderChar: this.findRenderChar(character),
                lineNumber: currentLineNumber,
            });

            if (character === '\n') {
                currentLineNumber++;
            }
        });

        return fileDataMatrix;
    };


    // The fileDecorationMatrix is an array that mirrors the fileDataMatrix.  Each object in the fileDataMatrix has
    // a parallel object in the fileDecorationMatrix.  This array hold all the mutable data that results from user
    // actions like highlighting a range of char.  It contains the html to render before and after a given char as
    // well as if any given char is currently in a range of some defined part (isTyped).  isTyped data helps to prevent
    // attempts to overlap denotation parts

    createFileDecorationMatrixFromParts = (fileDataMatrix, parts) => {

        const FileDecorationMatrix = map(fileDataMatrix, () => ({
            htmlBefore: '',
            htmlAfter: '',
            isTyped: false
        }));

        forEach(parts, (part) => {
            FileDecorationMatrix[part.start].htmlBefore = `<span id="part_${part.id}" class="typedText part-color-${part.type}" title="${part.type}" onClick="var deleteTokens = document.getElementsByClassName('partDeleteToken'); for(var i=0, il = deleteTokens.length; i<il; i++) { deleteTokens[i].style.display = 'none'; } document.getElementById('deleteToken_${part.id}').style.display = 'block'; setTimeout(function() {var target = document.getElementById('deleteToken_${part.id}'); if (target) {target.style.display = 'none'}}, 2000);" >`;
            FileDecorationMatrix[part.end].htmlAfter = '</span>';

            forEach(slice(FileDecorationMatrix, part.start, part.end + 1), (fileDecoratonNode) => {
                fileDecoratonNode.isTyped = true;
            });
        });

        return FileDecorationMatrix;
    };


    /**
     *
     *
     *      Alt Renders
     *
     *
     */

    availableFileStateOptions = {
        'UnReviewed':[
                "UnReviewed",
                "Under Way"
            ],
        'Under Way': [
                "Under Way",
                "Help Needed",
                "Complete"
            ],
        'Help Needed': [
                "Help Needed",
                "Under Way",
            ],
        'Complete': [
                "Complete",
                "Under Way",
            ]
    };

    renderOptionSection = () => {

        return (
            <div className="optionSection">

                <Select
                    key={`select_${this.state.fileState}`}
                    value={this.state.fileState}
                    className="stateSelect"
                    placeholder={"Select State"}
                    size="small"
                    onChange={this.setFileState}
                >
                    {
                        map(this.availableFileStateOptions[this.state.fileState], state => {
                            return <Select.Option key={state} label={state} value={state}/>
                        })
                    }
                </Select>

                <Button.Group type="primary" size="small" className="buttonGroup">
                    <Button
                        className="nextPrev"
                        type="primary"
                        size="small"
                        icon="arrow-left"
                        onClick={() => (this.onSaveClick(this.state.prevFile))}
                        disabled={!this.state.prevFile}
                    />
                    <Button
                        className="save"
                        type="primary"
                        size="small"
                        onClick={() => (this.onSaveClick())}
                    >Save</Button>
                    <Button
                        className="nextPrev"
                        type="primary"
                        size="small"
                        icon="arrow-right"
                        onClick={() => (this.onSaveClick(this.state.nextFile))}
                        disabled={!this.state.nextFile}
                    />
                </Button.Group>

                <Button.Group type="info" size="small" className="buttonGroup">
                    <Button
                        className="nextPrev"
                        type="info"
                        size="small"
                        plain={true}
                        icon="arrow-left"
                        onClick={() => (this.onCancelClick(this.state.prevFile))}
                        disabled={!this.state.prevFile}
                    />
                    <Button
                        className="cancel"
                        type="info"
                        plain={true}
                        size="small"
                        onClick={() => (this.onCancelClick())}
                    >Cancel</Button>
                    <Button
                        className="nextPrev"
                        type="info"
                        plain={true}
                        size="small"
                        icon="arrow-right"
                        onClick={() => (this.onCancelClick(this.state.nextFile))}
                        disabled={!this.state.nextFile}
                    />
                </Button.Group>

                <div className="fileLabel">
                    {`${this.state.user} / ${this.state.userFile}`}
                </div>

                {/*language=CSS*/}
                <style>
                    {`
                        .optionSection {
                            padding: 0.375rem;
                            margin-bottom: 0.375rem;
                            user-select: none;
                        }

                        .buttonGroup {
                            margin-top: 0.375rem;
                            width: 100%;
                        }

                        .save, .cancel {
                            user-select: none;
                            width: 70%;
                        }

                        .nextPrev {
                            user-select: none;
                            width: 15%;
                            text-align: center;
                        }

                        .stateSelect {
                            user-select: none;
                            width: 100%;
                        }

                        .fileLabel {
                            margin-top: 0.5rem;
                            margin-right: 0.5rem;
                            text-align: center;
                            text-decoration: underline;
                            user-select: none;
                        }

                        @media only screen and (max-width: 800px) {
                            .el-button + .el-button {
                                margin-left: 0rem;
                            }
                        }

                        @media only screen and (min-width: 800px) {
                            .optionSection {
                                /*display: flex;*/
                                /*flex-direction: row-reverse;*/

                                text-align: right;
                            }

                            .buttonGroup {
                                margin-top: 0rem;
                                margin-left: 0.25rem;
                                width: 8rem;
                                vertical-align: top;
                            }

                            .save, .cancel {
                                width: 4rem;
                                user-select: none;
                            }

                            .nextPrev {
                                width: 2rem;
                                user-select: none;
                            }

                            .stateSelect {
                                width: 12rem;
                                user-select: none;
                            }

                            .fileLabel {
                                margin-top: 0.375rem;
                                width: 100%;
                                text-align: right;
                            }
                        }
                    `}
                </style>
            </div>
        )
    };


    /**
     *
     *
     *      Main Render
     *
     *
     */

    render() {

        console.log('   DEBUG: this.state = ', this.state);

        //  Render Loading screen if not ready
        if (!this.state.fileData
            || !this.state.user
            || !this.state.userFile) {
            return (
                <div>
                    <div className="loadingSection" >
                        <Loading
                            text={"Loading..."}
                        />
                    </div>

                    { /*language=CSS*/ }
                    <style>
                        {`
                            .loadingSection {
                                padding-top: 5rem;
                                text-align: center;
                            }
                        `}
                    </style>
                </div>
            );
        }

        //  Fabricate the html to render and render paper area
        const htmlFileData = this.getRenderText(this.state.fileDecorationMatrix);

        return (
            <div>
                <div className="fileViewer">
                    {this.renderOptionSection()}

                    <div className="fileSection">
                        <div
                            id="fileTextPaper"
                            className='paper'
                            dangerouslySetInnerHTML={{ __html: htmlFileData }}
                        />
                        <PartSelectionTool
                            partOptions={this.state.partOptions}
                            parts={this.state.parts}
                            setPart={this.setPart}
                            clearPart={this.clearPart}
                            fileStates={this.state.fileStates}
                        />
                    </div>
                </div>

                { /*language=CSS*/ }
                <style>
                    {`
                        .fileViewer {
                            background-color: white;
                            user-select: none;
                        }

                        .fileSection {
                            background-color: var(--color-white);
                            margin-top: 5px;
                            padding: 5px;

                            font-family: var(--primary-font);
                            font-size: var(--font-weight-normal);
                        }

                        pre {
                            display: inline;
                        }

                        /*************  create the highlight styles from the partOptions list  */
                        ${ this.createDynamicStyles() }

                        .typedText {
                            cursor: pointer;
                            border: 1px solid black;
                        }

                        .typedText:hover {
                            border: 3px solid black;
                        }

                        .labeledTextFocused {
                            border: 3px solid black;
                        }

                        /*************  From: https://paulund.co.uk/learn-how-to-create-different-css-box-shadow-effects  */
                        .paper {
                            font-size: 12px;
                            font-family: var(--ternary-font);
                            min-height:200px;
                            background:#FFF;
                            border: 1px solid black;
                            margin: 0px 0px 20px;
                            padding: 20px 20px 40px;
                            position:relative;
                            box-shadow:0 3px 6px rgba(0, 0, 0, 0.4), 0 0 40px rgba(0, 0, 0, 0.1) inset;
                            word-wrap: break-word;
                            user-select: text;
                        }

                        .paper:before, .paper:after {
                            content:"";
                            position:absolute;
                            z-index:-1;
                            box-shadow:0 0 30px rgba(0,0,0,0.9);
                            top:0;
                            bottom:0;
                            left:10px;
                            right:10px;
                            border-radius:100px / 10px;
                        }

                        .paper:after {
                            right:10px;
                            left:auto;
                            /*transform:skew(8deg) rotate(3deg);*/
                        }
                    `}
                </style>
            </div>
        );
    }
}

export default withRouter(FileViewer);
