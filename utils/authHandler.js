let jwt = require('jsonwebtoken')
let userController = require("../controllers/users");

function normalizeRoleName(roleName = '') {
    let normalizedRoleName = roleName.trim().toUpperCase();
    if (normalizedRoleName === 'MODERATOR') {
        return 'MOD';
    }
    return normalizedRoleName;
}

module.exports = {
    checkLogin: function (req, res, next) {
        try {
            let token = req.cookies?.token;
            if (token) {
                token = req.cookies.token
            }
            else {
                let authorizationToken = req.headers.authorization;
                if (!authorizationToken || !authorizationToken.startsWith("Bearer ")) {
                    return res.status(403).send({
                        message: "ban chua dang nhap"
                    })
                }
                token = authorizationToken.split(' ')[1];
            }
            let result = jwt.verify(token, 'HUTECH');
            if (result.id && result.exp > Date.now()) {
                req.userId = result.id;
                return next();
            } else {
                return res.status(403).send({
                    message: "ban chua dang nhap"
                })
            }
        } catch (error) {
            return res.status(403).send({
                message: "ban chua dang nhap"
            })
        }
    },
    checkRole: function (...requiredRole) {
        let normalizedRequiredRoles = requiredRole.map(normalizeRoleName);
        return async function (req, res, next) {
            try {
                let userId = req.userId;
                let getUser = await userController.FindByID(userId);
                let roleName = normalizeRoleName(getUser?.role?.name);
                if (roleName === 'ADMIN' || normalizedRequiredRoles.includes(roleName)) {
                    req.userRole = roleName;
                    return next()
                }
                return res.status(403).send({
                    message: "ban khong co quyen"
                })
            } catch (error) {
                return res.status(403).send({
                    message: "ban khong co quyen"
                })
            }
        }
    }
}