'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, X } from 'lucide-react'

type MultiSelectProps = {
  label: string
  options: string[]
  value: string[]
  onChange: (next: string[]) => void
  placeholder?: string
  disabled?: boolean
}

export function MultiSelect({
  label,
  options,
  value,
  onChange,
  placeholder = 'Any',
  disabled = false,
}: MultiSelectProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    window.addEventListener('mousedown', onPointerDown)
    return () => window.removeEventListener('mousedown', onPointerDown)
  }, [open])

  const toggle = (option: string) => {
    if (value.includes(option)) {
      onChange(value.filter((item) => item !== option))
    } else {
      onChange([...value, option])
    }
  }

  const summary =
    value.length === 0
      ? placeholder
      : value.length === 1
        ? value[0]
        : `${value.length} selected`

  return (
    <div ref={rootRef} className="relative w-full min-w-0">
      <label className="mb-1 block text-xs font-medium text-gray-500">{label}</label>
      <div
        className={`flex h-10 items-center gap-1 rounded-lg border bg-white px-2 transition-colors ${
          open ? 'border-blue-400 ring-2 ring-blue-500/20' : 'border-gray-200 hover:border-gray-300'
        } ${disabled || options.length === 0 ? 'opacity-50' : ''}`}
      >
        <button
          type="button"
          disabled={disabled || options.length === 0}
          onClick={() => setOpen((prev) => !prev)}
          className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 py-2 pl-1 text-left text-sm text-gray-900 disabled:cursor-not-allowed"
        >
          <span className={`min-w-0 truncate ${value.length === 0 ? 'text-gray-400' : ''}`}>
            {summary}
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </button>

        {/* Reserve space so the trigger width doesn't jump when clear appears */}
        <button
          type="button"
          aria-label={`Clear ${label}`}
          disabled={value.length === 0}
          onClick={(event) => {
            event.stopPropagation()
            onChange([])
          }}
          className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${
            value.length > 0
              ? 'cursor-pointer text-gray-400 hover:bg-gray-100 hover:text-gray-700'
              : 'invisible pointer-events-none'
          }`}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {open && (
        <div className="absolute inset-x-0 z-30 mt-1 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg">
          <div className="max-h-64 overflow-y-auto py-1">
            {options.length === 0 ? (
              <p className="px-3 py-2 text-sm text-gray-500">No options</p>
            ) : (
              options.map((option) => {
                const selected = value.includes(option)
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => toggle(option)}
                    className="flex w-full cursor-pointer items-center gap-3 px-3 py-2.5 text-left text-sm text-gray-800 hover:bg-gray-50"
                  >
                    <span
                      className={`box-border flex size-4 shrink-0 items-center justify-center rounded-[4px] border ${
                        selected
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-gray-300 bg-white'
                      }`}
                    >
                      <Check
                        className={`size-3 shrink-0 ${selected ? 'opacity-100' : 'opacity-0'}`}
                        strokeWidth={3}
                      />
                    </span>
                    <span className="min-w-0 flex-1 whitespace-normal break-words leading-5">
                      {option}
                    </span>
                  </button>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}
