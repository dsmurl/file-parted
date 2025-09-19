import React from 'react';

import request from '../../utils/requestService';
import map from 'lodash/map';
import get from 'lodash/get';
import orderBy from 'lodash/orderBy';
// import { guid } from '../../utils/utils';

import { toast } from 'react-toastify';
import { Select, Loading, Icon } from 'element-react';
import 'element-theme-default';


/**
 *
 *
 *      FileListPage
 *
 *
 **/

class FileListPage extends React.Component {

    /**
     *
     *
     *      Guts
     *
     *
     **/

    static propTypes = {};    // eslint-disable-line

    getBlankState = () => ({
        userFiles: null,
        userManifestData: [],
        config: {},
        users: [],
        currentUser: '',
        nextLocation: '',
        loading: true,
        sort: {
            sortField: '',
            sortOrder: 0
        }
    });

    constructor(props) {

        super(props);

        this.state = this.getBlankState();
    }

    async componentDidMount() {

        try {
            const locationQuery = get(this.props, ['location', 'search'], "" );
            const params = new URLSearchParams(locationQuery);
            const passedUser = params.get('user');

            let [userListing, config] = await Promise.all([
                request('api/users'),
                request('api/config')
            ]);

            this.setState({
                users: userListing.users,
                config,
                currentUser: passedUser ? passedUser : '',
                loading: false
            }, () => (this.onChangeUesr(passedUser)));
        } catch (e) {
            toast.error('Error: componentDidMount network calls. ' + e.toString());
        }
    };


    /**
     *
     *
     *      Handlers
     *
     *
     */

    onChangeUesr = (selection) => {

        if (selection) {
            this.setState({ loading: true },
                async () => {

                    let [ userFilesResponse ] = await Promise.all([
                        request('api/file-store/' + selection),
                    ]);

                    const userFiles = userFilesResponse.userFiles;
                    const userManifestData = userFilesResponse.userManifestData;

                    const decoratedUserFiles = map(userFiles, (fileName) => ({
                        id: `${selection}/${fileName}`,
                        fileName: fileName,
                        fileState: userManifestData[`${selection}/${fileName}`]
                            ? userManifestData[`${selection}/${fileName}`].state : "UnReviewed",
                        updateUser: userManifestData[`${selection}/${fileName}`]
                            ? userManifestData[`${selection}/${fileName}`].updateUser : '-'
                    }));

                    this.setState({
                            userFiles: decoratedUserFiles,
                            userManifestData: userManifestData,
                            currentUser: selection,
                            loading: false
                        }
                    );
                }
            );
        }
    };

    onClickFile = (user, fileElement) => {

        this.redirectTo(`/fileViewer?user=${user}&file=${fileElement.fileName}`);
    };

    redirectTo = (pageLocation) => {

        this.props.history.push(pageLocation);
    };

    /**
     *
     *
     *      Business Logic
     *
     *
     */

    setSort = (column) => {

        const newSort = Object.assign({}, this.state.sort);

        if (newSort.sortField === column) {
            newSort.sortOrder = newSort.sortOrder*(-1);
        } else {
            newSort.sortField = column;
            newSort.sortOrder = -1;
        }

        this.setState({
            sort: newSort
        });
    };


    sortFileList() {

        let userFileListing = this.state.userFiles;
        userFileListing = orderBy(userFileListing, [this.state.sort.sortField],[(this.state.sort.sortOrder === 1) ? 'asc' : 'desc']); // Use Lodash to sort array by 'name'

        return userFileListing;
    }


    /**
     *
     *
     *      Alt Renders
     *
     *
     */

    renderUserFiles = () => {

        const userFileListing = this.sortFileList();

        return (
            <div>
                {
                    map(userFileListing, (fileElement) => {

                        return (
                            <div
                                className="fileRow"
                                key={fileElement.id}
                                onClick={() => {
                                    this.onClickFile(this.state.currentUser, fileElement);
                                }}
                            >
                                <div className="fileNameLabel">{ fileElement.fileName }</div>
                                <div className="updateUserLabel">
                                    {/*{ fileElement.updateUser }*/}
                                </div>
                                <div className="fileStateLabel"><span className={`box ${fileElement.fileState}`}>{ fileElement.fileState }</span></div>
                            </div>
                        )
                    })
                }

                { /*language=CSS*/ }
                <style>
                    {`
                        .fileRow {
                            background-color: white;
                            border-left: 1px solid black;
                            border-right: 1px solid black;
                            border-bottom: 1px solid black;
                            padding-top: 0.2rem;
                            padding-bottom: 0.2rem;
                            padding-left: 1rem;
                            cursor: pointer;
                        }

                        .fileRow:hover {
                            box-shadow: 1px 1px 1px black;
                            font-weight: bold;
                        }

                        .fileNameLabel {
                            display: inline-block;
                            width: 30%;
                        }

                        .updateUserLabel {
                            display: inline-block;
                            width: 30%;
                        }

                        .fileStateLabel {
                            display: inline-block;
                            width: 35%;
                            text-align: right;
                        }

                        .box {
                            border: 1px solid black;
                            background-color: white;
                            border-radius: 4px;
                            padding: 0px 5px;
                        }

                        .UnReviewed {
                            color: black;
                            background-color: white;
                        }

                        .Under {
                            color: black;
                            background-color: lightgreen;
                        }

                        .Help {
                            color: black;
                            background-color: orange;
                        }

                        .Complete {
                            color: grey;
                            background-color: white;
                            border: grey;
                        }
                    `}
                </style>
            </div>
        );
    };


    getSortIcon = (sortField) => {

        if (this.state.sort.sortField === sortField) {
            return (this.state.sort.sortOrder === 1)
                ? 'caret-top' : 'caret-bottom';
        } else {
            return 'd-caret'
        }
    };

    renderFileListing = () => {

        if (!this.state.userFiles) {
            return (<h3><center>Select a user above</center></h3>);
        }

        return (
            <div>
                <div className="userBlock" key={`userFiles_${this.state.currentUser}`}>
                    <div className="userLabelRow">
                        {this.state.currentUser}
                    </div>

                    <div className="userFileHeading">
                        <div className="fileNameHeader">File Name <span className="sortIcon" onClick={() => (this.setSort("fileName"))} ><Icon name={this.getSortIcon("fileName")} /></span></div>
                        <div className="updateUserHeader">
                            {/*Update User<span className="sortIcon" onClick={() => (this.setSort("updateUser"))} ><Icon name={this.getSortIcon("updateUser")} /></span>*/}
                        </div>
                        <div className="fileStateHeader">File State <span className="sortIcon" onClick={() => (this.setSort("fileState"))} ><Icon name={this.getSortIcon("fileState")} /></span></div>
                    </div>
                    { this.renderUserFiles() }
                </div>

                { /*language=CSS*/ }
                <style>
                    {`
                        .userFileHeading {
                            background-color: var(--color-gray-01);
                            border: 1px solid black;
                            padding-top: 0.2rem;
                            padding-bottom: 0.2rem;
                            padding-left: 1rem;
                        }

                        .fileNameHeader {
                            display: inline-block;
                            font-size: 1.25rem;
                            width: 30%;
                        }

                        .updateUserHeader {
                            display: inline-block;
                            font-size: 1.25rem;
                            width: 30%;
                        }

                        .fileStateHeader {
                            display: inline-block;
                            font-size: 1.25rem;
                            width: 35%;
                            text-align: right;
                        }

                        .sortIcon {
                            font-size: 1rem;
                            vertical-align: middle;
                            cursor: pointer;
                        }

                        .userBlock {
                            background-color: var(--color-light-blue);
                            border: 1px solid black;
                            padding: 5px;
                            margin-bottom: 4rem;
                        }

                        .userLabelRow {
                            font-weight: bold;
                            padding: 5px;
                        }
                    `}
                </style>
            </div>
        );
    };

    renderOptionSection = () => (
        <div className="optionSection">

            <Select
                value={this.state.currentUser}
                className="optionButton userSelect"
                placeholder={"Select User"}
                size="small"
                onChange={this.onChangeUesr}
            >
                {
                    this.state.users.map(user => {
                        return <Select.Option key={user} label={user} value={user} />
                    })
                }
            </Select>

            { /*language=CSS*/ }
            <style>
                {`
                    .optionSection {
                        padding: 0.375rem;
                        margin-bottom: 0.375rem;
                        display: flex;
                        flex-direction: column-reverse;
                    }

                    .optionButton {
                        margin-top: 0.375rem;
                        margin-left: 0rem;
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

                        .optionButton {
                            width: 6rem;
                            margin-left: 0.375rem;
                            margin-top: 0rem;
                        }

                        .userSelect {
                            width: 10rem;
                        }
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

        //  Render Loading screen if not ready
        if (this.state.loading) {
            return (
                <div>
                    <div className="loadingSection" >
                        <Loading text={"Loading..."} />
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

        return (
            <div>
                <div className="fileListPage">
                    {this.renderOptionSection()}
                    {this.renderFileListing()}
                </div>

                { /*language=CSS*/ }
                <style>
                    {`
                        .fileListPage {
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

export default FileListPage;
