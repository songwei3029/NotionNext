import { Client } from '@notionhq/client'
import BLOG from '@/blog.config'

let notionClient = null

/**
 * Get or create the official Notion API client
 * @returns {Client} Notion client instance
 */
export function getNotionClient() {
  if (!notionClient) {
    const token = process.env.NOTION_TOKEN || BLOG.NOTION_TOKEN
    if (!token) {
      throw new Error(
        'NOTION_TOKEN is required. Please set it in your environment variables or blog.config.js'
      )
    }

    notionClient = new Client({
      auth: token
    })
  }
  return notionClient
}

/**
 * Query posts from Notion database
 * @param {string} databaseId - Notion database ID
 * @param {object} options - Query options
 * @returns {Promise<Array>} Array of post pages
 */
export async function queryPosts(databaseId, options = {}) {
  const notion = getNotionClient()
  const {
    status = 'Published',
    type = 'Post',
    sortBy = 'date',
    sortDirection = 'descending'
  } = options

  const filter = {
    and: [
      {
        property: 'type',
        select: {
          equals: type
        }
      },
      {
        property: 'status',
        select: {
          equals: status
        }
      }
    ]
  }

  const sorts = [
    {
      property: sortBy,
      direction: sortDirection
    }
  ]

  const response = await notion.databases.query({
    database_id: databaseId,
    filter,
    sorts
  })

  return response.results
}

/**
 * Get a single page/post by slug
 * @param {string} databaseId - Notion database ID
 * @param {string} slug - Page slug
 * @returns {Promise<object|null>} Page object or null if not found
 */
export async function getPageBySlug(databaseId, slug) {
  const notion = getNotionClient()

  const response = await notion.databases.query({
    database_id: databaseId,
    filter: {
      and: [
        {
          property: 'slug',
          rich_text: {
            equals: slug
          }
        },
        {
          property: 'status',
          select: {
            equals: 'Published'
          }
        }
      ]
    },
    page_size: 1
  })

  return response.results.length > 0 ? response.results[0] : null
}

/**
 * Query all pages (type=Page)
 * @param {string} databaseId - Notion database ID
 * @returns {Promise<Array>} Array of page objects
 */
export async function queryPages(databaseId) {
  const notion = getNotionClient()

  const response = await notion.databases.query({
    database_id: databaseId,
    filter: {
      and: [
        {
          property: 'type',
          select: {
            equals: 'Page'
          }
        },
        {
          property: 'status',
          select: {
            equals: 'Published'
          }
        }
      ]
    }
  })

  return response.results
}

/**
 * Query navigation items (Menu and SubMenu)
 * @param {string} databaseId - Notion database ID
 * @returns {Promise<Array>} Array of navigation items
 */
export async function queryNavigation(databaseId) {
  const notion = getNotionClient()

  const response = await notion.databases.query({
    database_id: databaseId,
    filter: {
      or: [
        {
          property: 'type',
          select: {
            equals: 'Menu'
          }
        },
        {
          property: 'type',
          select: {
            equals: 'SubMenu'
          }
        }
      ]
    }
  })

  return response.results
}

/**
 * Query notice items
 * @param {string} databaseId - Notion database ID
 * @returns {Promise<object|null>} Latest notice or null
 */
export async function queryNotice(databaseId) {
  const notion = getNotionClient()

  const response = await notion.databases.query({
    database_id: databaseId,
    filter: {
      and: [
        {
          property: 'type',
          select: {
            equals: 'Notice'
          }
        },
        {
          property: 'status',
          select: {
            equals: 'Published'
          }
        }
      ]
    },
    sorts: [
      {
        property: 'date',
        direction: 'descending'
      }
    ],
    page_size: 1
  })

  return response.results.length > 0 ? response.results[0] : null
}

/**
 * Query config items
 * @param {string} databaseId - Notion database ID
 * @returns {Promise<Array>} Array of config items
 */
export async function queryConfig(databaseId) {
  const notion = getNotionClient()

  const response = await notion.databases.query({
    database_id: databaseId,
    filter: {
      property: 'type',
      select: {
        equals: 'Config'
      }
    }
  })

  return response.results
}

/**
 * Get page content blocks
 * @param {string} pageId - Notion page ID
 * @returns {Promise<Array>} Array of block objects
 */
export async function getPageBlocks(pageId) {
  const notion = getNotionClient()
  const blocks = []
  let cursor = undefined

  // Notion API pagination
  while (true) {
    const response = await notion.blocks.children.list({
      block_id: pageId,
      start_cursor: cursor,
      page_size: 100
    })

    blocks.push(...response.results)

    if (!response.has_more) {
      break
    }

    cursor = response.next_cursor
  }

  return blocks
}

/**
 * Query all content from database (posts, pages, menu, etc.)
 * @param {string} databaseId - Notion database ID
 * @returns {Promise<Array>} All database items
 */
export async function queryAllContent(databaseId) {
  const notion = getNotionClient()
  const allContent = []
  let cursor = undefined

  // Query all items with pagination
  while (true) {
    const response = await notion.databases.query({
      database_id: databaseId,
      start_cursor: cursor,
      page_size: 100
    })

    allContent.push(...response.results)

    if (!response.has_more) {
      break
    }

    cursor = response.next_cursor
  }

  return allContent
}

/**
 * Get a page object by ID
 * @param {string} pageId - Notion page ID
 * @returns {Promise<object>} Page object
 */
export async function getPageById(pageId) {
  const notion = getNotionClient()
  return await notion.pages.retrieve({ page_id: pageId })
}

/**
 * Recursively get all blocks and their children
 * @param {string} blockId - Block ID to start from
 * @returns {Promise<Array>} All blocks with children
 */
export async function getAllBlocksRecursively(blockId) {
  const notion = getNotionClient()
  const allBlocks = []
  let cursor = undefined

  // Get top-level blocks
  while (true) {
    const response = await notion.blocks.children.list({
      block_id: blockId,
      start_cursor: cursor,
      page_size: 100
    })

    allBlocks.push(...response.results)

    if (!response.has_more) {
      break
    }

    cursor = response.next_cursor
  }

  // Recursively get children for blocks that have them
  for (const block of allBlocks) {
    if (block.has_children) {
      const children = await getAllBlocksRecursively(block.id)
      block.children = children
    }
  }

  return allBlocks
}
