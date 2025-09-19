import React from 'react';
import PropTypes from 'prop-types';    // eslint-disable-line
import withRouter from 'react-router-dom/withRouter';


/**
 *
 *
 *      Header
 *
 *
 **/

class Header extends React.Component {

    /**
     *
     *
     *      Guts
     *
     *
     **/

    static propTypes = {};    // eslint-disable-line

    getBlankState = () => ({
    });

    constructor(props) {
        super(props);

        this.state = this.getBlankState();
    }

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

    isSelected = (pathUri) => {
        return (window.location.pathname === pathUri);
    };


    /**
     *
     *
     *      Alt Renders
     *
     *
     */

    renderNavItem = (path, title) => (
        <div
            onClick={() => (this.redirectTo(path))}
            className={`
                navItem
                ${(this.isSelected(path)) ? 'selected' : ''}
            `}
        >
            <span>{ title }</span>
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
            <div>
                <div className="header">
                    {this.renderNavItem("/about", "About")}
                    {/*{this.renderNavItem("/fileViewer", "FileViewer")}*/}
                    {this.renderNavItem("/", "FileList")}
                    <div className="navBuffer" />
                </div>

                { /*language=CSS*/ }
                <style>
                    {`
                        .header {
                            background-color: var(--color-light-blue);
                            border-bottom: 1px solid var(--color-gray-02);
                            display: flex;
                            flex-direction: column-reverse;
                            user-select: none;
                        }

                        .navBuffer {
                            background-image: linear-gradient(to right, var(--color-light-blue), var(--color-light-green));
                            width: 2rem;
                        }

                        .navItem {
                            font-weight: var(--font-weight-normal);
                            font-size: 1rem;
                            padding: 0.5rem;
                            text-align: right;
                            background-image: linear-gradient(to right, var(--color-light-blue), var(--color-light-green));
                        }

                        .navItem:hover > span {
                            box-shadow: 0px -2px 0px var(--color-blue) inset;
                        }

                        .selected {
                            font-size: 1rem;
                            /*box-shadow: 0px -1px 0px  var(--color-blue) inset;*/
                            color: #0000FF;
                        }

                        @media only screen and (min-width: 525px) {
                            .header {
                                flex-direction: row-reverse;
                            }

                            .navBuffer {
                                width: 10rem;
                            }

                            .navItem {
                                background: var(--color-light-green);
                                text-align: center;
                                width: 4rem;
                            }
                        }
                    `}
                </style>
            </div>
        );
    }
}

export default withRouter(Header);
