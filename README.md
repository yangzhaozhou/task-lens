# Task Lens

一个零依赖的 Node.js 命令行工具：从 `data/tasks.json` 读取任务，按状态（`todo`、`doing`、`done`）统计或筛选并输出。

- 纯 Node.js 内置模块（`node:fs`、`node:test` 等），无任何第三方依赖
- ES Modules（`"type": "module"`）
- 要求 Node.js >= 18（测试使用内置的 `node:test` 模块）

## 安装

本项目无需安装任何依赖，也不需要 `npm install`。克隆或解压后直接使用即可：

```bash
git clone <repo-url> task-lens
cd task-lens
```

唯一的前提是系统已安装 Node.js 18 或更高版本：

```bash
node --version
```

## 任务数据格式

任务存放在 `data/tasks.json`，是一个 JSON 数组，每个任务包含 `title` 和 `status` 两个字段：

```json
[
  { "title": "Write README", "status": "done" },
  { "title": "Implement --status filter", "status": "doing" },
  { "title": "Publish to npm", "status": "todo" }
]
```

`status` 只能是 `todo`、`doing`、`done` 之一，其他值会导致程序报错。

## 运行

### 默认：按状态统计数量

```bash
npm start
# 等价于：node index.js
```

输出示例：

```
todo  2
doing 1
done  2
total 5
```

### 按状态筛选：--status

只显示指定状态的任务列表：

```bash
npm start -- --status todo
# 等价于：node index.js --status todo
```

输出示例：

```
todo (2):
- Add data/tasks.json sample
- Publish to npm
```

> 注意：`npm start -- --status todo` 中的 `--` 用于把参数传给脚本；直接使用 `node index.js --status todo` 则不需要。

### 其他

```bash
node index.js --help   # 查看帮助
```

无效的状态值或未知参数会输出错误信息并以退出码 1 结束，例如：

```
$ node index.js --status blocked
error: invalid status "blocked" (allowed: todo, doing, done)
```

## 测试

使用 Node.js 内置的测试模块（`node:test`），无需安装任何测试框架：

```bash
npm test
# 等价于：node --test
```

测试覆盖：状态常量校验、任务文件读取与解析、非法数据/状态报错、按状态统计、按状态筛选等。

## 项目结构

```
task-lens/
├── index.js              # CLI 入口
├── src/
│   └── tasks.js          # 核心逻辑：读取、校验、统计、筛选
├── data/
│   └── tasks.json        # 任务数据（示例）
├── test/
│   ├── tasks.test.js     # node:test 单元测试
│   └── fixtures/
│       └── tasks.json    # 测试用固定数据
├── package.json
└── README.md
```

## License

MIT
