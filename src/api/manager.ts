import request from "../utils/request";

// 权限认证
// 用户登录
export const login = (data = {}) => {
  return request({
    url: "/api/manager/auth/login",
    method: "post",
    data,
  });
};

// 用户登出
export const logout = (data = {}) => {
  return request({
    url: "/api/manager/auth/logout",
    method: "get",
  });
};

// 用户管理
// 添加用户
export const addUser = (data = {}) => {
  return request({
    url: "/api/manager/user/add",
    method: "post",
    data,
  });
};
// 删除用户
export const deleteUser = (data = {}) => {
  return request({
    url: "/api/manager/user/delete",
    method: "get",
    params: data,
  });
};
// 编辑用户
export const editUser = (data = {}) => {
  return request({
    url: "/api/manager/user/edit",
    method: "post",
    data,
  });
};
// 修改用户密码
export const editPass = (data = {}) => {
  return request({
    url: "/api/manager/user/editPass",
    method: "post",
    data,
  });
};
// 编辑用户角色
export const editRole = (data = {}) => {
  return request({
    url: "/api/manager/user/editRole",
    method: "post",
    data,
  });
};
// 查询用户列表
export const findUserPage = (data = {}) => {
  return request({
    url: "/api/manager/user/findPage",
    method: "post",
    data,
  });
};
// 查询用户角色
export const findUserRole = (data = {}) => {
  return request({
    url: "/api/manager/user/findUserRole",
    method: "get",
    params: data,
  });
};
// 禁用/解禁用户
export const forbiddenUser = (data = {}) => {
  return request({
    url: "/api/manager/user/forbidden",
    method: "get",
    data,
  });
};
// 重置用户密码
export const resetUserPass = (data = {}) => {
  return request({
    url: "/api/manager/user/resetPass",
    method: "get",
    params: data,
  });
};

// 获取加密密钥
export const desKey = () => {
  return request({
    url: "/api/manager/user/desKey",
    method: "post",
  });
};

// 角色管理
// 添加/编辑角色
export const addRole = (data = {}) => {
  return request({
    url: "/api/manager/role/add",
    method: "post",
    data,
  });
};
// 删除角色
export const deleteRole = (data = {}) => {
  return request({
    url: "/api/manager/role/delete",
    method: "get",
    params: data,
  });
};
// 查询角色列表
export const findRolePage = (data = {}) => {
  return request({
    url: "/api/manager/role/findPage",
    method: "post",
    data,
  });
};

// 编辑角色权限
export const editRolePermission = (data = {}) => {
  return request({
    url: "/api/manager/role/editPermission",
    method: "post",
    data,
  });
};
// 查询角色权限
export const findRolePermission = (data = {}) => {
  return request({
    url: "/api/manager/role/findRolePermission",
    method: "get",
    params: data,
  });
};
// 查询权限列表
export const findPermissionList = (data = {}) => {
  return request({
    url: "/api/manager/role/permissionList",
    method: "get",
    params: data,
  });
};

// 消息管理
// 查询消息列表
export const getMessageList = (data = {}) => {
  return request({
    url: "/api/manager/message/findPage",
    method: "post",
    data,
  });
};

// 更新通知状态
export const updateMessageStatus = (data = {}) => {
  return request({
    url: "/api/manager/message/edit",
    method: "post",
    data,
  });
};

// 删除通知
export const deleteMessageById = (data = {}) => {
  return request({
    url: "/api/manager/message/delete",
    method: "post",
    data,
  });
};

// 枚举管理
// 添加/修改枚举
export const postEnumsSave = (data = {}) => {
  return request({
    url: "/api/manager/enums/save",
    method: "post",
    data,
  });
};
// 添加/修改枚举类型
export const postEnumsTypeSave = (data = {}) => {
  return request({
    url: "/api/manager/enums/saveType",
    method: "post",
    params: data,
  });
};
// 查询枚举
export const getEnumsByType = (data = {}) => {
  return request({
    url: "/api/manager/enums/findByType",
    method: "post",
    params: data,
  });
};

// 根据上级枚举值查询
export const getEnumsByParent = (data = {}) => {
  return request({
    url: "/api/manager/enums/findByParent",
    method: "post",
    params: data,
  });
};

// 删除枚举
export const deleteEnums = (data = {}) => {
  return request({
    url: "/api/manager/enums/delete",
    method: "post",
    params: data,
  });
};

// 删除枚举类型
export const deleteEnumsType = (data = {}) => {
  return request({
    url: "/api/manager/enums/deleteEnumType",
    method: "post",
    params: data,
  });
};
// 查询枚举类型列表
export const getEnumsList = () => {
  return request({
    url: "/api/manager/enums/findEnumType",
    method: "get",
  });
};