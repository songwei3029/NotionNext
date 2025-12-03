# Post-Deployment Verification Guide

## Quick Reference - Testing URLs

This guide provides step-by-step instructions for verifying that the sample and empty posts have been successfully removed from the frontend after deployment.

## 🎯 Target Posts to Verify Removal

The following posts should be completely removed from the site:
- **示例文章** (Sample Article)
- **空白文章** (Empty Articles - all instances)

---

## 📋 Verification Steps

### Step 1: Wait for Deployment Completion

1. **Access Vercel Dashboard**
   - Go to https://vercel.com/dashboard
   - Navigate to your NotionNext project
   - Check the "Deployments" tab

2. **Verify Deployment Status**
   - Look for the latest deployment triggered by commit `5ad71a8`
   - Commit message: "chore: trigger deployment to refresh Notion content cache"
   - Wait until status shows: ✅ **Ready** (or **Succeeded**)
   - Note deployment timestamp
   - Copy deployment URL (production or preview)

3. **Check Build Logs** (Optional but recommended)
   - Click on the deployment
   - Review build logs for any errors or warnings
   - Verify Notion API calls succeeded
   - Confirm cache generation completed

---

### Step 2: Clear Local Browser Cache

Before testing, ensure you're seeing fresh content:

```bash
# Chrome/Edge
Ctrl+Shift+Delete (Windows/Linux)
Cmd+Shift+Delete (Mac)

# Or use Incognito/Private mode
Ctrl+Shift+N (Chrome)
Cmd+Shift+N (Safari)
```

---

### Step 3: Homepage Verification

**URL**: `https://[your-domain]/` or `https://[deployment-url]/`

1. **Hard Refresh**: Press `Ctrl+Shift+R` (or `Cmd+Shift+R` on Mac)
2. **Check Post List**:
   - Scroll through all visible blog posts
   - Verify "示例文章" is NOT present
   - Verify no "空白文章" entries are visible
3. **Screenshot**: Capture homepage with visible post titles
4. **Check Recent Posts Widget** (if present):
   - Verify sidebar/widget areas
   - Confirm removed posts not in "Recent" or "Popular" sections

**✅ Expected Result**: No sample or empty posts visible anywhere on homepage

---

### Step 4: Archive Page Verification

**URL**: `https://[your-domain]/archive`

1. **Navigate** to the archive page
2. **Check All Time Periods**:
   - Expand all month/year sections
   - Verify removed posts not listed in any time period
   - Check post counts per period are correct
3. **Screenshot**: Capture archive page showing post listings

**✅ Expected Result**: Archive page contains no references to removed posts

---

### Step 5: Category Pages Verification

**URLs**: 
- `https://[your-domain]/category/[category-name]`
- Check ALL categories that might have contained the removed posts

**For Each Category Page**:
1. Navigate to the category
2. Hard refresh the page
3. Scroll through all posts in the category
4. Verify removed posts are not present
5. Check pagination (if posts span multiple pages)
6. Verify category post count is updated correctly

**Common Categories to Check**:
- Default categories in your Notion database
- Any category that previously listed sample/empty posts

**✅ Expected Result**: No removed posts visible in any category

---

### Step 6: Tag Pages Verification

**URLs**: 
- `https://[your-domain]/tag/[tag-name]`
- Check ALL tags that were associated with removed posts

**For Each Tag Page**:
1. Navigate to the tag
2. Hard refresh the page
3. Scroll through all posts with that tag
4. Verify removed posts are not present
5. Check pagination
6. Verify tag post count is updated

**✅ Expected Result**: No removed posts visible in any tag listing

---

### Step 7: Search Functionality Verification

**URL**: `https://[your-domain]/search` or use site search widget

**Test Queries**:

1. **Search for "示例"**:
   - Enter "示例" in search box
   - Press Enter or click Search
   - **Expected**: No results, or results not matching removed posts

2. **Search for "空白"**:
   - Enter "空白" in search box
   - **Expected**: No results, or results not matching removed posts

3. **Search for "文章"**:
   - Enter "文章" in search box
   - Verify removed posts not in results
   - Other valid posts may appear (that's OK)

4. **Full Text Search** (if enabled):
   - Try searching for unique phrases from removed posts
   - Verify they don't appear in results

**Screenshot**: Capture search results page for "示例" showing no matches

**✅ Expected Result**: Removed posts do not appear in any search results

---

### Step 8: Direct URL Access Test

**Method**: Try to access removed post URLs directly

**Steps**:

1. **Identify Former Slugs**:
   - If you know the slugs of removed posts, note them down
   - Common patterns: `/[slug]`, `/article/[slug]`, `/posts/[slug]`
   - Example: `/sample-article`, `/empty-post-1`, etc.

2. **Test Each URL**:
   ```
   https://[your-domain]/[former-slug-1]
   https://[your-domain]/[former-slug-2]
   https://[your-domain]/[former-slug-3]
   ```

3. **Verify Response**:
   - **Expected**: 404 Not Found page
   - **Or**: Redirect to homepage or error page
   - **NOT Expected**: Post content displayed

**Screenshot**: Capture 404 page for one of the removed post URLs

**✅ Expected Result**: All former post URLs return 404 or redirect (no content)

---

### Step 9: Sitemap Verification

**URL**: `https://[your-domain]/sitemap.xml`

1. **Open Sitemap**:
   - Navigate to `/sitemap.xml` in browser
   - Or use `curl https://[your-domain]/sitemap.xml`

2. **Search for Posts**:
   - Use browser Find (Ctrl+F)
   - Search for potential slug patterns
   - Look for timestamps matching removed posts

3. **Verify Absence**:
   - Removed post URLs should NOT be in sitemap
   - Only current, published posts should be listed

**Command Line Check**:
```bash
curl -s https://[your-domain]/sitemap.xml | grep -i "sample\|空白\|示例"
```
Expected output: No matches

**✅ Expected Result**: Sitemap contains no entries for removed posts

---

### Step 10: RSS Feed Verification

**URL**: `https://[your-domain]/rss.xml` or `/feed`

1. **Open RSS Feed**:
   - Navigate to `/rss.xml` in browser
   - Or use feed reader

2. **Check Recent Entries**:
   - Review the latest 10-20 entries
   - Verify removed posts are not listed

3. **Search Feed**:
   - Use browser Find (Ctrl+F)
   - Search for "示例", "空白", or known titles
   - Verify no matches

**Command Line Check**:
```bash
curl -s https://[your-domain]/rss.xml | grep -i "示例\|空白"
```
Expected output: No matches

**✅ Expected Result**: RSS feed contains no entries for removed posts

---

### Step 11: Cache Header Verification

**Test Edge Caching with curl**:

```bash
# Test homepage cache
curl -I https://[your-domain]/

# Test with no-cache header
curl -I -H "Cache-Control: no-cache" https://[your-domain]/

# Check specific pages
curl -I https://[your-domain]/archive
curl -I https://[your-domain]/category/[category-name]
```

**Check Response Headers**:
- `X-Vercel-Cache`: Should show `MISS` or `HIT` (after first request)
- `Cache-Control`: Verify caching policy
- `Age`: Time since content cached

**Purge Cache if Needed**:
- From Vercel Dashboard: Deployment → "..." menu → Purge Cache
- Or use Vercel API if available

**✅ Expected Result**: Fresh content served (not stale cached version)

---

### Step 12: Multi-Device Testing

**Test from Different Contexts**:

1. **Desktop Browser (Chrome)**:
   - Complete all checks above

2. **Desktop Browser (Firefox/Safari)**:
   - At minimum: Homepage, Archive, Search

3. **Mobile Device**:
   - Open site on mobile browser
   - Check homepage
   - Try search function

4. **Different Network**:
   - Use mobile data (not WiFi)
   - Or use VPN to different location
   - Verify same results

**✅ Expected Result**: Consistent results across all devices and browsers

---

## 🧪 Advanced Verification (Optional)

### Check Notion API Cache

If you have access to the backend/logs:

```javascript
// In lib/db/getSiteData.js or similar
console.log('Total posts fetched:', posts.length)
console.log('Posts after filtering:', filteredPosts.length)
```

Verify:
- Removed posts not fetched from Notion
- Or filtered out during processing

### Check Redis Cache (if configured)

```bash
# Connect to Redis
redis-cli

# Check cache keys
KEYS notion:*
GET notion:posts

# Verify removed post IDs not in cache
```

### API Route Test

If your site has API routes that expose post data:

```bash
# Check posts API
curl https://[your-domain]/api/posts

# Verify removed posts not in response
```

---

## 📸 Required Screenshots

Please capture and save the following screenshots:

1. ✅ **Vercel deployment page** showing "Ready" status
2. ✅ **Homepage** with post listings (no removed posts)
3. ✅ **Archive page** (no removed posts)
4. ✅ **Category page** example (no removed posts)
5. ✅ **Tag page** example (no removed posts)
6. ✅ **Search results** for "示例" (no matches or different posts)
7. ✅ **404 page** when accessing removed post URL
8. ✅ **Sitemap.xml** in browser (spot check - no removed posts)
9. ✅ **RSS feed** in browser/reader (no removed posts)

**Naming Convention**: 
```
deployment-verification-[number]-[description].png

Examples:
deployment-verification-01-vercel-status.png
deployment-verification-02-homepage.png
deployment-verification-03-search-results.png
```

---

## ✅ Final Checklist

Mark each item when verified:

- [ ] Deployment completed successfully in Vercel
- [ ] Build logs show no errors
- [ ] Homepage does not show removed posts
- [ ] Archive page does not show removed posts
- [ ] All relevant category pages checked
- [ ] All relevant tag pages checked
- [ ] Search functionality tested (示例, 空白)
- [ ] Direct URL access returns 404
- [ ] Sitemap.xml does not include removed posts
- [ ] RSS feed does not include removed posts
- [ ] Cache headers verified
- [ ] Tested in multiple browsers
- [ ] Screenshots captured and saved
- [ ] No console errors in browser dev tools

---

## 🐛 Troubleshooting

### Issue: Removed posts still visible

**Possible Causes & Solutions**:

1. **Deployment not yet complete**
   - Wait a few more minutes
   - Refresh Vercel dashboard

2. **Browser cache**
   - Hard refresh (Ctrl+Shift+R)
   - Clear all browser cache
   - Try incognito mode

3. **Edge cache not updated**
   - Wait 5-10 minutes for propagation
   - Purge cache from Vercel dashboard
   - Try from different geographic location/VPN

4. **ISR not triggered**
   - Manually visit pages to trigger revalidation
   - Check `NEXT_PUBLIC_REVALIDATE_SECOND` config
   - May need forced rebuild

5. **Posts not actually removed in Notion**
   - Verify in Notion dashboard
   - Check post status is not "Published"
   - Ensure proper Notion permissions

### Issue: 404 page not showing

**Check**:
- Next.js 404 page exists: `pages/404.js` or `pages/404.tsx`
- Fallback redirect logic in `next.config.js`
- Dynamic route handling in `pages/[...slug].js`

### Issue: Search still returns removed posts

**For Algolia**:
- Re-index required
- Check if index updated during build
- Manually trigger index update via Algolia dashboard

**For local search**:
- Verify search data rebuilt during deployment
- Check search index generation logic

---

## 📊 Success Metrics

**All Green** = Deployment Successful ✅

- ✅ 0 removed posts visible on frontend
- ✅ 0 removed posts in sitemap
- ✅ 0 removed posts in RSS feed
- ✅ 0 removed posts in search index
- ✅ 100% of direct URLs return 404
- ✅ Fresh cache served to all users

---

## 📝 Report Template

Use this template to document your verification:

```markdown
## Deployment Verification Report

**Date**: [YYYY-MM-DD]
**Time**: [HH:MM UTC]
**Verifier**: [Your Name]

### Deployment Info
- Commit Hash: 5ad71a8
- Deployment URL: [URL]
- Status: [Ready/Failed]
- Build Time: [X minutes]

### Verification Results

#### Homepage
- Status: ✅ PASS / ❌ FAIL
- Notes: [Any observations]

#### Archive Page
- Status: ✅ PASS / ❌ FAIL
- Notes: [Any observations]

#### Category Pages
- Status: ✅ PASS / ❌ FAIL
- Pages Checked: [List categories]
- Notes: [Any observations]

#### Tag Pages
- Status: ✅ PASS / ❌ FAIL
- Pages Checked: [List tags]
- Notes: [Any observations]

#### Search
- Status: ✅ PASS / ❌ FAIL
- Queries Tested: 示例, 空白
- Notes: [Any observations]

#### Direct URLs
- Status: ✅ PASS / ❌ FAIL
- URLs Tested: [List URLs]
- Notes: [All returned 404]

#### Sitemap
- Status: ✅ PASS / ❌ FAIL
- Notes: [Any observations]

#### RSS Feed
- Status: ✅ PASS / ❌ FAIL
- Notes: [Any observations]

### Issues Found
[List any issues, or write "None"]

### Screenshots
[List screenshot filenames]

### Overall Status
✅ VERIFICATION SUCCESSFUL / ❌ ISSUES FOUND

### Next Steps
[Any follow-up actions needed]
```

---

## 🎉 Completion

Once all verification steps pass:

1. Mark this task as complete
2. Archive screenshots
3. Update DEPLOYMENT_REPORT.md with results
4. Notify stakeholders if required
5. Monitor analytics for any 404 spikes in coming days

---

**Last Updated**: 2024-12-03
**Version**: 1.0
