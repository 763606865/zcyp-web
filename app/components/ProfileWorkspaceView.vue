<script setup lang="ts">
import { resolveComponent } from 'vue'

const props = withDefaults(defineProps<{
  variant?: 'default' | 'recruiter' | 'campus-manager'
  redirectMode?: 'index' | 'workspace'
  redirectKey?: string
  autoRedirectFirstCard?: boolean
}>(), {
  variant: 'default',
  redirectMode: 'workspace',
  redirectKey: 'profile-workspace-redirect',
  autoRedirectFirstCard: false,
})

const NuxtLinkComponent = resolveComponent('NuxtLink')

const userStore = useUserStore()
const {
  displayName,
  currentIdentity,
  currentIdentityLabel,
  currentIdentityDescription,
  identitySwitchOptions,
  workspaceCards,
  isRefreshingIdentity,
  switchingIdentityCode,
  errorMessage,
  switchIdentity,
} = useProfileWorkspacePage(props.variant)

const firstWorkspaceCardTo = computed(() => props.autoRedirectFirstCard ? workspaceCards.value[0]?.to : null)

useProfileWorkspaceRedirect(props.redirectMode, props.redirectKey, {
  getFallbackRedirectTo: () => firstWorkspaceCardTo.value,
})
</script>

<template>
  <div class="portal-page pb-14">
    <section class="mx-auto mt-6 px-4 max-w-[1240px] lg:px-6">
      <div class="rounded-[30px] bg-[linear-gradient(135deg,#fffaf0_0%,#fff0d0_54%,#ffe3ad_100%)] ring-1 ring-[#f5dfab] shadow-[0_20px_56px_rgba(168,103,0,0.12)] overflow-hidden">
        <div class="px-6 py-8 gap-8 grid lg:px-8 lg:py-10 lg:grid-cols-[minmax(0,1.15fr)_360px]">
          <div>
            <div class="text-[12px] text-[#a06a0a] tracking-[0.16em] px-4 py-2 rounded-full bg-white/72 inline-flex uppercase ring-1 ring-[#f1d292] items-center">
              Personal Center
            </div>
            <h1 class="text-[34px] text-[#24180c] leading-[1.24] font-semibold mt-5">
              {{ displayName }}，欢迎进入个人中心
            </h1>
            <p class="text-[15px] text-[#755930] leading-8 mt-4 max-w-[720px]">
              默认身份已经完成选择，当前身份会决定你接下来看到的承接入口。后续资料检查接口接入后，这里会再从“承接页”升级为真正的自动分流页。
            </p>

            <div class="mt-8 gap-4 grid md:grid-cols-3">
              <div class="px-5 py-5 rounded-[22px] bg-white/82 ring-1 ring-[#f4dfb1] shadow-[0_16px_30px_rgba(163,104,2,0.08)]">
                <div class="text-[12px] text-[#a27a2b] tracking-[0.14em] uppercase">
                  当前身份
                </div>
                <div class="text-[24px] text-[#24180c] font-semibold mt-3">
                  {{ currentIdentityLabel }}
                </div>
              </div>
              <div class="px-5 py-5 rounded-[22px] bg-white/82 ring-1 ring-[#f4dfb1] shadow-[0_16px_30px_rgba(163,104,2,0.08)]">
                <div class="text-[12px] text-[#a27a2b] tracking-[0.14em] uppercase">
                  基础资料
                </div>
                <div class="text-[24px] text-[#24180c] font-semibold mt-3">
                  {{ userStore.hasBasicInfo === true ? '已完善' : '待完善' }}
                </div>
              </div>
              <div class="px-5 py-5 rounded-[22px] bg-white/82 ring-1 ring-[#f4dfb1] shadow-[0_16px_30px_rgba(163,104,2,0.08)]">
                <div class="text-[12px] text-[#a27a2b] tracking-[0.14em] uppercase">
                  当前阶段
                </div>
                <div class="text-[24px] text-[#24180c] font-semibold mt-3">
                  流程承接页
                </div>
              </div>
            </div>

            <div class="mt-8 px-5 py-5 rounded-[24px] bg-white/76 ring-1 ring-[#f2dfb5] lg:px-6">
              <div class="flex flex-wrap gap-3 items-end justify-between">
                <div>
                  <div class="text-[13px] text-[#a27a2b] tracking-[0.14em] uppercase">
                    当前承接说明
                  </div>
                  <div class="text-[26px] text-[#24180c] font-semibold mt-3">
                    {{ currentIdentityLabel }}
                  </div>
                </div>
                <div class="text-[13px] text-[#8d6517] px-4 py-2 rounded-full bg-[#fff4dc] ring-1 ring-[#eed39a]">
                  {{ userStore.hasBasicInfo === true ? '资料完整，可进入正式流程' : '资料未完整时会先引导填写基础信息' }}
                </div>
              </div>
              <p class="text-[15px] text-[#6f6556] leading-7 mt-4">
                {{ currentIdentityDescription }}
              </p>

              <div class="mt-6 gap-4 grid lg:grid-cols-3">
                <component
                  :is="card.to ? NuxtLinkComponent : 'article'"
                  v-for="card in workspaceCards"
                  :key="card.title"
                  :to="card.to"
                  class="px-5 py-5 rounded-[22px] bg-white ring-1 ring-[#f3e4c2] shadow-[0_14px_28px_rgba(148,92,0,0.08)] transition"
                  :class="card.to ? 'cursor-pointer no-underline hover:translate-y-[-2px] hover:shadow-[0_18px_34px_rgba(148,92,0,0.12)] hover:ring-[#e7c77c]' : ''"
                >
                  <div :class="`rounded-[18px] bg-gradient-to-br ${card.tone} px-4 py-4 ring-1 ring-[#f4ddb0]`">
                    <div class="text-[20px] text-[#24180c] font-semibold">
                      {{ card.title }}
                    </div>
                    <p class="text-[14px] text-[#6d5f46] leading-7 mt-3">
                      {{ card.description }}
                    </p>
                  </div>
                  <div class="text-[12px] text-[#9a6b14] tracking-[0.08em] mt-4 px-4 py-2 rounded-full bg-[#fff3d8] inline-flex uppercase">
                    {{ card.cta }}
                  </div>
                </component>
              </div>
            </div>
          </div>

          <aside class="px-6 py-6 rounded-[28px] bg-[#fffdf7] ring-1 ring-[#f2e3bc] shadow-[0_18px_44px_rgba(148,92,0,0.08)]">
            <div class="text-white rounded-[18px] bg-[linear-gradient(135deg,#ffbe3b_0%,#ffa500_60%,#ea9400_100%)] flex h-[54px] w-[54px] shadow-[0_12px_24px_rgba(255,165,0,0.22)] items-center justify-center">
              <span class="i-carbon-user-avatar-filled-alt text-[28px]" />
            </div>

            <div class="text-[13px] text-[#a27a2b] tracking-[0.14em] mt-5 uppercase">
              切换默认身份
            </div>
            <p class="text-[14px] text-[#6f6556] leading-7 mt-3">
              后续首次选择默认身份和个人中心内切换身份，都会调用同一个认证刷新接口，并更新当前 token 与用户身份信息。
            </p>

            <div class="mt-5 gap-3 grid">
              <button
                v-for="item in identitySwitchOptions"
                :key="item.code"
                type="button"
                class="px-4 py-4 text-left border rounded-[18px] transition"
                :class="currentIdentity === item.code ? 'border-[#ffcf70] bg-[linear-gradient(180deg,#fffaf0_0%,#fff4df_100%)] shadow-[0_12px_24px_rgba(255,165,0,0.1)]' : 'border-[#f1e1be] bg-white hover:border-[#efcf87] hover:bg-[#fffaf1]'"
                :disabled="isRefreshingIdentity"
                @click="switchIdentity(item.code)"
              >
                <div class="flex gap-3 items-start">
                  <div class="text-white mt-1 rounded-[14px] bg-[linear-gradient(135deg,#ffbe3b_0%,#ffa500_60%,#ea9400_100%)] flex h-[42px] w-[42px] shadow-[0_10px_18px_rgba(255,165,0,0.18)] items-center justify-center">
                    <span :class="item.icon" class="text-[20px]" />
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="flex gap-3 items-center justify-between">
                      <div class="text-[16px] text-[#24180c] font-semibold">
                        {{ item.title }}
                      </div>
                      <span
                        class="text-[11px] px-3 py-1 rounded-full"
                        :class="currentIdentity === item.code ? 'bg-[#fff0cc] text-[#9c6b12]' : 'bg-[#f7f2e6] text-[#9c8151]'"
                      >
                        {{ currentIdentity === item.code ? '当前身份' : switchingIdentityCode === item.code ? '切换中' : '切换' }}
                      </span>
                    </div>
                    <div class="text-[13px] text-[#7b6c54] leading-6 mt-2">
                      {{ item.subtitle }}
                    </div>
                  </div>
                </div>
              </button>
            </div>

            <div v-if="errorMessage" class="text-[13px] text-[#c24d2c] mt-4 px-4 py-3 rounded-[16px] bg-[#fff2ef] ring-1 ring-[#f4cabd]">
              {{ errorMessage }}
            </div>

            <div class="text-[14px] text-[#855f17] leading-7 mt-6 px-4 py-4 rounded-[18px] bg-[#fff4dc] ring-1 ring-[#f0dca9]">
              若当前身份的基础资料未完善，系统会优先进入基础信息填写流程，完成后再返回个人中心。
            </div>

            <div class="mt-6 gap-3 grid">
              <NuxtLink
                to="/"
                class="text-[16px] text-white font-semibold rounded-[16px] bg-[linear-gradient(135deg,#ffbe3b_0%,#ffa500_60%,#ea9400_100%)] no-underline inline-flex h-[52px] shadow-[0_14px_28px_rgba(255,165,0,0.22)] transition items-center justify-center hover:translate-y-[-1px]"
              >
                返回首页
              </NuxtLink>
              <NuxtLink
                to="/identity/select"
                class="text-[16px] text-[#8b6418] font-semibold border border-[#eed39a] rounded-[16px] bg-white no-underline inline-flex h-[52px] transition items-center justify-center hover:bg-[#fff8ea]"
              >
                进入身份选择页
              </NuxtLink>
            </div>
          </aside>
        </div>
      </div>
    </section>
  </div>
</template>
