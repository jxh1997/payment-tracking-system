/**
 * 文件下载工具函数
 * @param data 文件数据（Blob/ArrayBuffer等）
 * @param filename 下载的文件名（带扩展名）
 * @param mimeType 文件MIME类型，默认excel类型
 */
export function downloadFile(
  data: BlobPart,
  filename: string,
  mimeType: string = "application/vnd.ms-excel"
): void {
  // 1. 创建Blob对象
  const blob = new Blob([data], { type: mimeType });

  // 2. 创建临时URL
  const url = window.URL.createObjectURL(blob);

  // 3. 创建隐藏的<a>标签并触发下载
  const a = document.createElement("a");
  a.style.display = "none";
  a.href = url;
  a.download = filename;

  // 4. 添加到DOM并模拟点击
  document.body.appendChild(a);
  a.click();

  // 5. 清理资源
  setTimeout(() => {
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }, 100);
}

/**
 * 从axios响应中下载文件
 * @param res axios响应对象
 * @param defaultFilename 默认文件名（当响应头中没有时使用）
 */
export function downloadFromResponse(
  res: { data: BlobPart; headers?: Record<string, string> },
  defaultFilename: string
): void {
  // 从响应头获取文件名（需要后端设置Content-Disposition）
  const contentDisposition = res.headers?.["content-disposition"] || "";
  const filenameMatch = contentDisposition.match(/filename=(.+)/);
  const filename = filenameMatch?.[1] 
    ? decodeURIComponent(filenameMatch[1]) 
    : defaultFilename;

  // 获取MIME类型（默认excel）
  const mimeType = res.headers?.["content-type"] || "application/vnd.ms-excel";

  downloadFile(res.data, filename, mimeType);
}