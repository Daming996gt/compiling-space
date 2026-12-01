// 知识树数据源：由「知识树自动收录」写入，也可手动编辑
// 新增节点时，把它挂到父节点的 children 数组里，页面会自动生长出分支
window.KNOWLEDGE_TREE = {
  "id": "KT-000",
  "title": "知识树",
  "tags": [
    "根节点"
  ],
  "definition": "个人知识树的根节点，所有知识分支的挂载基座；当前为空白骨架。",
  "attrs": [],
  "context": "2026-12-01 上线至 Compiling Space 工具箱，作为长期知识积累的实时视图。",
  "links": [],
  "status": "已验证",
  "updated": "2026-12-01",
  "children": [
    {
      "id": "KT-001",
      "title": "单片机",
      "tags": [
        "领域"
      ],
      "definition": "「单片机」相关知识点。",
      "attrs": [],
      "context": "自动创建的分类节点。",
      "links": [],
      "status": "已验证",
      "updated": "2026-12-01",
      "children": [
        {
          "id": "KT-002",
          "title": "协议",
          "tags": [
            "子领域"
          ],
          "definition": "「协议」相关知识点。",
          "attrs": [],
          "context": "自动创建的分类节点。",
          "links": [],
          "status": "已验证",
          "updated": "2026-12-01",
          "children": [
            {
              "id": "KT-003",
              "title": "SBUF 是什么",
              "tags": [
                "协议",
                "DeepSeek"
              ],
              "definition": "SBUF 是 8051 单片机的串口数据缓冲寄存器。写 SBUF 表示发送数据，读 SBUF 表示接收数据；虽然共用一个地址，但物理上是两个独立的寄存器。",
              "attrs": [],
              "context": "来源 DeepSeek · 2026-12-01｜原始提问：SBUF 是什么？",
              "links": [],
              "status": "待验证",
              "updated": "2026-12-01",
              "children": []
            }
          ]
        }
      ]
    },
    {
      "id": "KT-006",
      "title": "计算机基础",
      "tags": [
        "领域"
      ],
      "definition": "「计算机基础」相关知识点。",
      "attrs": [],
      "context": "自动创建的分类节点。",
      "links": [],
      "status": "已验证",
      "updated": "2026-12-01",
      "children": [
        {
          "id": "KT-007",
          "title": "硬件",
          "tags": [
            "子领域"
          ],
          "definition": "「硬件」相关知识点。",
          "attrs": [],
          "context": "自动创建的分类节点。",
          "links": [],
          "status": "已验证",
          "updated": "2026-12-01",
          "children": [
            {
              "id": "KT-008",
              "title": "RAM 是什么",
              "tags": [
                "指针与内存",
                "Chatbox"
              ],
              "definition": "RAM 是 Random Access Memory 的缩写，中文叫随机存取存储器，通常也称为内存。作用是临时存放正在运行的程序和数据，让 CPU 能快速读取和处理信息；电脑关机或断电后，RAM 中的数据会消失。RAM 越大可以同时运行更多程序，处理大型文件更顺畅；RAM 越快，数据传输效率越高，但实际体验还取决于 CPU、硬盘等硬件。RAM 是临时、快速的工作空间，硬盘是长期保存文件的存储空间。",
              "attrs": [],
              "context": "来源 Chatbox · 2026-12-01｜原始提问：RAM 是什么",
              "links": [],
              "status": "待验证",
              "updated": "2026-12-01",
              "children": []
            }
          ]
        }
      ]
    },
    {
      "id": "KT-009",
      "title": "C 语言",
      "tags": [
        "领域"
      ],
      "definition": "「C 语言」相关知识点。",
      "attrs": [],
      "context": "自动创建的分类节点。",
      "links": [],
      "status": "已验证",
      "updated": "2026-12-01",
      "children": [
        {
          "id": "KT-010",
          "title": "指针与内存",
          "tags": [
            "子领域"
          ],
          "definition": "「指针与内存」相关知识点。",
          "attrs": [],
          "context": "自动创建的分类节点。",
          "links": [],
          "status": "已验证",
          "updated": "2026-12-01",
          "children": [
            {
              "id": "KT-011",
              "title": "RAM是什么",
              "tags": [
                "指针与内存",
                "Chatbox"
              ],
              "definition": "RAM是什么 RAM 是 Random Access Memory 的缩写，中文叫 随机存取存储器，通常也称为内存。 它的作用是： 临时存放正在运行的程序和数据 让 CPU 能快速读取和处理信息 电脑关机或断电后，RAM 中的数据会消失 例如：你打开浏览器、游戏或编辑器时，这些程序运行所需的数据会被加载到 RAM 中。 一般来说： RAM 越大：可以同时运行更多程序，处理大型文件更顺畅 RAM 越快：数据传输效率越高，但实际体验还取决于…",
              "attrs": [],
              "context": "来源 Chatbox · 2026-12-01｜原始提问：RAM是什么",
              "links": [],
              "status": "待验证",
              "updated": "2026-12-01",
              "children": []
            }
          ]
        }
      ]
    }
  ]
};
