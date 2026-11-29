import { useMemo } from 'react'
import { SectionTitle } from '#/components/SectionTitle'
import { findTargetDate } from '#/lib/calculator'
import { usePlanner } from '#/lib/store'
import { cn } from '#/lib/utils'

function formatDate(iso: string): string {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function ForecastRow({
  label,
  date,
  endDate,
  className,
}: {
  label: string
  date: string | null
  endDate: string
  className: string
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 text-sm">
      <span className={cn('font-semibold', className)}>{label}</span>
      {date ? (
        <span className="flex items-baseline gap-2 tabular-nums">
          {date > endDate && (
            <span className="text-xs text-muted-foreground">
              after timeframe
            </span>
          )}
          <span className="font-semibold">{formatDate(date)}</span>
        </span>
      ) : (
        <span className="text-muted-foreground">not within 2 years</span>
      )}
    </div>
  )
}

export function TargetForecast({ targetPD }: { targetPD: number }) {
  const {
    persons,
    startDate,
    endDate,
    realisticEfficiency,
    optimisticEfficiency,
    globalBlockedDates,
  } = usePlanner()

  const [realisticDate, optimisticDate] = useMemo(
    () =>
      [realisticEfficiency, optimisticEfficiency].map((efficiency) =>
        findTargetDate(
          persons,
          startDate,
          targetPD,
          efficiency,
          globalBlockedDates,
        ),
      ),
    [
      persons,
      startDate,
      targetPD,
      realisticEfficiency,
      optimisticEfficiency,
      globalBlockedDates,
    ],
  )

  return (
    <div className="flex flex-col gap-2 rounded-xl border bg-muted/50 p-4">
      <SectionTitle>Target {targetPD} PD reached on</SectionTitle>
      <ForecastRow
        label="Realistic"
        date={realisticDate}
        endDate={endDate}
        className="text-realistic"
      />
      <ForecastRow
        label="Optimistic"
        date={optimisticDate}
        endDate={endDate}
        className="text-optimistic"
      />
    </div>
  )
}
