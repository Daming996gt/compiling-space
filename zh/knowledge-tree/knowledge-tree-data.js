// 知识树数据源：页面每 2.5 秒读取本文件一次
// 新增节点时，把它挂到父节点的 children 数组里，页面会自动生长出分支
window.KNOWLEDGE_TREE = {
  id: "KT-000",
  title: "知识树",
  tags: ["根节点"],
  definition: "个人知识树的根节点，所有知识分支的挂载基座；当前为空白骨架。",
  attrs: [],
  context: "2026-12-01 上线至 Compiling Space 工具箱，作为长期知识积累的实时视图。",
  links: [],
  status: "已验证",
  updated: "2026-12-01",
  children: []
};
