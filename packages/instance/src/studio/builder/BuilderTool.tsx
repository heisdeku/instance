import {AddIcon} from '@sanity/icons/Add'
import {ComponentIcon} from '@sanity/icons/Component'
import {Box, Button, Card, Container, Flex, Grid, Heading, Spinner, Stack, Text} from '@sanity/ui'
import {useEffect, useMemo, useState} from 'react'
import {useClient, type Tool} from 'sanity'
import {StateLink, route, useRouter} from 'sanity/router'
import {parseDesign} from '../../core/parse'
import {emptyDesign} from '../../core/tree'
import {API_VERSION, DEFINITION_TYPE} from '../config'
import {BlockPreview} from '../inputs/BlockPreview'
import {REVIEW_STATUSES, type ReviewStatus} from '../schema'
import {Editor} from './Editor'

export const BUILD_INTENT = 'instance-build'

function BuilderTool() {
  // The tool router only ever sets `id`, from the `/:id` segment.
  const id = useRouter().state.id as string | undefined
  return id ? <Editor id={id} /> : <BlockList />
}

type Row = {_id: string; title?: string; category?: string; design?: string; review?: {status?: ReviewStatus}; _updatedAt: string}

function BlockList() {
  const base = useClient({apiVersion: API_VERSION})
  const client = useMemo(() => base.withConfig({perspective: 'drafts'}), [base])
  const router = useRouter()
  const [rows, setRows] = useState<Row[] | null>(null)
  const [error, setError] = useState<Error | null>(null)
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    let cancelled = false
    client
      .fetch<Row[]>(`*[_type == $type] | order(_updatedAt desc){_id, title, category, design, review, _updatedAt}`, {type: DEFINITION_TYPE})
      .then((result) => !cancelled && setRows(result))
      .catch((err: Error) => !cancelled && setError(err))
    return () => {
      cancelled = true
    }
  }, [client])

  const create = async () => {
    setCreating(true)
    // Drafts need an explicit `drafts.` id; the published id is generated here as Sanity would.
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

  return (
    <Card height="fill" overflow="auto">
      <Container width={4} padding={4}>
        <Stack gap={4}>
          <Flex align="center" gap={3}>
            <Box flex={1}>
              <Heading size={2}>Blocks</Heading>
            </Box>
            <Button icon={AddIcon} text="New block" tone="primary" onClick={create} loading={creating} data-testid="instance-new-block" />
          </Flex>
          {error ? <Card tone="critical" padding={3} radius={2}><Text size={1}>{error.message}</Text></Card> : null}
          {!rows && !error ? <Spinner muted /> : null}
          {rows?.length === 0 ? (
            <Card padding={5} radius={2} border>
              <Stack gap={3}>
                <Text weight="semibold">No blocks yet</Text>
                <Text size={1} muted>Build a block, submit it for review, and once approved it can be added to any page.</Text>
              </Stack>
            </Card>
          ) : null}
          <Grid gridTemplateColumns={[1, 2, 3]} gap={3}>
            {rows?.map((row) => {
              const parsed = row.design ? parseDesign(row.design) : null
              return (
                <Card key={row._id} as={StateLink} state={{id: row._id}} border radius={2} overflow="hidden" data-testid={`instance-block-${row._id}`}>
                  {parsed?.ok ? (
                    <BlockPreview design={parsed.design} id={row._id} version={0} height={140} />
                  ) : (
                    <Flex height="fill" align="center" justify="center" style={{height: 140}}><Text muted><ComponentIcon /></Text></Flex>
                  )}
                  <Stack padding={3} gap={2}>
                    <Text size={1} weight="semibold">{row.title || 'Untitled block'}</Text>
                    <Text size={1} muted>
                      {[row.category, REVIEW_STATUSES.find((s) => s.value === (row.review?.status ?? 'draft'))?.title].filter(Boolean).join(' · ')}
                    </Text>
                  </Stack>
                </Card>
              )
            })}
          </Grid>
        </Stack>
      </Container>
    </Card>
  )
}

export const builderTool: Tool = {
  name: 'instance',
  title: 'Blocks',
  icon: ComponentIcon,
  component: BuilderTool,
  router: route.create('/', [route.create('/:id')]),
  canHandleIntent: (intent) => intent === BUILD_INTENT,
  getIntentState: (_intent, params) => ({id: params.id}),
}
