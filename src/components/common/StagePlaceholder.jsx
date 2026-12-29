import { Link } from 'react-router-dom'
import { ArrowLeft, Layers } from 'lucide-react'
import { Card, CardBody } from './Card'

/**
 * Clean placeholder rendered for modules scheduled in Stages 2–5.
 * Keeps every sidebar link clickable and error-free during Stage 1 review.
 */
export function StagePlaceholder({ title, description, stage, icon: Icon = Layers }) {
  return (
    <div className="mx-auto max-w-3xl py-6 sm:py-10">
      <Card>
        <CardBody className="flex flex-col items-start gap-5 sm:p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-soft text-violet-royal">
            <Icon className="h-6 w-6" />
          </div>

          <div className="space-y-2">
            <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-navy-deep">
              Scheduled for Stage {stage}
            </span>
            <h2 className="text-xl font-bold tracking-tight text-navy-midnight sm:text-2xl">
              {title} Module
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-slate-muted">
              {description} This route is wired into React Router and ready to be built
              after you approve Stage 1.
            </p>
          </div>

          <Link
            to="/dashboard"
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-navy-midnight px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-navy-deep"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
        </CardBody>
      </Card>
    </div>
  )
}
