import { useEffect, useRef, useState } from 'react'
import { Check, Download, Link, Upload } from 'lucide-react'
import { Button } from '#/components/ui/button'
import type { AppState } from '#/lib/storage'
import {
  createShareUrl,
  decodeSharedPlan,
  downloadPlan,
  readPlanFile,
  takeSharedPlanFromHash,
} from '#/lib/share'
import { replacePlan, usePlanner } from '#/lib/store'

const COPIED_FEEDBACK_MS = 2000

function confirmAndReplace(plan: AppState | null, source: string) {
  if (!plan) {
    window.alert(
      `This ${source} doesn't contain a valid plan. Your current plan was not changed.`,
    )
    return
  }

  const confirmed = window.confirm(
    `Replace your current plan with the one from this ${source}? Your current plan will be overwritten.`,
  )
  if (confirmed) replacePlan(plan)
}

export function useSharedPlanFromUrl() {
  useEffect(() => {
    const encoded = takeSharedPlanFromHash()
    if (encoded === null) return

    void decodeSharedPlan(encoded).then((plan) =>
      confirmAndReplace(plan, 'share link'),
    )
  }, [])
}

export function PlanActions() {
  const [copied, setCopied] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!copied) return
    const timeout = setTimeout(() => setCopied(false), COPIED_FEEDBACK_MS)
    return () => clearTimeout(timeout)
  }, [copied])

  const copyShareLink = async () => {
    const url = await createShareUrl(usePlanner.getState())
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      window.prompt('Copy this link to share your plan:', url)
    }
  }

  const importPlan = async (file: File | undefined) => {
    if (!file) return
    confirmAndReplace(await readPlanFile(file), 'file')
  }

  return (
    <div className="flex items-center">
      <Button
        variant="ghost"
        size="icon"
        onClick={copyShareLink}
        aria-label="Copy share link"
        title="Copy share link"
      >
        {copied ? (
          <Check className="size-5 text-realistic" />
        ) : (
          <Link className="size-5" />
        )}
      </Button>
      <span className="sr-only" aria-live="polite">
        {copied ? 'Share link copied' : ''}
      </span>

      <Button
        variant="ghost"
        size="icon"
        onClick={() => downloadPlan(usePlanner.getState())}
        aria-label="Export plan as JSON"
        title="Export plan as JSON"
      >
        <Download className="size-5" />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        onClick={() => fileInput.current?.click()}
        aria-label="Import plan from JSON"
        title="Import plan from JSON"
      >
        <Upload className="size-5" />
      </Button>
      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(event) => {
          void importPlan(event.target.files?.[0])
          event.target.value = ''
        }}
      />
    </div>
  )
}
