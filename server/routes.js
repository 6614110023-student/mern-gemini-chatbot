const { Router } = require('express');

function initializeRouter(passport, controller) {
    const router = Router();
    router.route('/account')
        .get(controller.getAccount)
        .post(controller.postAccount)
        .delete(passport.authenticate('jwt', { session: false }), controller.deleteAccount);
    router.route('/authentication')
        .post(controller.postAuthentication)
        .delete(passport.authenticate('jwt', { session: false }), controller.deleteAuthentication);
    router.route('/chats')
        .get(passport.authenticate('jwt', { session: false }), controller.getChats)
        .delete(passport.authenticate('jwt', { session: false }), controller.deleteChats);
    router.route('/chat')
        .get(passport.authenticate('jwt', { session: false }), controller.getChat)
        .post(passport.authenticate('jwt', { session: false }), controller.postChat)
        .patch(passport.authenticate('jwt', { session: false }), controller.patchChat)
        .delete(passport.authenticate('jwt', { session: false }), controller.deleteChat);
    return router;
}

module.exports = { initializeRouter };