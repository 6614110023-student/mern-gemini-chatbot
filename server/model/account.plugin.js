const { Types } = require('mongoose');
const argon = require('argon2');

function accountPlugin(schema) {
    // account operators
    schema.statics.canUsernameBeUsed = async function({ username }) {
        return (await this.findOne({ username }).exec()) === null;
    }
    schema.statics.register = async function({ username, password }) {
        // error 11000: duplicate key error
        const hashedPassword = await argon.hash(password);
        await this.create({ username, password: hashedPassword });
    }
    schema.statics.accountVerify = async function({ username, password }) {
        const accountFound = await this.findOne({ username }).exec();
        if(!accountFound) return false;
        if(await argon.verify(accountFound.password, password))
            return accountFound._id.toString();
        return null;
    }
    schema.statics.updatePassword = async function({ accountId, password }) {
        await this.updateOne(
            { _id: accountId },
            { $set: { password: await argon.hash(password) }}
        ).exec();
    }
    schema.statics.deleteAccount = async function({ accountId }) {
        await this.findByIdAndDelete(accountId).exec();
    }

    // chats and messages operators
    // chats
    schema.statics.getChats = async function({ accountId }) {
        const objectFound = await this.findById(accountId, {
            _id: 0,
            username: 0,
            password: 0,
            __v: 0
        }).exec();
        return objectFound.geminiChats.map((object, index) => {
            return {
                id: object._id.toString(),
                title: object.title,
                model: object.model,
                totalMessage: object.totalMessage,
                lastMessage: object.history.length > 0 ? object.history.at(-1) : null
            };
        });
    }
    schema.statics.deleteChats = async function({ accountId }) {
        await this.updateOne(
            { _id: accountId },
            { $set: { geminiChats: [] }}
        );
    }
    // chat
    schema.statics.createChat = async function({ accountId, title, model }) {
        await this.updateOne(
            { _id: accountId },
            { $push: { geminiChats: { title, model, totalMessage: 0 }}}
        );
    }
    schema.statics.getChat = async function({ chatId }) {
        const objectFound = await this.aggregate([
            { $unwind: '$geminiChats' },
            { $match: { 'geminiChats._id': new Types.ObjectId(chatId) }},
            { $project: { _id: 0, geminiChats: 1 }}
        ]);
        return objectFound.length > 0 ? {
            id: objectFound[0].geminiChats._id.toString(),
            title: objectFound[0].geminiChats.title,
            model: objectFound[0].geminiChats.model,
            totalMessage: objectFound[0].geminiChats.totalMessage,
            history: objectFound[0].geminiChats.history
        } : null;
    }
    schema.statics.updateTitle = async function({ chatId, title }) {
        const objectFound = await this.aggregate([
            { $unwind: '$geminiChats' },
            { $match: { 'geminiChats._id': new Types.ObjectId(chatId) }}
        ]);
        await this.updateOne(
            { _id: objectFound[0]._id },
            { $set: { 'geminiChats.$[chat].title': title }},
            { arrayFilters: [{ 'chat._id': chatId }] }
        );
    }
    schema.statics.updateModel = async function({ chatId, model }) {
        const objectFound = await this.aggregate([
            { $unwind: '$geminiChats' },
            { $match: { 'geminiChats._id': new Types.ObjectId(chatId) }}
        ]);
        await this.updateOne(
            { _id: objectFound[0]._id },
            { $set: { 'geminiChats.$[chat].model': model }},
            { arrayFilters: [{ 'chat._id': chatId }] }
        );
    }
    schema.statics.deleteChat = async function({ chatId }) {
        const objectFound = await this.aggregate([
            { $unwind: '$geminiChats' },
            { $match: { 'geminiChats._id': new Types.ObjectId(chatId) }}
        ]);
        await this.updateOne(
            {  _id: objectFound[0]._id },
            { $pull: { geminiChats: { _id: new Types.ObjectId(chatId) }}}
        );
    }
    // history
    schema.statics.sendMessage = async function({ chatId, role, message }) {
        const objectFound = await this.aggregate([
            { $unwind: '$geminiChats' },
            { $match: { 'geminiChats._id': new Types.ObjectId(chatId) }},
        ]);
        await this.updateOne(
            { _id: objectFound[0]._id },
            {
                $push: { 'geminiChats.$[chat].history': {
                    index: objectFound[0].geminiChats.totalMessage,
                    role: role,
                    parts: [{ text: message }]
                }},
                $set: { 'geminiChats.$[chat].totalMessage': objectFound[0].geminiChats.totalMessage + 1 }
            },
            { arrayFilters: [{ 'chat._id': chatId }] }
        );
    }
    schema.statics.getHistory = async function({ chatId }) {
        const objectFound = await this.aggregate([
            { $unwind: '$geminiChats' },
            { $match: { 'geminiChats._id': new Types.ObjectId(chatId) } },
            { $project: { 'geminiChats.history': 1 }}
        ]);
        return objectFound[0].geminiChats.history.length > 0 ? 
            objectFound[0].geminiChats.history.map((message, index) => {
                return {
                    id: message._id.toString(),
                    index: message.index,
                    role: message.role,
                    parts: [{ 
                        id: message.parts[0]._id.toString(),
                        text: message.parts[0].text 
                    }]
                };
            }) : [];
    }
    schema.statics.deleteMessage = async function({ messageId }) {
        const objectFound = await this.aggregate([
            { $unwind: '$geminiChats' },
            { $unwind: '$geminiChats.history' },
            { $match: { 'geminiChats.history._id': new Types.ObjectId(messageId) }}
        ]);
        await this.updateOne(
            { _id: objectFound[0]._id },
            { 
                $pull: { 
                    'geminiChats.$[chat].history': { index: { $gte: objectFound[0].geminiChats.history.index }}
                },
                $set: { 'geminiChats.$[chat].totalMessage': objectFound[0].geminiChats.history.index }
            },
            { arrayFilters: [{ 'chat._id': objectFound[0].geminiChats._id.toString() }]}
        );
    }
}

module.exports = { accountPlugin };