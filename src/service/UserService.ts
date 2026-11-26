import type { UserDTO, UserFactory } from '../factories/UserFactory'
import type UserRepository from '../repository/UserRepository'
import { ApiError } from '../api/error/ApiError'

export interface UpdateUserInput {
  password?: string
  battleList?: unknown[]
  servantList?: unknown[]
}

class UserService {
  constructor (private readonly userRepository: UserRepository, private readonly userFactory: UserFactory) {}

  create = async (login: string, password: string): Promise<UserDTO> => {
    if (await this.userExists(login)) {
      throw ApiError.conflict('Já existe um usuário com esse login')
    }
    const user = this.userFactory.create(login, password)
    return await this.userRepository.create(user)
  }

  getAll = async (): Promise<UserDTO[]> => {
    return await this.userRepository.getAll()
  }

  get = async (login: string): Promise<UserDTO | null> => {
    return await this.userRepository.getByLogin(login)
  }

  getByLogin = async (login: string): Promise<UserDTO | null> => {
    return await this.userRepository.getByLogin(login)
  }

  userExists = async (login: string): Promise<boolean> => {
    const fetchedUser = await this.userRepository.getByLogin(login)
    return fetchedUser != null
  }

  update = async (login: string, contentToUpdate: UpdateUserInput): Promise<UserDTO | null> => {
    const existing = await this.userRepository.getByLogin(login)
    if (existing == null) return null
    const merged = this.userFactory.createThroughDto({
      ...existing,
      password: contentToUpdate.password ?? existing.password,
      servantList: (contentToUpdate.servantList as any) ?? existing.servantList,
      battleList: (contentToUpdate.battleList as any) ?? existing.battleList
    })
    return await this.userRepository.update(login, merged)
  }

  delete = async (login: string): Promise<UserDTO | null> => {
    return await this.userRepository.delete(login)
  }
}

export default UserService
