const { Strategy, ExtractJwt } = require('passport-jwt');

function configPassport(passport, Account) {
    const extractor = (req) => {
        let token = null;
        if(req.cookies)
            token = req?.cookies?.token;
        return token;
    }
    const options = {
        jwtFromRequest: extractor,
        secretOrKey: process.env.JWT_KEY
    };
    async function verify(payload, done) {
        try {
            const accountFound = await Account.findById(payload.accountId).exec();
            if(!accountFound)
                return done(null, false);
            done(null, { accountId: accountFound._id });
        } catch(error) {
            done(error, false);
        }
    }
    const strategy = new Strategy(options, verify);
    passport.use(strategy);
}

module.exports = { configPassport };