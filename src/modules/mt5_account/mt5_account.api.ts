import { FetchApi } from '@/core/fetch_api'
import { Mt5AccountGetOneQuery, Mt5AccountGetQuery } from './mt5_account.dto'
import { Mt5Account } from './mt5_account.model'
import { Mt5Copy } from './mt5_copy.model'

export class Mt5AccountApi {
  static async list(): Promise<Mt5Account[]> {
    const response = await FetchApi.get('/mt5-account/list')
    return Mt5Account.fromList(response.mt5AccountList)
  }

  static async getOne(options: Mt5AccountGetOneQuery): Promise<Mt5Account> {
    const query = Mt5AccountGetQuery.toQuery(options || {})

    const response = await FetchApi.get(`/mt5-account/get-one`, { query })
    return Mt5Account.from(response.mt5Account || Mt5Account.blank())
  }

  static async updateOne(id: number, body: { mt5Account: Mt5Account; mt5CopyList?: Mt5Copy[] }) {
    const { mt5Account, mt5CopyList } = body
    const response = await FetchApi.post(`/mt5-account/update/${id}`, {
      body: {
        mt5Account: {
          deposit: mt5Account.deposit,
          withdrawal: mt5Account.withdrawal,
          timeCorrectionSeconds: mt5Account.timeCorrectionSeconds,
          description: mt5Account.description,
        },
        mt5CopyList: mt5CopyList?.map((i) => {
          return {
            loginMaster: i.loginMaster,
            symbolRemovePrefix: i.symbolRemovePrefix,
            symbolRemoveSuffix: i.symbolRemoveSuffix,
            symbolAddPrefix: i.symbolAddPrefix,
            symbolAddSuffix: i.symbolAddSuffix,
            allowEmptyPositionList: i.allowEmptyPositionList,
            rate: i.rate,
            copyMode: i.copyMode,
          }
        }),
      },
    })
    return Mt5Account.from(response.mt5Account)
  }
}
