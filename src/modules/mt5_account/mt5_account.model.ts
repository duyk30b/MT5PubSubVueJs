import { BaseModel } from '../_base/base.model'
import { Mt5Copy } from './mt5_copy.model'

export class Mt5Account extends BaseModel {
  id: number
  company: string
  server: string
  login: number
  name: string

  deposit: number
  withdrawal: number

  programName: string
  isOpening: boolean
  isCopying: boolean

  timeCorrectionSeconds: number
  symbolPrefix: string
  symbolSuffix: string
  canEmptyPositionList: number
  description: string

  mt5CopyList: Mt5Copy[]

  static init(s?: Mt5Account): Mt5Account {
    const ins = new Mt5Account()
    ins._localId = String(s?.id || Math.random().toString(36).substring(2))
    ins.id = s?.id || 0
    ins.company = s?.company || ''
    ins.server = s?.server || ''
    ins.login = s?.login || 0
    ins.name = s?.name || ''
    ins.deposit = s?.deposit || 0
    ins.withdrawal = s?.withdrawal || 0

    ins.programName = s?.programName || ''
    ins.isOpening = s?.isOpening || false
    ins.isCopying = s?.isCopying || false

    ins.timeCorrectionSeconds = s?.timeCorrectionSeconds || 0
    ins.symbolPrefix = s?.symbolPrefix || ''
    ins.symbolSuffix = s?.symbolSuffix || ''
    ins.canEmptyPositionList = s?.canEmptyPositionList || 0
    ins.description = s?.description || ''

    ins.mt5CopyList = s?.mt5CopyList?.map(Mt5Copy.init) || []
    return ins
  }

  static blank(): Mt5Account {
    const ins = Mt5Account.init()
    return ins
  }

  static basic(source: Mt5Account) {
    const cleaned = Object.fromEntries(
      Object.entries(source ?? {}).filter(([, v]) => v !== undefined),
    )
    cleaned._localId = String(
      source.id || source._localId || Math.random().toString(36).substring(2),
    )
    const target: Mt5Account = Object.assign(new Mt5Account(), cleaned)
    return target
  }

  static basicList(sources: Mt5Account[]): Mt5Account[] {
    return sources.map((i) => Mt5Account.basic(i))
  }

  static from(source: Mt5Account) {
    const target = Mt5Account.basic(source)
    if (source.mt5CopyList) {
      target.mt5CopyList = Mt5Copy.basicList(source.mt5CopyList)
    }
    return target
  }

  static fromList(sourceList: Mt5Account[]) {
    return sourceList.map((i) => Mt5Account.from(i))
  }

  static equal(a: Mt5Account, b: Mt5Account) {
    if (a.id != b.id) return false
    if (a.company != b.company) return false
    if (a.server != b.server) return false
    if (a.login != b.login) return false
    if (a.name != b.name) return false

    if (a.deposit != b.deposit) return false
    if (a.withdrawal != b.withdrawal) return false

    if (a.programName != b.programName) return false
    if (a.isOpening != b.isOpening) return false
    if (a.isCopying != b.isCopying) return false

    if (a.timeCorrectionSeconds != b.timeCorrectionSeconds) return false
    if (a.symbolPrefix != b.symbolPrefix) return false
    if (a.symbolSuffix != b.symbolSuffix) return false
    if (a.canEmptyPositionList != b.canEmptyPositionList) return false
    if (a.description != b.description) return false
    return true
  }

  static equalList(a: Mt5Account[], b: Mt5Account[]) {
    if (a.length != b.length) return false
    for (let i = 0; i < a.length; i++) {
      if (!Mt5Account.equal(a[i], b[i])) {
        return false
      }
    }
    return true
  }
}
