<script setup lang="ts">
import { VueTag } from '@/common'
import VueButton from '@/common/VueButton.vue'
import {
  IconClose,
  IconCloseCircle,
  IconControl,
  IconCopy,
  IconExclamationCircle,
  IconForm,
  IconHome,
  IconReload,
  IconSend,
  IconSetting,
  IconStop
} from '@/common/icon-antd'
import { VueDropdown, VueTooltip } from '@/common/popover'
import { AlertStore } from '@/common/vue-alert/vue-alert.store'
import { VueSwitch } from '@/common/vue-form'
import { CONFIG } from '@/config'
import { CopyActionMode, CopyVolumeType } from '@/modules/mt5_account/mt5_copy.model'
import { MT5ProgramApi } from '@/modules/mt5_program/mt5_program.api.ts'
import type { MT5ProgramInfo } from '@/modules/mt5_program/mt5_program_info.model.ts'
import { useMt5ProgramStore } from '@/stores/mt5_program.store.ts'
import { ESTimer } from '@/utils'
import { computed, ref, watchEffect } from 'vue'
import { BugDevelopment } from './component'
import ModalMT5AccountSetting from './mt5_program/ModalMT5AccountSetting.vue'

const modalMt5AccountSettingRef = ref<InstanceType<typeof ModalMT5AccountSetting>>()

const mt5ProgramStore = useMt5ProgramStore()

const enableRealTime = ref(true)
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
          program.state.position_list.sort((a, b) => {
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
  if (!confirm(`Are you sure you want to clear all logs?`)) {
    return
  }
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

</script>

<template>
  <ModalMT5AccountSetting ref="modalMt5AccountSettingRef" />
  <section class="flex flex-wrap gap-4">
    <div class="admin-hero-title">
      <div class="admin-hero-icon">
        <IconHome />
      </div>
    </div>
    <div>
      <div class="flex gap-2 items-center flex-wrap">
        <h1>MT5 Program List</h1>
        <div class="flex gap-1 items-center mt-1 mt5-realtime-toggle">
          <VueSwitch v-model:modelValue="enableRealTime" :size="'18px'" />
          <span>Real time:</span>
          <span class="text-xs text-gray-500">
            {{ mt5ProgramStore.event_time }}
          </span class="text-xs text-gray-500">
        </div>
        <div class="flex gap-1 items-center mt-1 mt5-realtime-toggle">
          <VueSwitch v-model:modelValue="enableShowProgramClose" :size="'18px'" />
          <span>Show program close</span>
        </div>
      </div>
    </div>
    <div class="ml-auto flex gap-2 items-center flex-wrap">
      <VueButton size="small" color="purple" :icon="IconReload" @click="handleClickRefreshAll"
        :loading="keyLoading === 'REFRESH_ALL'">
        REFRESH ALL
      </VueButton>
      <VueButton size="small" color="blue" :icon="IconControl" @click="handleClickClearAllLog"
        :loading="keyLoading === 'CLEAR_ALL_LOG'">
        Clear All Log
      </VueButton>
    </div>
    <div class="table-wrapper" style="flex-basis: 100%;">
      <table class="">
        <thead>
          <tr>
            <th v-if="CONFIG.MODE === 'development'"></th>
            <th>#</th>
            <th></th>
            <th>Name</th>
            <th></th>
            <th>Balance</th>
            <th>Equity</th>
            <th>Deposit</th>
            <th>Withdrawal</th>
            <th>Copy</th>
          </tr>
        </thead>

        <tbody>
          <template v-for="(program, index) in mt5ProgramInfoList" :key="program.program_name" class="body-row">
            <tr v-if="enableShowProgramClose ? true : program.isOpening">
              <td v-if="CONFIG.MODE === 'development'" class="text-center">
                <BugDevelopment @update:is-open="handleOpenTooltip" :data="program" />
              </td>
              <td class="text-center">{{ program.mt5_account?.id }}</td>
              <td>
                <div class="flex gap-2 items-center justify-center">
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
              </td>
              <td>
                <div style="white-space: nowrap;" class="flex gap-2 items-center">
                  <span>{{ program.state?.account_info?.name || '-' }}</span>
                  <span>({{ (program.state?.position_list || []).filter(i => i.time_msc > startOfToday).length }}/{{ (program.state?.position_list || []).length }})</span>
                </div>
                <div style="white-space: nowrap; font-size: 0.8rem; opacity: 0.7;">
                  {{ ESTimer.timeToText(program.state?.refresh_time, 'YYYY-MM-DD hh:mm:ss.xxx') }}
                </div>
              </td>
              <td>
                <VueDropdown>
                  <template #trigger>
                    <div class="px-1 py-1 cursor-pointer">
                      <IconSetting width="1.2em" height="1.2em" />
                    </div>
                  </template>
                  <div class="flex justify-center px-2 pt-1"
                    style="font-size: 0.9em; opacity: 0.7; background-color: #cdcdcd;">
                    <strong class="block mb-1">{{ program.mt5_account?.name || '--------------' }}</strong>
                  </div>
                  <div class="px-3 pt-1 pb-2">
                    <div class="flex items-center gap-2 cursor-pointer mt-1" style="font-size: 0.9em;" @click="modalMt5AccountSettingRef?.openModal({
                      programName: program.program_name,
                    })">
                      <IconSetting style="color: var(--dashboard-primary)" />
                      <strong class="block mb-1">Account Setting</strong>
                    </div>
                    <div v-if="!program.mt5_account?.isOpening" class="flex items-center gap-2 cursor-pointer mt-1 pt-2"
                      style="font-size: 0.9em; border-top: 1px solid #cdcdcd;" @click="handleClickOpen(program)">
                      <IconSend style="color: var(--dashboard-primary)" />
                      <strong class="block mb-1">Open MT5</strong>
                    </div>
                    <div v-if="program.mt5_account?.isOpening" class="flex items-center gap-2 cursor-pointer mt-1 pt-2"
                      style="font-size: 0.9em; border-top: 1px solid #cdcdcd;" @click="handleClickClose(program)">
                      <IconClose style="color: var(--dashboard-primary)" />
                      <strong class="block mb-1">Close MT5</strong>
                    </div>
                    <div v-if="!program.mt5_account?.isCopying" class="flex items-center gap-2 cursor-pointer mt-1 pt-2"
                      style="font-size: 0.9em; border-top: 1px solid #cdcdcd;" @click="handleClickCopyEnabled(program)">
                      <IconCopy style="color: var(--dashboard-primary)" />
                      <strong class="block mb-1">Copy Enabled</strong>
                    </div>
                    <div v-if="program.mt5_account?.isCopying" class="flex items-center gap-2 cursor-pointer mt-1 pt-2"
                      style="font-size: 0.9em; border-top: 1px solid #cdcdcd;"
                      @click="handleClickCopyDisabled(program)">
                      <IconStop style="color: var(--dashboard-primary)" />
                      <strong class="block mb-1">Copy Disabled</strong>
                    </div>
                    <div class="flex items-center gap-2 cursor-pointer mt-1 pt-2"
                      style="font-size: 0.9em; border-top: 1px solid #cdcdcd;" @click="handleClickClearLog(program)">
                      <IconForm style="color: var(--dashboard-primary)" />
                      <strong class="block mb-1">Clear Log</strong>
                    </div>
                    <div class="flex items-center gap-2 cursor-pointer mt-1 pt-2"
                      style="font-size: 0.9em;border-top: 1px solid #cdcdcd;" @click="handleClickClearError(program)">
                      <IconExclamationCircle style="color: var(--dashboard-primary)" />
                      <strong class="block mb-1">Clear Error</strong>
                    </div>
                    <div class="flex items-center gap-2 cursor-pointer mt-1 pt-2"
                      style="font-size: 0.9em;border-top: 1px solid #cdcdcd;" @click="handleClickRefresh(program)">
                      <IconReload style="color: var(--dashboard-primary)" />
                      <strong class="block mb-1">Refresh</strong>
                    </div>
                  </div>
                </VueDropdown>
              </td>
              <td>
                <span>{{ formatNumber(program.state?.account_info?.balance) }} </span>
                <span class="ml-1 whitespace-nowrap" :class="getProfitClass(program.state?.account_info?.profit)">
                  <span v-if="program.state?.account_info?.profit >= 0">+</span>
                  <span v-else>-</span>
                  {{ formatNumber(Math.abs(program.state?.account_info?.profit || 0)) }}
                </span>
              </td>
              <td class="text-center"> {{ formatNumber(program.state?.account_info?.equity) }} </td>
              <td class="text-center"> {{ formatNumber(program.mt5_account?.deposit || 0) }} </td>
              <td class="text-center"> {{ formatNumber(program.mt5_account?.withdrawal || 0) }} </td>
              <td>
                <div class="flex gap-2">
                  <div v-for="item in program?.mt5_account?.mt5CopyList || []" :key="item.loginMaster">
                    <VueTag v-if="!program?.mt5_account?.isCopying || item.copyActionMode === CopyActionMode.Disabled"
                      color="default" :icon="IconStop">
                      <span style="text-decoration: line-through;">{{ item.loginMaster }} x {{ item.scaling }}</span>
                    </VueTag>
                    <VueTag v-else-if="item.copyActionMode === CopyActionMode.OnlyCopyClosePosition" color="orange"
                      :icon="IconCloseCircle">
                      {{ item.loginMaster }} x {{ item.scaling }}
                    </VueTag>
                    <VueTag v-else-if="item.copyVolumeType === CopyVolumeType.FollowerToMasterEquityRatio" color="green"
                      :icon="IconCopy">
                      {{ item.loginMaster }} x {{ item.scaling }}
                    </VueTag>
                    <VueTag v-else-if="item.copyVolumeType === CopyVolumeType.MasterVolume" color="cyan"
                      :icon="IconCopy">
                      {{ item.loginMaster }} x {{ item.scaling }}
                    </VueTag>
                  </div>
                </div>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped lang="scss">
table {
  --color-table-td-border: None;
  border: 1px solid #334155;
}

.positive {
  color: #2f855a;
  font-weight: 700;
}

.negative {
  color: #c53030;
  font-weight: 700;
}

.table-wrap {
  border: 1px solid var(--dashboard-line);
  border-radius: 12px;
  overflow: auto;
  background: color-mix(in srgb, var(--dashboard-panel) 88%, var(--dashboard-bg) 12%);

  tr {
    border-bottom: 1px solid var(--dashboard-line);
  }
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
</style>
