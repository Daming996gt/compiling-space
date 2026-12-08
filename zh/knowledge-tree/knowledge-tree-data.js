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
            },
            {
              "id": "KT-011",
              "title": "SCON是什么",
              "tags": [
                "协议",
                "Chatbox"
              ],
              "definition": "SCON是什么 在 8051 单片机中，SCON 是 Serial Control Register 的缩写，中文叫串行控制寄存器。 它用于控制和配置串口通信，地址通常是 98H，可按位访问。 位 名称 作用 SCON.7 SM0 串口工作方式选择 SCON.6 SM1 串口工作方式选择 SCON.5 SM2 多机通信控制 SCON.4 REN 允许串行接收 SCON.3 TB8 方式 2/3 中发送的第 9 位 SCON.2 RB8 …",
              "attrs": [],
              "context": "来源 Chatbox · 2026-12-01｜原始提问：SCON是什么",
              "links": [],
              "status": "待验证",
              "updated": "2026-12-01",
              "children": []
            },
            {
              "id": "KT-030",
              "title": "「小药伴」智能药盒软硬件设计逻辑 本系统以 STC89C516R…",
              "tags": [
                "协议",
                "Chatbox"
              ],
              "definition": "「小药伴」智能药盒软硬件设计逻辑 本系统以 STC89C516RD+ 单片机为控制核心，采用“实时时钟采集—用药时间判定—声光提醒—人工确认”的闭环控制架构。LCD1602承担信息显示，DS1302提供时间基准，轻触按键实现参数设置与提醒确认，有源蜂鸣器和LED构成声光执行单元。 这里的“智能”属于基于预设规则的嵌入式自动控制，并非人工智能，也不具备实际服药检测能力。 一、硬件系统架构 TEXT 1 ┌── LCD1602：时间与状态显…",
              "attrs": [],
              "context": "来源 Chatbox · 2026-12-06｜原始提问：「小药伴」智能药盒软硬件设计逻辑 本系统以 STC89C516RD+ 单片机为控制核心，采用“实时时钟采集—用药时间判定",
              "links": [],
              "status": "待验证",
              "updated": "2026-12-06",
              "children": []
            }
          ]
        },
        {
          "id": "KT-023",
          "title": "中断与定时器",
          "tags": [
            "子领域"
          ],
          "definition": "「中断与定时器」相关知识点。",
          "attrs": [],
          "context": "自动创建的分类节点。",
          "links": [],
          "status": "已验证",
          "updated": "2026-12-04",
          "children": [
            {
              "id": "KT-024",
              "title": "Role: 高级前端数据可视化专家 Profile • lang…",
              "tags": [
                "中断与定时器",
                "Chatbox"
              ],
              "definition": "Role: 高级前端数据可视化专家 Profile • language: 中文 • description: 专注于使用 ECharts 结合原生 HTML/CSS/JavaScript 技术栈，构建高性能、交互丰富、视觉清晰的动态数据可视化面板。能够根据具体业务场景选择合适的图表类型，将抽象数据转化为直观的视觉信息，并提供完整、可直接运行且便于修改的代码实现。 • background: 拥有多年前端开发经验，精通 Web 标准技术…",
              "attrs": [],
              "context": "来源 Chatbox · 2026-12-04｜原始提问：Role: 高级前端数据可视化专家 Profile • language: 中文 • description: 专注于使",
              "links": [],
              "status": "待验证",
              "updated": "2026-12-04",
              "children": []
            },
            {
              "id": "KT-027",
              "title": "#include <REG52.H>",
              "tags": [
                "中断与定时器",
                "Chatbox"
              ],
              "definition": "#include <REG52.H> /* * 小药伴：STC89C516RD+ + LCD1602 + DS1302 * 晶振：12 MHz * * LCD1602：8 位并口，D0~D7 接 P2.0~P2.7 * LCD RS -> P3.2，E -> P3.3，RW -> GND * * DS1302：CE -> P1.0，CLK -> P1.1，DAT -> P1.2 * * 蜂鸣器 IN -> P1.3 * 设置键 -> P…",
              "attrs": [],
              "context": "来源 Chatbox · 2026-12-06｜原始提问：#include <REG52.H>",
              "links": [],
              "status": "待验证",
              "updated": "2026-12-06",
              "children": []
            }
          ]
        },
        {
          "id": "KT-025",
          "title": "硬件与电路",
          "tags": [
            "子领域"
          ],
          "definition": "「硬件与电路」相关知识点。",
          "attrs": [],
          "context": "自动创建的分类节点。",
          "links": [],
          "status": "已验证",
          "updated": "2026-12-06",
          "children": [
            {
              "id": "KT-026",
              "title": "#include <REG51.H>",
              "tags": [
                "硬件与电路",
                "Chatbox"
              ],
              "definition": "#include <REG51.H> sbit LED = P1^6; void main(void) { LED = 0; // P1.6 输出低电平，点亮 LED while (1); }",
              "attrs": [],
              "context": "来源 Chatbox · 2026-12-06｜原始提问：#include <REG51.H>",
              "links": [],
              "status": "待验证",
              "updated": "2026-12-06",
              "children": []
            },
            {
              "id": "KT-028",
              "title": "/* 加在已经测试成功的 lcd_test.c 末尾 */",
              "tags": [
                "硬件与电路",
                "Chatbox"
              ],
              "definition": "/* 加在已经测试成功的 lcd_test.c 末尾 */ /* DS1302：CE=P1.0，CLK=P1.1，DAT=P1.2 */ sbit RTC_CE = P1^0; sbit RTC_CLK = P1^1; sbit RTC_DAT = P1^2; void rtc_delay(void) { unsigned char i; for (i = 0; i < 20; i++) { ; } } /* DS1302 低位先传 *…",
              "attrs": [],
              "context": "来源 Chatbox · 2026-12-06｜原始提问：/* 加在已经测试成功的 lcd_test.c 末尾 */",
              "links": [],
              "status": "待验证",
              "updated": "2026-12-06",
              "children": []
            },
            {
              "id": "KT-029",
              "title": "主控：STC89C516RD+，负责读取时间、处理按键和控制提醒…",
              "tags": [
                "硬件与电路",
                "Chatbox"
              ],
              "definition": "主控：STC89C516RD+，负责读取时间、处理按键和控制提醒。 • 显示：LCD1602 显示当前时间、提醒时间和操作状态。 • 计时：带电池的 DS1302 在主电源关闭后继续计时。 • 操作：设置键切换设置项，加一键修改数值，确认键保存或停止提醒。 • 提醒：到达设定时间，蜂鸣器鸣响、LED 闪烁；按确认键结束本次提醒。 • 结构：元件焊在洞洞板上，屏幕和按键装在药盒外侧，电路与药品仓隔离。",
              "attrs": [],
              "context": "来源 Chatbox · 2026-12-06｜原始提问：主控：STC89C516RD+，负责读取时间、处理按键和控制提醒。 • 显示：LCD1602 显示当前时间、提醒时间和操",
              "links": [],
              "status": "待验证",
              "updated": "2026-12-06",
              "children": []
            },
            {
              "id": "KT-031",
              "title": "本系统构建了以STC89C516RD+为核心的嵌入式用药提醒架构…",
              "tags": [
                "硬件与电路",
                "Chatbox"
              ],
              "definition": "本系统构建了以STC89C516RD+为核心的嵌入式用药提醒架构，通过DS1302提供实时时间基准，利用有限状态机管理参数设置与提醒流程，并通过LCD和声光执行单元实现人机交互。系统的智能性体现为基于时间条件的自动判定与提醒；其边界是不具备实际服药行为识别能力。",
              "attrs": [],
              "context": "来源 Chatbox · 2026-12-06｜原始提问：本系统构建了以STC89C516RD+为核心的嵌入式用药提醒架构，通过DS1302提供实时时间基准，利用有限状态机管理参",
              "links": [],
              "status": "待验证",
              "updated": "2026-12-06",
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
            },
            {
              "id": "KT-035",
              "title": "步骤 03 创建三个模块的工程骨架",
              "tags": [
                "硬件",
                "Trae"
              ],
              "definition": "步骤 03 创建三个模块的工程骨架 设计依据：1.2—1.8、3.1、4.1。 前置条件：已确认项目路径和版本清单。 实施方案：在统一仓库中分开小程序、管理端、后端和文档目录；配置环境示例、构建命令、格式规范及忽略规则。 交付物：三端可启动骨架、README、环境变量示例、依赖锁文件。 验收标准：后端基础进程、管理端空页面、小程序壳页可分别启动；无需数据库凭据出现在前端。 【复制开始】 执行步骤 03。在 [项目根目录] 检查现有文件后…",
              "attrs": [],
              "context": "来源 Trae · 2026-12-07｜原始提问：步骤 03 创建三个模块的工程骨架",
              "links": [],
              "status": "待验证",
              "updated": "2026-12-07",
              "children": []
            },
            {
              "id": "KT-037",
              "title": "步骤 07 实现园区和项目业务接口 设计依据：4.2 园区与项目…",
              "tags": [
                "硬件",
                "Trae"
              ],
              "definition": "步骤 07 实现园区和项目业务接口设计依据：4.2 园区与项目模块、4.5 B/C/G、第五部分。前置条件：数据结构、鉴权和基础层完成。实施方案：实现园区、区域、项目的公开查询和管理员维护；统一分类、状态、坐标与逻辑删除规则。交付物：园区和项目读写接口、DTO/VO、接口样例。验收标准：修改后游客查询可见；关闭项目不进入新的路线；关联区域删除受约束；区域及项目坐标合法。【复制开始】执行步骤 07，实现 park/info、park/ma…",
              "attrs": [],
              "context": "来源 Trae · 2026-12-07｜原始提问：步骤 07 实现园区和项目业务接口\r\r设计依据：4.2 园区与项目模块、4.5 B/C/G、第五部分。\r前置条件：数据结",
              "links": [],
              "status": "待验证",
              "updated": "2026-12-07",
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
              "id": "KT-012",
              "title": "实验1目的 1. 掌握在 Packet Tracer 中搭建基本…",
              "tags": [
                "指针与内存",
                "Chatbox"
              ],
              "definition": "实验1目的 1. 掌握在 Packet Tracer 中搭建基本网络拓扑的方法。 2. 学习交换机、路由器、PC 和服务器等网络设备的连接与基本配置。 3. 理解不同网段之间通过路由器进行通信的原理。 4. 掌握路由器接口及串行链路的 IP 地址配置方法。 5. 学习 DHCP 服务器的配置，使局域网中的主机能够自动获取 IP 地址、子网掩码和默认网关。 6. 通过连通性测试，验证局域网内部通信以及不同网段之间的通信是否正常。 实验要求…",
              "attrs": [],
              "context": "来源 Chatbox · 2026-12-03｜原始提问：实验1目的 1. 掌握在 Packet Tracer 中搭建基本网络拓扑的方法。 2. 学习交换机、路由器、PC 和服务",
              "links": [],
              "status": "待验证",
              "updated": "2026-12-03",
              "children": []
            },
            {
              "id": "KT-013",
              "title": "本次实验使用 Packet Tracer 搭建了由 PC、交换机…",
              "tags": [
                "指针与内存",
                "Chatbox"
              ],
              "definition": "本次实验使用 Packet Tracer 搭建了由 PC、交换机、路由器和服务器组成的网络拓扑。截图中，两台路由器连接不同网段，说明不同局域网之间的通信不仅需要正确连接设备、配置 IP 地址和默认网关，还需要配置相应的路由。另一张拓扑图展示了多台 PC 通过交换机接入网络、服务器连接在路由器另一侧的场景，有助于理解数据从主机出发，经过交换机和路由器到达目标设备的过程。 在服务器配置截图中，已开启 DHCP 服务，并设置了地址池、默认网关…",
              "attrs": [],
              "context": "来源 Chatbox · 2026-12-03｜原始提问：本次实验使用 Packet Tracer 搭建了由 PC、交换机、路由器和服务器组成的网络拓扑。截图中，两台路由器连接不",
              "links": [],
              "status": "待验证",
              "updated": "2026-12-03",
              "children": []
            },
            {
              "id": "KT-014",
              "title": "实验二的目的 1. 理解 VLAN 的作用，认识交换机如何将主机…",
              "tags": [
                "指针与内存",
                "Chatbox"
              ],
              "definition": "实验二的目的 1. 理解 VLAN 的作用，认识交换机如何将主机划分到不同的逻辑网络。 2. 掌握创建 VLAN、将交换机端口划入指定 VLAN 的方法。 3. 理解两台交换机之间使用 Trunk 链路传输多个 VLAN 数据的原理。 4. 通过连通性测试，观察同一 VLAN 与不同 VLAN 主机之间的通信情况。 实验二的要求 1. 按第一张图搭建单交换机拓扑，将主机分别划入 VLAN 10、VLAN 20 和 VLAN 30。 2.…",
              "attrs": [],
              "context": "来源 Chatbox · 2026-12-03｜原始提问：实验二的目的 1. 理解 VLAN 的作用，认识交换机如何将主机划分到不同的逻辑网络。 2. 掌握创建 VLAN、将交换",
              "links": [],
              "status": "待验证",
              "updated": "2026-12-03",
              "children": []
            },
            {
              "id": "KT-015",
              "title": "本次实验围绕交换机的基本配置和 VLAN 划分展开。场景 A 使…",
              "tags": [
                "指针与内存",
                "Chatbox"
              ],
              "definition": "本次实验围绕交换机的基本配置和 VLAN 划分展开。场景 A 使用一台交换机连接多台 PC，拓扑中将主机分为 VLAN 10、VLAN 20 和 VLAN 30 三组。实验记录显示，在划分 VLAN 前，各主机默认属于 VLAN 1，配置好同一网段的 IP 地址后可以互通。划分 VLAN 后，即使主机仍连接在同一台交换机上，不同 VLAN 之间也会受到二层隔离；同一 VLAN 的主机则应能够通信。这说明 VLAN 是按交换机端口进行逻辑…",
              "attrs": [],
              "context": "来源 Chatbox · 2026-12-03｜原始提问：本次实验围绕交换机的基本配置和 VLAN 划分展开。场景 A 使用一台交换机连接多台 PC，拓扑中将主机分为 VLAN",
              "links": [],
              "status": "待验证",
              "updated": "2026-12-03",
              "children": []
            },
            {
              "id": "KT-016",
              "title": "实验三的目的 1. 熟悉 Packet Tracer 中路由器与…",
              "tags": [
                "指针与内存",
                "Chatbox"
              ],
              "definition": "实验三的目的 1. 熟悉 Packet Tracer 中路由器与 PC 的连接方法。 2. 掌握通过 PC 的终端使用 Console 线登录路由器的方法。 3. 熟悉 Cisco IOS 的基本操作模式及常用配置命令。 4. 掌握路由器接口 IP 地址配置和接口启用方法。 5. 学会查看路由器配置，并通过连通性测试检查配置是否正确。 实验三的要求 1. 按照实验拓扑连接一台路由器和一台 PC，分别完成 Console 管理连接和网络接…",
              "attrs": [],
              "context": "来源 Chatbox · 2026-12-03｜原始提问：实验三的目的 1. 熟悉 Packet Tracer 中路由器与 PC 的连接方法。 2. 掌握通过 PC 的终端使用",
              "links": [],
              "status": "待验证",
              "updated": "2026-12-03",
              "children": []
            },
            {
              "id": "KT-017",
              "title": "本次实验通过 Packet Tracer 搭建了 PC 与路由器…",
              "tags": [
                "指针与内存",
                "Chatbox"
              ],
              "definition": "本次实验通过 Packet Tracer 搭建了 PC 与路由器相连的拓扑，并分别使用 Console 连接和网络连接进行路由器管理。Console 连接不依赖路由器接口的 IP 地址，适合设备的首次配置；Telnet 则需要先为路由器接口和 PC 配置同一网段的 IP 地址，确保接口已启用、网络连通，并正确配置 VTY 登录参数，才能进行远程访问。两种方式的对比使我理解了带外管理与带内管理的区别。 在配置过程中，我练习了进入 Cisc…",
              "attrs": [],
              "context": "来源 Chatbox · 2026-12-03｜原始提问：本次实验通过 Packet Tracer 搭建了 PC 与路由器相连的拓扑，并分别使用 Console 连接和网络连接进",
              "links": [],
              "status": "待验证",
              "updated": "2026-12-03",
              "children": []
            },
            {
              "id": "KT-018",
              "title": "实验目的 1. 熟悉在 Packet Tracer 中搭建由 P…",
              "tags": [
                "指针与内存",
                "Chatbox"
              ],
              "definition": "实验目的 1. 熟悉在 Packet Tracer 中搭建由 PC、交换机、路由器和服务器组成的网络拓扑。 2. 理解 DHCP 自动分配 IP 地址的工作原理，掌握 DHCP 服务器和地址池的基本配置方法。 3. 理解 DHCP 请求跨网段传输时需要中继的原因，掌握路由器 ip helper-address 命令的作用。 4. 掌握路由器接口地址和静态路由的配置方法，理解路由可达性对跨网段通信的影响。 5. 理解 NAT 与 PAT …",
              "attrs": [],
              "context": "来源 Chatbox · 2026-12-03｜原始提问：实验目的 1. 熟悉在 Packet Tracer 中搭建由 PC、交换机、路由器和服务器组成的网络拓扑。 2. 理解",
              "links": [],
              "status": "待验证",
              "updated": "2026-12-03",
              "children": []
            },
            {
              "id": "KT-019",
              "title": "本次实验围绕 DHCP 自动分配地址和 NAT/PAT 地址转换…",
              "tags": [
                "指针与内存",
                "Chatbox"
              ],
              "definition": "本次实验围绕 DHCP 自动分配地址和 NAT/PAT 地址转换展开。在 DHCP 部分，按照实验拓扑将多台 PC 分别接入两个局域网，并通过路由器连接远端服务器。由于 DHCP 客户端发出的地址请求通常是广播报文，不能直接跨越路由器，因此需要在连接客户端网段的路由器接口上配置 ip helper-address，将请求转发给位于 192.168.3.0/24 网段的 DHCP 服务器。同时，两台路由器还需要配置正确的接口地址和静态路由…",
              "attrs": [],
              "context": "来源 Chatbox · 2026-12-03｜原始提问：本次实验围绕 DHCP 自动分配地址和 NAT/PAT 地址转换展开。在 DHCP 部分，按照实验拓扑将多台 PC 分别",
              "links": [],
              "status": "待验证",
              "updated": "2026-12-03",
              "children": []
            },
            {
              "id": "KT-040",
              "title": "步骤 13 建立小程序公共框架 设计依据：2.3、3.1—3.3…",
              "tags": [
                "指针与内存",
                "Trae"
              ],
              "definition": "步骤 13 建立小程序公共框架设计依据：2.3、3.1—3.3、3.12—3.13。前置条件：游客接口契约可用。实施方案：建立路由、四个 tab、请求层、环境配置、身份存储和公共状态组件，为页面开发提供统一基础。交付物：app 配置、services、utils、公共组件、页面壳。验收标准：四个 tab 可访问；页面无直接 wx.request；网络和业务错误统一处理。【复制开始】执行步骤 13，在微信原生小程序中搭建公共框架。按冻结的…",
              "attrs": [],
              "context": "来源 Trae · 2026-12-07｜原始提问：步骤 13 建立小程序公共框架\r\r设计依据：2.3、3.1—3.3、3.12—3.13。\r前置条件：游客接口契约可用。",
              "links": [],
              "status": "待验证",
              "updated": "2026-12-07",
              "children": []
            }
          ]
        },
        {
          "id": "KT-032",
          "title": "数组与字符串",
          "tags": [
            "子领域"
          ],
          "definition": "「数组与字符串」相关知识点。",
          "attrs": [],
          "context": "自动创建的分类节点。",
          "links": [],
          "status": "已验证",
          "updated": "2026-12-07",
          "children": [
            {
              "id": "KT-033",
              "title": "strcpy(t, a[i])",
              "tags": [
                "数组与字符串",
                "千问"
              ],
              "definition": "strcpy(t, a[i]); 21 strcpy(a[i], a[min]); 22 strcpy(a[min], t);",
              "attrs": [],
              "context": "来源 千问 · 2026-12-07｜原始提问：strcpy(t, a[i]);",
              "links": [],
              "status": "待验证",
              "updated": "2026-12-07",
              "children": []
            }
          ]
        }
      ]
    },
    {
      "id": "KT-020",
      "title": "待分类",
      "tags": [
        "领域"
      ],
      "definition": "「待分类」相关知识点。",
      "attrs": [],
      "context": "自动创建的分类节点。",
      "links": [],
      "status": "已验证",
      "updated": "2026-12-03",
      "children": [
        {
          "id": "KT-021",
          "title": "添加一个Ai对话功能（按钮- 类似Ai客服）点击之后弹出对话窗口…",
          "tags": [
            "待分类",
            "Trae"
          ],
          "definition": "添加一个Ai对话功能（按钮- 类似Ai客服）点击之后弹出对话窗口、",
          "attrs": [],
          "context": "来源 Trae · 2026-12-03｜原始提问：添加一个Ai对话功能（按钮- 类似Ai客服）点击之后弹出对话窗口、",
          "links": [],
          "status": "待验证",
          "updated": "2026-12-03",
          "children": []
        },
        {
          "id": "KT-022",
          "title": "sk-8e4e1fbb83ed61b6b8ed1f303a515…",
          "tags": [
            "待分类",
            "Chatbox"
          ],
          "definition": "sk-8e4e1fbb83ed61b6b8ed1f303a5156294408db745ba006130ab12f12baa95b43",
          "attrs": [],
          "context": "来源 Chatbox · 2026-12-03｜原始提问：sk-8e4e1fbb83ed61b6b8ed1f303a5156294408db745ba006130ab12f12b",
          "links": [],
          "status": "待验证",
          "updated": "2026-12-03",
          "children": []
        },
        {
          "id": "KT-034",
          "title": "t=a[i]",
          "tags": [
            "待分类",
            "千问"
          ],
          "definition": "t=a[i]; a[i]=a[min]; a[min]=t;",
          "attrs": [],
          "context": "来源 千问 · 2026-12-07｜原始提问：t=a[i];",
          "links": [],
          "status": "待验证",
          "updated": "2026-12-07",
          "children": []
        },
        {
          "id": "KT-036",
          "title": "步骤 06 实现管理员和游客身份",
          "tags": [
            "待分类",
            "Trae"
          ],
          "definition": "步骤 06 实现管理员和游客身份 设计依据：2.1、4.2 用户模块、4.4 JWT 流程、附录 A。 前置条件：身份契约、权限矩阵和后端公共层完成。 实施方案：管理员使用密码哈希和 JWT；游客使用后端签发的演示会话；隔离游客数据和管理权限。 交付物：登录、身份拦截、游客会话、权限校验、鉴权说明。 验收标准：未登录 401、权限不足 403；不同游客不能访问彼此路线与收藏；演示身份不会冒充真实微信登录。 【复制开始】 执行步骤 06。…",
          "attrs": [],
          "context": "来源 Trae · 2026-12-07｜原始提问：步骤 06 实现管理员和游客身份",
          "links": [],
          "status": "待验证",
          "updated": "2026-12-07",
          "children": []
        },
        {
          "id": "KT-038",
          "title": "步骤 11 实现路网和成本计算 设计依据：6.1—6.6、6.1…",
          "tags": [
            "待分类",
            "Trae"
          ],
          "definition": "步骤 11 实现路网和成本计算设计依据：6.1—6.6、6.11。前置条件：已确认首版算法限制、边权存储和统计口径。实施方案：把示意园区建模为有版本的带权图，实现可达性、最短路径和真实分项成本，不先写搜索界面。交付物：路网配置、图模型、最短路径与成本计算器、固定数据手算样例。验收标准：含中间区域的路径可还原；不可达不当作零距离；静态等待恒定的现象可被测试证明。【复制开始】执行步骤 11，只实现可独立验证的路网和成本计算。读取有版本的 J…",
          "attrs": [],
          "context": "来源 Trae · 2026-12-07｜原始提问：步骤 11 实现路网和成本计算\r\r设计依据：6.1—6.6、6.11。\r前置条件：已确认首版算法限制、边权存储和统计口径",
          "links": [],
          "status": "待验证",
          "updated": "2026-12-07",
          "children": []
        },
        {
          "id": "KT-039",
          "title": "步骤 12 实现路线搜索和推荐接口",
          "tags": [
            "待分类",
            "Trae"
          ],
          "definition": "步骤 12 实现路线搜索和推荐接口 设计依据：4.6 routes/recommend、第六部分、8.3。 前置条件：图算法和成本计算已验证。 实施方案：限制项目数、候选数和计算时间，生成候选，过滤超时路线，按偏好排序、去重并解释推荐结果。 交付物：RouteService、搜索器、routes/recommend、算法调试摘要。 验收标准：返回 1—3 条真实候选或明确无方案；相同快照可复现；推荐只读，保存行为分离。 【复制开始】 执…",
          "attrs": [],
          "context": "来源 Trae · 2026-12-07｜原始提问：步骤 12 实现路线搜索和推荐接口",
          "links": [],
          "status": "待验证",
          "updated": "2026-12-07",
          "children": []
        },
        {
          "id": "KT-041",
          "title": "【复制结束】 步骤 15 开发园区地图与客流热力图 设计依据：3…",
          "tags": [
            "待分类",
            "Trae"
          ],
          "definition": "【复制结束】步骤 15 开发园区地图与客流热力图设计依据：3.6—3.8、7.3；页面 P02、P08。前置条件：地图配置、坐标和区域客流接口完成。实施方案：制作原创园区示意底图，实现区域点击、项目卡片和热力切换；使用可缩放的统一示意坐标系。交付物：地图页、热力图页、图例及区域弹层。验收标准：不同屏幕坐标不漂移；颜色边界与后端一致；热力请求失败仍可浏览基础地图。【复制开始】执行步骤 15，完成 P02 园区地图和 P08 客流热力图。采…",
          "attrs": [],
          "context": "来源 Trae · 2026-12-08｜原始提问：【复制结束】\r\r步骤 15 开发园区地图与客流热力图\r\r设计依据：3.6—3.8、7.3；页面 P02、P08。\r前置条",
          "links": [],
          "status": "待验证",
          "updated": "2026-12-08",
          "children": []
        }
      ]
    }
  ]
};
