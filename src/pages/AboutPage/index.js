import React from 'react';
import PropTypes from 'prop-types';    // eslint-disable-line
import get from "lodash/get";
import request from "../../utils/requestService";
import map from "lodash/map";
import forEach from "lodash/forEach";
import { Button, MessageBox } from "element-react";
import { toast } from "react-toastify";    // eslint-disable-line
// import fileDownload from 'react-file-download';



/**
 *
 *
 *      AboutPage
 *
 *
 **/

class AboutPage extends React.Component {

    /**
     *
     *
     *      Guts
     *
     *
     **/

    static propTypes = {};    // eslint-disable-line

    getBlankState = () => ({
        fileStates: [],

    });

    constructor(props) {
        super(props);

        this.state = this.getBlankState();
    }

    async componentDidMount() {
        const locationQuery = get(this.props, ['location', 'search'], "" );
        const params = new URLSearchParams(locationQuery);
        const passedUser = params.get('user');

        let [ configResponse, usersResponse ] = await Promise.all([
            request('api/config'),
            request('api/users')
        ]);

        this.setState({
            users: usersResponse.users,
            fileStates: configResponse.fileStates,
            partOptions: configResponse.partOptions,
            currentUser: passedUser ? passedUser : ''
        });
    };


    /**
     *
     *
     *      Handlers
     *
     *
     */

    onZipFilesClick = async () => {

        let [ backupResponse ] = await Promise.all([
            request('api/backup')
        ]);

        toast.success(`Backup stored at ${backupResponse.fileName}`);

        // fileDownload(backupResponse, 'filename.zip');
    };


    onClick = () => {
        MessageBox.confirm('This may take 5 to 15 seconds.', 'Backup?', {
            confirmButtonText: 'OK',
            cancelButtonText: 'Cancel',
            type: 'warning'
        }).then(() => {
            this.onZipFilesClick();
        }).catch(() => {

        });
    };




    /**
     *
     *
     *      Business Logic
     *
     *
     */

    createDynamicStyles = () => {
        let newStyles = '';
        forEach(this.state.partOptions, (part) => {
            newStyles += " .part-color-" + part.type + " { background-color: " + part.color + "; user-select: none; } ";
        });

        return newStyles;
    };


    /**
     *
     *
     *      Alt Renders
     *
     *
     */
    renderOptionSection = () => (
        <div className="optionSection">

            <Button
                className="optionPiece zipButton"
                type="info"
                plain={true}
                size="small"
                onClick={this.onClick}
            >
                Backup Files
            </Button>

            <div className="aboutDescription">
                These are setting that are hard coded on the server in ./server/file-store/config.json
            </div>

            { /*language=CSS*/ }
            <style>
                {`
                    .optionSection {
                        padding: 0.375rem;
                        margin-bottom: 0.375rem;
                        display: flex;
                        flex-direction: column-reverse;
                    }

                    .optionPiece {
                        margin-top: 0.375rem;
                        margin-left: 0rem;
                    }

                    .aboutDescription {
                        padding-top: 0.3rem;
                        /*background-color: lawngreen;*/
                    }

                    @media only screen and (max-width: 524px) {
                        .el-button + .el-button {
                            margin-left: 0rem;
                        }
                    }

                    @media only screen and (min-width: 525px) {
                        .optionSection {
                            display: flex;
                            flex-direction: row-reverse;
                        }

                        .optionPiece {
                            width: 6rem;
                            margin-left: 0.375rem;
                            margin-top: 0rem;
                        }
                    }
                `}
            </style>
        </div>
    );

    renderUsers = () => (
        <ul>
            {
                map(this.state.users, (user) => (
                    <li key={`user_${user}`} >{ user }</li>
                ))
            }
        </ul>
    );

    renderFileStates = () => (
        <ul>
            {
                map(this.state.fileStates, (fileState) => (
                    <li key={`file_${fileState}`}>{ fileState }</li>
                ))
            }
        </ul>
    );

    renderParts = () => (
        <div className="partsBlock">
            {
                map(this.state.partOptions, (part) => (
                    <div key={`partsBlock_${part.type}`} className={`part part-color-${part.type}`}>{` ${part.type}  -  ${part.color}`}</div>
                ))
            }

            { /*language=CSS*/ }
            <style>
                {`
                    .partsBlock {
                        margin-top: 5px;
                        padding: 3px 5px 5px 5px;
                    }

                    .part {
                        border: 1px solid black;
                        margin-top: 2px;
                        padding: 5px;
                    }

                    .part:hover {
                        box-shadow: 1px 1px 1px black;
                        font-weight: bold;
                    }
                `}
            </style>
        </div>
    );

    /**
     *
     *
     *      Main Render
     *
     *
     */

    render() {

        return (
            <div className="aboutPage">
                {this.renderOptionSection()}

                <div className="configBlock">
                    Parts:
                    { this.renderParts() }
                </div>

                <div className="configBlock">
                    File States:
                    { this.renderFileStates() }
                </div>

                <div className="configBlock">
                    Users:
                    { this.renderUsers() }
                </div>

                { /*language=CSS*/ }
                <style>
                    {`
                        .aboutPage {
                            background-color: white;
                            padding: 10px;
                            user-select: none;
                            margin-bottom: 4rem;
                        }

                        .configBlock {
                            background-color: var(--color-gray-00);
                            border: 1px solid black;
                            padding: 10px;
                            margin-top: 5px;
                        }

                        ${ this.createDynamicStyles() }
                    `}
                </style>
            </div>
        );
    }
}

export default AboutPage;
