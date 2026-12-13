# 工具功能增强清单

这里逐一列出 86 个原有工具的功能改动，另标记 3 个新增工具。保持原工具地址；下表列的是此次改版的代表性变化，不代表穷举每项工具的所有输入。完整的测试范围和未测试事项见 [版本验收](./VERIFICATION.md)。

## 密码与标识符

| 工具地址 | 功能变化 |
| --- | --- |
| `/token-generator` | 改用浏览器安全随机数和无偏采样；可排除易混淆字符，并限制异常长度。 |
| `/hash-text` | 新增标准 SHA3-256/512 和十六进制摘要对照；旧 Keccak 单独命名，保留结果。 |
| `/bcrypt` | 改为显式异步生成和验证；检查 UTF-8 的 72 字节边界、哈希格式和成本。 |
| `/uuid-generator` | 新增 UUIDv7 和 JSON 输出；切换格式不重生成标识符。 |
| `/ulid-generator` | 批次内按顺序生成；可粘贴 ULID 查看 UTC 与 Unix 毫秒。 |
| `/encryption` | 新增浏览器本地 AES-GCM 认证加密；仍可使用旧格式工具。 |
| `/bip39-generator` | 支持标准的五种熵长度；验证校验和、拒绝复制无效结果，保留十种词表。 |
| `/hmac-generator` | 支持十六进制密钥和标准 HMAC-SHA3-256；密钥默认隐藏。 |
| `/rsa-key-pair-generator` | 由用户显式生成；可选 PEM 格式，默认隐藏私钥。 |
| `/password-strength-analyser` | 区分字符和 UTF-8 字节，标出重复与连续模式，说明估算局限。 |
| `/pdf-signature-checker` | 区分无签名、不支持、读取失败、摘要结果和签发者信任。 |

## 格式与编码转换

| 工具地址 | 功能变化 |
| --- | --- |
| `/csv-to-json` | 新增：新增 CSV/TSV 转 JSON，支持带引号字段、保留前导零和下载。 |
| `/date-converter` | 负时间戳和输入空格可处理；ObjectID 示例只在日期可表示时生成。 |
| `/base-converter` | 支持带符号、进制前缀和分隔下划线，并保留大整数精度。 |
| `/roman-numeral-converter` | 支持 Unicode 罗马数字，修正两个方向的复制结果。 |
| `/base64-string-converter` | 保留文本和 URL 安全模式；新增十六进制字节的双向转换。 |
| `/base64-file-converter` | 支持原始 Base64 图片预览与原样下载；按当前内容更新默认扩展名，可手动覆盖。 |
| `/color-converter` | 增加精确 Android ARGB 转换并校验透明度边界。 |
| `/case-converter` | 改进 Unicode 单词分隔、标识符大小写和转换结果。 |
| `/text-to-nato-alphabet` | 可选择拼读数字，并保留原有字母拼读。 |
| `/text-to-binary` | 支持 UTF-8 和表情往返，保留旧字节模式；错误输入有明确提示。 |
| `/text-to-unicode` | 支持 Unicode 标量和十六进制数字实体，兼容旧代理对写法。 |
| `/yaml-to-json-converter` | 支持多文档 YAML，保留布尔、空值、零和大整数的准确性。 |
| `/yaml-to-toml` | 对不适合 TOML 的结构给出定位明确的提示，而不是保留旧结果。 |
| `/json-to-yaml-converter` | 可将 JSON 数组中的条目分别输出为 YAML 文档，保留标量。 |
| `/json-to-toml` | 校验 TOML 可表示的输入结构，避免丢数据和不明确的错误。 |
| `/list-converter` | 统一常见换行，再进行修剪、排序与去重；可选择保留空格。 |
| `/toml-to-json` | 可选适于机器处理的输出，格式错误会清除上一份结果。 |
| `/toml-to-yaml` | 无效输入提示和旧结果清理，同时保留正常的 TOML 转换。 |
| `/xml-to-json` | 可选择保留 XML 节点顺序；错误输入不再显示旧转换。 |
| `/json-to-xml` | 加强输入验证与转换反馈，可配置输出。 |
| `/markdown-to-html` | 新增隔离预览和排版选项；预览不执行所输脚本。 |

## 网页与浏览器

| 工具地址 | 功能变化 |
| --- | --- |
| `/contrast-checker` | 新增：新增 WCAG 颜色对比度检查，区分正文/大字和 AA/AAA。 |
| `/url-encoder` | 可切换 URI 组件与表单编码模式，处理表单中的空格和加号。 |
| `/html-entities` | 解码完整的命名和数字实体，每次只解码一层，并用纯文本显示。 |
| `/url-parser` | 保留重复查询参数、顺序与空值，不把重复键合并。 |
| `/device-information` | 实时查看视口和屏幕，并可分别导出屏幕摘要或完整 JSON。 |
| `/basic-auth-generator` | 校验用户名分隔符和控制字符；可分别复制请求头或 Base64 字符串。 |
| `/og-meta-generator` | 新增摘要预览，修正标签属性、命名空间和转义。 |
| `/otp-generator` | 无效密钥切换语言时保留输入并翻译提示，纠正验证界面反馈。 |
| `/mime-types` | 可用文件名或扩展名精确查询，并分页浏览较大结果集。 |
| `/jwt-parser` | 明确未验签，显示时间和过期状态，支持 JSON 导出。 |
| `/keycode-info` | 增加组合键和键盘事件字段检查，便于区分按键和快捷键。 |
| `/slugify-string` | 改进 Unicode 与中文处理，提供适合不同目标的短链接格式。 |
| `/html-wysiwyg-editor` | 添加格式化 HTML 源码与纯文本输出，下载为不会直接运行的文本文件。 |
| `/user-agent-parser` | 可解析完整 User-Agent 请求头及裸值，支持结构化 JSON 导出。 |
| `/http-status-codes` | 按状态码类别筛选并精确定位单个状态码。 |
| `/json-diff` | 新增 JSON Patch 导出，保留原有差异查看。 |
| `/safelink-decoder` | 只显示未验证的解码目的地文本，不自动打开或请求地址。 |

## 图片与视频

| 工具地址 | 功能变化 |
| --- | --- |
| `/qrcode-generator` | 新增 PNG/SVG 输出；输入改变时避免保留旧二维码。 |
| `/wifi-qrcode-generator` | 修正隐藏网络和可选字段；保持本地生成，并验证图像导出。 |
| `/svg-placeholder-generator` | 支持多行文字、交换宽高及导出 SVG；输入文字按文本转义。 |
| `/camera-recorder` | 只有主动开始后才申请权限，拒绝、无设备和不支持时可恢复。 |

## 开发工具

| 工具地址 | 功能变化 |
| --- | --- |
| `/json-to-typescript` | 新增：新增 JSON 推断 TypeScript 类型，合并对象结构并标记可选属性。 |
| `/git-memo` | 新增可搜索的 26 条 Git 操作参考，按场景找到所需命令。 |
| `/random-port-generator` | 支持自定义包含端点的范围，校验边界后在本地生成。 |
| `/crontab-generator` | 增加常用预设，可查看未来三次 UTC 运行时间。 |
| `/json-prettify` | 保留有效标量与嵌套属性；可用 JSON Pointer 查看指定子树。 |
| `/json-minify` | 不经普通数值转换地压缩 JSON，保留精确数字文本。 |
| `/json-to-csv` | 支持常用分隔符等导出设置，重新处理文件时验证输入和结果。 |
| `/sql-prettify` | 格式错误定位到位置，清除过期输出；保留精确小数和字面空格。 |
| `/chmod-calculator` | 可粘贴八进制或 ls 权限串；加入 setuid、setgid 和 sticky 位。 |
| `/docker-run-to-docker-compose-converter` | 区分文本转换错误与支持提示，并显示会使用的镜像；不执行命令。 |
| `/xml-formatter` | 校验 XML 语法，错误输入不能复制旧输出。 |
| `/yaml-prettify` | 支持多文档 YAML 预览，保留合法标量并显示格式错误。 |
| `/email-normalizer` | 可批量去重、显示错误行，并导出处理结果。 |
| `/regex-tester` | 完善标志验证、可选捕获组和零宽匹配显示；可限量导出 JSON。 |
| `/regex-memo` | 新增可离线搜索和复制的正则速查。 |

## 网络计算

| 工具地址 | 功能变化 |
| --- | --- |
| `/ipv4-subnet-calculator` | 计算可用地址数；明确点对点 /31 语义，边界导航不会从尾部绕回。 |
| `/ipv4-address-converter` | 支持从数字、十六进制或二进制反向计算 IPv4。 |
| `/ipv4-range-expander` | 增加有界的精确 CIDR 覆盖结果，不用展开每个地址。 |
| `/mac-address-lookup` | 支持常用书写格式和 OUI 前缀；区分本地与组地址，避免误报厂商。 |
| `/mac-address-generator` | 增加本地管理单播模式，并限制异常输入产生的批次数。 |
| `/ipv6-ula-generator` | 使用标准 NTP/EUI-64 派生模式，可选择在本地随机生成私有前缀。 |

## 数学与进度

| 工具地址 | 功能变化 |
| --- | --- |
| `/math-evaluator` | 改进多行与复数结果的格式显示、错误反馈和复制。 |
| `/eta-calculator` | 计入已经完成的工作，显示和复制带 UTC 偏移的预计完成时间。 |
| `/percentage-calculator` | 增加反向百分比求解，避免空输入被当作零。 |

## 计量

| 工具地址 | 功能变化 |
| --- | --- |
| `/chronometer` | 计时采用稳定的经过时间，暂停、恢复和重置保持可用。 |
| `/temperature-converter` | 可选精度与四舍五入规则，并修正清空行为。 |
| `/benchmark-builder` | 加入吞吐量或延迟排序、中位数及空测试组处理。 |

## 文本

| 工具地址 | 功能变化 |
| --- | --- |
| `/lorem-ipsum-generator` | 精确处理字词和句子数量，支持独立的包含端点的随机范围。 |
| `/text-statistics` | 区分实际字形、UTF-16 代码单元和 UTF-8 字节。 |
| `/emoji-picker` | 保留完整的多码点表情和复制序列。 |
| `/string-obfuscator` | 按字形遮罩，同一表情不拆开；可逐行处理。 |
| `/text-diff` | 窄屏可编辑两边，可控制空白比较、折行和折叠。 |
| `/numeronym-generator` | 支持按单词生成数字缩写并保留所需分隔。 |
| `/ascii-text-drawer` | 默认字体可离线使用，支持间距调整与精确 TXT 导出。 |

## 数据验证

| 工具地址 | 功能变化 |
| --- | --- |
| `/phone-parser-and-formatter` | 解析 tel: 与分机号，给出明确输入诊断。 |
| `/iban-validator-and-parser` | 增加国家长度诊断和遮罩显示，保持解析结果可读。 |

