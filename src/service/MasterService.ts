import { type UserType } from '../bot/type/UserType'
import { type MasterDTO, type MasterFactory } from '../factories/MasterFactory'
import type MasterRepository from '../repository/MasterRepository'
import { ApiError } from '../api/error/ApiError'

export interface UpdateMasterInput {
  password?: string
  type?: UserType
  servantNameList?: string[]
}

class MasterService {
  constructor (private readonly masterRepository: MasterRepository, private readonly masterFactory: MasterFactory) {}

  create = async (login: string, password: string, type: UserType): Promise<MasterDTO> => {
    if (await this.masterExists(login)) {
      throw ApiError.conflict('Já existe um mestre com esse login')
    }
    const master = this.masterFactory.create(login, password, type)
    return await this.masterRepository.create(master)
  }

  getAll = async (): Promise<MasterDTO[]> => {
    return await this.masterRepository.getAll()
  }

  get = async (login: string): Promise<MasterDTO | null> => {
    return await this.masterRepository.get(login)
  }

  masterExists = async (login: string): Promise<boolean> => {
    const fetchedMaster = await this.masterRepository.get(login)
    return fetchedMaster != null
  }

  update = async (login: string, contentToUpdate: UpdateMasterInput): Promise<MasterDTO | null> => {
    const existing = await this.masterRepository.get(login)
    if (existing == null) return null
    const merged = this.masterFactory.createByDTO({
      ...existing,
      password: contentToUpdate.password ?? existing.password,
      type: contentToUpdate.type ?? existing.type,
      servantNameList: contentToUpdate.servantNameList ?? existing.servantNameList
    } as MasterDTO)
    return await this.masterRepository.update(login, merged)
  }

  delete = async (login: string): Promise<MasterDTO | null> => {
    return await this.masterRepository.delete(login)
  }
}

export default MasterService
