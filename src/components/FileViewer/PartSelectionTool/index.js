import React from "react";
import PropTypes from 'prop-types';    // eslint-disable-line
import map from "lodash/map";
import find from "lodash/find";

import { toast } from 'react-toastify';
import KeyHandler, { KEYPRESS } from 'react-key-handler';
import 'element-theme-default';


/**
 *
 *
 *      PartSelectionTool
 *
 *
 **/

class PartSelectionTool extends React.Component {

    /**
     *
     *
     *      Guts
     *
     *
     **/

    test = true;

    static propTypes = {
        partOptions: PropTypes.object,
        parts: PropTypes.array,
        setPart: PropTypes.func,
        clearPart: PropTypes.func,
        fileState: PropTypes.string,
        fileStates: PropTypes.array,
    };


    static defaultProps = {

    };

    getBlankState = () => ({
        hoveredText: '',
        hoverTextColor: ''
    });

    constructor(props) {
        super(props);

        this.state = this.getBlankState();
    }


    /**
     *
     *
     *      Handlers
     *
     *
     */

    createPartClickHandler = (partType) => () => {

        const targetRange = this.getSelectionCharOffsetsWithin();

        if (!targetRange || (targetRange.start > targetRange.end)) {
            toast.info('Select some text');
            return;
        }

        this.props.setPart(targetRange, partType);
    };

    createPartClearHandler = (part) => () => {
        this.props.clearPart(part);
        this.setHoverText('', '');
    };

    onKeyPressedHandler = (event) => {
        event.preventDefault();
        const keyPressed = parseInt(event.key);
        const targetOption = find(this.props.partOptions, (option) => (
            `${option.index}` === `${keyPressed}`
        ));

        this.createPartClickHandler(targetOption.type)();
    };


    /**
     *
     *
     *      Business Logic
     *
     *
     */

    getSelectionCharOffsetsWithin = () => {

        ////    Help From:   https://stackoverflow.com/questions/7991474/calculate-position-of-selected-text-javascript-jquery
        const element = document.getElementById('fileTextPaper');

        try {
            var start = 0, end = 0;
            var sel, range, priorRange;
            if (typeof window.getSelection !== "undefined") {
                range = window.getSelection().getRangeAt(0);
                priorRange = range.cloneRange();
                priorRange.selectNodeContents(element);
                priorRange.setEnd(range.startContainer, range.startOffset);
                start = priorRange.toString().length;
                end = start + range.toString().length;
            } else if (typeof document.selection !== "undefined" &&
                (sel = document.selection).type !== "Control") {
                range = sel.createRange();
                priorRange = document.body.createTextRange();
                priorRange.moveToElementText(element);
                priorRange.setEndPoint("EndToStart", range);
                start = priorRange.text.length;
                end = start + range.text.length;
            }
        } catch (e) {
            return null;
        }

        this.clearSelection();

        const foundRange = {
            start: start,
            end: end - 1        // Last char select is one over
        };

        return foundRange;
    };

    clearSelection = () => {
        if (window.getSelection) {window.getSelection().removeAllRanges();}
        else if (document.selection) {document.selection.empty();}
    };

    setHoverText = (text, label) => {
        this.setState({
            hoveredText: text,
            hoverTextColor: label
        })
    };

    setPartHighlight = (id) => {
        document.getElementById(`part_${id}`).style.borderWidth = "3px";
        document.getElementById(`part_${id}`).style.borderColor = "red";
    };

    unsetPartHighlight = (id) => {

        const targetElement = document.getElementById(`part_${id}`);
        if (targetElement) {
            targetElement.style.borderWidth = "thin";
            targetElement.style.borderColor = "black";
        }
    };


    /**
     *
     *
     *      Alt Renders
     *
     *
     */

    renderPartToken = (part) => {

        const targetPartOption = this.props.partOptions[part.type];
        const color = targetPartOption ? targetPartOption.color : "grey";

        return (
            <div key={part.id}>
                <div
                    className={`partsListing_${part.id} partDeleteToken`}
                    id={`deleteToken_${part.id}`}
                    onClick={this.createPartClearHandler(part)}
                    onMouseOver={() => this.setPartHighlight(part.id)}
                    onMouseLeave={() => this.unsetPartHighlight(part.id)}
                >
                    Delete?
                </div>

                {/*language=CSS*/}
                <style>
                    {`
                        .partsListing_${part.id} {
                            display: none;
                            font-size: 1rem;
                            border: 1px solid black;
                            border-radius: 2px;
                            padding: 10px 10px;
                            cursor: pointer;
                            box-shadow: 2px 3px 10px -2px black;
                            user-select: none;
                            text-align: center;
                            width: 7rem;
                            margin: 0.25rem auto;
                            background-color: ${color};
                        }

                        .partsListing_${part.id}:hover {
                            font-weight: bold;
                        }
                    `}
                </style>
            </div>
        );
    };


    /**
     *
     *
     *      Main Render
     *
     *
     */

    render() {

        let keyPressIndex = 1;
        const keyMap = map(this.props.partOptions, (option) => {
            return `${option.index}`;
        });

        return (
            <div className="partSelectionToolStickyWrapper">

                <div className='column'>
                    <KeyHandler
                        keyEventName={KEYPRESS}
                        keyValue={keyMap}
                        onKeyHandle={this.onKeyPressedHandler}
                    />

                    {
                        // The divs for deleting each defined part are created here yet
                        // start hidden until that part is clicked on
                        map(this.props.parts, (part) => (this.renderPartToken(part)))
                    }

                    <div className="partSelectionTool">
                        {
                            map(this.props.partOptions, (partOption) => {
                                return (
                                    <div
                                        key={partOption.type + '_' + partOption.color.replace("#", '')}
                                        onKeyDown={(event) => {
                                            console.log('   event: ', event.key, keyPressIndex);
                                        }}
                                    >
                                        <div
                                            className={`partButton part-color-${partOption.type}`}
                                            onMouseUp={this.createPartClickHandler(partOption.type)}
                                        >
                                            {(partOption.text && (partOption.text != null)) ? (<div className="partSelectButton" >:)</div>) : (null)}
                                            - {keyPressIndex++} {partOption.type} -
                                        </div>
                                    </div>
                                )
                            })
                        }
                    </div>
                </div>

                { /*language=CSS*/ }
                <style>
                {`
                    .column {
                        display: inline-block;
                    }
                    .partSelectionToolStickyWrapper {
                        float: right;
                        position: -webkit-sticky;
                        position: sticky;
                        bottom: 2.5rem;
                        right: 3rem;
                        user-select: none;
                    }

                    .partSelectionTool {
                        background-color: var(--color-gray-00);
                        border: 1px solid black;
                        border-radius: 2px;
                        padding: 4px 10px;
                        cursor: pointer;
                        /*width: 11rem;*/
                        box-shadow: 2px 3px 10px -2px black;
                        user-select: none;
                    }

                    .partButton {
                        position: relative;
                        display: inline-block;
                        width: 6rem;
                        border: 1px solid black;
                        border-radius: 2px;
                        height: 1.25rem;
                        text-align: center;
                        font-size: 0.75rem;
                        line-height: 1.25rem;
                        margin-bottom: 1px;
                        margin-right: 1px;
                        cursor: pointer;
                    }

                    .partButton:hover {
                        font-weight: bold;
                    }

                    .partSelectButton {
                        position: absolute;
                        border: 1px solid black;
                        font-size: 0.5rem;
                        line-height: 0.5rem;
                        width: 0.625rem;;
                        height: 0.625rem;;
                        border-radius: 7px;
                        left: 7px;
                        top: 4px;
                    }

                    .deleteLabelToken {
                        background-color: white;
                        font-size: 0.1rem;
                        border: 1px solid black;
                        border-radius: 2px;
                        padding: 0px 10px;
                        cursor: pointer;
                        box-shadow: 2px 3px 10px -2px black;
                        user-select: none;
                        margin-bottom: 3px;
                        text-align: center;
                        height: 0.75rem;
                        width: 2rem;
                        margin-left: auto;
                    }

                    @media only screen and (min-width: 525px) {
                        .partButton {
                            width: 10rem;
                        }
                    }
                `}
                </style>
            </div>
        );
    }
}



export default PartSelectionTool;
