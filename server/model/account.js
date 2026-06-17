const { model } = require('mongoose');
const { accountSchema } = require('./account.schema');
const { accountPlugin } = require('./account.plugin');
accountSchema.plugin(accountPlugin);
const Account = model('Account', accountSchema);

module.exports = { Account };