<script setup lang="ts">
import type { CompanyAlbumItem, CompanyAlbumPayload } from '~/services/company'
import { createCompanyAlbum, deleteCompanyAlbum, getCompanyAlbums, updateCompanyAlbum } from '~/services/company'
import { upload } from '~/services/upload'
import { pushGlobalNotice } from '~/utils/notice'

definePageMeta({
  layout: 'default',
  middleware: ['auth', 'identity-required'],
})

const userStore = useUserStore()

const fileExtensionPattern = /\.[^.]+$/

const typeOptions = [
  { label: '办公环境', value: 1 },
  { label: '企业文化相册', value: 2 },
  { label: '企业荣誉相册', value: 3 },
  { label: '其他', value: 4 },
]
const statusOptions = [
  { label: '启用', value: 1 },
  { label: '停用', value: 0 },
]

const keyword = ref('')
const filterType = ref<number | null>(null)
const filterStatus = ref<number | null>(null)
const albums = ref<CompanyAlbumItem[]>([])
const isLoading = ref(false)
const isSaving = ref(false)
const isUploading = ref(false)
const editingAlbum = ref<CompanyAlbumItem | null>(null)
const previewAlbum = ref<CompanyAlbumItem | null>(null)

const form = reactive({
  title: '',
  image: '',
  displayImage: '',
  description: '',
  type: 1,
  sort: 0,
  status: 1,
})

const activeAlbums = computed(() => albums.value.filter(item => item.status === 1).length)
const disabledAlbums = computed(() => albums.value.filter(item => item.status === 0).length)

const { refresh } = await useAsyncData(
  'employer-company-albums',
  async () => {
    await loadAlbums()
    return true
  },
  {
    server: false,
    default: () => false,
  },
)

function resetForm() {
  editingAlbum.value = null
  form.title = ''
  form.image = ''
  form.displayImage = ''
  form.description = ''
  form.type = 1
  form.sort = 0
  form.status = 1
}

function fillForm(album: CompanyAlbumItem) {
  editingAlbum.value = album
  form.title = album.title || ''
  form.image = album.image
  form.displayImage = album.display_image || ''
  form.description = album.description || ''
  form.type = album.type
  form.sort = album.sort
  form.status = album.status
}

async function loadAlbums() {
  if (!userStore.authHeader)
    return
  isLoading.value = true
  try {
    const result = await getCompanyAlbums(userStore.authHeader, {
      keyword: keyword.value.trim() || undefined,
      type: filterType.value ?? undefined,
      status: filterStatus.value ?? undefined,
      per_page: 100,
    })
    albums.value = result.data || []
  }
  catch (error) {
    pushGlobalNotice(error instanceof Error ? error.message : '企业相册加载失败', 'error')
  }
  finally {
    isLoading.value = false
  }
}

async function handleUploadImage() {
  if (!userStore.authHeader || isUploading.value)
    return

  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/*'
  input.onchange = async () => {
    const file = input.files?.[0]
    if (!file)
      return

    isUploading.value = true
    try {
      const result = await upload(file, 'file', userStore.authHeader!)
      form.image = result.path
      form.displayImage = result.url
      if (!form.title)
        form.title = file.name.replace(fileExtensionPattern, '').slice(0, 100)
      pushGlobalNotice('图片上传成功')
    }
    catch (error) {
      pushGlobalNotice(error instanceof Error ? error.message : '上传失败', 'error')
    }
    finally {
      isUploading.value = false
    }
  }
  input.click()
}

function buildPayload(): CompanyAlbumPayload & { image: string } {
  return {
    title: form.title.trim() || null,
    image: form.image,
    description: form.description.trim() || null,
    type: form.type,
    sort: Number(form.sort) || 0,
    status: form.status,
  }
}

async function handleSave() {
  if (!userStore.authHeader || isSaving.value)
    return
  if (!form.image) {
    pushGlobalNotice('请先上传相册图片', 'warning')
    return
  }

  isSaving.value = true
  try {
    const payload = buildPayload()
    if (editingAlbum.value) {
      const updated = await updateCompanyAlbum(editingAlbum.value.id, payload, userStore.authHeader)
      albums.value = albums.value.map(item => item.id === updated.id ? updated : item)
      pushGlobalNotice('相册图片已更新')
    }
    else {
      const created = await createCompanyAlbum(payload, userStore.authHeader)
      albums.value = [created, ...albums.value].sort((a, b) => a.sort - b.sort || b.id - a.id)
      pushGlobalNotice('相册图片已新增')
    }
    resetForm()
  }
  catch (error) {
    pushGlobalNotice(error instanceof Error ? error.message : '保存失败', 'error')
  }
  finally {
    isSaving.value = false
  }
}

async function toggleStatus(album: CompanyAlbumItem) {
  if (!userStore.authHeader)
    return
  try {
    const updated = await updateCompanyAlbum(album.id, { status: album.status === 1 ? 0 : 1 }, userStore.authHeader)
    albums.value = albums.value.map(item => item.id === updated.id ? updated : item)
    pushGlobalNotice(updated.status === 1 ? '已启用' : '已停用')
  }
  catch (error) {
    pushGlobalNotice(error instanceof Error ? error.message : '操作失败', 'error')
  }
}

async function handleDelete(album: CompanyAlbumItem) {
  if (!userStore.authHeader)
    return
  const ok = typeof window === 'undefined' ? true : window.confirm(`确认删除「${album.title || album.type_label || '相册图片'}」吗？`) // eslint-disable-line no-alert
  if (!ok)
    return
  try {
    await deleteCompanyAlbum(album.id, userStore.authHeader)
    albums.value = albums.value.filter(item => item.id !== album.id)
    if (editingAlbum.value?.id === album.id)
      resetForm()
    pushGlobalNotice('已删除相册图片')
  }
  catch (error) {
    pushGlobalNotice(error instanceof Error ? error.message : '删除失败', 'error')
  }
}

function refreshAlbums() {
  void refresh()
}

watch([filterType, filterStatus], () => {
  refreshAlbums()
})
</script>

<template>
  <div>
    <div class="flex flex-wrap gap-4 items-start justify-between">
      <div>
        <h1 class="text-[24px] text-[#24180c] font-bold">
          企业相册
        </h1>
        <p class="text-[14px] text-[#6f6556] mt-2">
          上传办公环境、企业文化和荣誉图片，求职者浏览企业详情时可查看。
        </p>
      </div>
      <NuxtLink to="/employer/company" class="text-[13px] text-[#8b6418] font-medium px-4 rounded-[12px] bg-white no-underline inline-flex gap-2 h-[38px] ring-1 ring-[#eed39a] transition items-center hover:bg-[#fff4dc]">
        <span class="i-carbon-arrow-left" />
        返回企业信息
      </NuxtLink>
    </div>

    <div class="mt-6 gap-4 grid md:grid-cols-3">
      <div class="p-5 rounded-[18px] bg-white ring-1 ring-[#f1e4c6]">
        <div class="text-[13px] text-[#a27a2b]">
          相册总数
        </div>
        <div class="text-[28px] text-[#24180c] font-bold mt-2">
          {{ albums.length }}
        </div>
      </div>
      <div class="p-5 rounded-[18px] bg-white ring-1 ring-[#f1e4c6]">
        <div class="text-[13px] text-[#a27a2b]">
          启用展示
        </div>
        <div class="text-[28px] text-emerald-600 font-bold mt-2">
          {{ activeAlbums }}
        </div>
      </div>
      <div class="p-5 rounded-[18px] bg-white ring-1 ring-[#f1e4c6]">
        <div class="text-[13px] text-[#a27a2b]">
          停用图片
        </div>
        <div class="text-[28px] text-slate-500 font-bold mt-2">
          {{ disabledAlbums }}
        </div>
      </div>
    </div>

    <div class="mt-6 gap-6 grid xl:grid-cols-[380px_minmax(0,1fr)]">
      <section class="p-6 rounded-[20px] bg-white ring-1 ring-[#f1e4c6] shadow-[0_8px_24px_rgba(148,92,0,0.06)]">
        <div class="flex items-center justify-between">
          <h2 class="text-[18px] text-[#24180c] font-semibold">
            {{ editingAlbum ? '编辑相册图片' : '新增相册图片' }}
          </h2>
          <button v-if="editingAlbum" type="button" class="text-[13px] text-[#a27a2b] border-none bg-transparent cursor-pointer" @click="resetForm">
            新增一张
          </button>
        </div>

        <button
          type="button"
          class="text-[#b89243] mt-5 border-2 border-[#ecd8a9] rounded-[16px] border-dashed bg-[#fef7e8] flex h-[210px] w-full transition items-center justify-center overflow-hidden hover:border-[#d79a19] hover:bg-[#fdeece]"
          :disabled="isUploading"
          @click="handleUploadImage"
        >
          <img v-if="form.displayImage" :src="form.displayImage" alt="相册预览" class="h-full w-full object-cover">
          <div v-else class="text-center">
            <span class="i-carbon-image text-[34px]" />
            <div class="text-[14px] mt-2">
              {{ isUploading ? '上传中...' : '点击上传图片' }}
            </div>
            <div class="text-[12px] mt-1">
              建议使用横图，支持 JPG/PNG/WebP
            </div>
          </div>
        </button>

        <div class="mt-5 space-y-4">
          <label class="text-[13px] text-[#8a6b34] block space-y-2">
            <span>图片标题</span>
            <input v-model="form.title" maxlength="100" placeholder="如：南昌总部办公区" class="text-[14px] text-[#24180c] px-4 outline-none border border-[#ecd8a9] rounded-[12px] bg-white h-[42px] w-full focus:border-[#d79a19]">
          </label>

          <div class="gap-3 grid sm:grid-cols-2">
            <label class="text-[13px] text-[#8a6b34] block space-y-2">
              <span>图片类型</span>
              <select v-model.number="form.type" class="text-[14px] text-[#24180c] px-3 outline-none border border-[#ecd8a9] rounded-[12px] bg-white h-[42px] w-full">
                <option v-for="item in typeOptions" :key="item.value" :value="item.value">{{ item.label }}</option>
              </select>
            </label>
            <label class="text-[13px] text-[#8a6b34] block space-y-2">
              <span>状态</span>
              <select v-model.number="form.status" class="text-[14px] text-[#24180c] px-3 outline-none border border-[#ecd8a9] rounded-[12px] bg-white h-[42px] w-full">
                <option v-for="item in statusOptions" :key="item.value" :value="item.value">{{ item.label }}</option>
              </select>
            </label>
          </div>

          <label class="text-[13px] text-[#8a6b34] block space-y-2">
            <span>排序</span>
            <input v-model.number="form.sort" type="number" min="0" class="text-[14px] text-[#24180c] px-4 outline-none border border-[#ecd8a9] rounded-[12px] bg-white h-[42px] w-full focus:border-[#d79a19]">
          </label>

          <label class="text-[13px] text-[#8a6b34] block space-y-2">
            <span>图片描述</span>
            <textarea v-model="form.description" maxlength="500" rows="4" placeholder="补充说明图片中的办公环境或企业文化" class="text-[14px] text-[#24180c] px-4 py-3 outline-none border border-[#ecd8a9] rounded-[12px] bg-white w-full resize-none focus:border-[#d79a19]" />
          </label>

          <button type="button" class="text-[15px] text-white font-semibold px-8 rounded-[14px] border-none bg-[linear-gradient(135deg,#ffbe3b_0%,#ffa500_60%,#ea9400_100%)] h-[46px] w-full shadow-[0_10px_20px_rgba(255,165,0,0.18)] disabled:opacity-60 disabled:cursor-not-allowed" :disabled="isSaving || isUploading" @click="handleSave">
            {{ isSaving ? '保存中...' : editingAlbum ? '保存修改' : '新增图片' }}
          </button>
        </div>
      </section>

      <section class="p-6 rounded-[20px] bg-white min-w-0 ring-1 ring-[#f1e4c6] shadow-[0_8px_24px_rgba(148,92,0,0.06)]">
        <div class="flex flex-wrap gap-3 items-center justify-between">
          <h2 class="text-[18px] text-[#24180c] font-semibold">
            相册列表
          </h2>
          <div class="flex flex-wrap gap-2 items-center">
            <input v-model="keyword" placeholder="搜索标题/描述" class="text-[13px] px-3 outline-none border border-[#ecd8a9] rounded-[12px] bg-white h-[38px] w-[180px]" @keyup.enter="refreshAlbums">
            <select v-model="filterType" class="text-[13px] px-3 outline-none border border-[#ecd8a9] rounded-[12px] bg-white h-[38px]">
              <option :value="null">
                全部类型
              </option>
              <option v-for="item in typeOptions" :key="item.value" :value="item.value">
                {{ item.label }}
              </option>
            </select>
            <select v-model="filterStatus" class="text-[13px] px-3 outline-none border border-[#ecd8a9] rounded-[12px] bg-white h-[38px]">
              <option :value="null">
                全部状态
              </option>
              <option v-for="item in statusOptions" :key="item.value" :value="item.value">
                {{ item.label }}
              </option>
            </select>
            <button type="button" class="text-[13px] text-[#8b6418] px-4 rounded-[12px] border-none bg-[#fff4dc] h-[38px] ring-1 ring-[#eed39a]" @click="refreshAlbums">
              查询
            </button>
          </div>
        </div>

        <div v-if="isLoading" class="text-[14px] text-[#b6a27a] py-14 text-center">
          加载中...
        </div>
        <div v-else-if="albums.length === 0" class="text-[14px] text-[#b89243] mt-5 py-16 text-center border border-[#ecd8a9] rounded-[16px] border-dashed bg-[#fffaf0]">
          暂无企业相册图片
        </div>
        <div v-else class="mt-5 gap-4 grid 2xl:grid-cols-3 md:grid-cols-2">
          <article v-for="album in albums" :key="album.id" class="rounded-[16px] bg-[#fffaf0] ring-1 ring-[#f1e4c6] overflow-hidden">
            <button type="button" class="p-0 border-none bg-[#f7f0df] h-[180px] w-full block cursor-pointer overflow-hidden" @click="previewAlbum = album">
              <img v-if="album.display_image" :src="album.display_image" :alt="album.title || album.type_label || '企业相册'" class="h-full w-full transition object-cover hover:scale-[1.03]">
              <div v-else class="text-[#b89243] flex h-full w-full items-center justify-center">
                暂无预览
              </div>
            </button>
            <div class="p-4">
              <div class="flex gap-3 items-start justify-between">
                <div class="min-w-0">
                  <h3 class="text-[15px] text-[#24180c] font-semibold truncate">
                    {{ album.title || album.type_label || '未命名图片' }}
                  </h3>
                  <div class="text-[12px] mt-1 flex flex-wrap gap-2">
                    <span class="text-[#8b6418] px-2 py-0.5 rounded-full bg-white ring-1 ring-[#eed39a]">{{ album.type_label || '其他' }}</span>
                    <span class="px-2 py-0.5 rounded-full" :class="album.status === 1 ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'">{{ album.status_label }}</span>
                    <span class="text-[#b89243]">排序 {{ album.sort }}</span>
                  </div>
                </div>
              </div>
              <p class="text-[13px] text-[#6f6556] leading-5 mt-3 min-h-[40px] line-clamp-2">
                {{ album.description || '暂无描述' }}
              </p>
              <div class="mt-4 flex flex-wrap gap-2 justify-end">
                <button type="button" class="text-[12px] text-[#8b6418] px-3 border border-[#ecd8a9] rounded-[10px] bg-white h-8" @click="fillForm(album)">
                  编辑
                </button>
                <button type="button" class="text-[12px] text-[#8b6418] px-3 border border-[#ecd8a9] rounded-[10px] bg-white h-8" @click="toggleStatus(album)">
                  {{ album.status === 1 ? '停用' : '启用' }}
                </button>
                <button type="button" class="text-[12px] text-red-500 px-3 border border-red-200 rounded-[10px] bg-white h-8" @click="handleDelete(album)">
                  删除
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>
    </div>

    <div v-if="previewAlbum" class="px-4 bg-black/60 flex items-center inset-0 justify-center fixed z-50" @click.self="previewAlbum = null">
      <div class="rounded-[18px] bg-white max-h-[88vh] max-w-[980px] overflow-hidden">
        <img v-if="previewAlbum.display_image" :src="previewAlbum.display_image" :alt="previewAlbum.title || '企业相册预览'" class="bg-black max-h-[70vh] w-full object-contain">
        <div class="p-5">
          <div class="flex gap-6 items-start justify-between">
            <div>
              <h3 class="text-[18px] text-[#24180c] font-semibold">
                {{ previewAlbum.title || previewAlbum.type_label || '企业相册' }}
              </h3>
              <p class="text-[14px] text-[#6f6556] mt-2">
                {{ previewAlbum.description || '暂无描述' }}
              </p>
            </div>
            <button type="button" class="text-[13px] text-[#8b6418] px-4 rounded-[10px] border-none bg-[#fff4dc] h-9" @click="previewAlbum = null">
              关闭
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
