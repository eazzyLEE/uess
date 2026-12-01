'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import {
  ChevronLeft,
  ChevronRight,
  Users,
  Pencil,
  GraduationCap,
  UserCog,
  X,
  Home,
  Download,
  LogOut,
  Menu,
} from 'lucide-react'
import { exportCsvApi, getMetrics, getUserFilters, getUsers } from '@/utils'
import moment from 'moment'
import {
  User,
  Metrics,
  Meta,
  MentorResponse,
  StudentResponse,
  CreatorResponse,
  UserFilterOptions,
  UserListFilters,
} from './types'
import { downloadCSV } from './utils'
import { MultiSelect } from './MultiSelect'
import { MentorMatchesPanel } from './MentorMatchesPanel'

const EMPTY_FILTERS: UserListFilters = {
  school: [],
  career_path: [],
  course: [],
}

const AUTH_TOKEN_KEY = 'admin_token'

const numberFormatter = new Intl.NumberFormat('en-US')

function formatNumber(value: number | null | undefined): string {
  const safe = typeof value === 'number' && Number.isFinite(value) ? value : 0
  return numberFormatter.format(safe)
}

const NAVIGATION_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'creators', label: 'Creators', icon: Pencil },
  { id: 'students', label: 'Students', icon: GraduationCap },
  { id: 'mentors', label: 'Mentors', icon: UserCog },
]

const USER_TYPE_STYLES = {
  STUDENT: {
    bg: 'bg-green-50',
    text: 'text-green-700',
    border: 'border-green-200',
  },
  CREATOR: {
    bg: 'bg-orange-50',
    text: 'text-orange-700',
    border: 'border-orange-200',
  },
  MENTOR: {
    bg: 'bg-indigo-50',
    text: 'text-indigo-700',
    border: 'border-indigo-200',
  },
  ADMIN: {
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
  },
}

export default function Dashboard() {
  const router = useRouter()
  const [currentSection, setCurrentSection] = useState('home')
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [isDetailsSidebarOpen, setIsDetailsSidebarOpen] = useState(false)
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)
  const [users, setUsers] = useState<User[]>([])
  const [meta, setMeta] = useState<Meta>({
    totalPages: 0,
    nextPage: 0,
    totalCount: 0,
  })
  const [metrics, setMetrics] = useState<Metrics>({
    totalUsers: 0,
    students: 0,
    creators: 0,
    mentors: 0,
  })
  const [type, setType] = useState('')
  const [filters, setFilters] = useState<UserListFilters>(EMPTY_FILTERS)
  const [filterOptions, setFilterOptions] = useState<UserFilterOptions>({
    schools: [],
    career_paths: [],
    courses: [],
  })
  const [isLoadingUsers, setIsLoadingUsers] = useState(true)
  const [isLoadingMetrics, setIsLoadingMetrics] = useState(true)
  const [isLoadingFilters, setIsLoadingFilters] = useState(false)
  const [isExporting, setIsExporting] = useState(false)

  const showListFilters = type === '' || type === 'STUDENT' || type === 'MENTOR'
  const filterOptionsType = type === 'MENTOR' ? 'MENTOR' : 'STUDENT'
  const hasActiveFilters =
    filters.school.length > 0 || filters.career_path.length > 0 || filters.course.length > 0

  const fetchUsers = async (page: number, userType: string, activeFilters: UserListFilters) => {
    try {
      setIsLoadingUsers(true)
      const response = await getUsers({
        page,
        type: userType || undefined,
        school: activeFilters.school,
        career_path: activeFilters.career_path,
        course: userType === 'MENTOR' ? undefined : activeFilters.course,
      })
      setUsers(response.data ?? [])
      setMeta({
        totalPages: response.totalPages ?? 0,
        nextPage: response.nextPage ?? 0,
        totalCount: response.totalCount ?? 0,
      })
    } catch {
      setUsers([])
      setMeta({ totalPages: 0, nextPage: 0, totalCount: 0 })
    } finally {
      setIsLoadingUsers(false)
    }
  }

  const fetchMetrics = async () => {
    try {
      setIsLoadingMetrics(true)
      const response = await getMetrics()
      setMetrics({
        totalUsers: response.data.userCount,
        mentors: response.data.metrics.MENTOR,
        students: response.data.metrics.STUDENT,
        creators: response.data.metrics.CREATOR,
      })
    } catch {
    } finally {
      setIsLoadingMetrics(false)
    }
  }

  useEffect(() => {
    fetchUsers(currentPage, type, filters)
  }, [currentPage, type, filters])

  useEffect(() => {
    fetchMetrics()
  }, [])

  useEffect(() => {
    if (!showListFilters) {
      setFilterOptions({ schools: [], career_paths: [], courses: [] })
      return
    }

    let cancelled = false
    const loadFilters = async () => {
      try {
        setIsLoadingFilters(true)
        const response = await getUserFilters(filterOptionsType)
        if (!cancelled) {
          setFilterOptions({
            schools: response.data?.schools ?? [],
            career_paths: response.data?.career_paths ?? [],
            courses: response.data?.courses ?? [],
          })
        }
      } catch {
        if (!cancelled) {
          setFilterOptions({ schools: [], career_paths: [], courses: [] })
        }
      } finally {
        if (!cancelled) {
          setIsLoadingFilters(false)
        }
      }
    }

    loadFilters()
    return () => {
      cancelled = true
    }
  }, [showListFilters, filterOptionsType])

  useEffect(() => {
    if (!isDetailsSidebarOpen) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsDetailsSidebarOpen(false)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isDetailsSidebarOpen])

  const handleSelection = (item: string) => {
    setCurrentSection(item)
    setCurrentPage(1)
    setFilters(EMPTY_FILTERS)
    setIsMobileNavOpen(false)
    if (item === 'creators') {
      setType('CREATOR')
    } else if (item === 'students') {
      setType('STUDENT')
    } else if (item === 'mentors') {
      setType('MENTOR')
    } else {
      setType('')
    }
  }

  const updateFilter = (key: keyof UserListFilters, values: string[]) => {
    setCurrentPage(1)
    setFilters((prev) => ({ ...prev, [key]: values }))
  }

  const clearFilters = () => {
    setCurrentPage(1)
    setFilters(EMPTY_FILTERS)
  }

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(AUTH_TOKEN_KEY)
    }
    router.replace('/hub/login')
  }

  const closeDetails = () => {
    setIsDetailsSidebarOpen(false)
  }

  const userResponse = (user: User) => {
    if (!user) {
      return {}
    }
    if (user.type === 'STUDENT') {
      return user.student_response
    } else if (user.type === 'CREATOR') {
      return user.creator_response
    }
    return user.mentor_response
  }

  const formatQuestion = (question: string) => {
    return question.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())
  }

  const formatResponse = (response: string | boolean | number | null) => {
    if (typeof response === 'string') {
      return response
    } else if (response === true) {
      return 'Yes'
    } else if (response === false) {
      return 'No'
    } else if (response === null) {
      return 'N/A'
    } else if (typeof response === 'number') {
      return formatNumber(response)
    }
    return response
  }

  const formatResponseEntries = (user: User) => {
    const blacklist = ['id', 'user_id', 'created_at', 'updated_at']
    const response = (userResponse(user) || {}) as Record<string, string | boolean | number | null>
    const validKeys = Object.keys(response).filter((key) => !blacklist.includes(key))

    const newObj = validKeys.reduce((acc, key) => {
      acc[key] = response[key]
      return acc
    }, {} as Record<string, string | boolean | number | null>)

    const additionalKeys = ['gender', 'date_of_birth', 'phone', 'country']
    const obj: { [key: string]: string } = {}

    for (const key of additionalKeys) {
      if (user && user[key as keyof User]) {
        if (key === 'date_of_birth') {
          obj[key] = moment(user[key as keyof User] as string).format('DD MMM YYYY')
        } else {
          obj[key] = user[key as keyof User] as string
        }
      }
    }

    return Object.assign(newObj, obj)
  }

  const itemsPerPage = 10
  const totalPages = meta.totalPages || 1
  const currentData = users
  const dateJoined = (date: string) => moment(date).format('DD/MM/YYYY')

  const handleUserClick = (user: User) => {
    setSelectedUser(user)
    setIsDetailsSidebarOpen(true)
  }

  const exportCsv = async () => {
    try {
      setIsExporting(true)
      const response = await exportCsvApi({
        type: type || undefined,
        school: filters.school,
        career_path: filters.career_path,
        course: type === 'MENTOR' ? undefined : filters.course,
      })
      downloadCSV(type, response.data)
    } catch {
    } finally {
      setIsExporting(false)
    }
  }

  const emptyCopy = () => {
    if (hasActiveFilters) return 'No users match these filters.'
    if (currentSection === 'users') return 'No users yet.'
    if (currentSection === 'home') return 'No recent activity yet.'
    return `No ${currentSection} yet.`
  }

  const paginationLabel = () => {
    if (meta.totalCount === 0) {
      return 'Showing 0 of 0 results'
    }
    const from = (currentPage - 1) * itemsPerPage + 1
    const to = Math.min(currentPage * itemsPerPage, meta.totalCount)
    return `Showing ${formatNumber(from)} to ${formatNumber(to)} of ${formatNumber(meta.totalCount)} results`
  }

  const renderUserTypePill = (userType: string) => {
    const typeKey = userType.toUpperCase() as keyof typeof USER_TYPE_STYLES
    const styles = USER_TYPE_STYLES[typeKey] || USER_TYPE_STYLES.ADMIN

    return (
      <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${styles.bg} ${styles.text} ${styles.border}`}>
        {userType.charAt(0).toUpperCase() + userType.slice(1).toLowerCase()}
      </span>
    )
  }

  const renderMetricsCard = (
    title: string,
    value: number,
    icon: React.ReactNode,
    color: string,
    sectionId?: string,
  ) => (
    <button
      type="button"
      onClick={() => sectionId && handleSelection(sectionId)}
      disabled={!sectionId}
      className={`bg-white p-5 rounded-xl border border-gray-200/80 text-left transition-shadow hover:shadow-md ${color} ${
        sectionId ? 'cursor-pointer' : 'cursor-default'
      }`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-2xl text-gray-900 font-semibold mt-1 tabular-nums">{formatNumber(value)}</p>
        </div>
        <div className="p-2.5 bg-white/90 rounded-full border border-white/60">
          {icon}
        </div>
      </div>
    </button>
  )

  const renderMetricsSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="bg-white p-5 rounded-xl border border-gray-200/80">
          <div className="flex items-center justify-between">
            <div className="space-y-3 w-full">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-16" />
            </div>
            <Skeleton className="h-10 w-10 rounded-full shrink-0" />
          </div>
        </div>
      ))}
    </div>
  )

  const renderTableSkeleton = (rows: number, showActions: boolean) => (
    <TableBody>
      {Array.from({ length: rows }).map((_, index) => (
        <TableRow key={index} className={index % 2 === 0 ? 'bg-gray-50/50' : 'bg-white'}>
          <TableCell><Skeleton className="h-4 w-32" /></TableCell>
          <TableCell><Skeleton className="h-4 w-40" /></TableCell>
          <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
          <TableCell><Skeleton className="h-4 w-24" /></TableCell>
          {showActions && (
            <TableCell><Skeleton className="h-8 w-24" /></TableCell>
          )}
        </TableRow>
      ))}
    </TableBody>
  )

  const renderTableRow = (user: User, index: number, showActions: boolean = true) => (
    <TableRow
      key={user.id}
      onClick={showActions ? () => handleUserClick(user) : undefined}
      className={`${index % 2 === 0 ? 'bg-gray-50/40' : 'bg-white'} hover:bg-blue-50/40 transition-colors ${
        showActions ? 'cursor-pointer' : ''
      }`}
    >
      <TableCell className="font-medium text-gray-900">{user.full_name}</TableCell>
      <TableCell className="text-gray-600">{user.email}</TableCell>
      <TableCell>{renderUserTypePill(user.type)}</TableCell>
      <TableCell className="text-gray-600">{dateJoined(user.created_at)}</TableCell>
      {showActions && (
        <TableCell>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={(event) => {
                event.stopPropagation()
                handleUserClick(user)
              }}
              className="hover:bg-blue-50 text-gray-900 w-auto"
            >
              View Details
            </Button>
            {user.type.toUpperCase() === 'MENTOR' && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={(event) => {
                  event.stopPropagation()
                  handleUserClick(user)
                }}
                className="hover:bg-indigo-50 text-indigo-700 border-indigo-200 w-auto"
              >
                View Matches
              </Button>
            )}
          </div>
        </TableCell>
      )}
    </TableRow>
  )

  const filteredUsers = currentData.filter(
    (user) => currentSection === 'users' || user.type.toLowerCase() === currentSection.slice(0, -1),
  )

  const renderSidebarNav = () => (
    <nav className="space-y-1">
      {NAVIGATION_ITEMS.map((item) => {
        const Icon = item.icon
        const isActive = currentSection === item.id
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleSelection(item.id)}
            className={`w-full cursor-pointer flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              isActive
                ? 'bg-blue-50 text-blue-700'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <Icon className={`h-5 w-5 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
            <span>{item.label}</span>
          </button>
        )
      })}
    </nav>
  )

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="fixed top-0 inset-x-0 z-40 h-14 bg-white/95 backdrop-blur border-b border-gray-200">
        <div className="h-full px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="md:hidden inline-flex items-center justify-center rounded-lg p-2 text-gray-600 hover:bg-gray-100 cursor-pointer"
              onClick={() => setIsMobileNavOpen((open) => !open)}
              aria-label="Toggle navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-teal-600 text-transparent bg-clip-text">
                UESS
              </span>
              <span className="hidden sm:inline text-sm font-medium text-gray-400">/</span>
              <span className="hidden sm:inline text-sm font-semibold text-gray-700">Hub</span>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="w-auto flex items-center gap-1.5 text-gray-700 hover:bg-gray-50"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Log out</span>
          </Button>
        </div>
      </header>

      <div className="flex h-[calc(100vh-3.5rem)] pt-14">
        <aside className="hidden md:flex w-60 shrink-0 flex-col bg-white border-r border-gray-200">
          <div className="p-4">
            <p className="px-3 mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
              Dashboard
            </p>
            {renderSidebarNav()}
          </div>
        </aside>

        {isMobileNavOpen && (
          <div className="md:hidden fixed inset-0 z-30">
            <button
              type="button"
              className="absolute inset-0 bg-black/30"
              aria-label="Close navigation"
              onClick={() => setIsMobileNavOpen(false)}
            />
            <aside className="absolute left-0 top-14 bottom-0 w-64 bg-white border-r border-gray-200 shadow-xl p-4">
              <p className="px-3 mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
                Dashboard
              </p>
              {renderSidebarNav()}
            </aside>
          </div>
        )}

        <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
          {currentSection === 'home' ? (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">Dashboard Overview</h1>
                <p className="mt-1 text-sm text-gray-500">Snapshot of users across the UESS community</p>
              </div>

              {isLoadingMetrics ? (
                renderMetricsSkeleton()
              ) : (
                <div className="hub-fade-in grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                  {renderMetricsCard('Total Users', metrics.totalUsers, <Users className="h-5 w-5 text-blue-500" />, 'bg-blue-50/60', 'users')}
                  {renderMetricsCard('Students', metrics.students, <GraduationCap className="h-5 w-5 text-purple-500" />, 'bg-purple-50/60', 'students')}
                  {renderMetricsCard('Creators', metrics.creators, <Pencil className="h-5 w-5 text-orange-500" />, 'bg-orange-50/60', 'creators')}
                  {renderMetricsCard('Mentors', metrics.mentors, <UserCog className="h-5 w-5 text-indigo-500" />, 'bg-indigo-50/60', 'mentors')}
                </div>
              )}

              <div className="bg-white rounded-xl border border-gray-200/80 overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100">
                  <h2 className="text-base font-semibold text-gray-900">Recent Activity</h2>
                </div>
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50/80 hover:bg-gray-50/80">
                      <TableHead className="text-gray-600 font-semibold">Name</TableHead>
                      <TableHead className="text-gray-600 font-semibold">Email</TableHead>
                      <TableHead className="text-gray-600 font-semibold">Type</TableHead>
                      <TableHead className="text-gray-600 font-semibold">Date Joined</TableHead>
                    </TableRow>
                  </TableHeader>
                  {isLoadingUsers ? (
                    renderTableSkeleton(5, false)
                  ) : users.length === 0 ? (
                    <TableBody>
                      <TableRow>
                        <TableCell colSpan={4} className="py-12 text-center text-sm text-gray-500">
                          {emptyCopy()}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  ) : (
                    <TableBody className="hub-fade-in">
                      {users.slice(0, 5).map((user, index) => renderTableRow(user, index, false))}
                    </TableBody>
                  )}
                </Table>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200/80 overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center gap-3">
                <div>
                  <h2 className="text-base font-semibold text-gray-900">
                    {currentSection.charAt(0).toUpperCase() + currentSection.slice(1)}
                  </h2>
                  {!isLoadingUsers && (
                    <p className="text-sm text-gray-500 mt-0.5">{formatNumber(meta.totalCount)} total</p>
                  )}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={exportCsv}
                  disabled={isExporting}
                  className="w-auto flex items-center gap-1.5 hover:bg-blue-50 text-gray-900"
                >
                  <Download className={`h-4 w-4 ${isExporting ? 'animate-pulse' : ''}`} />
                  {isExporting ? 'Exporting…' : 'Export CSV'}
                </Button>
              </div>

              {showListFilters && (
                <div className="px-5 py-4 border-b border-gray-100 bg-slate-50/70">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                    <div className={`grid flex-1 gap-3 ${type === 'MENTOR' ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}>
                      <MultiSelect
                        label="School"
                        options={filterOptions.schools}
                        value={filters.school}
                        onChange={(values) => updateFilter('school', values)}
                        disabled={isLoadingFilters}
                        placeholder={isLoadingFilters ? 'Loading…' : 'Any school'}
                      />
                      <MultiSelect
                        label="Career path"
                        options={filterOptions.career_paths}
                        value={filters.career_path}
                        onChange={(values) => updateFilter('career_path', values)}
                        disabled={isLoadingFilters}
                        placeholder={isLoadingFilters ? 'Loading…' : 'Any career path'}
                      />
                      {type !== 'MENTOR' && (
                        <MultiSelect
                          label="Course"
                          options={filterOptions.courses}
                          value={filters.course}
                          onChange={(values) => updateFilter('course', values)}
                          disabled={isLoadingFilters}
                          placeholder={isLoadingFilters ? 'Loading…' : 'Any course'}
                        />
                      )}
                    </div>
                    {hasActiveFilters && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={clearFilters}
                        className="h-10 w-auto shrink-0 text-gray-600"
                      >
                        Clear all
                      </Button>
                    )}
                  </div>
                </div>
              )}

              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50/80 hover:bg-gray-50/80">
                    <TableHead className="text-gray-600 font-semibold">Name</TableHead>
                    <TableHead className="text-gray-600 font-semibold">Email</TableHead>
                    <TableHead className="text-gray-600 font-semibold">Type</TableHead>
                    <TableHead className="text-gray-600 font-semibold">Date Joined</TableHead>
                    <TableHead className="text-gray-600 font-semibold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                {isLoadingUsers ? (
                  renderTableSkeleton(8, true)
                ) : filteredUsers.length === 0 ? (
                  <TableBody>
                    <TableRow>
                      <TableCell colSpan={5} className="py-12 text-center text-sm text-gray-500">
                        {emptyCopy()}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                ) : (
                  <TableBody className="hub-fade-in">
                    {filteredUsers.map((user, index) => renderTableRow(user, index))}
                  </TableBody>
                )}
              </Table>

              <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100 bg-gray-50/50">
                <div className="text-sm text-gray-600">{paginationLabel()}</div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1 || isLoadingUsers || meta.totalCount === 0}
                    className="w-auto hover:bg-blue-50"
                  >
                    <ChevronLeft className="h-4 w-4 text-gray-800" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage >= totalPages || isLoadingUsers || meta.totalCount === 0}
                    className="w-auto hover:bg-blue-50"
                  >
                    <ChevronRight className="h-4 w-4 text-gray-800" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {isDetailsSidebarOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/25 backdrop-blur-[1px]"
          aria-label="Close user details"
          onClick={closeDetails}
        />
      )}

      <aside
        className={`fixed inset-y-0 right-0 z-50 w-full max-w-lg bg-white border-l border-gray-200 shadow-2xl transform transition-transform duration-300 ease-in-out ${
          isDetailsSidebarOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-hidden={!isDetailsSidebarOpen}
      >
        <div className="h-full overflow-y-auto">
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-6 py-4 bg-white border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">User Details</h2>
            <Button type="button" variant="ghost" size="sm" onClick={closeDetails} className="w-auto">
              <X className="h-5 w-5 text-gray-700" />
            </Button>
          </div>

          {selectedUser && (
            <div className="hub-fade-in p-6 space-y-0">
              <div className="mb-5">
                <p className="text-lg font-semibold text-gray-900">{selectedUser.full_name}</p>
                <p className="text-sm text-gray-500 mt-0.5">{selectedUser.email}</p>
                <div className="mt-3">{renderUserTypePill(selectedUser.type)}</div>
              </div>
              <div className="divide-y divide-gray-100 border-t border-gray-100">
                {Object.entries(formatResponseEntries(selectedUser)).map(([key, value]) => (
                  <div key={key} className="py-3.5">
                    <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                      {formatQuestion(key)}
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-900">{formatResponse(value)}</p>
                  </div>
                ))}
              </div>

              {selectedUser.type.toUpperCase() === 'MENTOR' && (
                <MentorMatchesPanel mentorId={selectedUser.id} />
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  )
}
