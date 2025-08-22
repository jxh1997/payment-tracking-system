<template>
    <div class="login-bg">
        <div class="login-container">
            <div class="login-header">
                <img class="logo mr10" src="../../assets/img/logo.svg" alt="" />
                <div class="login-title"> 项目回款跟踪系统</div>
            </div>
            <el-form :model="param" :rules="rules" ref="login" size="large">
                <el-form-item prop="username">
                    <el-input v-model="param.username" placeholder="账号">
                        <template #prepend>
                            <el-icon>
                                <User />
                            </el-icon>
                        </template>
                    </el-input>
                </el-form-item>
                <el-form-item prop="password">
                    <el-input type="password" placeholder="密码" v-model="param.password"
                        @keyup.enter="submitForm(login)">
                        <template #prepend>
                            <el-icon>
                                <Lock />
                            </el-icon>
                        </template>
                    </el-input>
                </el-form-item>
                <el-button class="login-btn" type="primary" size="large" @click="submitForm(login)">登录</el-button>
            </el-form>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, reactive } from "vue";
import { useTabsStore } from "@/store/tabs";
import { usePermissStore } from "@/store/permiss";
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import type { FormInstance, FormRules } from "element-plus";
import { encryptionHMACSHA1 } from "@/utils/encryption.js";
import { login as loginApi } from "@/api/manager";

interface LoginInfo {
    username: string;
    password: string;
}

const lgStr = localStorage.getItem("login-param");
const defParam = lgStr ? JSON.parse(lgStr) : null;
const checked = ref(lgStr ? true : false);

const router = useRouter();
const param = reactive<LoginInfo>({
    username: defParam ? defParam.username : "",
    password: defParam ? defParam.password : "",
});

const rules: FormRules = {
    username: [
        {
            required: true,
            message: "请输入用户名",
            trigger: "blur",
        },
    ],
    password: [{ required: true, message: "请输入密码", trigger: "blur" }],
};
const permiss = usePermissStore();
const login = ref<FormInstance>();


const submitForm = (formEl: FormInstance | undefined) => {
    if (!formEl) return;
    formEl.validate((valid: boolean) => {
        if (valid) {
            const paramData = {
                autoLogin: "N",
                userNo: param.username,
                password: encryptionHMACSHA1(param.password),
            };
            loginApi(paramData).then((res) => {
                if (res.data.success) {
                    ElMessage.success("登录成功");
                    localStorage.setItem("vuems_name", param.username);
                    localStorage.setItem("user", JSON.stringify(res.data.payload));
                    const modules = [...new Set(res.data.payload.permissons.map(p => p.split(':')[0]))];
                    localStorage.setItem("modules", JSON.stringify(modules));
                    // 判断是否是admin（同时包含user和role模块）
                    const isAdmin = modules.includes('user') && modules.includes('role');
                    // 用户角色
                    const userRole = isAdmin ? ['admin'] : ['user'];
                    permiss.handleSet(userRole);
                    // 页面再次加载
                    // router.push("/");
                    if (checked.value) {
                        localStorage.setItem("login-param", JSON.stringify(param));
                    } else {
                        localStorage.removeItem("login-param");
                    }
                    window.location.href = "/";
                } else {
                    ElMessage.error(res.data.message?.desc || res.data.message || "登录失败");
                    return false;
                }
            });
        } else {
            ElMessage.error("登录失败");
            return false;
        }
    });
};

const tabs = useTabsStore();
tabs.clearTabs();
</script>
<style lang="less" scoped>
.login-bg {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100vh;
    background: url(../../assets/img/login-bg.jpg) center/cover no-repeat;

    .login-container {
        width: 450px;
        border-radius: 5px;
        background: #fff;
        padding: 40px 50px 50px;
        box-sizing: border-box;

        .login-header {
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 40px;

            .logo {
                width: 35px;
            }

            .login-title {
                font-size: 22px;
                color: #333;
                font-weight: bold;
            }
        }

        .pwd-tips {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 14px;
            margin: -10px 0 10px;
            color: #787878;

            .pwd-checkbox {
                height: auto;
            }
        }

        .login-btn {
            display: block;
            width: 100%;
            margin-top: 50px;
        }

        .login-tips {
            font-size: 12px;
            color: #999;
        }

        .login-text {
            display: flex;
            align-items: center;
            margin-top: 20px;
            font-size: 14px;
            color: #787878;
        }
    }
}
</style>
