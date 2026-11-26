import type { BattleDTO, BattleFactory } from '../factories/BattleFactory'
import type BattleRepository from '../repository/BattleRepository'
import { ApiError } from '../api/error/ApiError'

export interface UpdateBattleInput {
  participantsNameList?: string[]
  map?: string[][]
  turnInfo?: unknown
}

class BattleService {
  constructor (private readonly battleRepository: BattleRepository, private readonly battleFactory: BattleFactory) {}

  create = async (battleName: string): Promise<BattleDTO> => {
    if (await this.battleExists(battleName)) {
      throw ApiError.conflict('Já existe uma batalha com esse nome')
    }
    const battle = this.battleFactory.create(battleName)
    return await this.battleRepository.create(battle)
  }

  getAll = async (): Promise<BattleDTO[]> => {
    return await this.battleRepository.getAll()
  }

  get = async (battleName: string): Promise<import('../factories/BattleFactory').Battle | null> => {
    const fetchedBattle = await this.battleRepository.getByName(battleName)
    if (fetchedBattle == null) return null
    const battle = this.battleFactory.create(fetchedBattle.name)
    battle.id = fetchedBattle.id
    battle.participantsNameList = fetchedBattle.participantsNameList
    battle.map = fetchedBattle.map
    battle.turnInfo = fetchedBattle.turnInfo
    battle.messagesLog = fetchedBattle.messagesLog ?? []
    return battle
  }

  getDto = async (battleName: string): Promise<BattleDTO | null> => {
    return await this.battleRepository.getByName(battleName)
  }

  battleExists = async (battleName: string): Promise<boolean> => {
    const fetchedBattle = await this.battleRepository.getByName(battleName)
    return fetchedBattle != null
  }

  update = async (battleName: string, contentToUpdate: UpdateBattleInput): Promise<BattleDTO | null> => {
    const existing = await this.battleRepository.getByName(battleName)
    if (existing == null) return null
    const merged: BattleDTO = {
      ...existing,
      participantsNameList: contentToUpdate.participantsNameList ?? existing.participantsNameList,
      map: contentToUpdate.map ?? existing.map,
      turnInfo: (contentToUpdate.turnInfo as any) ?? existing.turnInfo
    }
    return await this.battleRepository.update(battleName, merged)
  }

  delete = async (battleName: string): Promise<BattleDTO | null> => {
    return await this.battleRepository.delete(battleName)
  }
}

export default BattleService
