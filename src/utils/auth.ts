/**
 * @description 此文件是关于用户登陆校验等的方法
 */
import { getCookie, setCookie, removeCookie } from 'typescript-cookie'
// 根据项目的设置进行更改cookie中保存的tokenkey
const TokenKey = 'JSESSIONID';

/** @description 获取token */
export function getToken() {
    return getCookie(TokenKey);
}

/** @description 设置token */
export function setToken(token) {
    return setCookie(TokenKey, token);
}

/** @description 移除token的方式,一般是在登出的时候 */
export function removeToken() {
    return removeCookie(TokenKey);
}
