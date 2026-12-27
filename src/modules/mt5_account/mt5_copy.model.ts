import { BaseModel } from '../_base/base.model'

export enum CopyMode {
  Disabled = 0,
  OnlyCopyClosePosition = 1,
  CopyAllOpenAndClose = 2,
}

export const CopyModeText = {
  [CopyMode.Disabled]: 'Disabled',
  [CopyMode.OnlyCopyClosePosition]: 'Only Close',
  [CopyMode.CopyAllOpenAndClose]: 'Copy All',
}

export class Mt5Copy extends BaseModel {
  id: number
  loginMaster: number
  loginFollower: number
  symbolRemovePrefix: string
  symbolRemoveSuffix: string
  symbolAddPrefix: string
  symbolAddSuffix: string
  allowEmptyPositionList: number
  rate: number
  copyMode: number

  static init(s?: Mt5Copy): Mt5Copy {
    const ins = new Mt5Copy()
    ins._localId = String(s?.id || Math.random().toString(36).substring(2))
    ins.id = s?.id || 0
    ins.loginMaster = s?.loginMaster || 0
    ins.loginFollower = s?.loginFollower || 0
    ins.symbolRemovePrefix = s?.symbolRemovePrefix || ''
    ins.symbolRemoveSuffix = s?.symbolRemoveSuffix || ''
    ins.symbolAddPrefix = s?.symbolAddPrefix || ''
    ins.symbolAddSuffix = s?.symbolAddSuffix || ''
    ins.allowEmptyPositionList = s?.allowEmptyPositionList || 0
    ins.rate = s?.rate || 1
    ins.copyMode = s?.copyMode || CopyMode.Disabled
    return ins
  }

  static blank(): Mt5Copy {
    const ins = Mt5Copy.init()
    return ins
  }

  static basic(source: Mt5Copy) {
    const cleaned = Object.fromEntries(
      Object.entries(source ?? {}).filter(([, v]) => v !== undefined),
    )
    cleaned._localId = String(
      source.id || source._localId || Math.random().toString(36).substring(2),
    )
    const target: Mt5Copy = Object.assign(new Mt5Copy(), cleaned)
    return target
  }

  static basicList(sources: Mt5Copy[]): Mt5Copy[] {
    return sources.map((i) => Mt5Copy.basic(i))
  }

  static from(source: Mt5Copy) {
    const target = Mt5Copy.basic(source)
    return target
  }

  static fromList(sourceList: Mt5Copy[]) {
    return sourceList.map((i) => Mt5Copy.from(i))
  }

  static equal(a: Mt5Copy, b: Mt5Copy) {
    if (a.id != b.id) return false
    if (a.loginMaster != b.loginMaster) return false
    if (a.loginFollower != b.loginFollower) return false
    if (a.symbolRemovePrefix != b.symbolRemovePrefix) return false
    if (a.symbolRemoveSuffix != b.symbolRemoveSuffix) return false
    if (a.symbolAddPrefix != b.symbolAddPrefix) return false
    if (a.symbolAddSuffix != b.symbolAddSuffix) return false
    if (a.allowEmptyPositionList != b.allowEmptyPositionList) return false
    if (a.rate != b.rate) return false
    if (a.copyMode != b.copyMode) return false

    return true
  }
  static equalList(a: Mt5Copy[], b: Mt5Copy[]) {
    if (a.length != b.length) return false
    for (let i = 0; i < a.length; i++) {
      if (!Mt5Copy.equal(a[i], b[i])) {
        return false
      }
    }
    return true
  }
}
