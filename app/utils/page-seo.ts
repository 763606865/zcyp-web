import { appDescription, appName } from '~/constants'
import { normalizeIndexablePath, SITE_ORIGIN } from '~/utils/seo-indexing'

export const DEFAULT_SHARE_IMAGE = `${SITE_ORIGIN}/og-cover.png`
const DESCRIPTION_LIMIT = 160
const ABSOLUTE_URL_RE = /^https?:\/\//i
const HTML_TAG_RE = /<[^>]+>/g
const HTML_NBSP_RE = /&nbsp;|&#160;/gi
const HTML_AMP_RE = /&amp;/gi
const HTML_LT_RE = /&lt;/gi
const HTML_GT_RE = /&gt;/gi
const HTML_QUOT_RE = /&quot;/gi
const HTML_APOS_RE = /&#39;|&apos;/gi
const MULTI_SPACE_RE = /\s+/g
const HTML_IMAGE_RE = /<img[^>]+src=["']([^"']+)["']/i

export interface PageSeoCopy {
  title: string
  description: string
}

export interface PageSeoInput {
  title: string
  description?: string | null
  image?: string | null
}

const DEFAULT_PAGE_SEO: PageSeoCopy = {
  title: appName,
  description: appDescription,
}

const EXACT_PAGE_SEO: Record<string, PageSeoCopy> = {
  '/': {
    title: '找工作、招人才',
    description: '中测易聘汇集社会招聘、校园招聘和招考公告。求职者可以搜索职位、了解企业，用人单位可以发布岗位、找到合适的人。',
  },
  '/jobs': {
    title: '职位推荐',
    description: '按城市、薪资、工作经验和学历筛选正在招聘的职位，查看岗位要求并在线投递简历。',
  },
  '/company': {
    title: '企业名录',
    description: '按城市、规模和融资阶段查找招聘企业，查看公司介绍和正在招聘的职位。',
  },
  '/company/bind': {
    title: '绑定企业',
    description: '绑定或注册企业后，可以发布职位并管理收到的简历。',
  },
  '/school': {
    title: '中测校园',
    description: '查看校园招聘、宣讲会、双选会、参会企业和校园资讯。',
  },
  '/school/bind': {
    title: '绑定学校',
    description: '绑定学校后，可以管理本校的校园招聘活动。',
  },
  '/school/activities': {
    title: '校园招聘活动',
    description: '按地区和类型查找招聘会、宣讲会和双选会，了解活动时间与参会企业。',
  },
  '/school/activities/presentation': {
    title: '宣讲会',
    description: '查看高校宣讲会的时间、地点、主办方和参会企业。',
  },
  '/school/activities/dual-selection': {
    title: '双选会',
    description: '查看校园双选会的举办时间、参会企业和在招职位。',
  },
  '/school/articles': {
    title: '校园资讯',
    description: '阅读校园招聘政策、活动预告和就业相关资讯。',
  },
  '/announcements': {
    title: '站点公告',
    description: '查看中测易聘发布的站点公告和招聘项目信息。',
  },
  '/announcements/list': {
    title: '招聘公告',
    description: '按单位类型和地区查看国有企业、事业单位和政府机关的招聘公告。',
  },
  '/discovery/jobs': {
    title: '职位发现',
    description: '浏览推荐职位和招聘公告，按城市、薪资和经验找到适合的岗位。',
  },
  '/city': {
    title: '城市站',
    description: '按城市查看当地在招职位、招聘企业和校园招聘活动。',
  },
  '/city-stations': {
    title: '城市站点',
    description: '选择城市站点，查看当地的职位和企业招聘信息。',
  },
  '/city-select': {
    title: '选择城市',
    description: '选择所在城市，查看对应的职位和企业。',
  },
  '/assessment': {
    title: '人才测评',
    description: '从能力、性格、岗位胜任力和职业兴趣了解自己，为求职准备和人才选拔提供参考。',
  },
  '/zccp': {
    title: '考试测评',
    description: '了解人事考试命题、人才测评和考务技术服务，服务机关事业单位和国有企业招聘考试。',
  },
  '/consulting': {
    title: '管理咨询',
    description: '为国企和央企提供组织效能、人才发展和人力资源管理咨询。',
  },
  '/hr': {
    title: 'HR事务所',
    description: '查看招聘、薪酬合规、组织效能和人力资源体系建设相关服务与案例。',
  },
  '/aiResume': {
    title: 'AI简历优化',
    description: '用 AI 完成简历规划、生成、诊断、改写和翻译，把经历、能力和成果写清楚。',
  },
  '/career-space': {
    title: '职业发展',
    description: '查看职业课程、面试技巧和持续学习内容，为求职和职业成长做准备。',
  },
  '/login': {
    title: '登录',
    description: '登录中测易聘，投递职位、管理简历或发布招聘。',
  },
  '/recharge': {
    title: '充值中心',
    description: '查看中测易聘会员和增值服务套餐。',
  },
  '/resume': {
    title: '我的简历',
    description: '编辑个人简历、教育经历、工作经历和求职意向。',
  },
  '/applications': {
    title: '投递记录',
    description: '查看已投递职位的处理进度。',
  },
  '/notifications': {
    title: '通知',
    description: '查看面试邀请、录用通知和其他消息。',
  },
  '/identity/select': {
    title: '选择身份',
    description: '选择求职者、招聘方或其他身份后进入中测易聘。',
  },
  '/base_info': {
    title: '完善资料',
    description: '补充账号资料后开始使用中测易聘。',
  },
  '/base_info/jobseeker': {
    title: '完善求职资料',
    description: '填写求职者基本资料，以便投递职位和接收通知。',
  },
  '/base_info/recruiter': {
    title: '完善招聘资料',
    description: '填写招聘方基本资料，以便发布职位和管理投递。',
  },
  '/region/bind': {
    title: '绑定地区',
    description: '填写所在地区和负责人信息。',
  },
  '/profile/jobseeker': {
    title: '求职者中心',
    description: '查看简历、投递进度和账号资料。',
  },
  '/profile/jobseeker/applications': {
    title: '我的投递',
    description: '查看已投递职位的处理进度。',
  },
  '/profile/jobseeker/favorites': {
    title: '我的收藏',
    description: '查看收藏的职位和企业。',
  },
  '/profile/jobseeker/settings': {
    title: '账号设置',
    description: '管理求职者账号和通知设置。',
  },
  '/profile/recruiter': {
    title: '招聘方中心',
    description: '管理企业招聘账号和收到的简历。',
  },
}

const PREFIX_PAGE_SEO: Array<{ prefix: string, copy: PageSeoCopy }> = [
  {
    prefix: '/discovery/jobs/announcements',
    copy: {
      title: '招聘公告',
      description: '查看公告正文、报名条件和报名时间。',
    },
  },
  {
    prefix: '/school/activities/presentation',
    copy: {
      title: '宣讲会详情',
      description: '查看宣讲会时间、地点、介绍和参会企业。',
    },
  },
  {
    prefix: '/school/activities/dual-selection',
    copy: {
      title: '双选会详情',
      description: '查看双选会时间、参会企业和在招职位。',
    },
  },
  {
    prefix: '/school/articles',
    copy: {
      title: '校园资讯',
      description: '阅读校园招聘和就业相关文章。',
    },
  },
  {
    prefix: '/school/activities',
    copy: {
      title: '校园活动详情',
      description: '查看活动时间、主办方和参与方式。',
    },
  },
  {
    prefix: '/announcements',
    copy: {
      title: '公告详情',
      description: '查看招聘公告的报名时间、招聘岗位和报名方式。',
    },
  },
  {
    prefix: '/jobs',
    copy: {
      title: '职位详情',
      description: '查看岗位职责、任职要求、工作地点和公司信息，确认后投递简历。',
    },
  },
  {
    prefix: '/company',
    copy: {
      title: '企业详情',
      description: '查看企业介绍、工作地点和正在招聘的职位。',
    },
  },
  {
    prefix: '/invite',
    copy: {
      title: '活动邀请',
      description: '查看校园招聘活动邀请，并提交企业或学校的参会信息。',
    },
  },
  {
    prefix: '/campus',
    copy: {
      title: '校招后台',
      description: '管理校园招聘活动、展位和资讯。',
    },
  },
  {
    prefix: '/employer',
    copy: {
      title: '企业后台',
      description: '管理职位、简历投递和招聘活动。',
    },
  },
  {
    prefix: '/profile',
    copy: {
      title: '个人中心',
      description: '查看账号、简历、收藏和求职或招聘设置。',
    },
  },
  {
    prefix: '/im',
    copy: {
      title: '消息',
      description: '与招聘方或求职者在线沟通。',
    },
  },
  {
    prefix: '/base_info',
    copy: {
      title: '完善资料',
      description: '补充账号资料后开始使用中测易聘。',
    },
  },
].sort((left, right) => right.prefix.length - left.prefix.length)

export function preferSeoCopy(value: string | null | undefined, fallback: string) {
  const text = value?.trim() || ''
  if (!text || text === appName)
    return fallback
  return text
}

export function formatShareTitle(title?: string | null, siteName = appName) {
  const value = (title || '').trim()
  if (!value)
    return siteName
  if (value === siteName || value.includes(siteName))
    return value
  return `${value} - ${siteName}`
}

export function toPlainSeoText(value?: string | null, maxLength = DESCRIPTION_LIMIT) {
  const text = (value || '')
    .replace(HTML_TAG_RE, ' ')
    .replace(HTML_NBSP_RE, ' ')
    .replace(HTML_AMP_RE, '&')
    .replace(HTML_LT_RE, '<')
    .replace(HTML_GT_RE, '>')
    .replace(HTML_QUOT_RE, '"')
    .replace(HTML_APOS_RE, '\'')
    .replace(MULTI_SPACE_RE, ' ')
    .trim()

  if (!text)
    return ''
  if (text.length <= maxLength)
    return text
  return `${text.slice(0, maxLength - 1)}…`
}

export function joinSeoText(parts: Array<string | null | undefined>, maxLength = DESCRIPTION_LIMIT) {
  return toPlainSeoText(parts.map(item => toPlainSeoText(item, maxLength)).filter(Boolean).join('，'), maxLength)
}

export function firstHtmlImage(value?: string | null) {
  return value?.match(HTML_IMAGE_RE)?.[1] || ''
}

export function absoluteShareImage(value?: string | null) {
  const raw = (value || '').trim()
  if (!raw || raw.startsWith('data:'))
    return DEFAULT_SHARE_IMAGE
  if (raw.startsWith('//'))
    return `https:${raw}`
  if (raw.startsWith('http://'))
    return `https://${raw.slice('http://'.length)}`
  if (ABSOLUTE_URL_RE.test(raw))
    return raw
  return `${SITE_ORIGIN}${raw.startsWith('/') ? raw : `/${raw}`}`
}

export function matchesSeoPrefix(path: string, prefix: string) {
  return path === prefix || path.startsWith(`${prefix}/`)
}

export function resolvePageSeo(path: string): PageSeoCopy {
  const normalized = normalizeIndexablePath(path)
  const exact = EXACT_PAGE_SEO[normalized]
  if (exact)
    return exact

  const prefixed = PREFIX_PAGE_SEO.find(item => matchesSeoPrefix(normalized, item.prefix))
  return prefixed?.copy || DEFAULT_PAGE_SEO
}

export function buildActivityShareSeo(record: {
  title?: string | null
  type_label?: string | null
  organizer_name?: string | null
  description?: string | null
  display_cover_image?: string | null
  cover_image?: string | null
} | null | undefined, fallbackTitle: string, fallbackDescription: string): PageSeoInput {
  const title = record?.title?.trim()
  if (!title)
    return { title: fallbackTitle, description: fallbackDescription }

  return {
    title,
    description: joinSeoText([record?.organizer_name, record?.description]) || fallbackDescription,
    image: record?.display_cover_image || record?.cover_image || '',
  }
}
