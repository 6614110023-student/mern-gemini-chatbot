const { Schema } = require('mongoose');

const types = {
    unique: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    string: {
        type: String,
        required: true,
        trim: true
    },
    number: {
        type: Number,
        required: true
    }
};

const accountSchema = new Schema({
    username: types.unique,
    password: types.string,
    geminiChats: [{
        title: types.string,
        model: types.string,
        totalMessage: types.number,
        history: [{
            index: types.number,
            role: types.string,
            parts: [{
                text: types.string
            }]
        }]
    }]
});

module.exports = { accountSchema };