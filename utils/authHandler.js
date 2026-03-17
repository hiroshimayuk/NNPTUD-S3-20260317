let userController = require('../controllers/users')
let jwt = require('jsonwebtoken')
let fs = require('fs')
let path = require('path')

// Đọc public key RSA 2048-bit để verify JWT (RS256)
const publicKey = fs.readFileSync(path.join(__dirname, '../public.key'), 'utf8');

module.exports = {
    CheckLogin: async function (req, res, next) {
        // Lấy token từ header Authorization hoặc cookie
        let key = req.headers.authorization;
        if (!key) {
            if (req.cookies.LOGIN_NNPTUD_S3) {
                key = req.cookies.LOGIN_NNPTUD_S3;
            } else {
                res.status(401).send({ message: "Bạn chưa đăng nhập" })
                return;
            }
        }

        // Bỏ prefix "Bearer " nếu có
        if (key.startsWith('Bearer ')) {
            key = key.slice(7);
        }

        try {
            // Verify JWT với public key RSA (thuật toán RS256)
            let result = jwt.verify(key, publicKey, { algorithms: ['RS256'] })

            if (result.exp * 1000 < Date.now()) {
                res.status(401).send({ message: "Token đã hết hạn, vui lòng đăng nhập lại" })
                return;
            }

            let user = await userController.GetUserById(result.id);
            if (!user) {
                res.status(401).send({ message: "Người dùng không tồn tại" })
                return;
            }

            req.user = user;
            next();
        } catch (error) {
            res.status(401).send({ message: "Token không hợp lệ, vui lòng đăng nhập lại" })
            return;
        }
    }
}