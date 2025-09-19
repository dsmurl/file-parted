import React from 'react';
import PropTypes from 'prop-types';    // eslint-disable-line
import FileViewer from '../../components/FileViewer';

/**
 *
 *
 *      FileViewerPage
 *
 *
 **/

class FileViewerPage extends React.Component {

    /**
     *
     *
     *      Guts
     *
     *
     **/

    static propTypes = {};    // eslint-disable-line

    getBlankState = () => ({});

    constructor(props) {
        super(props);

        this.state = this.getBlankState();
    }


    /**
     *
     *
     *      Business Logic
     *
     *
     */


    /**
     *
     *
     *      Alt Renders
     *
     *
     */


    /**
     *
     *
     *      Main Render
     *
     *
     */

    render() {
        return (
            <div>
                <div className="fileViewerPage">
                    <FileViewer
                        fileData={this.state.fileData}
                        parts={this.state.parts}
                        fileStates={this.state.fileStates}
                        user={this.state.user}
                        userFile={this.state.userFile}
                    />
                </div>

                { /*language=CSS*/ }
                <style>
                    {`
                        .fileViewerPage {
                            background-color: white;
                            padding: 10px;
                            user-select: none;
                        }

                        .pageLabel {
                            user-select: none;
                        }
                    `}
                </style>
            </div>
        );
    }
}

export default FileViewerPage;
