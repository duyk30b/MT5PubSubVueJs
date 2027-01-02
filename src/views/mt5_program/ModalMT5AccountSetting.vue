<script setup lang="ts">
import VueButton from '@/common/VueButton.vue'
import { IconDelete } from '@/common/icon-google'
import { AlertStore } from '@/common/vue-alert/vue-alert.store'
import { InputCheckbox, InputNumber, InputSelect, InputText } from '@/common/vue-form'
import VueModal from '@/common/vue-modal/VueModal.vue'
import { Mt5Account, Mt5AccountApi } from '@/modules/mt5_account'
import { CopyActionMode, CopyActionModeText, CopyVolumeType, CopyVolumeTypeText, Mt5Copy } from '@/modules/mt5_account/mt5_copy.model'
import { useMt5ProgramStore } from '@/stores/mt5_program.store'
import { ESTypescript } from '@/utils'
import { computed, ref } from 'vue'

const emit = defineEmits<{
  (e: 'success', value: Mt5Account, type: 'CREATE' | 'UPDATE' | 'DELETE'): void
}>()

const mt5ProgramStore = useMt5ProgramStore()

const mt5AccountOrigin = ref(Mt5Account.blank())
const mt5Account = ref(Mt5Account.blank())
const showModal = ref(false)

const masterLoginOptions = computed(() => {
  return mt5ProgramStore.mt5ProgramInfoList
    .filter(
      (program) =>
        program?.mt5_account?.login && program.mt5_account.login !== mt5Account.value.login,
    )
    .map((program) => ({
      label: `${program.mt5_account.login} - ${program.mt5_account.name}`,
      value: program.mt5_account.login,
    }))
})

const copyModeOptions = computed(() => {
  return ESTypescript.keysEnum(CopyActionMode).map((key) => ({
    label: CopyActionModeText[CopyActionMode[key]],
    value: CopyActionMode[key],
  }))
})

const copyVolumeTypeOptions = computed(() => {
  return ESTypescript.keysEnum(CopyVolumeType).map((key) => ({
    label: CopyVolumeTypeText[CopyVolumeType[key]],
    value: CopyVolumeType[key],
  }))
})

const changeMt5Account = computed(() => {
  return !Mt5Account.equal(mt5Account.value, mt5AccountOrigin.value)
})

const changeMt5CopyList = computed(() => {
  return !Mt5Copy.equalList(
    mt5Account.value.mt5CopyList || [],
    mt5AccountOrigin.value.mt5CopyList || [],
  )
})

const disabledButtonSave = computed(() => {
  if (!mt5AccountOrigin.value.id) return false
  if (changeMt5Account.value) return false
  if (changeMt5CopyList.value) return false
  return true
})

const openModal = async (props: { programName: string }) => {
  showModal.value = true

  mt5AccountOrigin.value = await Mt5AccountApi.getOne({
    filter: { programName: props.programName },
    relation: { mt5CopyList: true },
  })
  mt5Account.value = Mt5Account.from(mt5AccountOrigin.value)
}

const closeModal = () => {
  showModal.value = false
  mt5AccountOrigin.value = Mt5Account.blank()
  mt5Account.value = Mt5Account.blank()
}

const clickRemoveMt5Copy = (_localId: string) => {
  const mt5CopyListAction = [...mt5Account.value.mt5CopyList]
  const findIndex = mt5CopyListAction.findIndex((i) => {
    return i._localId === _localId
  })
  mt5CopyListAction.splice(findIndex, 1)
  mt5Account.value.mt5CopyList = mt5CopyListAction
}

const handleSave = async () => {
  try {
    if (!mt5AccountOrigin.value.id) {
      AlertStore.addError('ERROR: Missing MT5 account ID')
      return
    }
    if (mt5Account.value.mt5CopyList?.some((i) => !i.loginMaster)) {
      AlertStore.addError('ERROR: Missing loginMaster in MT5 copy list')
      return
    }
    await Mt5AccountApi.updateOne(mt5AccountOrigin.value.id, {
      mt5Account: mt5Account.value,
      mt5CopyList: changeMt5CopyList.value ? mt5Account.value.mt5CopyList : undefined,
    })
    closeModal()
  } catch (error: any) {
    console.log('🚀 ~ handleSave ~ error:', error)
    AlertStore.addError(error.message)
  }
}

defineExpose({ openModal })
</script>

<template>
  <VueModal v-model:show="showModal" :style="{ width: '800px', marginTop: '40px' }">
    <form class="start-copy-modal" @submit.prevent="handleSave">
      <div class="flex gap-2 start-copy-modal-head">
        <span>MT5 Account Setting:</span>
        <span v-if="!mt5AccountOrigin.id">New Account</span>
        <span v-else>Update Account (ID: {{ mt5AccountOrigin.id }})</span>
      </div>

      <div class="start-copy-modal-body flex flex-wrap gap-4">
        <div class="" style="flex: 1 1 40%; min-width: 250px">
          <label>Company</label>
          <div>
            <InputText :value="mt5Account.company" disabled />
          </div>
        </div>

        <div class="" style="flex: 1 1 40%; min-width: 250px">
          <label>Server</label>
          <div>
            <InputText :value="mt5Account.server" disabled />
          </div>
        </div>

        <div class="" style="flex: 1 1 40%; min-width: 250px">
          <label>Account Login</label>
          <div>
            <InputText :value="mt5Account.login.toString()" disabled />
          </div>
        </div>

        <div class="" style="flex: 1 1 40%; min-width: 250px">
          <label>Account Name</label>
          <div>
            <InputText :value="mt5Account.name" disabled />
          </div>
        </div>

        <!-- <div class="" style="flex: 1 1 40%; min-width: 250px">
          <label>Account Password</label>
          <div>
            <InputText :value="mt5Account.accountPassword" disabled />
          </div>
        </div> -->

        <div class="" style="flex: 1 1 40%; min-width: 250px">
          <label>Deposit</label>
          <div>
            <InputNumber v-model:value="mt5Account.deposit" :validate="{ '>=': 0 }" />
          </div>
        </div>

        <div class="" style="flex: 1 1 40%; min-width: 250px">
          <label>Withdrawal</label>
          <div>
            <InputNumber v-model:value="mt5Account.withdrawal" :validate="{ '>=': 0 }" />
          </div>
        </div>

        <div class="" style="flex: 1 1 40%; min-width: 250px">
          <label>Symbol Prefix</label>
          <div>
            <InputText v-model:value="mt5Account.symbolPrefix" />
          </div>
        </div>

        <div class="" style="flex: 1 1 40%; min-width: 250px">
          <label>Symbol Suffix</label>
          <div>
            <InputText v-model:value="mt5Account.symbolSuffix" />
          </div>
        </div>

        <div class="" style="flex: 1 1 40%; min-width: 250px">
          <label>Time Correction Seconds</label>
          <div>
            <InputNumber v-model:value="mt5Account.timeCorrectionSeconds" :step="1"
              placeholder="Example: -10800 with Demo Account" />
          </div>
        </div>

        <div class="" style="flex: 1 1 40%; min-width: 250px">
          <label>Description</label>
          <div>
            <InputText v-model:value="mt5Account.description" />
          </div>
        </div>

        <div style="flex: 1 1 90%; min-width: 250px">
          <InputCheckbox v-model:value="mt5Account.canEmptyPositionList" typeParser="number"
            label="Can Empty Position List" />
        </div>
      </div>

      <div class="px-4 table-wrapper">
        <div style="font-weight: bold">Cài đặt COPY</div>
        <table>
          <thead>
            <tr>
              <th></th>
              <th style="min-width: 280px">loginMaster</th>
              <th style="min-width: 160px">copyActionMode</th>
              <th style="min-width: 100px">copyVolumeType</th>
              <th style="min-width: 100px">scaling</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="mt5Copy in mt5Account.mt5CopyList" :key="mt5Copy._localId">
              <td class="text-center">
                <a style="color: var(--text-red)" class="text-xl" @click="clickRemoveMt5Copy(mt5Copy._localId)">
                  <IconDelete width="22" height="22" />
                </a>
              </td>
              <td>
                <InputSelect v-model:value="mt5Copy.loginMaster" :options="masterLoginOptions" />
              </td>
              <td>
                <InputSelect v-model:value="mt5Copy.copyActionMode" :options="copyModeOptions" />
              </td>
              <td>
                <InputSelect v-model:value="mt5Copy.copyVolumeType" :options="copyVolumeTypeOptions" />
              </td>
              <td>
                <InputNumber v-model:value="mt5Copy.scaling" :step="0.1" :validate="{ '>': 0 }" />
              </td>
            </tr>
          </tbody>
        </table>
        <div class="mt-2 mb-4">
          <a @click="mt5Account.mt5CopyList.push(Mt5Copy.blank())">✚ Thêm copy mới</a>
        </div>
      </div>

      <div class="mt-4 start-copy-modal-footer">
        <VueButton @click="closeModal" type="reset">Cancel</VueButton>
        <VueButton color="blue" :disabled="disabledButtonSave" type="submit">
          Save Account
        </VueButton>
      </div>
    </form>
  </VueModal>
</template>

<style scoped lang="scss">
.start-copy-modal {
  background: var(--dashboard-panel);
  color: var(--dashboard-text);

  .start-copy-modal-head {
    padding: 14px 16px;
    border-bottom: 1px solid var(--dashboard-line);
    font-size: 1.1rem;
    font-weight: 600;
    color: var(--dashboard-text-soft);
  }

  .start-copy-modal-body {
    padding: 14px 16px;

    label {
      color: var(--dashboard-text-soft);
      font-weight: 600;
      font-size: 0.92rem;
    }

    .target-instance-label {
      border: 1px solid var(--control-border);
      border-radius: 10px;
      background: var(--control-bg-disabled);
      color: var(--dashboard-text);
      min-height: 34px;
      padding: 6px 12px;
      display: flex;
      align-items: center;
    }
  }

  .start-copy-modal-footer {
    padding: 0 16px 16px;
    display: flex;
    justify-content: flex-end;
    gap: 10px;
  }
}
</style>
