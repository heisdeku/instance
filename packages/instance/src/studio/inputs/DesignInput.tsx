import {EditIcon} from '@sanity/icons/Edit'
import {Button, Card, Stack, Text} from '@sanity/ui'
import {IntentLink} from 'sanity/router'
import {useFormValue, type StringInputProps} from 'sanity'
import {parseDesign} from '../../core/parse'
import {BUILD_INTENT} from '../builder/BuilderTool'
import {BlockPreview} from './BlockPreview'

/** The raw design JSON is never edited by hand: show a preview and a way into the builder. */
export function DesignInput(props: StringInputProps) {
  const id = (useFormValue(['_id']) as string).replace(/^drafts\./, '')
  const parsed = props.value ? parseDesign(props.value) : null

  return (
    <Stack gap={3}>
      <Card border radius={2} overflow="hidden">
        {parsed?.ok ? (
          <BlockPreview design={parsed.design} id={id} version={0} height={200} />
        ) : (
          <Card padding={4} tone={parsed ? 'critical' : 'transparent'}>
            <Text size={1} muted>
              {parsed && !parsed.ok ? `The design is invalid: ${parsed.issues[0]?.message}` : 'No design yet.'}
            </Text>
          </Card>
        )}
      </Card>
      <Button
        as={IntentLink}
        intent={BUILD_INTENT}
        params={{id}}
        icon={EditIcon}
        text="Open in block builder"
        tone="primary"
        mode="ghost"
      />
    </Stack>
  )
}
