# 帮助教程

访问帮助：[NotionNext帮助手册](https://docs.tangly1024.com/)

> 本项目教程为免费、公开资源，仅限个人学习使用，禁止利用本教程建立的博客发布非法内容、进行违法犯罪活动。严禁任何个人或组织将本教程用于商业用途，包括但不限于直接售卖、间接收费、或其他变相盈利行为。转载、复制或介绍本教程内容时，须保留作者信息并明确注明来源。 
> 本项目仅提供由作者团队授权的付费咨询服务，请注意辨别，谨防诈骗行为。任何未经授权的收费服务均可能存在法律风险。

Notion是一个能让效率暴涨的生产力引擎，可以帮你书写文档、管理笔记，搭建知识库，甚至可以为你规划项目、时间管理、组织团队、提高生产力、还有当前最强大的AI技术加持。

> 若希望进一步探索Notion的功能，欢迎购买《[Notion笔记从入门到精通进阶课程](https://docs.tangly1024.com/article/notion-tutorial)》

> 若希望获得稳定、高速、不限设备数量的VPN科学上网服务，欢迎使用[飞鸟VPN](https://fbinv02.fbaff.cc/auth/register?code=kaA7t4kh)，这是我目前在用的VPN，仅作友情推广

# NotionNext

<p>
  <a aria-label="GitHub commit activity" href="https://github.com/tangly1024/NotionNext/commits/main" title="GitHub commit activity">
    <img src="https://img.shields.io/github/commit-activity/m/tangly1024/NotionNext?style=for-the-badge"/>
  </a>
  <a aria-label="GitHub contributors" href="https://github.com/tangly1024/NotionNext/graphs/contributors" title="GitHub contributors">
    <img src="https://img.shields.io/github/contributors/tangly1024/NotionNext?color=orange&style=for-the-badge"/>
  </a>
  <a aria-label="Build status" href="#" title="Build status">
    <img src="https://img.shields.io/github/deployments/tangly1024/NotionNext/Production?logo=Vercel&style=for-the-badge"/>
  </a>
  <a aria-label="Powered by Vercel" href="https://vercel.com?utm_source=Craigary&utm_campaign=oss" title="Powered by Vercel">
    <img src="https://www.datocms-assets.com/31049/1618983297-powered-by-vercel.svg" height="28"/>
  </a>
</p>

中文文档 | [README in English](./README_EN.md)

<hr/>

一个使用 NextJS + Notion API 实现的，部署在 Vercel 上的静态博客系统。为Notion和所有创作者设计。

支持多种部署方案

## 🆕 Notion Database Integration (官方 API)

NotionNext 现在支持使用 Notion 官方 API 直接从 Notion 数据库读取内容！这提供了更稳定、更结构化的数据访问方式。

### 快速开始

1. **创建 Notion Integration**
   - 访问 [Notion Integrations](https://www.notion.so/my-integrations)
   - 点击 "New integration" 创建新的集成
   - 复制 "Internal Integration Token"（格式为 `secret_xxxx...`）

2. **分享数据库给 Integration**
   - 打开你的 Notion 数据库（例如：https://www.notion.so/29e41bfb303381c2b0eff26f5c73e7dd）
   - 点击右上角 "..." → "Add connections" → 选择你创建的 Integration

3. **配置环境变量**
   在 Vercel 或本地 `.env` 文件中设置：
   ```bash
   USE_NOTION_DATABASE=true
   NOTION_DATABASE_ID=29e41bfb303381c2b0eff26f5c73e7dd
   NOTION_TOKEN=secret_your_integration_token_here
   ```

### 数据库结构要求

你的 Notion 数据库需要包含以下属性（字段）：

| 属性名 | 类型 | 说明 |
|--------|------|------|
| title | Title | 文章/页面标题 |
| type | Select | 内容类型：Post, Page, Menu, SubMenu, Notice, Config |
| status | Select | 发布状态：Published, Draft, Invisible |
| slug | Text | URL 路径（必须唯一） |
| date | Date | 发布日期 |
| category | Select | 分类 |
| tags | Multi-select | 标签 |
| summary | Text | 摘要/描述 |
| icon | Text | 封面图片 URL（可选） |
| password | Text | 内容密码保护（可选） |

### 内容类型说明

- **Post**: 博客文章，会在首页和归档中显示
- **Page**: 独立页面，如"关于"页面
- **Menu**: 导航菜单项
- **SubMenu**: 子菜单项（通过 category 字段关联父菜单的 title）
- **Notice**: 公告（显示最新的一条）
- **Config**: 配置项（title 为键，summary 为值）

### 优势

✅ 使用 Notion 官方 API，更稳定可靠  
✅ 结构化数据，易于管理和查询  
✅ 支持所有 Notion 块类型  
✅ 自动去重检测（slug 重复警告）  
✅ 60-300秒服务端缓存，减少 API 调用  
✅ 保持现有 UI 和主题完全兼容  

### 迁移指南

如果你想从旧的页面模式迁移到数据库模式：
1. 创建一个新的 Notion 数据库
2. 按照上述结构添加所需属性
3. 将现有内容迁移到数据库中
4. 设置环境变量并重新部署

## 预览效果

在线演示：[https://preview.tangly1024.com/](https://preview.tangly1024.com/) ，点击左下角挂件可以切换主题，没找到喜欢的主题？[贡献](/CONTRIBUTING.md)一个吧~

| Next                                                                                                  | Medium                                                                                                      | Hexo                                                                                                  | Fukasawa                                                                                                          |
| ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| <img src='./docs/theme-next.png' width='300'/> [预览NEXT](https://preview.tangly1024.com/?theme=next) | <img src='./docs/theme-medium.png' width='300'/> [预览MEDIUM](https://preview.tangly1024.com/?theme=medium) | <img src='./docs/theme-hexo.png' width='300'/> [预览HEXO](https://preview.tangly1024.com/?theme=hexo) | <img src='./docs/theme-fukasawa.png' width='300'/> [预览FUKASAWA](https://preview.tangly1024.com/?theme=fukasawa) |

## 致谢

感谢Craig Hart发起的Nobelium项目

<table><tr align="left">
  <td align="center"><a href="https://github.com/craigary" title="Craig Hart"><img src="https://avatars.githubusercontent.com/u/10571717" width="64px;"alt="Craig Hart"/></a><br/><a href="https://github.com/craigary" title="Craig Hart">Craig Hart</a></td>
</tr></table>

## 贡献者

致敬每一位开发者！

[![Contributors](https://contrib.rocks/image?repo=tangly1024/NotionNext)](https://github.com/tangly1024/NotionNext/graphs/contributors)

## 引用技术

- **框架**: [Next.js](https://nextjs.org)
- **样式**: [Tailwind CSS](https://www.tailwindcss.cn/)
- **渲染**: [React-notion-x](https://github.com/NotionX/react-notion-x)
- **评论**: [Twikoo](https://github.com/imaegoo/twikoo), [Giscus](https://giscus.app/zh-CN), [Gitalk](https://gitalk.github.io), [Cusdis](https://cusdis.com), [Utterances](https://utteranc.es)
- **图标**: [Fontawesome](https://fontawesome.com/v6/icons/)

## 🔗 友情链接

- [Elog](https://github.com/LetTTGACO/elog) Markdown 批量导出工具、开放式跨平台博客解决方案，随意组合写作平台(语雀/Notion/FlowUs/飞书)和博客平台(Hexo/Vitepress/Halo/Confluence/WordPress等)

## License

The MIT License.

## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=tangly1024/NotionNext&type=Date)](https://star-history.com/#tangly1024/NotionNext&Date)
