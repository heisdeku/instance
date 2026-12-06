import {useState} from 'react'
import {AngleLeft} from 'reicon-react'
import {StateLink} from 'sanity/router'
import type {BoxNode, Slot} from '#instance/core/types'
import {AssetsPanel} from '#instance/studio/components/builder/assets-panel'
import {Layers} from '#instance/studio/components/builder/layers'
import {ThemePanel} from '#instance/studio/components/builder/theme-panel'
import {Tabs, TabsContent, TabsList, TabsTrigger} from '#instance/studio/components/ui/tabs'

type Tab = 'layers' | 'insert' | 'theme'

export function LeftPanel({
  title,
  root,
  selectedId,
  slots,
}: {
  title: string
  root: BoxNode
  selectedId: string
  slots: Slot[]
}) {
  const [tab, setTab] = useState<Tab>('layers')

  return (
    <aside className="flex min-h-0 flex-col border-r border-line bg-paper">
      <header className="flex h-11 shrink-0 items-center gap-1 border-b border-line px-2">
        <StateLink
          state={{}}
          aria-label="All blocks"
          title="All blocks"
          className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted hover:bg-hover hover:text-ink"
        >
          <AngleLeft size={14} />
        </StateLink>
        <p className="min-w-0 flex-1 truncate text-xs font-medium text-ink">{title}</p>
      </header>

      <Tabs value={tab} onValueChange={(value: Tab) => setTab(value)} className="min-h-0 flex-1 gap-0">
        <div className="flex h-9 shrink-0 items-center px-2">
          <TabsList variant="pill">
            <TabsTrigger value="layers">Layers</TabsTrigger>
            <TabsTrigger value="insert">Insert</TabsTrigger>
            <TabsTrigger value="theme">Theme</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="layers" className="instance-scroll min-h-0 overflow-auto border-t border-line py-2">
          <Layers root={root} selectedId={selectedId} slots={slots} />
        </TabsContent>
        <TabsContent value="insert" className="instance-scroll min-h-0 overflow-auto border-t border-line pt-1">
          <AssetsPanel />
        </TabsContent>
        <TabsContent value="theme" className="instance-scroll min-h-0 overflow-auto border-t border-line pt-1">
          <ThemePanel />
        </TabsContent>
      </Tabs>
    </aside>
  )
}
