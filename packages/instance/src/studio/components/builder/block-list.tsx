import {useEffect, useMemo, useState} from 'react'
import {Add, Component, Element3} from 'reicon-react'
import {useClient} from 'sanity'
import {StateLink, useRouter} from 'sanity/router'
import {emptyDesign} from '#instance/core/helpers/empty-design'
import {parseDesign} from '#instance/core/helpers/parse-design'
import {PanelSearch} from '#instance/studio/components/builder/panel-search'
import {BlockThumbnail} from '#instance/studio/components/inputs/block-thumbnail'
import {Button} from '#instance/studio/components/ui/button'
import {Note} from '#instance/studio/components/ui/note'
import {Spinner} from '#instance/studio/components/ui/spinner'
import {THUMBNAIL_PROJECTION, type Thumbnail} from '#instance/studio/helpers/approved-definition'
import {REVIEW_STATUSES, type ReviewStatus} from '#instance/studio/schema/schema'
import {API_VERSION, DEFINITION_TYPE} from '#instance/studio/schema-names'
import {cn} from '#instance/studio/utils/cn'

type Row = {
  _id: string
  title?: string
  category?: string
  design?: string
  review?: {status?: ReviewStatus}
  thumbnail?: Thumbnail | null
  _updatedAt: string
}

const statusOf = (row: Row): ReviewStatus => row.review?.status ?? 'draft'
const STATUS_TONE: Partial<Record<ReviewStatus, string>> = {
  approved: 'text-success',
  inReview: 'text-caution',
  changesRequested: 'text-critical',
}

export function BlockList() {
  const base = useClient({apiVersion: API_VERSION})
  const client = useMemo(() => base.withConfig({perspective: 'drafts'}), [base])
  const router = useRouter()
  const [rows, setRows] = useState<Row[] | null>(null)
  const [error, setError] = useState<Error | null>(null)
  const [creating, setCreating] = useState(false)
  const [filter, setFilter] = useState<ReviewStatus | 'all'>('all')
  const [query, setQuery] = useState('')

  useEffect(() => {
    let cancelled = false
    client
      .fetch<Row[]>(
        `*[_type == $type] | order(_updatedAt desc){_id, title, category, design, review, _updatedAt, ${THUMBNAIL_PROJECTION}}`,
        {
          type: DEFINITION_TYPE,
        },
      )
      .then((result) => !cancelled && setRows(result))
      .catch((err: Error) => !cancelled && setError(err))
    return () => {
      cancelled = true
    }
  }, [client])

  const create = async () => {
    setCreating(true)
    const id = crypto.randomUUID()
    try {
      await base.create({
        _id: `drafts.${id}`,
        _type: DEFINITION_TYPE,
        title: 'Untitled block',
        design: JSON.stringify(emptyDesign()),
        review: {status: 'draft'},
      })
      router.navigate({id})
    } catch (err) {
      setError(err as Error)
      setCreating(false)
    }
  }

  const needle = query.trim().toLowerCase()
  const shown = rows?.filter(
    (row) =>
      (filter === 'all' || statusOf(row) === filter) &&
      `${row.title ?? ''} ${row.category ?? ''}`.toLowerCase().includes(needle),
  )
  const filterTitle = filter === 'all' ? 'All blocks' : REVIEW_STATUSES.find((s) => s.value === filter)?.title

  return (
    <div className="grid h-full min-h-0 grid-cols-[225px_minmax(0,1fr)] bg-well font-sans text-ink antialiased">
      <aside className="flex min-h-0 flex-col gap-1 border-r border-line bg-paper">
        <header className="flex h-11 items-center gap-2 px-3">
          <span className="flex size-6 items-center justify-center rounded-md bg-accent text-on-accent">
            <Element3 size={14} />
          </span>
          <span className="text-xs font-medium">Instance</span>
        </header>
        <PanelSearch value={query} onChange={setQuery} placeholder="Search blocks" />
        <nav aria-label="Filter blocks" className="flex flex-col gap-0.5 px-2 pt-1">
          {[{value: 'all' as const, title: 'All blocks'}, ...REVIEW_STATUSES].map((item) => {
            const count = rows?.filter((row) => item.value === 'all' || statusOf(row) === item.value).length
            return (
              <button
                key={item.value}
                type="button"
                aria-pressed={filter === item.value}
                onClick={() => setFilter(item.value)}
                className={cn(
                  'flex h-7 cursor-pointer items-center gap-2 rounded-md border-0 px-2 text-left font-[inherit] text-xs',
                  filter === item.value ? 'bg-active text-ink' : 'bg-transparent text-ink/90 hover:bg-hover',
                )}
              >
                <span className="flex-1">{item.title}</span>
                <span className="text-[11px] text-faint tabular-nums">{count ?? ''}</span>
              </button>
            )
          })}
        </nav>
      </aside>

      <main className="instance-scroll min-h-0 overflow-auto">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-6 py-6">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="m-0 min-w-0 flex-1 text-lg font-semibold tracking-tight text-ink">{filterTitle}</h1>
            <Button variant="primary" onClick={create} loading={creating} data-testid="instance-new-block">
              <Add size={14} />
              New block
            </Button>
          </div>
          {error ? <Note tone="critical">{error.message}</Note> : null}
          {!rows && !error ? <Spinner className="text-muted" /> : null}
          {shown?.length === 0 ? (
            <div className="instance-enter flex flex-col items-center gap-2 rounded-lg border border-dashed border-line-strong px-6 py-12 text-center">
              <Component size={20} className="text-muted" />
              <p className="m-0 text-xs font-medium text-ink">
                {rows?.length === 0 ? 'No blocks yet' : 'No blocks match'}
              </p>
              <p className="m-0 max-w-sm text-[11px] leading-4 text-faint">
                {rows?.length === 0
                  ? 'Build a block, submit it for review, and once approved it can be added to any page.'
                  : 'Try another filter or search.'}
              </p>
            </div>
          ) : null}
          <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
            {shown?.map((row) => {
              const parsed = row.design ? parseDesign(row.design) : null
              const status = statusOf(row)
              return (
                <div key={row._id} className="group/card relative flex flex-col gap-2 text-ink">
                  <div
                    inert
                    className="overflow-hidden rounded-lg ring-1 ring-line transition-shadow group-hover/card:ring-2 group-hover/card:ring-select group-has-focus-visible/card:ring-2 group-has-focus-visible/card:ring-select"
                  >
                    {parsed?.ok ? (
                      <BlockThumbnail
                        thumbnail={row.thumbnail}
                        design={parsed.design}
                        id={row._id}
                        version={0}
                        height={150}
                      />
                    ) : (
                      <div className="flex h-[150px] items-center justify-center bg-raised text-muted">
                        <Component size={20} />
                      </div>
                    )}
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5 px-0.5">
                    <StateLink
                      state={{id: row._id}}
                      data-testid={`instance-block-${row._id}`}
                      className="m-0 block truncate text-xs font-medium text-ink no-underline outline-none after:absolute after:inset-0 after:z-10"
                    >
                      {row.title || 'Untitled block'}
                    </StateLink>
                    <p className="m-0 truncate text-[11px] text-muted">
                      <span className={STATUS_TONE[status]}>
                        {REVIEW_STATUSES.find((s) => s.value === status)?.title}
                      </span>
                      {row.category ? ` · ${row.category}` : ''}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </main>
    </div>
  )
}
