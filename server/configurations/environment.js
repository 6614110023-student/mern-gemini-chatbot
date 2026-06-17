const joi = require('joi');

async function initializeEnvironment({ path }) {
    try {
        require('dotenv').config({ path });
        const environmentSchema = joi.object({
            PORT: joi.number().required(),
            CLIENT_HOST: joi.string().required(),
            DATABASE_HOST: joi.string().required(),
            DATABASE_NAME: joi.string().required(),
            JWT_KEY: joi.string().required(),
            GEMINI_API_KEY: joi.string().required()
        }).unknown();
        await environmentSchema.validateAsync(process.env);
        return true;
    } catch(error) {
        return false;
    }
}

module.exports = { initializeEnvironment };