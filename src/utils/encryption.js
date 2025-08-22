import * as CryptoJS from 'crypto-js';
var AuthTokenKey = 'vBfUYydevDeGSEtD'; // AES密钥
var AuthTokenIv = 'hzAtlasProdution'; // AES向量

// password 加密
export function encryption(password) {
    if (!password) {
        return
    }
    if (typeof (password) !== 'string') {
        password.toString()
    }
    var encrypted = CryptoJS.AES.encrypt(password, CryptoJS.enc.Utf8.parse(AuthTokenKey), {
        iv: CryptoJS.enc.Utf8.parse(AuthTokenIv),
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.ZeroPadding
    });
    return encrypted.toString()
}

export function encryptionHMACSHA1(data) {
    let key = CryptoJS.enc.Utf8.parse(AuthTokenKey); //处理密钥
    let srcs = CryptoJS.enc.Utf8.parse(data); //处理要加密的字符串
    let encrypted = CryptoJS.AES.encrypt(srcs, key, { mode: CryptoJS.mode.ECB, padding: CryptoJS.pad.Pkcs7 });
    return encrypted.toString();
}

// 使用东东在gp-web的更新版本
export function decryption(password) {
    if (!password) {
        return
    }
    if (typeof (password) !== 'string') {
        password.toString()
    }
    var decrypted = CryptoJS.AES.decrypt(password, CryptoJS.enc.Utf8.parse(AuthTokenKey), {
        iv: CryptoJS.enc.Utf8.parse(AuthTokenIv),
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.ZeroPadding
    });
    return CryptoJS.enc.Utf8.stringify(decrypted)
}
