/**
 * Script tạo cặp khóa RSA 2048-bit cho JWT RS256
 * Chạy: node generate-keys.js
 */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

console.log('Đang tạo cặp khóa RSA 2048-bit...');

const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: {
        type: 'spki',
        format: 'pem'
    },
    privateKeyEncoding: {
        type: 'pkcs8',
        format: 'pem'
    }
});

fs.writeFileSync(path.join(__dirname, 'private.key'), privateKey);
fs.writeFileSync(path.join(__dirname, 'public.key'), publicKey);

console.log('✅ Tạo khóa thành công!');
console.log('   - private.key (dùng để ký JWT)');
console.log('   - public.key  (dùng để xác thực JWT)');
console.log('\nPrivate Key (đầu):');
console.log(privateKey.substring(0, 100) + '...');
console.log('\nPublic Key (đầu):');
console.log(publicKey.substring(0, 100) + '...');
