<script setup lang="ts">
import { CONFIG } from '@/config'
import BugDevelopment from '@/views/component/BugDevelopment.vue'
import { onBeforeMount, ref } from 'vue'
import { IconApartment } from '../../../common/icon-antd'
import { UserApi, type User } from '../../../modules/user'


const userList = ref<User[]>([])

const dataLoading = ref(false)

const page = ref(1)
const limit = ref(Number(localStorage.getItem('DISTRIBUTOR_PAGINATION_LIMIT')) || 10)
const total = ref(0)


const startFetchData = async (options?: { refetch?: boolean }) => {
  try {
    const paginationResponse = await UserApi.pagination({
      relation: {
        userRoleList: { role: true },
        userRoomList: { room: true },
      },
      page: page.value,
      limit: limit.value,
      sort: { id: 'ASC' },
    })
    userList.value = paginationResponse.userList
    total.value = paginationResponse.total
  } catch (error) {
    console.log('🚀 ~ file: AccountList.vue:37 ~ startFetchData ~ error:', error)
  }
}

onBeforeMount(async () => {
  try {
    dataLoading.value = true
    await startFetchData({ refetch: true })
  } catch (error) {
    console.log('🚀 ~ onBeforeMount ~ error:', error)
  } finally {
    dataLoading.value = false
  }
})



const handleModalAccountUpsertSuccess = async (
  data: User,
  type: 'CREATE' | 'UPDATE' | 'DELETE',
) => {
  await startFetchData({ refetch: true })
}


</script>

<template>
  <ModalAccountUpsert ref="modalAccountUpsert" @success="handleModalAccountUpsertSuccess" />

  <section class="admin-list-view">
    <div class="admin-hero">
      <div class="admin-hero-title">
        <div class="admin-hero-icon">
          <IconApartment />
        </div>
        <div>
          <h1>Danh sách server</h1>
        </div>
      </div>
    </div>

    <div class="admin-table-card">
      <div class="admin-table-scroll">
        <table class="admin-table">
          <thead>
            <tr>
              <th v-if="CONFIG.MODE === 'development'" class="admin-debug-col"></th>
              <th style="text-align: center">#</th>
              <th>Server</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="(user, index) in userList" :key="user.id" class="body-row">
              <td v-if="CONFIG.MODE === 'development'" class="admin-debug-col">
                <BugDevelopment :data="user" />
              </td>
              <td class="admin-id-col">{{ index + 1 }}</td>
              <td class="admin-name-col">{{ user.fullName }}</td>
              <td class="admin-role-col">
                {{ user.userRoleList?.map((i) => i.role?.name).join(', ') || '-' }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>
