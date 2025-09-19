import React from "react";



/**
 *
 *
 *      ComponentTemplate
 *
 *
 **/

class ComponentTemplate extends React.Component {

    /**
     *
     *
     *      Guts
     *
     *
     **/

    static propTypes = {

    };

    static defaultProps = {

    };

    getBlankState = () => ({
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
                <div className="componentTemplate">
                    My Component
                </div>

                { /*language=CSS*/ }
                <style>
                    {`
                        .componentTemplate {
                            background-color: lawngreen;
                        }
                    `}
                </style>
            </div>
        );
    }
}

export default ComponentTemplate;
