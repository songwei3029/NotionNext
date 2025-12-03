import BLOG from '@/blog.config'
import {
  getPageBySlug,
  getPageById as getNotionPageById,
  getAllBlocksRecursively
} from './notionDatabaseAPI'
import { mapDatabasePageToPost } from './notionDatabaseMapper'
import formatDate from '../utils/formatDate'

/**
 * Get post by slug from Notion Database
 * @param {string} slug - Post slug
 * @param {string} databaseId - Notion database ID
 * @returns {Promise<object|null>} Post object with blocks
 */
export async function getPostBySlug(slug, databaseId) {
  try {
    const page = await getPageBySlug(databaseId, slug)

    if (!page) {
      return null
    }

    // Map the page to post format
    const post = mapDatabasePageToPost(page, BLOG)

    // Get all blocks for the post content
    const blocks = await getAllBlocksRecursively(page.id)

    // Convert blocks to blockMap format compatible with react-notion-x
    const blockMap = convertBlocksToBlockMap(page, blocks)

    return {
      ...post,
      blockMap
    }
  } catch (error) {
    console.error('Error fetching post by slug:', slug, error)
    return null
  }
}

/**
 * Get post by ID from Notion Database
 * @param {string} pageId - Page ID
 * @returns {Promise<object|null>} Post object with blocks
 */
export async function getPostById(pageId) {
  try {
    const page = await getNotionPageById(pageId)

    if (!page) {
      return null
    }

    // Map the page to post format
    const post = mapDatabasePageToPost(page, BLOG)

    // Get all blocks for the post content
    const blocks = await getAllBlocksRecursively(page.id)

    // Convert blocks to blockMap format compatible with react-notion-x
    const blockMap = convertBlocksToBlockMap(page, blocks)

    return {
      ...post,
      blockMap
    }
  } catch (error) {
    console.error('Error fetching post by ID:', pageId, error)
    return null
  }
}

/**
 * Convert official API blocks to react-notion-x blockMap format
 * @param {object} page - Page object
 * @param {Array} blocks - Array of block objects
 * @returns {object} BlockMap compatible with react-notion-x
 */
function convertBlocksToBlockMap(page, blocks) {
  const blockMap = {
    block: {},
    collection: {},
    collection_view: {},
    notion_user: {},
    collection_query: {},
    signed_urls: {}
  }

  // Add the page itself as the root block
  blockMap.block[page.id] = {
    value: convertPageToBlock(page)
  }

  // Add all child blocks
  function addBlocksRecursively(blocks, parentId) {
    blocks.forEach(block => {
      const convertedBlock = convertOfficialBlockToNotionBlock(block)
      blockMap.block[block.id] = {
        value: convertedBlock
      }

      // Set parent relationship
      if (parentId) {
        convertedBlock.parent_id = parentId
        convertedBlock.parent_table = 'block'
      }

      // Process children recursively
      if (block.children && block.children.length > 0) {
        addBlocksRecursively(block.children, block.id)
      }
    })
  }

  addBlocksRecursively(blocks, page.id)

  return blockMap
}

/**
 * Convert page object to block format
 * @param {object} page - Notion page object
 * @returns {object} Block format
 */
function convertPageToBlock(page) {
  const properties = page.properties
  const title = properties.title
  
  return {
    id: page.id,
    type: 'page',
    properties: {
      title: title ? [[title.title?.[0]?.plain_text || 'Untitled']] : [['Untitled']]
    },
    format: {
      page_cover: page.cover?.external?.url || page.cover?.file?.url || null,
      page_icon: page.icon?.emoji || page.icon?.file?.url || page.icon?.external?.url || null,
      page_full_width: false,
      page_small_text: false
    },
    created_time: page.created_time,
    last_edited_time: page.last_edited_time,
    parent_id: page.parent?.database_id || null,
    parent_table: 'database',
    alive: true,
    content: []
  }
}

/**
 * Convert official API block to notion-client block format
 * This is a simplified conversion - you may need to expand this based on block types used
 * @param {object} block - Official API block
 * @returns {object} Notion-client format block
 */
function convertOfficialBlockToNotionBlock(block) {
  const baseBlock = {
    id: block.id,
    type: block.type,
    properties: {},
    format: {},
    created_time: block.created_time,
    last_edited_time: block.last_edited_time,
    parent_id: block.parent?.page_id || block.parent?.block_id || null,
    parent_table: 'block',
    alive: true,
    content: []
  }

  // Extract text content from blocks
  const extractRichText = (richTextArray) => {
    if (!richTextArray || !Array.isArray(richTextArray)) return null
    return richTextArray.map(text => [text.plain_text, text.annotations ? [[formatAnnotations(text.annotations)]] : []])
  }

  const formatAnnotations = (annotations) => {
    const result = []
    if (annotations.bold) result.push(['b'])
    if (annotations.italic) result.push(['i'])
    if (annotations.strikethrough) result.push(['s'])
    if (annotations.underline) result.push(['_'])
    if (annotations.code) result.push(['c'])
    if (annotations.color && annotations.color !== 'default') result.push(['h', annotations.color])
    return result
  }

  // Map block type specific properties
  switch (block.type) {
    case 'paragraph':
      baseBlock.properties.title = extractRichText(block.paragraph.rich_text)
      break
    case 'heading_1':
      baseBlock.type = 'header'
      baseBlock.properties.title = extractRichText(block.heading_1.rich_text)
      break
    case 'heading_2':
      baseBlock.type = 'sub_header'
      baseBlock.properties.title = extractRichText(block.heading_2.rich_text)
      break
    case 'heading_3':
      baseBlock.type = 'sub_sub_header'
      baseBlock.properties.title = extractRichText(block.heading_3.rich_text)
      break
    case 'bulleted_list_item':
      baseBlock.properties.title = extractRichText(block.bulleted_list_item.rich_text)
      break
    case 'numbered_list_item':
      baseBlock.properties.title = extractRichText(block.numbered_list_item.rich_text)
      break
    case 'to_do':
      baseBlock.properties.title = extractRichText(block.to_do.rich_text)
      baseBlock.properties.checked = [[block.to_do.checked ? 'Yes' : 'No']]
      break
    case 'toggle':
      baseBlock.properties.title = extractRichText(block.toggle.rich_text)
      break
    case 'code':
      baseBlock.properties.title = extractRichText(block.code.rich_text)
      baseBlock.properties.language = [[block.code.language]]
      break
    case 'quote':
      baseBlock.properties.title = extractRichText(block.quote.rich_text)
      break
    case 'callout':
      baseBlock.properties.title = extractRichText(block.callout.rich_text)
      baseBlock.format.page_icon = block.callout.icon?.emoji || null
      break
    case 'divider':
      // No properties needed
      break
    case 'image':
      baseBlock.properties.source = [[block.image.file?.url || block.image.external?.url || '']]
      baseBlock.properties.caption = extractRichText(block.image.caption)
      baseBlock.format.block_width = block.image.type === 'file' ? null : 0
      break
    case 'video':
      baseBlock.properties.source = [[block.video.file?.url || block.video.external?.url || '']]
      break
    case 'file':
      baseBlock.properties.source = [[block.file.file?.url || block.file.external?.url || '']]
      baseBlock.properties.title = extractRichText(block.file.caption)
      break
    case 'bookmark':
      baseBlock.properties.link = [[block.bookmark.url]]
      baseBlock.properties.title = extractRichText(block.bookmark.caption)
      break
    case 'embed':
      baseBlock.properties.source = [[block.embed.url]]
      break
    default:
      // For unsupported block types, try to extract any rich text
      const blockData = block[block.type]
      if (blockData?.rich_text) {
        baseBlock.properties.title = extractRichText(blockData.rich_text)
      }
  }

  // Add children IDs if present
  if (block.children && block.children.length > 0) {
    baseBlock.content = block.children.map(child => child.id)
  }

  return baseBlock
}
