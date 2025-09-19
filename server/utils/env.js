const isNil = require('lodash/isNil');

module.exports = (paramName, defaultParam = '') => {
    if (isNil(paramName) || paramName === false) {
        return false;
    }

    const paramValue = process.env[paramName];

    if (typeof paramValue === 'undefined') {
        return defaultParam;
    }

    return paramValue;
};
