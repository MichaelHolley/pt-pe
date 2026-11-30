import { SectionTitle } from '#/components/SectionTitle'
import { BarChart } from '#/components/charts/BarChart'
import { CumulativeLineChart } from '#/components/charts/CumulativeLineChart'
import { DonutChart } from '#/components/charts/DonutChart'
import { Card, CardContent } from '#/components/ui/card'
import type { DailyPD, TeamResult } from '#/lib/calculator'

interface Props {
  realisticResult: TeamResult
  optimisticResult: TeamResult
  realisticCumulative: DailyPD[]
  optimisticCumulative: DailyPD[]
  targetPD: number | null
}

function ChartSection({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-2">
      <SectionTitle>{title}</SectionTitle>
      {children}
    </div>
  )
}

export function ChartsPanel(props: Props) {
  return (
    <>
      <Card>
        <CardContent className="grid grid-cols-2 gap-6">
          <ChartSection title="PD per Person">
            <BarChart
              realisticResult={props.realisticResult}
              optimisticResult={props.optimisticResult}
            />
          </ChartSection>
          <ChartSection title="Team Share (Realistic)">
            <DonutChart realisticResult={props.realisticResult} />
          </ChartSection>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <ChartSection title="Cumulative PD over Time">
            <CumulativeLineChart
              realisticCumulative={props.realisticCumulative}
              optimisticCumulative={props.optimisticCumulative}
              targetPD={props.targetPD}
            />
          </ChartSection>
        </CardContent>
      </Card>
    </>
  )
}
