<script setup lang="ts">
import type { PhoneLookupResponse, UserCompanyBlacklistItem } from '~/services/auth'
import type { CompanyLookupByNameItem } from '~/services/company'
import { createUserCompanyBlacklist, deleteUserCompanyBlacklist, getUserCompanyBlacklists, lookupUserPhone, sendPhoneChangeVerificationCode, updateUserCompanyBlacklistRemark, updateUserPhone } from '~/services/auth'
import { lookupCompaniesByName } from '~/services/company'
import { pushGlobalNotice } from '~/utils/notice'

definePageMeta({
  layout: 'home',
  middleware: ['auth', 'identity-required'],
})

const userStore = useUserStore()
const activePanel = ref<'account' | 'privacy'>('account')
const isPhoneModalOpen = ref(false)
const phoneForm = reactive({
  phone: '',
  code: '',
})
const phoneFormError = ref('')
const phoneLookupResult = ref<PhoneLookupResponse | null>(null)
const isLookingUpPhone = ref(false)
const isSendingPhoneCode = ref(false)
const isUpdatingPhone = ref(false)
const phoneCodeCountdown = ref(0)
const companyBlacklists = ref<UserCompanyBlacklistItem[]>([])
const blacklistKeyword = ref('')
const blacklistPage = ref(1)
const blacklistTotal = ref(0)
const blacklistError = ref('')
const isBlacklistLoading = ref(false)
const isBlacklistModalOpen = ref(false)
const blacklistCompanyKeyword = ref('')
const blacklistCompanyResults = ref<CompanyLookupByNameItem[]>([])
const selectedBlacklistCompany = ref<CompanyLookupByNameItem | null>(null)
const blacklistRemark = ref('')
const blacklistFormError = ref('')
const isSearchingCompanies = ref(false)
const isAddingBlacklist = ref(false)
const editingBlacklistId = ref<number | null>(null)
const editingBlacklistRemark = ref('')
const updatingBlacklistId = ref<number | null>(null)
const deletingBlacklistId = ref<number | null>(null)

let phoneCodeTimer: ReturnType<typeof setInterval> | undefined

const PHONE_RE = /^1\d{10}$/
const PHONE_CODE_RE = /^\d{6}$/
const BLACKLIST_PER_PAGE = 15

const tabs = [
  { key: 'account', label: '账号设置' },
  { key: 'privacy', label: '隐私权限' },
] as const

const maskedPhone = computed(() => {
  const phone = userStore.user?.phone || ''
  if (!phone)
    return '-'
  if (phone.length < 7)
    return phone
  return `${phone.slice(0, 3)}****${phone.slice(-4)}`
})

const phoneLookupHint = computed(() => {
  const result = phoneLookupResult.value
  if (!result)
    return ''
  if (result.available)
    return '该手机号可以用于绑定当前账号'
  if (result.is_current_user)
    return '新手机号不能与当前手机号相同'
  return '该手机号已被其他账号使用'
})

const blacklistLastPage = computed(() => Math.max(1, Math.ceil(blacklistTotal.value / BLACKLIST_PER_PAGE)))

function resetPhoneForm() {
  phoneForm.phone = ''
  phoneForm.code = ''
  phoneFormError.value = ''
  phoneLookupResult.value = null
}

function openPhoneModal() {
  resetPhoneForm()
  isPhoneModalOpen.value = true
}

function closePhoneModal() {
  if (isSendingPhoneCode.value || isUpdatingPhone.value)
    return

  isPhoneModalOpen.value = false
  resetPhoneForm()
}

async function loadCompanyBlacklists() {
  if (!userStore.authHeader)
    return

  isBlacklistLoading.value = true
  blacklistError.value = ''

  try {
    const result = await getUserCompanyBlacklists({
      page: blacklistPage.value,
      per_page: BLACKLIST_PER_PAGE,
      keyword: blacklistKeyword.value.trim() || undefined,
    }, userStore.authHeader)
    companyBlacklists.value = result.data || []
    blacklistTotal.value = result.total || 0
    blacklistPage.value = result.current_page || blacklistPage.value
  }
  catch (error) {
    blacklistError.value = error instanceof Error ? error.message : '企业黑名单加载失败'
    companyBlacklists.value = []
    blacklistTotal.value = 0
  }
  finally {
    isBlacklistLoading.value = false
  }
}

function searchCompanyBlacklists() {
  blacklistPage.value = 1
  loadCompanyBlacklists()
}

function goBlacklistPage(page: number) {
  if (page < 1 || page > blacklistLastPage.value || page === blacklistPage.value)
    return

  blacklistPage.value = page
  loadCompanyBlacklists()
}

function resetBlacklistForm() {
  blacklistCompanyKeyword.value = ''
  blacklistCompanyResults.value = []
  selectedBlacklistCompany.value = null
  blacklistRemark.value = ''
  blacklistFormError.value = ''
}

function openBlacklistModal() {
  resetBlacklistForm()
  isBlacklistModalOpen.value = true
}

function closeBlacklistModal() {
  if (isSearchingCompanies.value || isAddingBlacklist.value)
    return

  isBlacklistModalOpen.value = false
  resetBlacklistForm()
}

async function searchBlacklistCompanies() {
  const keyword = blacklistCompanyKeyword.value.trim()
  if (!keyword) {
    blacklistFormError.value = '请输入企业名称或统一社会信用代码'
    return
  }
  if (!userStore.authHeader)
    return

  isSearchingCompanies.value = true
  blacklistFormError.value = ''
  selectedBlacklistCompany.value = null

  try {
    blacklistCompanyResults.value = await lookupCompaniesByName(keyword, userStore.authHeader)
    if (blacklistCompanyResults.value.length === 0)
      blacklistFormError.value = '未找到匹配企业'
  }
  catch (error) {
    blacklistFormError.value = error instanceof Error ? error.message : '企业查询失败'
    blacklistCompanyResults.value = []
  }
  finally {
    isSearchingCompanies.value = false
  }
}

function selectBlacklistCompany(company: CompanyLookupByNameItem) {
  selectedBlacklistCompany.value = company
  blacklistFormError.value = ''
}

async function addCompanyBlacklist() {
  if (!selectedBlacklistCompany.value) {
    blacklistFormError.value = '请先选择要屏蔽的企业'
    return
  }
  if (!userStore.authHeader)
    return

  isAddingBlacklist.value = true
  blacklistFormError.value = ''

  try {
    await createUserCompanyBlacklist({
      company_id: selectedBlacklistCompany.value.id,
      remark: blacklistRemark.value.trim() || null,
    }, userStore.authHeader)
    pushGlobalNotice('已加入屏蔽公司')
    isBlacklistModalOpen.value = false
    resetBlacklistForm()
    await loadCompanyBlacklists()
  }
  catch (error) {
    blacklistFormError.value = error instanceof Error ? error.message : '新增屏蔽公司失败'
  }
  finally {
    isAddingBlacklist.value = false
  }
}

function handlePhoneInput() {
  phoneFormError.value = ''
  phoneLookupResult.value = null
}

function validatePhone() {
  const phone = phoneForm.phone.trim()
  if (!PHONE_RE.test(phone)) {
    phoneFormError.value = '请输入 11 位有效手机号'
    return ''
  }
  return phone
}

async function lookupPhoneAvailability(phone: string) {
  if (!userStore.authHeader)
    throw new Error('请先登录')

  isLookingUpPhone.value = true
  try {
    const result = await lookupUserPhone(phone, userStore.authHeader)
    phoneLookupResult.value = result
    return result
  }
  finally {
    isLookingUpPhone.value = false
  }
}

function stopPhoneCodeCountdown() {
  if (phoneCodeTimer) {
    clearInterval(phoneCodeTimer)
    phoneCodeTimer = undefined
  }
}

function startPhoneCodeCountdown() {
  stopPhoneCodeCountdown()
  phoneCodeCountdown.value = 60
  phoneCodeTimer = setInterval(() => {
    phoneCodeCountdown.value -= 1
    if (phoneCodeCountdown.value <= 0) {
      phoneCodeCountdown.value = 0
      stopPhoneCodeCountdown()
    }
  }, 1000)
}

async function handleSendPhoneCode() {
  if (phoneCodeCountdown.value > 0 || isSendingPhoneCode.value)
    return

  const phone = validatePhone()
  if (!phone)
    return

  phoneFormError.value = ''
  isSendingPhoneCode.value = true

  try {
    const lookup = await lookupPhoneAvailability(phone)
    if (!lookup.available) {
      phoneFormError.value = lookup.is_current_user ? '新手机号不能与当前手机号相同' : '手机号已被其他用户使用'
      return
    }

    await sendPhoneChangeVerificationCode(phone, userStore.authHeader)
    startPhoneCodeCountdown()
    pushGlobalNotice('验证码已发送')
  }
  catch (error) {
    phoneFormError.value = error instanceof Error ? error.message : '验证码发送失败，请稍后再试'
  }
  finally {
    isSendingPhoneCode.value = false
  }
}

async function handleUpdatePhone() {
  const phone = validatePhone()
  if (!phone)
    return
  if (!PHONE_CODE_RE.test(phoneForm.code.trim())) {
    phoneFormError.value = '请输入 6 位短信验证码'
    return
  }
  if (!userStore.authHeader)
    return

  phoneFormError.value = ''
  isUpdatingPhone.value = true

  try {
    if (!phoneLookupResult.value || phoneLookupResult.value.phone !== phone) {
      const lookup = await lookupPhoneAvailability(phone)
      if (!lookup.available) {
        phoneFormError.value = lookup.is_current_user ? '新手机号不能与当前手机号相同' : '手机号已被其他用户使用'
        return
      }
    }

    const result = await updateUserPhone({ phone, code: phoneForm.code.trim() }, userStore.authHeader)
    if (userStore.user)
      userStore.setAuthUser({ ...userStore.user, phone: result.phone })
    pushGlobalNotice('手机号已修改')
    stopPhoneCodeCountdown()
    isPhoneModalOpen.value = false
    resetPhoneForm()
  }
  catch (error) {
    phoneFormError.value = error instanceof Error ? error.message : '手机号修改失败，请稍后再试'
  }
  finally {
    isUpdatingPhone.value = false
  }
}

function startEditBlacklistRemark(item: UserCompanyBlacklistItem) {
  editingBlacklistId.value = item.id
  editingBlacklistRemark.value = item.remark || ''
}

function cancelEditBlacklistRemark() {
  editingBlacklistId.value = null
  editingBlacklistRemark.value = ''
}

async function saveBlacklistRemark(item: UserCompanyBlacklistItem) {
  if (!userStore.authHeader)
    return

  updatingBlacklistId.value = item.id

  try {
    const updated = await updateUserCompanyBlacklistRemark(item.id, editingBlacklistRemark.value.trim() || null, userStore.authHeader)
    companyBlacklists.value = companyBlacklists.value.map(current => current.id === updated.id ? updated : current)
    cancelEditBlacklistRemark()
    pushGlobalNotice('备注已更新')
  }
  catch (error) {
    pushGlobalNotice(error instanceof Error ? error.message : '备注更新失败', 'error')
  }
  finally {
    updatingBlacklistId.value = null
  }
}

async function removeCompanyBlacklist(item: UserCompanyBlacklistItem) {
  if (!userStore.authHeader)
    return

  deletingBlacklistId.value = item.id

  try {
    await deleteUserCompanyBlacklist(item.id, userStore.authHeader)
    pushGlobalNotice('已解除屏蔽')
    if (companyBlacklists.value.length === 1 && blacklistPage.value > 1)
      blacklistPage.value -= 1
    await loadCompanyBlacklists()
  }
  catch (error) {
    pushGlobalNotice(error instanceof Error ? error.message : '解除屏蔽失败', 'error')
  }
  finally {
    deletingBlacklistId.value = null
  }
}

watch(activePanel, (value) => {
  if (value === 'privacy' && companyBlacklists.value.length === 0 && !isBlacklistLoading.value)
    loadCompanyBlacklists()
})

watch(blacklistKeyword, () => {
  blacklistError.value = ''
})

onBeforeUnmount(() => {
  stopPhoneCodeCountdown()
})

onMounted(() => {
  if (activePanel.value === 'privacy')
    loadCompanyBlacklists()
})
</script>

<template>
  <ProfileJobseekerShell>
    <section class="space-y-4">
      <div class="px-8 rounded-[4px] bg-white h-[54px]">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          type="button"
          class="text-[16px] px-0 border-none bg-transparent h-[54px] transition relative"
          :class="[
            activePanel === tab.key ? 'text-[#ff9f00]' : 'text-slate-800 hover:text-[#ff9f00]',
            tab.key === 'privacy' ? 'ml-9' : '',
          ]"
          @click="activePanel = tab.key"
        >
          {{ tab.label }}
          <span v-if="activePanel === tab.key" class="bg-[#ff9f00] h-[2px] bottom-0 left-0 right-0 absolute" />
        </button>
      </div>

      <div v-if="activePanel === 'account'" class="px-8 py-7 rounded-[6px] bg-white">
        <div class="pb-5 border-b border-slate-100">
          <h1 class="text-[20px] text-slate-900 font-semibold">
            账号信息
          </h1>
          <p class="text-[14px] text-slate-400 mt-2">
            在此可查看及修改您账号的绑定信息
          </p>
        </div>

        <div class="divide-slate-100 divide-y">
          <div class="py-4 gap-3 grid grid-cols-1 min-h-[84px] items-center md:py-0 md:gap-6 md:grid-cols-[220px_1fr_72px]">
            <div class="text-[15px] text-slate-400 flex gap-5 items-center">
              <span class="i-carbon-mobile text-[24px]" />
              <span>手机号</span>
            </div>
            <div class="text-[15px] text-slate-900">
              +86&nbsp;&nbsp;{{ maskedPhone }}
            </div>
            <button type="button" class="text-[14px] text-[#ff9f00] border-none bg-transparent cursor-pointer justify-self-start md:justify-self-auto" @click="openPhoneModal">
              修改
            </button>
          </div>

          <!-- TODO: 密码设置暂未接入，接口和流程完成后恢复。 -->
          <!-- TODO: 微信号绑定/解绑暂未接入，接口和授权流程完成后恢复。 -->
        </div>

        <!-- TODO: 注销账号暂未接入，注销确认和后端流程完成后恢复。 -->
      </div>

      <div v-else class="px-8 py-7 rounded-[6px] bg-white min-h-[436px]">
        <div class="pb-5 border-b border-slate-100">
          <h1 class="text-[20px] text-slate-900 font-semibold">
            隐私设置
          </h1>
          <p class="text-[14px] text-slate-400 mt-2">
            在此可查看及修改您账号的隐私信息
          </p>
        </div>

        <!-- TODO: 个性化职位推荐开关暂未接入，隐私配置接口完成后恢复。 -->

        <div class="py-7">
          <div class="flex flex-col gap-4 items-start justify-between md:flex-row md:items-center">
            <div>
              <h2 class="text-[16px] text-slate-900 font-semibold">
                屏蔽公司
              </h2>
              <p class="text-[14px] text-slate-400 mt-4">
                公司屏蔽后，和你不再产生任何推荐关系，你的查看行为也不会通知对方。
              </p>
            </div>
            <button type="button" class="text-[14px] text-[#ff9f00] border-none bg-transparent inline-flex gap-1 cursor-pointer items-center" @click="openBlacklistModal">
              <span class="text-[18px] leading-none">+</span>
              新增屏蔽
            </button>
          </div>

          <form class="mt-5 flex flex-col gap-3 md:flex-row" @submit.prevent="searchCompanyBlacklists">
            <input
              v-model.trim="blacklistKeyword"
              type="text"
              placeholder="搜索企业名称或统一社会信用代码"
              class="text-[14px] text-slate-900 px-3 outline-none border border-slate-200 rounded-[8px] flex-1 h-10 min-w-0 transition focus:border-[#ff9f00]"
            >
            <div class="flex gap-2">
              <button type="submit" class="text-[14px] text-white px-5 rounded-[8px] border-none bg-[#ff9f00] h-10 cursor-pointer">
                搜索
              </button>
              <button type="button" class="text-[14px] text-slate-600 px-5 border border-slate-200 rounded-[8px] bg-white h-10 cursor-pointer" @click="blacklistKeyword = ''; searchCompanyBlacklists()">
                重置
              </button>
            </div>
          </form>

          <div v-if="blacklistError" class="text-[13px] text-rose-500 mt-5 px-3 py-2 rounded-[8px] bg-rose-50">
            {{ blacklistError }}
          </div>

          <div v-if="isBlacklistLoading" class="mt-5 space-y-2">
            <div v-for="item in 3" :key="item" class="rounded-[8px] bg-slate-50 h-14 animate-pulse" />
          </div>

          <div v-else class="mt-5 space-y-0">
            <div
              v-for="(item, index) in companyBlacklists"
              :key="item.id"
              class="text-[15px] text-slate-900 px-2 py-3 flex flex-col gap-3 min-h-[64px] items-start justify-between md:flex-row md:items-center"
              :class="index % 2 === 1 ? 'bg-slate-50' : 'bg-white'"
            >
              <div class="flex-1 min-w-0">
                <div class="font-medium">
                  {{ item.company?.name || '未知企业' }}
                </div>
                <div class="text-[13px] text-slate-400 mt-1">
                  {{ item.company?.credit_code || '暂无统一社会信用代码' }}
                </div>
                <div v-if="editingBlacklistId !== item.id" class="text-[13px] text-slate-500 mt-1">
                  备注：{{ item.remark || '无' }}
                </div>
                <input
                  v-else
                  v-model.trim="editingBlacklistRemark"
                  maxlength="255"
                  placeholder="请输入备注，可留空"
                  class="text-[13px] text-slate-900 mt-2 px-3 outline-none border border-slate-200 rounded-[8px] h-9 max-w-[360px] w-full transition focus:border-[#ff9f00]"
                >
              </div>
              <div class="flex shrink-0 gap-2">
                <template v-if="editingBlacklistId === item.id">
                  <button type="button" class="text-[13px] text-[#ff9f00] px-4 border border-[#ff9f00] rounded-full bg-white h-8 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed" :disabled="updatingBlacklistId === item.id" @click="saveBlacklistRemark(item)">
                    保存
                  </button>
                  <button type="button" class="text-[13px] text-slate-500 px-4 border border-slate-200 rounded-full bg-white h-8 cursor-pointer" @click="cancelEditBlacklistRemark">
                    取消
                  </button>
                </template>
                <template v-else>
                  <button type="button" class="text-[13px] text-slate-600 px-4 border border-slate-200 rounded-full bg-white h-8 cursor-pointer" @click="startEditBlacklistRemark(item)">
                    编辑备注
                  </button>
                  <button type="button" class="text-[13px] text-[#ff9f00] px-4 border border-[#ff9f00] rounded-full bg-white h-8 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed" :disabled="deletingBlacklistId === item.id" @click="removeCompanyBlacklist(item)">
                    {{ deletingBlacklistId === item.id ? '解除中' : '解除' }}
                  </button>
                </template>
              </div>
            </div>
            <div v-if="companyBlacklists.length === 0" class="text-[14px] text-slate-400 py-8 text-center">
              暂无屏蔽公司
            </div>
          </div>

          <div v-if="blacklistLastPage > 1" class="text-[13px] text-slate-500 mt-5 flex gap-3 items-center justify-center">
            <button type="button" class="px-4 border border-slate-200 rounded-full bg-white h-8 cursor-pointer disabled:text-slate-300 disabled:cursor-not-allowed" :disabled="blacklistPage <= 1" @click="goBlacklistPage(blacklistPage - 1)">
              上一页
            </button>
            <span>{{ blacklistPage }} / {{ blacklistLastPage }}</span>
            <button type="button" class="px-4 border border-slate-200 rounded-full bg-white h-8 cursor-pointer disabled:text-slate-300 disabled:cursor-not-allowed" :disabled="blacklistPage >= blacklistLastPage" @click="goBlacklistPage(blacklistPage + 1)">
              下一页
            </button>
          </div>
        </div>
      </div>

      <div v-if="isPhoneModalOpen" class="px-4 bg-black/35 flex items-center inset-0 justify-center fixed z-50" @click.self="closePhoneModal">
        <form class="p-6 rounded-[12px] bg-white max-w-[420px] w-full shadow-[0_24px_70px_rgba(15,23,42,0.22)]" @submit.prevent="handleUpdatePhone">
          <div class="flex gap-4 items-start justify-between">
            <div>
              <h2 class="text-[20px] text-slate-900 font-semibold">
                修改手机号
              </h2>
              <p class="text-[13px] text-slate-500 mt-2">
                新手机号验证通过后，将替换当前登录账号手机号。
              </p>
            </div>
            <button type="button" class="text-slate-500 rounded-full border-none bg-slate-100 flex h-8 w-8 cursor-pointer items-center justify-center" @click="closePhoneModal">
              ×
            </button>
          </div>

          <div class="mt-6 space-y-4">
            <label class="block">
              <span class="text-[14px] text-slate-700">新手机号</span>
              <input
                v-model.trim="phoneForm.phone"
                type="tel"
                maxlength="11"
                placeholder="请输入新的手机号"
                class="text-[15px] text-slate-900 mt-2 px-3 outline-none border border-slate-200 rounded-[8px] h-11 w-full transition focus:border-[#ff9f00]"
                @input="handlePhoneInput"
              >
            </label>

            <div v-if="phoneLookupHint" class="text-[13px]" :class="phoneLookupResult?.available ? 'text-emerald-600' : 'text-rose-500'">
              {{ phoneLookupHint }}
            </div>

            <label class="block">
              <span class="text-[14px] text-slate-700">短信验证码</span>
              <div class="mt-2 flex gap-3">
                <input
                  v-model.trim="phoneForm.code"
                  type="text"
                  inputmode="numeric"
                  maxlength="6"
                  placeholder="请输入验证码"
                  class="text-[15px] text-slate-900 px-3 outline-none border border-slate-200 rounded-[8px] flex-1 h-11 min-w-0 transition focus:border-[#ff9f00]"
                >
                <button
                  type="button"
                  class="text-[14px] text-[#ff9f00] px-4 border border-[#ff9f00] rounded-[8px] bg-white shrink-0 h-11 cursor-pointer disabled:text-slate-400 disabled:border-slate-200 disabled:cursor-not-allowed"
                  :disabled="phoneCodeCountdown > 0 || isSendingPhoneCode || isLookingUpPhone"
                  @click="handleSendPhoneCode"
                >
                  {{ phoneCodeCountdown > 0 ? `${phoneCodeCountdown}s` : isSendingPhoneCode || isLookingUpPhone ? '发送中' : '获取验证码' }}
                </button>
              </div>
            </label>

            <div v-if="phoneFormError" class="text-[13px] text-rose-500 px-3 py-2 rounded-[8px] bg-rose-50">
              {{ phoneFormError }}
            </div>
          </div>

          <div class="mt-7 flex gap-3 justify-end">
            <button type="button" class="text-[14px] text-slate-600 px-5 border border-slate-200 rounded-[8px] bg-white h-10 cursor-pointer" @click="closePhoneModal">
              取消
            </button>
            <button type="submit" class="text-[14px] text-white px-5 rounded-[8px] border-none bg-[#ff9f00] h-10 cursor-pointer disabled:bg-slate-300 disabled:cursor-not-allowed" :disabled="isUpdatingPhone">
              {{ isUpdatingPhone ? '提交中' : '确认修改' }}
            </button>
          </div>
        </form>
      </div>

      <div v-if="isBlacklistModalOpen" class="px-4 bg-black/35 flex items-center inset-0 justify-center fixed z-50" @click.self="closeBlacklistModal">
        <form class="p-6 rounded-[12px] bg-white max-w-[560px] w-full shadow-[0_24px_70px_rgba(15,23,42,0.22)]" @submit.prevent="addCompanyBlacklist">
          <div class="flex gap-4 items-start justify-between">
            <div>
              <h2 class="text-[20px] text-slate-900 font-semibold">
                新增屏蔽公司
              </h2>
              <p class="text-[13px] text-slate-500 mt-2">
                选择企业后加入黑名单，用于屏蔽企业推荐和曝光。
              </p>
            </div>
            <button type="button" class="text-slate-500 rounded-full border-none bg-slate-100 flex h-8 w-8 cursor-pointer items-center justify-center" @click="closeBlacklistModal">
              ×
            </button>
          </div>

          <div class="mt-6 space-y-4">
            <label class="block">
              <span class="text-[14px] text-slate-700">企业名称或统一社会信用代码</span>
              <div class="mt-2 flex gap-3">
                <input
                  v-model.trim="blacklistCompanyKeyword"
                  type="text"
                  placeholder="请输入企业名称或统一社会信用代码"
                  class="text-[15px] text-slate-900 px-3 outline-none border border-slate-200 rounded-[8px] flex-1 h-11 min-w-0 transition focus:border-[#ff9f00]"
                >
                <button type="button" class="text-[14px] text-[#ff9f00] px-4 border border-[#ff9f00] rounded-[8px] bg-white shrink-0 h-11 cursor-pointer disabled:text-slate-400 disabled:border-slate-200 disabled:cursor-not-allowed" :disabled="isSearchingCompanies" @click="searchBlacklistCompanies">
                  {{ isSearchingCompanies ? '查询中' : '查询' }}
                </button>
              </div>
            </label>

            <div v-if="blacklistCompanyResults.length" class="p-2 border border-slate-100 rounded-[8px] max-h-[210px] overflow-auto space-y-2">
              <button
                v-for="company in blacklistCompanyResults"
                :key="company.id"
                type="button"
                class="px-3 py-3 text-left border rounded-[8px] bg-white w-full cursor-pointer transition"
                :class="selectedBlacklistCompany?.id === company.id ? 'border-[#ff9f00] bg-orange-50' : 'border-slate-100 hover:border-orange-200'"
                @click="selectBlacklistCompany(company)"
              >
                <div class="text-[14px] text-slate-900 font-medium">
                  {{ company.name }}
                </div>
                <div class="text-[12px] text-slate-400 mt-1">
                  {{ company.credit_code || '暂无统一社会信用代码' }}
                </div>
              </button>
            </div>

            <label class="block">
              <span class="text-[14px] text-slate-700">备注</span>
              <input
                v-model.trim="blacklistRemark"
                type="text"
                maxlength="255"
                placeholder="可填写屏蔽原因，例如：老东家"
                class="text-[15px] text-slate-900 mt-2 px-3 outline-none border border-slate-200 rounded-[8px] h-11 w-full transition focus:border-[#ff9f00]"
              >
            </label>

            <div v-if="blacklistFormError" class="text-[13px] text-rose-500 px-3 py-2 rounded-[8px] bg-rose-50">
              {{ blacklistFormError }}
            </div>
          </div>

          <div class="mt-7 flex gap-3 justify-end">
            <button type="button" class="text-[14px] text-slate-600 px-5 border border-slate-200 rounded-[8px] bg-white h-10 cursor-pointer" @click="closeBlacklistModal">
              取消
            </button>
            <button type="submit" class="text-[14px] text-white px-5 rounded-[8px] border-none bg-[#ff9f00] h-10 cursor-pointer disabled:bg-slate-300 disabled:cursor-not-allowed" :disabled="isAddingBlacklist">
              {{ isAddingBlacklist ? '添加中' : '确认添加' }}
            </button>
          </div>
        </form>
      </div>
    </section>
  </ProfileJobseekerShell>
</template>
