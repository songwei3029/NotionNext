import BLOG from '@/blog.config'
import { compressImage, mapImgUrl } from './mapImage'
import { siteConfig } from '../config'

/**
 * Extract property value from Notion database property
 * @param {object} property - Notion property object
 * @returns {any} Extracted value
 */
function getPropertyValue(property) {
  if (!property) return null

  const { type } = property

  switch (type) {
    case 'title':
      return property.title.map(t => t.plain_text).join('')
    case 'rich_text':
      return property.rich_text.map(t => t.plain_text).join('')
    case 'select':
      return property.select?.name || null
    case 'multi_select':
      return property.multi_select.map(s => s.name)
    case 'date':
      return property.date
    case 'checkbox':
      return property.checkbox
    case 'number':
      return property.number
    case 'url':
      return property.url
    case 'email':
      return property.email
    case 'phone_number':
      return property.phone_number
    case 'files':
      return property.files.map(f => f.name || f.file?.url || f.external?.url)
    default:
      return null
  }
}

/**
 * Map Notion database page to blog post/page format
 * @param {object} page - Notion page object from database query
 * @param {object} NOTION_CONFIG - Configuration object
 * @returns {object} Normalized page object
 */
export function mapDatabasePageToPost(page, NOTION_CONFIG = {}) {
  const properties = page.properties

  // Extract basic properties
  const title = getPropertyValue(properties.title) || 'Untitled'
  const type = getPropertyValue(properties.type) || 'Post'
  const status = getPropertyValue(properties.status) || 'Draft'
  const slug = getPropertyValue(properties.slug) || ''
  const date = getPropertyValue(properties.date)
  const category = getPropertyValue(properties.category)
  const tags = getPropertyValue(properties.tags) || []
  const summary = getPropertyValue(properties.summary) || ''
  const password = getPropertyValue(properties.password) || ''
  
  // Handle icon/cover field - use icon field as cover
  let icon = getPropertyValue(properties.icon)
  
  // Get cover from page cover or icon emoji/file
  let pageCover = page.cover?.external?.url || page.cover?.file?.url
  if (!pageCover && page.icon?.emoji) {
    pageCover = null // We'll use default later
  }
  if (!pageCover && icon) {
    pageCover = icon
  }
  if (!pageCover && page.icon?.file) {
    pageCover = page.icon.file.url
  }
  if (!pageCover && page.icon?.external) {
    pageCover = page.icon.external.url
  }

  // Fallback to default image if no cover
  if (!pageCover) {
    pageCover = BLOG.HOME_BANNER_IMAGE || '/bg_image.jpg'
  }

  // Process date
  const publishDate = date?.start || page.created_time || new Date().toISOString()
  const publishDay = publishDate.split('T')[0]
  const lastEditedDay = page.last_edited_time.split('T')[0]

  // Create tag items
  const tagItems = tags.map(tag => ({
    name: tag,
    color: 'default'
  }))

  // Map page icon
  let pageIcon = null
  if (page.icon?.emoji) {
    pageIcon = { type: 'emoji', emoji: page.icon.emoji }
  } else if (page.icon?.file) {
    pageIcon = { type: 'file', file: { url: page.icon.file.url } }
  } else if (page.icon?.external) {
    pageIcon = { type: 'external', external: { url: page.icon.external.url } }
  }

  // Return normalized post object matching existing format
  return {
    id: page.id,
    title,
    type,
    status,
    slug,
    category,
    tags,
    summary,
    password,
    publishDate: new Date(publishDate).getTime(),
    publishDay,
    lastEditedDay,
    date: {
      start_date: publishDay,
      lastEditedDay,
      time_zone: date?.time_zone || null
    },
    tagItems,
    pageCover: mapImgUrl(pageCover, page, 'page_cover', type, null, NOTION_CONFIG),
    pageCoverThumbnail: compressImage(
      mapImgUrl(pageCover, page, 'page_cover', type, null, NOTION_CONFIG)
    ),
    pageIcon,
    // Additional metadata
    fullWidth: false,
    page_cover: pageCover,
    ext: {
      icon: icon || null
    }
  }
}

/**
 * Convert Notion database results to site data structure
 * @param {Array} allPages - Array of Notion page objects
 * @param {object} NOTION_CONFIG - Configuration object
 * @returns {object} Site data structure
 */
export function convertDatabaseToSiteData(allPages, NOTION_CONFIG = {}) {
  // Map all pages to normalized format
  const mappedPages = allPages
    .map(page => {
      try {
        return mapDatabasePageToPost(page, NOTION_CONFIG)
      } catch (error) {
        console.error('Error mapping page:', page.id, error)
        return null
      }
    })
    .filter(Boolean)

  // Filter and categorize content
  const posts = mappedPages.filter(
    p => p.type === 'Post' && (p.status === 'Published' || p.status === 'Invisible')
  )
  
  const pages = mappedPages.filter(
    p => p.type === 'Page' && (p.status === 'Published' || p.status === 'Invisible')
  )
  
  const menuItems = mappedPages.filter(
    p => (p.type === 'Menu' || p.type === 'SubMenu') && p.status === 'Published'
  )
  
  const notices = mappedPages.filter(
    p => p.type === 'Notice' && p.status === 'Published'
  )
  
  const configItems = mappedPages.filter(p => p.type === 'Config')

  // Combine posts and pages for allPages
  const allPagesFiltered = [...posts, ...pages].filter(p => p.slug)

  // Sort by date if configured
  if (siteConfig('POSTS_SORT_BY', null, NOTION_CONFIG) === 'date') {
    allPagesFiltered.sort((a, b) => b.publishDate - a.publishDate)
  }

  // Get categories
  const categoryOptions = getCategoriesFromPages(allPagesFiltered)

  // Get tags
  const tagOptions = getTagsFromPages(allPagesFiltered)

  // Get latest notice
  const notice = notices.length > 0 ? notices[0] : null

  // Process config items into key-value map
  const configMap = {}
  configItems.forEach(item => {
    if (item.title && item.summary) {
      configMap[item.title] = item.summary
    }
  })

  // Build custom menu from Menu/SubMenu items
  const customMenu = buildMenuStructure(menuItems)

  // Get latest posts
  const publishedPosts = posts.filter(p => p.status === 'Published')
  const latestPosts = publishedPosts.slice(0, 6)

  // Get nav pages (published pages)
  const allNavPages = pages.filter(p => p.status === 'Published')

  return {
    NOTION_CONFIG: { ...NOTION_CONFIG, ...configMap },
    notice,
    siteInfo: {
      title: NOTION_CONFIG.TITLE || BLOG.AUTHOR || 'NotionNext Blog',
      description: NOTION_CONFIG.DESCRIPTION || BLOG.BIO || '',
      pageCover: NOTION_CONFIG.COVER || BLOG.HOME_BANNER_IMAGE || '/bg_image.jpg'
    },
    allPages: allPagesFiltered,
    allNavPages,
    categoryOptions,
    tagOptions,
    customMenu,
    customNav: allNavPages.map(p => ({
      title: p.title,
      to: `/${p.slug}`,
      show: true
    })),
    postCount: publishedPosts.length,
    latestPosts
  }
}

/**
 * Extract categories from pages
 * @param {Array} pages - Array of page objects
 * @returns {Array} Array of category objects
 */
function getCategoriesFromPages(pages) {
  const categoryMap = new Map()

  pages.forEach(page => {
    if (page.category && page.status === 'Published') {
      const count = categoryMap.get(page.category) || 0
      categoryMap.set(page.category, count + 1)
    }
  })

  return Array.from(categoryMap.entries())
    .map(([name, count]) => ({
      name,
      count,
      color: 'default'
    }))
    .sort((a, b) => b.count - a.count)
}

/**
 * Extract tags from pages
 * @param {Array} pages - Array of page objects
 * @returns {Array} Array of tag objects
 */
function getTagsFromPages(pages) {
  const tagMap = new Map()

  pages.forEach(page => {
    if (page.tagItems && page.status === 'Published') {
      page.tagItems.forEach(tag => {
        const count = tagMap.get(tag.name) || 0
        tagMap.set(tag.name, count + 1)
      })
    }
  })

  return Array.from(tagMap.entries())
    .map(([name, count]) => ({
      name,
      count,
      color: 'default'
    }))
    .sort((a, b) => b.count - a.count)
}

/**
 * Build menu structure from menu items
 * @param {Array} menuItems - Array of menu item objects
 * @returns {Array} Structured menu array
 */
function buildMenuStructure(menuItems) {
  const menus = menuItems.filter(item => item.type === 'Menu')
  const subMenus = menuItems.filter(item => item.type === 'SubMenu')

  return menus.map(menu => {
    const children = subMenus.filter(sub => sub.category === menu.title)

    return {
      id: menu.id,
      title: menu.title,
      to: menu.slug || '#',
      icon: menu.pageIcon,
      show: true,
      subMenus: children.map(sub => ({
        id: sub.id,
        title: sub.title,
        to: sub.slug || '#',
        show: true
      }))
    }
  })
}

/**
 * Check for duplicate slugs in pages
 * @param {Array} pages - Array of page objects
 */
export function checkDuplicateSlugs(pages) {
  const slugMap = new Map()
  const duplicates = []

  pages.forEach(page => {
    if (page.slug) {
      if (slugMap.has(page.slug)) {
        duplicates.push({
          slug: page.slug,
          pages: [slugMap.get(page.slug), page.title]
        })
      } else {
        slugMap.set(page.slug, page.title)
      }
    }
  })

  if (duplicates.length > 0) {
    console.warn('⚠️  Warning: Duplicate slugs found:')
    duplicates.forEach(dup => {
      console.warn(`   - Slug "${dup.slug}" used by: ${dup.pages.join(', ')}`)
    })
  }

  return duplicates
}
