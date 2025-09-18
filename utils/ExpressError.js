class ExpressError extends Error {
    constructor(statusCode, message) {
        super();

        this.message = message;
        this.statusCode = Number(statusCode) || 500;
    }
}
module.exports = ExpressError;