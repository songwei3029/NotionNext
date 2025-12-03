# Notion Database Integration Setup Guide

This guide explains how to switch your NotionNext blog from the page-based content source to a Notion Database using the official Notion API.

## Prerequisites

- A Notion account
- A Notion database (or you can create a new one)
- Access to your deployment environment (Vercel, local, etc.)

## Step 1: Create a Notion Integration

1. Visit [Notion Integrations](https://www.notion.so/my-integrations)
2. Click **"+ New integration"**
3. Fill in the integration details:
   - **Name**: Your blog name (e.g., "My Blog Integration")
   - **Associated workspace**: Select your workspace
   - **Content Capabilities**: Select "Read content"
4. Click **"Submit"**
5. Copy the **"Internal Integration Token"** (starts with `secret_`)
   - Keep this token secure - it gives access to your Notion content

## Step 2: Prepare Your Notion Database

### Option A: Create a New Database

1. Create a new database in Notion
2. Add the following properties (columns):

| Property Name | Property Type | Required | Description |
|---------------|--------------|----------|-------------|
| `title` | Title | Yes | Post/page title |
| `type` | Select | Yes | Content type |
| `status` | Select | Yes | Publication status |
| `slug` | Text | Yes | URL path (must be unique) |
| `date` | Date | Yes | Publication date |
| `category` | Select | No | Category name |
| `tags` | Multi-select | No | Tags list |
| `summary` | Text | No | Short description/excerpt |
| `icon` | Text | No | Cover image URL |
| `password` | Text | No | Password for protected content |

3. Configure the Select properties:
   - **type** options: `Post`, `Page`, `Menu`, `SubMenu`, `Notice`, `Config`
   - **status** options: `Published`, `Draft`, `Invisible`

### Option B: Use the Provided Template

Use the database from the ticket: https://www.notion.so/29e41bfb303381c2b0eff26f5c73e7dd?v=29e41bfb303381879b8a000c9f949f6b

1. Open the database link
2. Click "Duplicate" in the top right to copy it to your workspace
3. Customize the content as needed

## Step 3: Share Database with Integration

1. Open your Notion database
2. Click the **"..."** menu in the top right
3. Select **"Add connections"**
4. Search for and select your integration
5. Click **"Confirm"**

Now your integration has access to read the database content.

## Step 4: Get Your Database ID

The database ID is in the URL when you open the database:

```
https://www.notion.so/[workspace]/[DATABASE_ID]?v=[VIEW_ID]
                                  ^^^^^^^^^^^^^^^^
```

For example, if the URL is:
```
https://www.notion.so/29e41bfb303381c2b0eff26f5c73e7dd?v=29e41bfb303381879b8a000c9f949f6b
```

The database ID is: `29e41bfb303381c2b0eff26f5c73e7dd`

You can also format it with hyphens: `29e41bfb-3033-81c2-b0ef-f26f5c73e7dd`

## Step 5: Configure Environment Variables

### For Vercel Deployment

1. Go to your project settings in Vercel
2. Navigate to **Settings** → **Environment Variables**
3. Add the following variables:

```bash
USE_NOTION_DATABASE=true
NOTION_DATABASE_ID=29e41bfb303381c2b0eff26f5c73e7dd
NOTION_TOKEN=secret_your_integration_token_here
```

4. Select the environment(s): Production, Preview, Development
5. Click **"Save"**
6. Redeploy your application

### For Local Development

1. Create a `.env.local` file in your project root:

```bash
USE_NOTION_DATABASE=true
NOTION_DATABASE_ID=29e41bfb303381c2b0eff26f5c73e7dd
NOTION_TOKEN=secret_your_integration_token_here
```

2. Start the development server:

```bash
npm run dev
```

## Step 6: Add Content to Your Database

### Content Types

1. **Post** - Blog articles
   - Will appear on home page and archive
   - Requires: `title`, `type=Post`, `status=Published`, `slug`, `date`

2. **Page** - Standalone pages
   - Accessible via `/[slug]` or `/page/[slug]`
   - Example: About page, Contact page
   - Requires: `title`, `type=Page`, `status=Published`, `slug`

3. **Menu** - Top-level navigation items
   - Appears in site navigation
   - Can have sub-menus
   - Requires: `title`, `type=Menu`, `status=Published`

4. **SubMenu** - Sub-navigation items
   - Child of a Menu item
   - Set `category` to match parent Menu's `title`
   - Requires: `title`, `type=SubMenu`, `status=Published`, `category`

5. **Notice** - Site-wide announcements
   - Shows the latest published notice
   - Requires: `title`, `type=Notice`, `status=Published`

6. **Config** - Configuration key-value pairs
   - Use `title` as key, `summary` as value
   - Example: `SITE_NAME` → "My Awesome Blog"

### Example: Creating a Blog Post

1. Add a new row to your database
2. Fill in the properties:
   - **title**: "My First Post"
   - **type**: Post
   - **status**: Published
   - **slug**: "my-first-post"
   - **date**: 2024-01-15
   - **category**: Technology
   - **tags**: Tutorial, Getting Started
   - **summary**: "This is my first blog post using Notion Database"
   - **icon**: https://example.com/cover-image.jpg (optional)

3. Click on the row to open the full page
4. Add your content using Notion blocks

## Step 7: Verify Everything Works

1. Check the server logs for:
   ```
   📚 Fetching data from Notion Database: [your-database-id]
   ✅ Fetched [N] items from Notion Database
   ```

2. Visit your blog home page - you should see posts from your database

3. Click on a post - it should load with the full content

4. Check for duplicate slug warnings:
   ```
   ⚠️  Warning: Duplicate slugs found:
      - Slug "example" used by: Post 1, Post 2
   ```

## Troubleshooting

### "NOTION_TOKEN is required" Error

- Make sure you've set the `NOTION_TOKEN` environment variable
- Check that the token starts with `secret_`
- Verify you've redeployed after adding the variable

### "NOTION_DATABASE_ID is required" Error

- Make sure you've set `USE_NOTION_DATABASE=true`
- Verify the `NOTION_DATABASE_ID` is correct
- Remove any hyphens if present, or include them - both formats work

### No Content Appears

- Check that your integration has access to the database (Step 3)
- Verify at least one item has `status=Published`
- Check that slugs are unique
- Look for console errors in browser dev tools

### Posts Not Loading

- Verify the `slug` field is filled in for each post
- Check that `type` and `status` are set correctly
- Ensure the Notion page has actual content blocks

## Features

### Caching

- Server-side cache TTL: 60-300 seconds (configured via `NEXT_REVALIDATE_SECOND`)
- Cache invalidates on redeploy
- Reduces API calls to Notion

### Data Validation

- Automatic duplicate slug detection
- Warns about missing required fields
- Skips items without slug or with invalid type

### Performance

- Pagination support for large databases
- Batch fetching of blocks
- Efficient query filters

## Migration from Page-Based Setup

If you're migrating from the old page-based system:

1. Keep both configurations initially:
   - Set `USE_NOTION_DATABASE=false` (or remove it)
   - Verify old system still works

2. Set up the new database following steps above

3. Migrate content from old pages to database

4. Switch to database mode:
   - Set `USE_NOTION_DATABASE=true`
   - Test thoroughly

5. Once satisfied, you can remove old page references

## FAQ

**Q: Can I switch back to page-based mode?**  
A: Yes, just set `USE_NOTION_DATABASE=false` or remove the variable.

**Q: Do I need to change my theme?**  
A: No, all existing themes work without modification.

**Q: What about custom properties?**  
A: You can add custom properties to your database. They'll be available in the page object but won't affect core functionality.

**Q: How often does content update?**  
A: Content updates based on your ISR revalidation setting (default: 60 seconds) or when you redeploy.

**Q: Can I use both systems simultaneously?**  
A: No, you must choose one mode. The feature flag switches between them.

## Support

For issues or questions:
- Check the [NotionNext Documentation](https://docs.tangly1024.com/)
- Open an issue on GitHub
- Review the example database structure

---

Happy blogging with Notion Database! 🎉
