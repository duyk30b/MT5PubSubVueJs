<script setup lang="ts">
import VueButton from '@/common/VueButton.vue'
import VueTag from '@/common/VueTag.vue'
import {
  IconApartment,
  IconClose,
  IconControl,
  IconCopy,
  IconExclamationCircle,
  IconForm,
  IconReload,
  IconSend,
  IconSetting,
  IconStop
} from '@/common/icon-antd'
import { IconSortChange } from '@/common/icon-font-awesome'
import VueDropdown from '@/common/popover/VueDropdown.vue'
import VueTooltip from '@/common/popover/VueTooltip.vue'
import { AlertStore } from '@/common/vue-alert/vue-alert.store'
import { VueSwitch } from '@/common/vue-form'
import { CONFIG } from '@/config'
import { CopyActionMode } from '@/modules/mt5_account/mt5_copy.model.ts'
import { MT5ProgramApi } from '@/modules/mt5_program/mt5_program.api.ts'
import type { MT5ProgramInfo } from '@/modules/mt5_program/mt5_program_info.model.ts'
import { useMt5ProgramStore } from '@/stores/mt5_program.store.ts'
import { ESTimer } from '@/utils'
import { computed, ref, watchEffect } from 'vue'
import BugDevelopment from '../component/BugDevelopment.vue'
import ModalMT5AccountSetting from './ModalMT5AccountSetting.vue'

const modalMt5AccountSettingRef = ref<InstanceType<typeof ModalMT5AccountSetting>>()

const mt5ProgramStore = useMt5ProgramStore()

const enableRealTime = ref(true)
const enableShowPositionFull = ref(false)
const enableShowProgramClose = ref(false)

const keyLoading = ref<string>('')

const mt5ProgramInfoList = ref<MT5ProgramInfo[]>([])

const positionSortColumn = ref<'symbol' | 'time_msc' | 'profit' | ''>('')
const positionSortValue = ref<'ASC' | 'DESC' | ''>('')

watchEffect(() => {
  if (enableRealTime.value) {
    mt5ProgramInfoList.value = [...mt5ProgramStore.mt5ProgramInfoList]
    if (positionSortColumn.value && positionSortValue.value) {
      mt5ProgramInfoList.value.forEach(program => {
        if (program.state?.position_list) {
          program.state?.position_list.sort((a, b) => {
            const aValue = a[positionSortColumn.value] ?? 0
            const bValue = b[positionSortColumn.value] ?? 0
            if (aValue === bValue) {
              return a.time_msc > b.time_msc ? 1 : -1
            }
            if (positionSortValue.value === 'ASC') {
              return aValue > bValue ? 1 : -1
            } else {
              return aValue < bValue ? 1 : -1
            }
          })
        }
      })
    }
  }
})

const startOfToday = computed(() => {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
})



const formatNumber = (value: number | undefined | null) => {
  const safeValue = Number(value ?? 0)
  return (
    new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 5,
    }).format(safeValue)
  )
}


const getProfitClass = (value: number | undefined | null) => {
  const safeValue = Number(value ?? 0)
  return {
    positive: safeValue > 0,
    negative: safeValue < 0,
  }
}

const handleOpenTooltip = (isOpen: boolean) => {
  enableRealTime.value = !isOpen
}

const changePositionSort = async (column: 'symbol' | 'time_msc' | 'profit' | '') => {
  if (positionSortValue.value == 'DESC') {
    positionSortColumn.value = ''
    positionSortValue.value = ''
  } else if (positionSortValue.value == 'ASC') {
    positionSortColumn.value = column
    positionSortValue.value = 'DESC'
  } else {
    positionSortColumn.value = column
    positionSortValue.value = 'ASC'
  }
}

const handleClickRefreshAll = async () => {
  if (!confirm(`Are you sure you want to refresh all programs?`)) {
    return
  }
  keyLoading.value = 'REFRESH_ALL'
  enableRealTime.value = false
  try {
    await MT5ProgramApi.refreshAll()
  } catch (error: any) {
    AlertStore.addError(error.message)
  } finally {
    keyLoading.value = ''
    enableRealTime.value = true
  }
}

const handleClickClearAllLog = async () => {
  keyLoading.value = 'CLEAR_ALL_LOG'
  enableRealTime.value = false
  try {
    await MT5ProgramApi.clearAllLog()
  } catch (error: any) {
    AlertStore.addError(error.message)
  } finally {
    keyLoading.value = ''
    enableRealTime.value = true
  }
}

const handleClickRefresh = async (program: MT5ProgramInfo) => {
  if (!confirm(`Are you sure you want to refresh for program ${program.program_name}?`)) {
    return
  }
  const key = `REFRESH_${program.program_name}`
  keyLoading.value = key
  enableRealTime.value = false
  try {
    await MT5ProgramApi.refresh({ program_name: program.program_name })
  } catch (error: any) {
    AlertStore.addError(error.message)
  } finally {
    keyLoading.value = ''
    enableRealTime.value = true
  }
}

const handleClickOpen = async (program: MT5ProgramInfo) => {
  if (!confirm(`Are you sure you want to open for program ${program.program_name}?`)) {
    return
  }
  keyLoading.value = `OPEN_${program.program_name}`
  enableRealTime.value = false
  try {
    await MT5ProgramApi.open({
      program_name: program.program_name,
    })
  } catch (error: any) {
    AlertStore.addError(error.message)
  } finally {
    keyLoading.value = ''
    enableRealTime.value = true
  }
}

const handleClickClose = async (program: MT5ProgramInfo) => {
  if (!confirm(`Are you sure you want to close for program ${program.program_name}?`)) {
    return
  }
  keyLoading.value = `CLOSE_${program.program_name}`
  enableRealTime.value = false
  try {
    await MT5ProgramApi.close({
      program_name: program.program_name,
    })
  } catch (error: any) {
    AlertStore.addError(error.message)
  } finally {
    keyLoading.value = ''
    enableRealTime.value = true
  }
}

const handleClickCopyEnabled = async (program: MT5ProgramInfo) => {
  if (!confirm(`Are you sure you want to enable copy for program ${program.program_name}?`)) {
    return
  }
  keyLoading.value = `COPY_ENABLED_${program.program_name}`
  enableRealTime.value = false
  try {
    await MT5ProgramApi.copyEnabled({
      program_name: program.program_name,
    })
  } catch (error: any) {
    console.log("🚀 ~ handleClickCopyEnabled ~ error:", error)
    AlertStore.addError(error.message)
  } finally {
    keyLoading.value = ''
    enableRealTime.value = true
  }
}

const handleClickCopyDisabled = async (program: MT5ProgramInfo) => {
  if (!confirm(`Are you sure you want to disable copy for program ${program.program_name}?`)) {
    return
  }
  keyLoading.value = `COPY_DISABLED_${program.program_name}`
  enableRealTime.value = false
  try {
    await MT5ProgramApi.copyDisabled({
      program_name: program.program_name,
    })
  } catch (error: any) {
    AlertStore.addError(error.message)
  } finally {
    keyLoading.value = ''
    enableRealTime.value = true
  }
}

const handleClickOpenSetting = (program: MT5ProgramInfo) => {
  if (!program.state?.account_info?.login) {
    AlertStore.addError('Account login not found for this program')
    return
  }
  modalMt5AccountSettingRef.value?.openModal({
    programName: program.program_name,
  })
}

const handleClickClearLog = async (program: MT5ProgramInfo) => {
  if (!confirm(`Are you sure you want to clear log for program ${program.program_name}?`)) {
    return
  }
  try {
    await MT5ProgramApi.clearLog({
      program_name: program.program_name,
    })
  } catch (error: any) {
    AlertStore.addError(error.message)
  }
}

const handleClickClearError = async (program: MT5ProgramInfo) => {
  if (!confirm(`Are you sure you want to clear error log for program ${program.program_name}?`)) {
    return
  }
  try {
    await MT5ProgramApi.clearError({
      program_name: program.program_name,
    })
  } catch (error: any) {
    AlertStore.addError(error.message)
  }
}
</script>

<template>
  <ModalMT5AccountSetting ref="modalMt5AccountSettingRef" />
  <section class="admin-list-view mt5-instance-view">
    <div class="admin-hero mt5-hero">
      <div class="admin-hero-title">
        <div class="admin-hero-icon">
          <IconApartment />
        </div>
        <div>
          <h1>MT5 Software Instances</h1>
          <div class="flex gap-2 items-center flex-wrap">
            <div class="flex gap-1 items-center mt-1 mt5-realtime-toggle">
              <VueSwitch v-model:modelValue="enableRealTime" :size="'18px'" />
              <span>Real time:</span>
              <span class="text-xs text-gray-500">
                {{ mt5ProgramStore.event_time }}
              </span>
            </div>
            <div class="flex gap-1 items-center mt-1 mt5-realtime-toggle">
              <VueSwitch v-model:modelValue="enableShowPositionFull" :size="'18px'" />
              <span>Show position full</span>
            </div>
            <div class="flex gap-1 items-center mt-1 mt5-realtime-toggle">
              <VueSwitch v-model:modelValue="enableShowProgramClose" :size="'18px'" />
              <span>Show program close</span>
            </div>
          </div>
        </div>
      </div>

      <div class="mt5-hero-right">
        <div class="mt5-hero-actions">
          <VueButton size="small" color="purple" :icon="IconReload" @click="handleClickRefreshAll"
            :loading="keyLoading === 'REFRESH_ALL'">
            REFRESH ALL
          </VueButton>
          <VueButton size="small" color="blue" :icon="IconControl" @click="handleClickClearAllLog"
            :loading="keyLoading === 'CLEAR_ALL_LOG'">
            Clear All Log
          </VueButton>
        </div>
      </div>
    </div>

    <div v-if="mt5ProgramInfoList.length === 0" class="admin-empty-cell mt5-empty">
      Không có program nào đang mở.
    </div>

    <template v-for="(program, index) in mt5ProgramInfoList" :key="program.program_name">
      <article v-if="enableShowProgramClose ? true : program.isOpening">
        <div class="mt5-instance-head">
          <div class="mt5-instance-head-main">
            <div class="mt5-instance-title-row">
              <div class="mt5-instance-name flex items-center gap-2">
                <span v-if="CONFIG.MODE === 'development'">
                  <BugDevelopment @update:is-open="handleOpenTooltip" :data="program" />
                </span>
                <span>{{ program.mt5_account?.id }} - </span>
                <span>{{ program.program_name }}</span>
                <span class="">
                  <VueTooltip maxHeight="600px" maxWidth="800px" @update:is-open="handleOpenTooltip">
                    <template #trigger>
                      <IconForm style="cursor: pointer;" width="1.2em" height="1.2em"
                        :style="{ color: program.log_list.length ? 'green' : '' }" />
                    </template>
                    <pre style="">{{ JSON.stringify(program.log_list, null, 4) }}</pre>
                  </VueTooltip>
                </span>
                <span>
                  <VueTooltip maxHeight="600px" maxWidth="800px" @update:is-open="handleOpenTooltip">
                    <template #trigger>
                      <IconExclamationCircle style="cursor: pointer" width="1.2em" height="1.2em"
                        :style="{ color: program.error_list.length ? 'red' : '' }" />
                    </template>
                    <pre style="">{{ JSON.stringify(program.error_list, null, 4) }}</pre>
                  </VueTooltip>
                </span>
              </div>

              <div class="mt5-instance-badges" v-if="program.isOpening">
                <VueTag color="green">
                  EXE PID: {{ program.state?.exe_process?.pid || '-' }}
                </VueTag>
                <VueTag color="purple">
                  PY PID: {{ program.state?.py_process?.pid || '-' }}
                </VueTag>
              </div>
            </div>

            <div class="mt5-instance-path">{{ program.path || '-' }}</div>
          </div>

          <div class="flex flex-wrap items-center mt5-instance-actions">
            <VueButton v-if="!program.mt5_account?.isOpening" size="small" color="green" :icon="IconSend"
              @click="handleClickOpen(program)" :loading="keyLoading == `OPEN_${program.program_name}`">
              Open MT5
            </VueButton>
            <VueButton v-if="program.mt5_account?.isOpening" size="small" color="default" :icon="IconClose"
              @click="handleClickClose(program)" :loading="keyLoading == `CLOSE_${program.program_name}`">
              Close MT5
            </VueButton>
            <VueButton v-if="!program.mt5_account?.isCopying" size="small" color="purple" :icon="IconCopy"
              :disabled="!program.mt5_account?.isOpening || !(program.mt5_account?.mt5CopyList || []).filter(i => i.copyActionMode !== CopyActionMode.Disabled).length"
              @click="handleClickCopyEnabled(program)" :loading="keyLoading === `COPY_ENABLED_${program.program_name}`">
              Start Copy
            </VueButton>
            <VueButton v-else size="small" color="default" :icon="IconStop" @click="handleClickCopyDisabled(program)"
              :disabled="!program.mt5_account?.isOpening || !(program.mt5_account?.mt5CopyList || []).filter(i => i.copyActionMode !== CopyActionMode.Disabled).length"
              :loading="keyLoading === `COPY_DISABLED_${program.program_name}`">
              Stop Copy
            </VueButton>
            <VueDropdown>
              <template #trigger>
                <div class="px-1 py-1 cursor-pointer">
                  <IconSetting />
                </div>
              </template>
              <div class="px-3 pt-1 pb-2">
                <div class="flex gap-2 cursor-pointer mt-2" style="font-size: 0.9em;"
                  @click="handleClickOpenSetting(program)">
                  <IconSetting width="20" height="20" style="color: var(--dashboard-primary)" />
                  <strong class="block mb-1">Account Setting</strong>
                </div>
                <div class="flex gap-2 cursor-pointer mt-1 pt-2"
                  style="font-size: 0.9em; border-top: 1px solid #cdcdcd;" @click="handleClickClearLog(program)">
                  <IconSetting width="20" height="20" style="color: var(--dashboard-primary)" />
                  <strong class="block mb-1">Clear Log</strong>
                </div>
                <div class="flex gap-2 cursor-pointer mt-1 pt-2" style="font-size: 0.9em;border-top: 1px solid #cdcdcd;"
                  @click="handleClickClearError(program)">
                  <IconSetting width="20" height="20" style="color: var(--dashboard-primary)" />
                  <strong class="block mb-1">Clear Error</strong>
                </div>
                <div class="flex gap-2 cursor-pointer mt-1 pt-2" style="font-size: 0.9em;border-top: 1px solid #cdcdcd;"
                  @click="handleClickRefresh(program)">
                  <IconSetting width="20" height="20" style="color: var(--dashboard-primary)" />
                  <strong class="block mb-1">Refresh</strong>
                </div>
              </div>
            </VueDropdown>

          </div>
        </div>

        <div class="mt-2 mt5-account-grid">
          <article class="mt5-metric-card">
            <div class="metric-title">{{ program.state?.account_info?.server || '-' }}</div>
            <div>
              <strong>{{ program.state?.account_info?.name || '-' }}</strong>
              <strong> - {{ program.state?.account_info?.login || '-' }}</strong>
            </div>
          </article>

          <article class="mt5-metric-card">
            <div class="metric-title">Deposit</div>
            <div class="metric-value">
              {{ formatNumber(program.mt5_account?.deposit) }}
            </div>
          </article>
          <article class="mt5-metric-card">
            <div class="metric-title">Withdrawal</div>
            <div class="metric-value">
              {{ formatNumber(program.mt5_account?.withdrawal) }}
            </div>
          </article>

          <article class="mt5-metric-card">
            <div class="metric-title">Balance</div>
            <div class="metric-value">
              <span>{{ formatNumber(program.state?.account_info?.balance) }}</span>
              <span class="ml-1" :class="getProfitClass(program.state?.account_info?.profit)">
                <span v-if="program.state?.account_info?.profit >= 0">+</span>
                <span v-else>-</span>
                {{ formatNumber(Math.abs(program.state?.account_info?.profit || 0)) }}
              </span>
            </div>
          </article>

          <article class="mt5-metric-card">
            <div class="metric-title">Equity</div>
            <div class="metric-value flex gap-2">
              <span> {{ formatNumber(program.state?.account_info?.equity) }} </span>
            </div>
          </article>
        </div>

        <details class="mt-2 mt5-position-table-wrap" style="width: 100%;" open>
          <summary class="mt5-position-head">
            <h3 class="flex flex-wrap items-center gap-2">
              <span>{{ program.state?.position_list?.length || 0 }} Positions:</span>
              <span>{{ ESTimer.timeToText(program.state?.refresh_time, 'YYYY-MM-DD hh:mm:ss.xxx') || '-' }}</span>
            </h3>
            <div class="flex gap-2">
              <div v-for="item in program?.mt5_account?.mt5CopyList || []" :key="item.loginMaster">
                <VueTag v-if="item.copyActionMode === CopyActionMode.Disabled" color="default" :icon="IconCopy">
                  <span style="text-decoration: line-through;">{{ item.loginMaster }} x {{ item.scaling }}</span>
                </VueTag>
                <VueTag v-if="item.copyActionMode === CopyActionMode.OnlyCopyClosePosition" color="cyan"
                  :icon="IconCopy">
                  {{ item.loginMaster }} x {{ item.scaling }}
                </VueTag>
                <VueTag v-if="item.copyActionMode === CopyActionMode.CopyAllOpenAndClose" color="green"
                  :icon="IconCopy">
                  {{ item.loginMaster }} x {{ item.scaling }}
                </VueTag>
              </div>
            </div>
          </summary>

          <div class="admin-table-scroll" style="width: 100%;">
            <table class="admin-table mt5-position-table">
              <thead>
                <tr>
                  <th v-if="CONFIG.MODE === 'development'"></th>
                  <th>#</th>
                  <th>Ticket</th>
                  <th class="flex items-center gap-1 cursor-pointer" @click="changePositionSort('symbol')">
                    <span>Symbol</span>
                    <IconSortChange :sort="positionSortColumn === 'symbol' ? positionSortValue : ''" />
                  </th>
                  <th>Type</th>
                  <th>Volume</th>
                  <th class="flex items-center gap-1 cursor-pointer" @click="changePositionSort('time_msc')">
                    <span>Open Time</span>
                    <IconSortChange :sort="positionSortColumn === 'time_msc' ? positionSortValue : ''" />
                  </th>
                  <th style="text-align: center">Price</th>
                  <th class="flex items-center gap-1 cursor-pointer" @click="changePositionSort('profit')">
                    <span>Profit</span>
                    <IconSortChange :sort="positionSortColumn === 'profit' ? positionSortValue : ''" />
                  </th>
                  <th>Comment</th>
                </tr>
              </thead>

              <tbody>
                <tr v-if="!program.state?.position_list?.length">
                  <td colspan="100" class="admin-empty-cell">
                    Không có position đang mở.
                  </td>
                </tr>

                <tr
                  v-for="(position, index) in (program.state?.position_list || []).filter(p => enableShowPositionFull || p.time_msc > startOfToday)"
                  :key="position.ticket" class="body-row"
                  :style="position.time_msc > startOfToday ? 'font-weight: bold' : ''">
                  <td v-if="CONFIG.MODE === 'development'">
                    <span>
                      <BugDevelopment @update:is-open="handleOpenTooltip" :data="position" />
                    </span>
                  </td>
                  <td>{{ index + 1 }}</td>
                  <td>{{ position.ticket }}</td>
                  <td>{{ position.symbol || '-' }}</td>
                  <td>
                    <VueTag :color="position.type === 0 ? 'green' : position.type === 1 ? 'red' : 'default'
                      ">
                      {{ position.type == 0 ? 'BUY' : position.type === 1 ? 'SELL' : `TYPE ${position.type ?? '-'}` }}
                    </VueTag>
                  </td>
                  <td>{{ position.volume }}</td>
                  <td>
                    {{
                      ESTimer.timeToText(
                        position.time_msc + (program.mt5_account?.timeCorrectionSeconds || 0) * 1000,
                        'YYYY-MM-DD hh:mm:ss.xxx', 7)
                    }}
                  </td>
                  <td style="text-align: center">
                    {{ formatNumber(position.price_open) }} ➞
                    {{ formatNumber(position.price_current) }}
                  </td>
                  <td :class="getProfitClass(position.profit)">
                    {{ formatNumber(position.profit) }}
                  </td>
                  <td class="position-comment">{{ position.comment || '-' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </details>
      </article>
    </template>
  </section>
</template>

<style scoped lang="scss">
.positive {
  color: #2f855a;
}

.negative {
  color: #c53030;
}

.mt5-instance-view {
  display: grid;
  gap: 16px;
  position: relative;

  &::before {
    content: '';
    position: absolute;
    inset: -12px;
    background:
      radial-gradient(circle at 8% 0%, rgba(37, 99, 235, 0.14), transparent 28%),
      radial-gradient(circle at 92% 0%, rgba(16, 185, 129, 0.14), transparent 30%),
      linear-gradient(180deg,
        color-mix(in srgb, var(--dashboard-bg) 92%, white 8%),
        var(--dashboard-bg));
    pointer-events: none;
    z-index: 0;
  }

  >* {
    position: relative;
    z-index: 1;
  }

  .mt5-empty {
    border-radius: 14px;
    border: 1px dashed var(--dashboard-line);
  }

  .mt5-instance-card {
    gap: 14px;
    padding: 16px;
    border-radius: 18px;
    background: linear-gradient(180deg,
        color-mix(in srgb, var(--dashboard-panel) 92%, white 8%),
        var(--dashboard-panel));
    box-shadow: 0 20px 45px -34px rgba(15, 23, 42, 0.42);
  }

  .mt5-instance-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 14px;
    flex-wrap: wrap;
  }

  .mt5-instance-head-main {
    display: grid;
    gap: 8px;
    min-width: min(100%, 520px);
  }

  .mt5-instance-title-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }

  .mt5-instance-name {
    font-size: 1.1rem;
    font-weight: 700;
    color: var(--dashboard-text);
  }

  .mt5-instance-badges {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .mt5-instance-path {
    color: var(--dashboard-text-soft);
    font-size: 0.9rem;
    word-break: break-all;
  }

  .mt5-instance-time {
    margin-top: 0;
    font-size: 0.82rem;
    color: var(--dashboard-text-soft);
  }

  .mt5-instance-actions {
    gap: 8px;
  }

  .mt5-state-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
  }

  .mt5-state-card {
    border: 1px solid var(--dashboard-line);
    border-radius: 16px;
    padding: 14px;
    display: grid;
    gap: 10px;
    background: color-mix(in srgb, var(--dashboard-panel) 92%, var(--dashboard-bg) 8%);

    p {
      margin: 0;
      color: var(--dashboard-text-soft);
      font-size: 0.88rem;
      line-height: 1.45;
    }

    strong {
      display: block;
      margin-top: 2px;
      font-size: 1rem;
      color: var(--dashboard-text);
    }
  }

  .mt5-state-card-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;

    span {
      display: block;
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--dashboard-text-soft);
    }
  }

  .mt5-state-card-mt5.is-open {
    border-color: color-mix(in srgb, #16a34a 30%, var(--dashboard-line) 70%);
    background: linear-gradient(180deg,
        rgba(22, 163, 74, 0.08),
        color-mix(in srgb, var(--dashboard-panel) 92%, var(--dashboard-bg) 8%));
  }

  .mt5-state-card-py.is-running {
    border-color: color-mix(in srgb, #2563eb 30%, var(--dashboard-line) 70%);
    background: linear-gradient(180deg,
        rgba(37, 99, 235, 0.08),
        color-mix(in srgb, var(--dashboard-panel) 92%, var(--dashboard-bg) 8%));
  }

  .mt5-copy-summary {
    display: grid;
    gap: 4px;

    span {
      color: var(--dashboard-text-soft);
      font-size: 0.85rem;
    }
  }

  .mt5-account-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
    gap: 10px;
  }

  .mt5-metric-card {
    border: 1px solid var(--dashboard-line);
    background: color-mix(in srgb, var(--dashboard-panel) 90%, var(--dashboard-bg) 10%);
    border-radius: 12px;
    padding: 10px;
    display: grid;
    gap: 4px;

    .metric-title {
      font-size: 0.75rem;
      color: var(--dashboard-text-soft);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .metric-value {
      font-size: 1rem;
      font-weight: 700;
      color: var(--dashboard-text);
      line-height: 1.25;
    }

    strong {
      font-size: 1rem;
      line-height: 1.25;
      color: var(--dashboard-text);
    }

    small {
      color: var(--dashboard-text-soft);
    }

    .positive {
      color: #2f855a !important;
    }

    .negative {
      color: #c53030 !important;
    }
  }

  .mt5-metric-card-highlight {
    background: linear-gradient(180deg,
        rgba(245, 158, 11, 0.08),
        color-mix(in srgb, var(--dashboard-panel) 90%, var(--dashboard-bg) 10%));
  }

  .mt5-process-grid {
    display: grid;
    gap: 10px;
  }

  .mt5-process-card {
    border: 1px solid var(--dashboard-line);
    border-radius: 16px;
    padding: 14px;
    display: grid;
    gap: 12px;
    background: color-mix(in srgb, var(--dashboard-panel) 90%, var(--dashboard-bg) 10%);
  }

  .mt5-process-card-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;

    span {
      display: block;
      font-size: 0.75rem;
      color: var(--dashboard-text-soft);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    strong {
      display: block;
      margin-top: 2px;
      color: var(--dashboard-text);
      font-size: 1rem;
    }
  }

  .mt5-process-metrics {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;

    div {
      border: 1px solid var(--dashboard-line);
      border-radius: 12px;
      padding: 10px 12px;
      background: color-mix(in srgb, var(--dashboard-panel) 96%, var(--dashboard-bg) 4%);

      span {
        display: block;
        color: var(--dashboard-text-soft);
        font-size: 0.74rem;
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }

      strong {
        display: block;
        margin-top: 4px;
        color: var(--dashboard-text);
        font-size: 0.98rem;
      }
    }
  }

  .mt5-process-foot {
    color: var(--dashboard-text-soft);
    font-size: 0.85rem;
    word-break: break-all;
  }

  .mt5-position-table-wrap {
    border: 1px solid var(--dashboard-line);
    border-radius: 12px;
  }

  .mt5-position-head {
    padding: 10px 12px;
    border-bottom: 1px solid var(--dashboard-line);
    background: color-mix(in srgb, var(--dashboard-panel) 85%, var(--dashboard-bg) 15%);
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;

    h3 {
      margin: 0;
      font-size: 0.95rem;
      color: var(--dashboard-text);
    }
  }

  .mt5-position-table {
    min-width: 980px;

    td.positive {
      color: #2f855a;
    }

    td.negative {
      color: #c53030;
    }
  }

  .position-comment {
    max-width: 220px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

.mt5-hero {
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;

  .mt5-hero-right {
    display: grid;
    justify-items: end;
    gap: 12px;
  }

  .mt5-hero-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
  }

  .mt5-hero-status {
    display: grid;
    justify-content: flex-end;
    grid-template-columns: repeat(2, max-content);
    gap: 8px;
  }

  .mt5-hero-subline {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    flex-wrap: wrap;
    gap: 12px;
    color: var(--dashboard-text-soft);
    font-size: 0.88rem;
  }

  .mt5-realtime-toggle {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 8px 12px;
    border-radius: 12px;
    border: 1px solid var(--dashboard-line);
    background: color-mix(in srgb, var(--dashboard-panel) 88%, var(--dashboard-bg) 12%);

    span {
      font-size: 0.9rem;
      color: var(--dashboard-text-soft);
      font-weight: 600;
      letter-spacing: 0.01em;
    }
  }
}

@media (max-width: 1100px) {
  .mt5-instance-view {

    .mt5-state-grid,
    .mt5-account-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    .mt5-process-metrics {
      grid-template-columns: 1fr;
    }
  }
}

@media (max-width: 760px) {
  .mt5-hero {
    .mt5-hero-right {
      width: 100%;
      justify-items: start;
    }

    .mt5-hero-status {
      justify-content: flex-start;
    }

    .mt5-hero-subline {
      justify-content: flex-start;
    }
  }

  .mt5-instance-view {

    .mt5-state-grid,
    .mt5-account-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .mt5-process-card-head,
    .mt5-instance-title-row {
      flex-direction: column;
    }

    .mt5-process-metrics {
      grid-template-columns: 1fr;
    }
  }
}

@media (max-width: 560px) {
  .mt5-instance-view {

    .mt5-state-grid,
    .mt5-account-grid {
      grid-template-columns: 1fr;
    }

    .mt5-instance-actions,
    .mt5-hero-actions,
    .mt5-hero-status,
    .mt5-hero-subline {
      width: 100%;
      justify-content: flex-start;
    }
  }
}
</style>
