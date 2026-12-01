import { api } from "./api"
import type { MentorMatchesData, UserFilterOptions, UserType } from "@/app/(web-app)/hub/types"

export type UsersQuery = {
  page?: number
  type?: string
  school?: string[]
  career_path?: string[]
  course?: string[]
}

function appendMulti(params: URLSearchParams, key: string, values?: string[]) {
  if (!values?.length) return
  for (const value of values) {
    if (value) params.append(key, value)
  }
}

export function buildUsersQuery(query: UsersQuery): string {
  const params = new URLSearchParams()
  if (query.page) params.set('page', String(query.page))
  if (query.type) params.set('type', query.type)
  appendMulti(params, 'school', query.school)
  appendMulti(params, 'career_path', query.career_path)
  appendMulti(params, 'course', query.course)
  return params.toString()
}

export const saveFormResponse = async (payload: Record<string, unknown>) => {
  const response = await api('POST', '/users/save-response', payload)
  return response
}

export const getUsers = async (query: UsersQuery) => {
  const queryParams = buildUsersQuery(query)
  const response = await api('GET', `/users?${queryParams}`)
  return response
}

export const getMetrics = async () => {
  const response = await api('GET', '/users/metrics')
  return response
}

export const exportCsvApi = async (query: Omit<UsersQuery, 'page'>) => {
  const queryParams = buildUsersQuery(query)
  const response = await api('GET', `/users/export?${queryParams}`)
  return response
}

export const getUserFilters = async (type?: UserType | '') => {
  const params = new URLSearchParams()
  if (type) params.set('type', type)
  const suffix = params.toString() ? `?${params.toString()}` : ''
  const response = await api('GET', `/users/filters${suffix}`)
  return response as { data: UserFilterOptions; message: string }
}

export const getMentorMatches = async (mentorId: number | string, page = 1) => {
  const response = await api('GET', `/matches/mentors/${mentorId}?page=${page}`)
  return response as { data: MentorMatchesData; message: string }
}
