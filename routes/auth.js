var express = require("express");
var router = express.Router();
let userController = require('../controllers/users')
let { RegisterValidator, ChangePasswordValidator, validationResult } = require('../utils/validatorHandler')
let { CheckLogin } = require('../utils/authHandler')
let jwt = require('jsonwebtoken')
let fs = require('fs')
let path = require('path')

// Đọc private key RSA 2048-bit để ký JWT (RS256)
const privateKey = fs.readFileSync(path.join(__dirname, '../private.key'), 'utf8');

// Role mặc định khi đăng ký (role "user" đã seed vào DB)
const DEFAULT_ROLE_ID = "69b8c657582b4a1b2e397423";

// POST /api/v1/auth/register
router.post('/register', RegisterValidator, validationResult, async function (req, res, next) {
    try {
        let newItem = await userController.CreateAnUser(
            req.body.username,
            req.body.password,
            req.body.email,
            DEFAULT_ROLE_ID
        )
        res.status(201).send({
            message: "Đăng ký thành công",
            data: {
                _id: newItem._id,
                username: newItem.username,
                email: newItem.email
            }
        });
    } catch (err) {
        res.status(400).send({ message: err.message });
    }
})

// POST /api/v1/auth/login
router.post('/login', async function (req, res, next) {
    try {
        let { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).send({ message: "Vui lòng nhập username và password" });
        }

        let result = await userController.FindUserByUsername(username);
        if (!result) {
            return res.status(403).send({ message: "Sai thông tin đăng nhập" });
        }

        if (result.lockTime && result.lockTime > Date.now()) {
            return res.status(403).send({ message: "Tài khoản bị khóa do nhập sai quá nhiều lần, thử lại sau 24 giờ" });
        }

        result = await userController.CompareLogin(result, password);
        if (!result) {
            return res.status(403).send({ message: "Sai thông tin đăng nhập" });
        }

        // Ký JWT bằng private key RSA - thuật toán RS256 (2048-bit)
        let token = jwt.sign(
            { id: result._id },
            privateKey,
            {
                expiresIn: '1d',
                algorithm: 'RS256'
            }
        )

        res.cookie("LOGIN_NNPTUD_S3", token, {
            maxAge: 24 * 60 * 60 * 1000,
            httpOnly: true
        })

        res.send({
            message: "Đăng nhập thành công",
            token: token
        })

    } catch (err) {
        res.status(400).send({ message: err.message });
    }
})

// GET /api/v1/auth/me - lấy thông tin user hiện tại (yêu cầu đăng nhập)
router.get('/me', CheckLogin, function (req, res, next) {
    let user = req.user;
    // Không trả về password
    let { password, ...userInfo } = user.toObject();
    res.send(userInfo);
})

// POST /api/v1/auth/change-password - đổi mật khẩu (yêu cầu đăng nhập)
router.post('/change-password', CheckLogin, ChangePasswordValidator, validationResult, async function (req, res, next) {
    try {
        let { oldPassword, newPassword } = req.body;
        let user = req.user;

        let result = await userController.ChangePassword(user, oldPassword, newPassword);
        res.send(result);

    } catch (err) {
        res.status(400).send({ message: err.message });
    }
})

// POST /api/v1/auth/logout - đăng xuất
router.post('/logout', CheckLogin, function (req, res, next) {
    res.cookie("LOGIN_NNPTUD_S3", "", {
        maxAge: 0,
        httpOnly: true
    })
    res.send({ message: "Đăng xuất thành công" })
})

module.exports = router;