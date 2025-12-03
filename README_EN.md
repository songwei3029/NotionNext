# Free Installation and Usage Guide

Click here to access the help documentation: NotionNext Help Manual - (Completely Free)

## Rights Statement

This project's tutorial is a free and open resource intended solely for personal learning use. It is strictly prohibited for any individual or organization to use this tutorial for commercial purposes, including but not limited to direct sales, indirect charges, or any other forms of profit. When reproducing, copying, or sharing this tutorial, the author's information must be retained, and the source clearly cited.

This project only offers paid consultation services authorized by the author's team. Please be vigilant against fraud. Any unauthorized paid services may be subject to legal risks.

You can set up your personal website in just a few minutes. Here is the link to my free tutorial:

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


[中文文档](./README.md) | README in English

<hr/>

A static blog system built with NextJS and Notion API, deployed on Vercel. Designed for Notion and all creators.

## 🆕 Notion Database Integration (Official API)

NotionNext now supports using Notion's Official API to read content directly from a Notion database! This provides a more stable and structured data access method.

### Quick Start

1. **Create a Notion Integration**
   - Visit [Notion Integrations](https://www.notion.so/my-integrations)
   - Click "New integration" to create a new integration
   - Copy the "Internal Integration Token" (format: `secret_xxxx...`)

2. **Share Database with Integration**
   - Open your Notion database (e.g., https://www.notion.so/29e41bfb303381c2b0eff26f5c73e7dd)
   - Click "..." in the top right → "Add connections" → Select your integration

3. **Configure Environment Variables**
   Set in Vercel or local `.env` file:
   ```bash
   USE_NOTION_DATABASE=true
   NOTION_DATABASE_ID=29e41bfb303381c2b0eff26f5c73e7dd
   NOTION_TOKEN=secret_your_integration_token_here
   ```

### Database Schema Requirements

Your Notion database should contain the following properties (fields):

| Property | Type | Description |
|----------|------|-------------|
| title | Title | Article/page title |
| type | Select | Content type: Post, Page, Menu, SubMenu, Notice, Config |
| status | Select | Publication status: Published, Draft, Invisible |
| slug | Text | URL path (must be unique) |
| date | Date | Publication date |
| category | Select | Category |
| tags | Multi-select | Tags |
| summary | Text | Excerpt/description |
| icon | Text | Cover image URL (optional) |
| password | Text | Content password protection (optional) |

### Content Types

- **Post**: Blog posts, displayed on home page and archive
- **Page**: Standalone pages, like "About" page
- **Menu**: Navigation menu items
- **SubMenu**: Sub-menu items (linked to parent menu via category field matching parent's title)
- **Notice**: Announcements (shows the latest one)
- **Config**: Configuration items (title as key, summary as value)

### Advantages

✅ Uses Notion's Official API for better stability  
✅ Structured data, easy to manage and query  
✅ Supports all Notion block types  
✅ Automatic duplicate slug detection (with warnings)  
✅ 60-300 second server-side cache to reduce API calls  
✅ Fully compatible with existing UI and themes  

### Migration Guide

If you want to migrate from page-based to database mode:
1. Create a new Notion database
2. Add required properties following the schema above
3. Migrate your existing content to the database
4. Set environment variables and redeploy

## Preview

Live Demo：[https://preview.tangly1024.com/](https://preview.tangly1024.com/) ，Project supports switching between multiple themes. Can't find a theme you like? How about [contributing](/CONTRIBUTING.md) one?~

| Next | Medium | Hexo | Fukasawa |
|--|--|--|--|
| <img src='./docs/theme-next.png' width='300'/> [NEXT](https://preview.tangly1024.com/?theme=next)  | <img src='./docs/theme-medium.png' width='300'/> [MEDIUM](https://preview.tangly1024.com/?theme=medium) | <img src='./docs/theme-hexo.png' width='300'/> [HEXO](https://preview.tangly1024.com/?theme=hexo) | <img src='./docs/theme-fukasawa.png' width='300'/> [FUKASAWA](https://preview.tangly1024.com/?theme=fukasawa) |

## Acknowledgements

Special thanks to Craig Hart for initiating the Nobelium project.

<table><tr align="left">
  <td align="center"><a href="https://github.com/craigary" title="Craig Hart"><img src="https://avatars.githubusercontent.com/u/10571717" width="64px;"alt="Craig Hart"/></a><br/><a href="https://github.com/craigary" title="Craig Hart">Craig Hart</a></td>
</tr></table>

## Contributors

This project exists thanks to all the people who contribute.

[![Contributors](https://contrib.rocks/image?repo=tangly1024/NotionNext)](https://github.com/tangly1024/NotionNext/graphs/contributors)

## Technologies Used

- **Technical Framework**: [Next.js](https://nextjs.org)
- **Styles**: [Tailwind CSS](https://www.tailwindcss.cn/)
- **Rendering Tool**: [React-notion-x](https://github.com/NotionX/react-notion-x)
- **COMMENT**: [Twikoo](https://github.com/imaegoo/twikoo), [Giscus](https://giscus.app/zh-CN), [Gitalk](https://gitalk.github.io), [Cusdis](https://cusdis.com), [Utterances](https://utteranc.es)
- **ICON**: [Fontawesome](https://fontawesome.com/v6/icons/)


## License

The MIT License.
