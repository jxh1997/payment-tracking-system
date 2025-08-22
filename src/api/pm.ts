import request from "../utils/request";

// 项目管理
// 新建项目
export const addPm = (data = {}) => {
  return request({
    url: "/api/pm/add",
    method: "post",
    data,
  });
};

// 查询项目列表
export const findPmPage = (data = {}) => {
  return request({
    url: "/api/pm/findPage",
    method: "post",
    data,
  });
};

// 删除项目
export const delPm = (data) => {
  return request({
    url: "/api/pm/delete",
    method: "get",
    params: data,
  });
};

// 编辑项目
export const editPm = (data = {}) => {
  return request({
    url: "/api/pm/edit",
    method: "post",
    data,
  });
};

// 新建项目汇款单
export const addPmPayments = (data = {}) => {
  return request({
    url: "/api/pm/addReceivedPayments",
    method: "post",
    data,
  });
};

// 查询项目汇款单列表
export const findPmPayments = (data = {}) => {
  return request({
    url: "/api/pm/findReceivedPaymentsPage",
    method: "post",
    data,
  });
};

// 删除项目汇款单
export const delPmPayments = (data = {}) => {
  return request({
    url: "/api/pm/deleteReceivedPayments",
    method: "get",
    params: data,
  });
};

// 编辑项目汇款单
export const editPmPayments = (data = {}) => {
  return request({
    url: "/api/pm/editReceivedPayments",
    method: "post",
    data,
  });
};

// 分享
export const sharePm = (data = {}) => {
  return request({
    url: "/api/pm/share",
    method: "post",
    data,
  });
};

// 删除分享
export const delSharePm = (data = {}) => {
  return request({
    url: "/api/pm/myShare",
    method: "post",
    data,
  });
};

// 导出
// 项目-导出当前
export const exportCurrentProject = (data = {}) => {
  return request({
    url: "/api/pm/export",
    method: "post",
    data,
    responseType: 'blob',
  });
};

// 项目-导出全部
export const exportAllProject = (data = {}) => {
  return request({
    url: "/api/pm/exportMyAndShared",
    method: "get",
    data,
    responseType: 'blob',
  });
};

// 回款单-导出当前
export const exportCurrentPayments = (data = {}) => {
  return request({
    url: "/api/pm/exportReceivedPayments",
    method: "post",
    data,
    responseType: 'blob',
  });
};

// 回款单-导出全部
export const exportAllPayments = (data = {}) => {
  return request({
    url: "/api/pm/exportAllReceivedPayments",
    method: "get",
    data,
    responseType: 'blob',
  });
};

// 枚举值，子区域列表
export const getAreaenums = (data = {}) => {
  return request({
    url: "/api/pm/areaenums",
    method: "get",
    data,
  });
};

// 保存图片
export const uploadImage = (data = {}) => {
  return request({
    url: "/api/pm/saveImage",
    method: "post",
    data,
  });
};
