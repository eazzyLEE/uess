'use client'

import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, School } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { getMentorMatches } from '@/utils'
import type { MentorMatchesData } from './types'

const numberFormatter = new Intl.NumberFormat('en-US')

function formatNumber(value: number | null | undefined): string {
  const safe = typeof value === 'number' && Number.isFinite(value) ? value : 0
  return numberFormatter.format(safe)
}

type MentorMatchesPanelProps = {
  mentorId: number | string
}

export function MentorMatchesPanel({ mentorId }: MentorMatchesPanelProps) {
  const [page, setPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<MentorMatchesData | null>(null)

  useEffect(() => {
    setPage(1)
  }, [mentorId])

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      try {
        setIsLoading(true)
        setError(null)
        const response = await getMentorMatches(mentorId, page)
        if (!cancelled) {
          setData(response.data)
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setData(null)
          const message =
            err && typeof err === 'object' && 'message' in err
              ? String((err as { message: string }).message)
              : 'Could not load match suggestions.'
          setError(message)
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [mentorId, page])

  const totalPages = data?.totalPages || 1
  const preferred = data?.preferred_number_of_mentees ?? 0
  const possible = data?.possible_mentees_count ?? 0

  return (
    <div className="mt-6 border-t border-gray-100 pt-5">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Match suggestions</h3>
          <p className="mt-1 text-xs text-gray-500">
            Students matched by career path. Same-school matches are ranked first.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-16 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
        </div>
      ) : error ? (
        <p className="rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
      ) : (
        <div className="hub-fade-in space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-3">
              <p className="text-xs font-medium text-gray-500">Preferred capacity</p>
              <p className="mt-1 text-lg font-semibold tabular-nums text-gray-900">{formatNumber(preferred)}</p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-3">
              <p className="text-xs font-medium text-gray-500">Possible mentees</p>
              <p className="mt-1 text-lg font-semibold tabular-nums text-gray-900">{formatNumber(possible)}</p>
            </div>
          </div>

          {possible === 0 ? (
            <p className="rounded-lg border border-dashed border-gray-200 px-3 py-8 text-center text-sm text-gray-500">
              No matching students yet.
            </p>
          ) : (
            <>
              <ul className="space-y-2">
                {(data?.matches ?? []).map((match) => (
                  <li
                    key={match.id}
                    className="rounded-xl border border-gray-200 bg-white px-3 py-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-gray-900">
                          {match.student.full_name}
                        </p>
                        <p className="truncate text-xs text-gray-500">{match.student.email}</p>
                      </div>
                      {match.same_school && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-700">
                          <School className="h-3 w-3" />
                          Same school
                        </span>
                      )}
                    </div>
                    <div className="mt-2 space-y-1 text-xs text-gray-600">
                      <p>
                        <span className="text-gray-400">School:</span>{' '}
                        {match.student.student_response?.school || 'N/A'}
                      </p>
                      <p>
                        <span className="text-gray-400">Career:</span>{' '}
                        {match.student.student_response?.career_path || 'N/A'}
                      </p>
                      <p>
                        <span className="text-gray-400">Course:</span>{' '}
                        {match.student.student_response?.course || 'N/A'}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="flex items-center justify-between gap-2 pt-1">
                <p className="text-xs text-gray-500">
                  Page {formatNumber(page)} of {formatNumber(totalPages)}
                </p>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-auto"
                    disabled={page <= 1 || isLoading}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-auto"
                    disabled={page >= totalPages || isLoading}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
