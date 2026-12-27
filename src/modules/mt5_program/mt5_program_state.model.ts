import { MT5ProgramAccountInfo } from './mt5_program_account_info.model'
import { MT5ProgramPositionInfo } from './mt5_program_position_info.model'
import { MT5ProgramProcessInfo } from './mt5_program_process_info.model'

export class MT5ProgramState {
  refresh_time: number
  exe_process: MT5ProgramProcessInfo
  py_process: MT5ProgramProcessInfo
  account_info: MT5ProgramAccountInfo
  position_list: MT5ProgramPositionInfo[]

  static basic(source: MT5ProgramState) {
    const cleaned = Object.fromEntries(
      Object.entries(source ?? {}).filter(([, v]) => v !== undefined),
    )
    const target: MT5ProgramState = Object.assign(new MT5ProgramState(), cleaned)
    return target
  }

  static basicList(sources: MT5ProgramState[]): MT5ProgramState[] {
    return sources.map((i) => MT5ProgramState.basic(i))
  }

  static from(source: MT5ProgramState) {
    const target = MT5ProgramState.basic(source)
    if (source.exe_process) {
      target.exe_process = MT5ProgramProcessInfo.basic(source.exe_process)
    }
    if (source.py_process) {
      target.py_process = MT5ProgramProcessInfo.basic(source.py_process)
    }
    if (source.account_info) {
      target.account_info = MT5ProgramAccountInfo.basic(source.account_info)
    }
    if (source.position_list) {
      target.position_list = MT5ProgramPositionInfo.basicList(source.position_list)
    }
    return target
  }

  static fromList(sourceList: MT5ProgramState[]): MT5ProgramState[] {
    return sourceList.map((i) => MT5ProgramState.from(i))
  }
}
