import {Box, Button, Card, Flex, Grid, Spinner, Stack, Text} from '@sanity/ui'
import {useState} from 'react'
import {set, type ObjectInputProps, type Reference} from 'sanity'
import {useApprovedDefinition, useApprovedDefinitions, type ApprovedDefinition} from '../useDefinition'
import {BlockPreview} from './BlockPreview'

/** Replaces the reference search with a visual grid of approved blocks. */
export function DefinitionPicker(props: ObjectInputProps<Reference>) {
  const [choosing, setChoosing] = useState(false)
  const selectedId = props.value?._ref
  const selected = useApprovedDefinition(selectedId)

  if (selectedId && !choosing) {
    return (
      <Card border radius={2} overflow="hidden">
        {selected.state === 'ready' && selected.value ? (
          <BlockPreview design={selected.value.design} id={selected.value._id} version={selected.value.approvedVersion} />
        ) : null}
        <Flex padding={3} gap={3} align="center">
          <Box flex={1}>
            <Text weight="semibold">
              {selected.state === 'ready' ? (selected.value?.title ?? 'This block is no longer approved') : 'Loading…'}
            </Text>
          </Box>
          <Button mode="ghost" text="Change block" onClick={() => setChoosing(true)} disabled={props.readOnly} />
        </Flex>
      </Card>
    )
  }

  return (
    <Picker
      onPick={(definition) => {
        props.onChange(set({_type: 'reference', _ref: definition._id}))
        setChoosing(false)
      }}
      onCancel={selectedId ? () => setChoosing(false) : undefined}
    />
  )
}

function Picker({onPick, onCancel}: {onPick: (d: ApprovedDefinition) => void; onCancel?: () => void}) {
  const definitions = useApprovedDefinitions()

  if (definitions.state === 'loading') return <Spinner muted />
  if (definitions.state === 'error') {
    return (
      <Card tone="critical" padding={3} radius={2}>
        <Text size={1}>Could not load blocks: {definitions.error.message}</Text>
      </Card>
    )
  }
  if (definitions.value.length === 0) {
    return (
      <Card tone="caution" padding={3} radius={2}>
        <Text size={1}>No approved blocks yet. Build one in the Blocks tool and get it approved first.</Text>
      </Card>
    )
  }

  return (
    <Stack gap={3}>
      <Grid gridTemplateColumns={[1, 2]} gap={3}>
        {definitions.value.map((definition) => (
          <Card
            key={definition._id}
            as="button"
            type="button"
            border
            radius={2}
            overflow="hidden"
            onClick={() => onPick(definition)}
            style={{textAlign: 'left', cursor: 'pointer'}}
            data-testid={`instance-pick-${definition._id}`}
          >
            <BlockPreview design={definition.design} id={definition._id} version={definition.approvedVersion} height={120} />
            <Stack padding={3} gap={2}>
              <Text size={1} weight="semibold">
                {definition.title}
              </Text>
              {definition.category || definition.description ? (
                <Text size={1} muted>
                  {[definition.category, definition.description].filter(Boolean).join(' · ')}
                </Text>
              ) : null}
            </Stack>
          </Card>
        ))}
      </Grid>
      {onCancel ? <Button mode="bleed" text="Cancel" onClick={onCancel} /> : null}
    </Stack>
  )
}
