export type UserType = 'STUDENT' | 'MENTOR' | 'CREATOR'

export interface User {
  id: number | string
  full_name: string
  email: string
  type: string
  created_at: string
  updated_at?: string
  gender: string | null
  country: string | null
  phone: string
  school?: string
  date_of_birth: string | null
  student_response: StudentResponse | null
  creator_response: CreatorResponse | null
  mentor_response: MentorResponse | null
}

export interface Metrics {
  totalUsers: number
  students: number
  creators: number
  mentors: number
}

export interface Meta {
  totalPages: number
  nextPage: number
  totalCount: number
}

export type StudentResponse = {
  user_id?: number
  school: string
  career_path: string
  career_path_extra?: string | null
  course: string
  course_topic?: string | null
  course_extra?: string | null
}

export type CreatorResponse = {
  user_id?: number
  course: string
  course_extra?: string | null
  course_topic?: string | null
  course_recording_model: string
  requires_assistance_with_modules: boolean
  requires_assistance_with_content: boolean
}

export type MentorResponse = {
  user_id?: number
  school: string
  year_of_graduation: string
  preferred_number_of_mentees: number
  career_path: string
  career_path_extra?: string | null
}

export type UserListFilters = {
  school: string[]
  career_path: string[]
  course: string[]
}

export type UserFilterOptions = {
  schools: string[]
  career_paths: string[]
  courses: string[]
}

export type MatchStudent = {
  id: number
  email: string
  full_name: string
  gender: string | null
  phone: string
  country: string | null
  type: 'STUDENT'
  created_at: string
  student_response: StudentResponse | null
}

export type MatchSuggestion = {
  id: number
  mentor_id: number
  student_id: number
  same_school: boolean
  created_at: string
  student: MatchStudent
}

export type MentorMatchesData = {
  mentor_id: number
  preferred_number_of_mentees: number
  possible_mentees_count: number
  totalCount: number
  totalPages: number
  nextPage: number
  matches: MatchSuggestion[]
}
