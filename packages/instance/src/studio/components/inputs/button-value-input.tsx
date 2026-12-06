import {LinkInput} from '@instance/fields'
import {Card, Flex, Grid, Stack, Text} from '@sanity/ui'
import {Suspense} from 'react'
import {type FieldMember, FormFieldValidationStatus, ObjectInputMember, type ObjectInputProps, set, unset} from 'sanity'
import {scopeFor} from '#instance/core/helpers/scope-for'
import {type ButtonNode, DESIGN_VERSION, type Design, type ScalarValue} from '#instance/core/types'
import {DesignRenderer} from '#instance/react/components/design-renderer'
import {buttonBoundTo, useDefinition} from '#instance/studio/components/inputs/design-context'
import {useInstanceConfig} from '#instance/studio/hooks/use-instance-config'

type ButtonValue = Extract<ScalarValue, {_type: 'instance.linkValue'}>

function swatchDesign(button: ButtonNode, label: string): Design {
  return {
    version: DESIGN_VERSION,
    slots: [],
    root: {
      id: 'swatch',
      type: 'box',
      tag: 'div',
      style: {base: {display: {kind: 'raw', value: 'flex'}, justifyContent: {kind: 'raw', value: 'center'}}},
      children: [{...button, link: {kind: 'static', value: {label, href: '#'}}}],
    },
  }
}

export function ButtonValueInput(props: ObjectInputProps) {
  const value = props.value as ButtonValue | undefined
  const definition = useDefinition()
  const config = useInstanceConfig()
  const button = definition && value ? buttonBoundTo(definition.design, value.slot) : undefined
  const fields = props.members.filter((member): member is FieldMember => member.kind === 'field')
  const render = {
    renderAnnotation: props.renderAnnotation,
    renderBlock: props.renderBlock,
    renderField: props.renderField,
    renderInlineBlock: props.renderInlineBlock,
    renderInput: props.renderInput,
    renderItem: props.renderItem,
    renderPreview: props.renderPreview,
  }
  const variants = button ? [{name: '', title: 'Default'}, ...button.variants] : []
  const design = button ? swatchDesign(button, value?.label || 'Button') : null

  const variantGrid =
    button && design && button.variants.length > 0 ? (
      <Stack gap={3}>
        <Text size={1} weight="medium">
          Button Variant
        </Text>
        <Grid gridTemplateColumns={[2, 2, 4]} gap={3} role="radiogroup" aria-label="Button Variant">
          {variants.map((variant) => {
            const active = (value?.variant ?? '') === variant.name
            return (
              <Card
                key={variant.name || 'default'}
                as="button"
                type="button"
                role="radio"
                aria-checked={active}
                padding={2}
                radius={2}
                border
                tone={active ? 'primary' : 'default'}
                disabled={props.readOnly}
                style={{cursor: 'pointer'}}
                onClick={() => props.onChange(variant.name ? set(variant.name, ['variant']) : unset(['variant']))}
              >
                <Stack gap={2}>
                  <div
                    style={{
                      background: '#fff',
                      borderRadius: 4,
                      padding: 8,
                      overflow: 'hidden',
                      colorScheme: 'light',
                      pointerEvents: 'none',
                    }}
                  >
                    <Suspense fallback={<div style={{height: 40}} />}>
                      <DesignRenderer
                        design={design}
                        scope={scopeFor(`${definition!._id}-swatch`, String(definition!.approvedVersion))}
                        values={[]}
                        components={config.components}
                        breakpoints={config.breakpoints}
                        variantPreview={variant.name ? {id: button.id, name: variant.name} : undefined}
                      />
                    </Suspense>
                  </div>
                  <Text size={1} weight="medium" align="center">
                    {variant.title}
                  </Text>
                </Stack>
              </Card>
            )
          })}
        </Grid>
      </Stack>
    ) : null

  const label = fields.find((member) => member.name === 'label')
  const link = fields.find((member) => member.name === 'link')
  return (
    <Stack gap={4}>
      {label ? <ObjectInputMember member={label} {...render} /> : null}
      {link ? (
        <ObjectInputMember
          member={link}
          {...render}
          renderField={(field) => (
            <Stack gap={3}>
              <Flex align="center" gap={2}>
                <Text size={1} weight="medium">
                  {field.title}
                </Text>
                {field.validation.length > 0 ? (
                  <FormFieldValidationStatus fontSize={1} placement="top" validation={field.validation} />
                ) : null}
              </Flex>
              {field.children}
            </Stack>
          )}
          renderInput={(input) =>
            input.schemaType.name === 'fields.link' ? (
              <LinkInput {...(input as ObjectInputProps)} beforeAdvanced={variantGrid} />
            ) : (
              props.renderInput(input)
            )
          }
        />
      ) : null}
    </Stack>
  )
}
