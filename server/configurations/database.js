const { connect } = require('mongoose');
async function connectDatabase() {
    try {
        await connect(`${process.env.DATABASE_HOST}/${process.env.DATABASE_NAME}`);
        return true;
    } catch(error) {
        return false;
    }
}

module.exports = { connectDatabase };