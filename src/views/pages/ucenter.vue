<template>
    <div>
        <div class="user-container">
            <el-card class="user-profile" shadow="hover" :body-style="{ padding: '0px' }">
                <div class="user-profile-bg"></div>
                <div class="user-avatar-wrap">
                    <el-avatar class="user-avatar" :size="120" :src="avatarImg" />
                </div>
                <div class="user-info">
                    <div class="info-name">{{ userName }}</div>
                    <div class="info-name">{{ name }}</div>
                    <div class="info-desc"></div>
                </div>
            </el-card>
            <el-card class="user-content" shadow="hover"
                :body-style="{ padding: '20px 20px', height: '100%', boxSizing: 'border-box' }">
                <el-tabs tab-position="left" v-model="activeName">
                    <el-tab-pane name="label1" label="消息通知" class="user-tabpane">
                        <Message />
                    </el-tab-pane>
                    <el-tab-pane name="label3" label="修改密码" class="user-tabpane">
                        <el-form label-position="top">
                            <el-form-item label="旧密码：">
                                <el-input :type="oldFlag ? 'text' : 'password'" v-model="form.old" placeholder="请输入旧密码">
                                    <template #suffix>
                                        <el-icon v-if="!oldFlag"><View @click="oldFlag = !oldFlag"/></el-icon>
                                        <el-icon v-else><Hide @click="oldFlag = !oldFlag"/></el-icon>
                                    </template>
                                </el-input>
                            </el-form-item>
                            <el-form-item label="新密码：">
                                <el-input :type="newFlag ? 'text' : 'password'" v-model="form.new" placeholder="请输入新密码">
                                    <template #suffix>
                                        <el-icon v-if="!newFlag"><View @click="newFlag = !newFlag"/></el-icon>
                                        <el-icon v-else><Hide @click="newFlag = !newFlag"/></el-icon>
                                    </template>
                                </el-input>
                            </el-form-item>
                            <el-form-item label="确认新密码：">
                                <el-input :type="new1Flag ? 'text' : 'password'" v-model="form.new1" placeholder="请再次输入新密码">
                                    <template #suffix>
                                        <el-icon v-if="!new1Flag"><View @click="new1Flag = !new1Flag"/></el-icon>
                                        <el-icon v-else><Hide @click="new1Flag = !new1Flag"/></el-icon>
                                    </template>
                                </el-input>
                            </el-form-item>
                            <el-form-item>
                                <el-button type="primary" @click="onSubmit">保存</el-button>
                            </el-form-item>
                        </el-form>
                    </el-tab-pane>
                </el-tabs>
            </el-card>
        </div>
    </div>
</template>

<script setup lang="ts" name="ucenter">
import { reactive, ref } from 'vue';
import 'vue-cropper/dist/index.css';
import avatar from '@/assets/img/img.jpg';
import Message from '@/components/message.vue';
import { editPass } from '@/api/manager';
import { ElMessage } from 'element-plus';
import { encryptionHMACSHA1 } from "@/utils/encryption.js";
import { useRouter } from 'vue-router';

const router = useRouter();

const name = localStorage.getItem('vuems_name');
const userName = JSON.parse(localStorage.getItem('user')).userName;
const form = reactive({
    new1: '',
    new: '',
    old: '',
});

const oldFlag = ref(false)
const newFlag = ref(false)
const new1Flag = ref(false)

const onSubmit = () => {
    if (!form.old || !form.new || !form.new1) {
        ElMessage.error('请填写完整信息');
        return;
    }
    if (form.new !== form.new1) {
        ElMessage.error('两次输入的新密码不一致');
        return;
    }
    if (form.new.length < 6) {
        ElMessage.error('新密码长度不能小于6位');
        return;
    }
    const params = {
        oldPass: encryptionHMACSHA1(form.old),
        newPass: encryptionHMACSHA1(form.new),
    };
    editPass(params).then((res) => {
        if (res.data.success) {
            ElMessage.success('修改成功');
            form.new = '';
            form.new1 = '';
            form.old = '';
            localStorage.removeItem('vuems_name');
            localStorage.removeItem('user');
            setTimeout(() => {
                router.push('/login');
            }, 1000);
        } else {
            ElMessage.error(res.data.message || '修改失败');
        }
    });
};

const activeName = ref('label1');

const avatarImg = ref(avatar);

</script>

<style scoped>
.user-container {
    display: flex;
}

.user-profile {
    position: relative;
}

.user-profile-bg {
    width: 100%;
    height: 200px;
    background-image: url('../../assets/img/ucenter-bg.jpg');
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
}

.user-profile {
    width: 400px;
    margin-right: 20px;
    flex: 0 0 auto;
    align-self: flex-start;
}

.user-avatar-wrap {
    position: absolute;
    top: 135px;
    width: 100%;
    text-align: center;
}

.user-avatar {
    border: 5px solid #fff;
    border-radius: 50%;
    overflow: hidden;
    box-shadow: 0 7px 12px 0 rgba(62, 57, 107, 0.16);
}

.user-info {
    text-align: center;
    padding: 80px 0 30px;
}

.info-name {
    margin: 0 0 20px;
    font-size: 20px;
    font-weight: 500;
    color: #373a3c;
}

.info-desc {
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 5px;
}

.info-desc,
.info-desc a {
    font-size: 18px;
    color: #55595c;
}

.info-icon {
    margin-top: 10px;
}

.info-icon i {
    font-size: 30px;
    margin: 0 10px;
    color: #343434;
}

.user-content {
    flex: 1;
}

.user-tabpane {
    padding: 10px 20px;
}

.crop-wrap {
    width: 600px;
    height: 350px;
    margin-bottom: 20px;
}

.crop-demo-btn {
    position: relative;
}

.crop-input {
    position: absolute;
    width: 100px;
    height: 40px;
    left: 0;
    top: 0;
    opacity: 0;
    cursor: pointer;
}

.w500 {
    width: 500px;
}

.user-footer {
    display: flex;
    border-top: 1px solid rgba(83, 70, 134, 0.1);
}

.user-footer-item {
    padding: 20px 0;
    width: 33.3333333333%;
    text-align: center;
}

.user-footer>div+div {
    border-left: 1px solid rgba(83, 70, 134, 0.1);
}
</style>

<style>
.el-tabs.el-tabs--left {
    height: 100%;
}
</style>
