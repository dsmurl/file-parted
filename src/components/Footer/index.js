import React from 'react';
import PropTypes from 'prop-types';    // eslint-disable-line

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
                <div className="footer">
                    File-Parted Dsmurl@2018
                </div>

                { /*language=CSS*/ }
                <style>
                    {`
                        .footer {
                            position: fixed;
                            left: 0;
                            bottom: 0;
                            width: 100%;
                            background-image: linear-gradient(to right, var(--color-light-blue), var(--color-light-blue), var(--color-light-green));
                            border-top: 1px solid var(--color-gray-02);
                            font-weight: var(--font-weight-normal);
                            padding: 0.5rem;
                            user-select: none;
                        }
                    `}
                </style>
            </div>
        );
    }
}

export default Header;
