const HOME_SERVICE_KEYWORDS = [
  'plumb', 'plumber', 'plumbing',
  'electric', 'electrician', 'electrical',
  'hvac', 'heating', 'cooling', 'air condition',
  'landscap', 'lawn', 'mow', 'mowing',
  'paint', 'painter', 'painting',
  'roof', 'roofer', 'roofing',
  'clean', 'cleaner', 'cleaning', 'maid', 'janitorial',
  'handyman', 'handymen',
  'carpenter', 'carpentry',
  'pest control', 'exterminator',
  'pressure wash',
  'gutter',
  'window clean',
  'flooring', 'floor install',
  'tile',
  'drywall',
  'fence', 'fencing',
  'concrete', 'masonry',
  'tree service', 'tree trim',
  'irrigation', 'sprinkler',
  'pool service', 'pool clean',
  'garage door',
  'locksmith',
]

const PHONE_REGEX = /(\+?1[\s.-]?)?\(?\d{3}\)?[\s.\-]?\d{3}[\s.\-]?\d{4}/g
const WEBSITE_REGEX = /https?:\/\/(?!(?:www\.)?facebook\.com)(?!(?:www\.)?fb\.com)[^\s"'<>]+/gi

function hasKeyword(text) {
  if (!text) return false
  const lower = text.toLowerCase()
  return HOME_SERVICE_KEYWORDS.some((kw) => lower.includes(kw))
}

function extractPhones(text) {
  if (!text) return []
  return [...text.matchAll(PHONE_REGEX)].map((m) => m[0].trim())
}

function extractWebsites(text) {
  if (!text) return []
  return [...text.matchAll(WEBSITE_REGEX)].map((m) => m[0].replace(/[.,;)]+$/, ''))
}

function makeLead(name, facebookUrl, text, externalLinks = []) {
  const phones = extractPhones(text)
  const websites = extractWebsites(text)
  return {
    businessName: name || '',
    facebookUrl: facebookUrl || '',
    website: externalLinks[0] || websites[0] || '',
    phone: phones[0] || '',
  }
}

export function extractLeads(items) {
  const seen = new Set()
  const leads = []

  for (const item of items) {
    const postText = item.postText || item.text || item.message || ''
    const authorName = item.authorName || item.pageName || item.profileName || ''
    const authorUrl = item.authorUrl || item.pageUrl || item.profileUrl || ''
    const externalLinks = item.externalLinks || []

    // Layer 1: post author is a home service business
    if (authorUrl && !seen.has(authorUrl)) {
      if (hasKeyword(authorName) || hasKeyword(postText)) {
        seen.add(authorUrl)
        leads.push(makeLead(authorName, authorUrl, postText, externalLinks))
      }
    }

    // Layer 2: scan comments for home service providers
    const comments = item.comments || item.topComments || []
    for (const comment of comments) {
      const commentText = comment.text || comment.body || comment.message || ''
      const commentName = comment.authorName || comment.profileName || ''
      const commentUrl = comment.authorUrl || comment.profileUrl || ''

      if (!commentUrl || seen.has(commentUrl)) continue

      const isRelevant = hasKeyword(commentName) || hasKeyword(commentText)
      const hasContact = extractPhones(commentText).length > 0 || extractWebsites(commentText).length > 0

      if (isRelevant && hasContact) {
        seen.add(commentUrl)
        leads.push(makeLead(commentName, commentUrl, commentText, []))
      }
    }
  }

  return leads
}
