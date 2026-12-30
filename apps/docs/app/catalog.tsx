import { isValidElement, useEffect, useState } from 'react'
import {
  Button,
  Input,
  Select,
  Switch,
  Dialog,
  Tabs,
  Badge,
  Field,
  Textarea,
  Checkbox,
} from '@websoft9/ui'
import * as Cloud from '@websoft9/components'
import {
  House,
  Rocket,
  History,
  Palette,
  Type,
  MoveHorizontal,
  Shapes,
  Blend,
  Accessibility,
  MousePointer2,
  TextCursorInput,
  PanelTop,
  PanelsTopLeft,
  Table2,
  ToggleRight,
  Tag,
  Box,
  LayoutDashboard,
  ShoppingBag,
  UserRound,
  MessagesSquare,
  Cloud as CloudIcon,
  BookOpen,
  Blocks,
  Package,
  CodeXml,
  TerminalSquare,
  Server,
  Feather,
  Image,
  Languages,
  CalendarClock,
  LayoutGrid,
  MousePointerClick,
  PenLine,
  Compass,
  CaseSensitive,
  ListChecks,
  SquareCheck,
  AlignLeft,
  Bell,
  ShieldAlert,
  Workflow,
  Activity,
  AppWindow,
  BadgeDollarSign,
  Briefcase,
  Building2,
  CircleHelp,
  Columns2,
  Grid3X3,
  LayoutList,
  ListOrdered,
  PanelBottom,
  Quote,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import type { ReactNode } from 'react'
import registryNames from '../public/items.json'
import { CpuReadings } from './CpuReadings'
import { DemoCards } from './DemoCards'
import { Article, Guide, AppIdentity } from './Guide'
import { MarkdownHeaderCell, MarkdownTable } from './MarkdownTable'
import { AppActions, BackupAction, Feedback, ServerForm } from './ProductExamples'
import entries from '../.content/pages.json'
import type { LucideIcon } from 'lucide-react'

const icons: Record<string, LucideIcon> = {
  Accessibility,
  Activity,
  AlignLeft,
  AppWindow,
  BadgeDollarSign,
  Bell,
  Blend,
  Blocks,
  BookOpen,
  Box,
  Briefcase,
  Building2,
  CalendarClock,
  CaseSensitive,
  CircleHelp,
  CloudIcon,
  CodeXml,
  Columns2,
  Compass,
  Feather,
  Grid3X3,
  History,
  House,
  Image,
  Languages,
  LayoutDashboard,
  LayoutGrid,
  LayoutList,
  ListChecks,
  ListOrdered,
  MessagesSquare,
  MousePointer2,
  MousePointerClick,
  MoveHorizontal,
  Package,
  Palette,
  PanelBottom,
  PanelTop,
  PanelsTopLeft,
  PenLine,
  Quote,
  Rocket,
  Server,
  Shapes,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  SquareCheck,
  Table2,
  Tag,
  TerminalSquare,
  TextCursorInput,
  ToggleRight,
  Type,
  UserRound,
  Workflow,
}
export const pages = entries.map((p) => ({ ...p, icon: icons[p.icon] ?? BookOpen }))
function Chat() {
  const [messages, set] = useState([
    {
      role: 'Assistant',
      text: 'web-01 is running PostgreSQL 17. CPU usage is 32%. Storage usage is unknown. I will not change the server without your confirmation.',
    },
  ])
  return (
    <Cloud.AiChat
      messages={messages}
      onSend={(text) =>
        set([
          ...messages,
          { role: 'You', text },
          {
            role: 'Assistant',
            text: 'Current state: web-01 is running. Evidence: CPU 32%, measured just now. Storage usage is unknown. Proposed action: review logs before retrying the update. Confirm before I change the server.',
          },
        ])
      }
    />
  )
}
const examples: Record<string, [ReactNode | ((zh: boolean) => ReactNode), string]> = {
  field: [
    (zh) => <ServerForm zh={zh} />,
    `<Field label="Server name" required hint="Required" error={error}>
  {(props) => <Input {...props} name="server" />}
</Field>`,
  ],
  textarea: [
    (zh) => (
      <Field
        label={zh ? '备份备注' : 'Backup notes'}
        hint={zh ? '最多 200 个字符。' : 'Up to 200 characters.'}
      >
        {(props) => <Textarea {...props} maxLength={200} />}
      </Field>
    ),
    `<Field label="Backup notes">
  {(props) => <Textarea {...props} maxLength={200} />}
</Field>`,
  ],
  checkbox: [
    (zh) => (
      <Checkbox label={zh ? '在导出文件中包含已停止的应用' : 'Include stopped apps in the export'} />
    ),
    `<Checkbox name="stopped" label="Include stopped apps in the export" />`,
  ],
  alert: [
    (zh) => <Feedback zh={zh} />,
    `<Alert tone="danger" title="Deployment failed">
  Port 443 is in use on web-01. Choose another port.
</Alert>`,
  ],
  'confirm-dialog': [
    (zh) => <BackupAction zh={zh} />,
    `<ConfirmDialog trigger={<Button>Delete</Button>}
  title="Delete the web-01 backup?" description="You will lose the restore point from 2026-05-14."
  cancelLabel="Cancel" confirmLabel="Delete backup" onConfirm={handleDelete} />`,
  ],
  button: [
    <div className="w9-row">
      <Button>Primary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="danger">Delete</Button>
      <Button disabled>Disabled</Button>
    </div>,
    `<Button variant="outline">Save changes</Button>`,
  ],
  input: [
    <div className="w9-row">
      <Input aria-label="Name" placeholder="Server name" />
      <Select aria-label="Region">
        <option>Singapore</option>
        <option>Frankfurt</option>
      </Select>
    </div>,
    `<Input aria-label="Name" placeholder="Server name" />`,
  ],
  switch: [
    <label className="w9-row">
      <Switch defaultChecked /> Automatic backups
    </label>,
    `<Switch aria-label="Automatic backups" defaultChecked />`,
  ],
  badge: [<Badge tone="success">Active</Badge>, `<Badge tone="success">Active</Badge>`],
  dialog: [
    <Dialog title="Server details" trigger={<Button>View server</Button>}>
      web-01 · Singapore
    </Dialog>,
    `<Dialog title="Server details" trigger={<Button>View server</Button>}>web-01</Dialog>`,
  ],
  tabs: [
    <Tabs label="Server" items={{ Overview: 'web-01', Logs: 'Deployment complete' }} />,
    `<Tabs label="Server" items={{Overview:'web-01', Logs:'Deployment complete'}} />`,
  ],
  table: [
    (zh) => <AppActions zh={zh} />,
    `<Table label="Applications" columns={['App','Version','Action']}
  rows={[["Redis","8", <Button aria-label="Delete Redis" onClick={openConfirmation}>Delete</Button>]]} />`,
  ],
  'app-card': [
    <Cloud.AppCard name="PostgreSQL" version="17">
      <p>Relational database</p>
    </Cloud.AppCard>,
    `<AppCard name="PostgreSQL" version="17" />`,
  ],
  'deployment-status': [
    <div className="w9-row">
      {(['Running', 'Stopped', 'Deploying', 'Failed', 'Warning', 'Pending', 'Updating'] as const).map(
        (s) => (
          <Cloud.DeploymentStatus status={s} key={s} />
        ),
      )}
    </div>,
    `<DeploymentStatus status="Running" />`,
  ],
  'resource-usage': [
    (zh) => <CpuReadings unknown={zh ? '未知' : 'Unknown'} />,
    `function Cpu({ cpu, label, unknown }) {
  return cpu == null
    ? <span>{label} · {unknown}</span>
    : <ResourceUsage label={label} value={cpu} />
}`,
  ],
  operations: [
    <Tabs
      label="Operations"
      items={{
        Network: (
          <>
            <Cloud.DomainBinding />
            <Cloud.PortMapping />
          </>
        ),
        Cloud: (
          <>
            <Cloud.CloudProvider name="AWS" region="Singapore" />
            <Cloud.RegionSelector regions={['ap-southeast-1', 'eu-west-1']} />
          </>
        ),
        Config: <Cloud.EnvironmentVariable />,
        Logs: <Cloud.LogViewer lines={['[web-01] Ready']} />,
      }}
    />,
    `<RegionSelector regions={['ap-southeast-1','eu-west-1']} />`,
  ],
  dashboard: [
    (zh) => <AppIdentity zh={zh} view="dashboard" />,
    `<AppCard name="PostgreSQL" version="17">
  <code>web-01</code>
  <DeploymentStatus status="Running" />
  <ResourceUsage label="CPU" value={32} />
</AppCard>`,
  ],
  'customer-portal': [
    <Cloud.CustomerPortal
      plan="Pro"
      price="$29 / month"
      invoices={[{ date: '2026-01', total: '$29', href: 'data:text/plain,Demo%20invoice%20%2429' }]}
    />,
    `<CustomerPortal plan="Pro" price="$29 / month" invoices={[]} />`,
  ],
  'ai-chat': [<Chat />, `<AiChat messages={messages} onSend={sendMessage} />`],
  marketplace: [
    (zh) => <AppIdentity zh={zh} view="marketplace" />,
    `<AppCard name="PostgreSQL" version="17">
  <DeploymentStatus status="Running" />
</AppCard>`,
  ],
  documentation: [
    <article data-w9="documentation">
      <h2>Install the CLI</h2>
      <p>Use a supported Node.js release. Run the command below to check your version.</p>
      <pre>node --version</pre>
    </article>,
    `<article data-w9="documentation">…</article>`,
  ],
}
export function Code({ children }: { children: string }) {
  const [label, set] = useState('Copy')
  return (
    <div className="code">
      <pre>{children}</pre>
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(children)
            set('Copied')
          } catch {
            set('Select text manually')
          }
          setTimeout(() => set('Copy'), 1800)
        }}
      >
        {label}
      </button>
    </div>
  )
}
function RegistryCommand() {
  const [origin, setOrigin] = useState('https://design.websoft9.com')
  useEffect(() => setOrigin(location.origin), [])
  return <Code>{`npx shadcn@latest add ${origin}/r/app-card.json`}</Code>
}
export function Content({ id }: { id: string }) {
  if (id === '/brand/') return <Guide page={id} zh={false} />
  if (!Object.hasOwn(examples, id) && entries.some((page) => page.key === id && page.ruleIds.length))
    return <Guide page={id} zh={false} />
  const packageName = [
    'button',
    'input',
    'dialog',
    'tabs',
    'switch',
    'badge',
    'table',
    'field',
    'textarea',
    'checkbox',
    'alert',
    'confirm-dialog',
  ].includes(id)
    ? 'ui'
    : 'components'
  const components = {
    table: MarkdownTable,
    th: MarkdownHeaderCell,
    pre: ({ children }: { children?: ReactNode }) =>
      isValidElement<{ children: string }>(children) ? (
        <Code>{children.props.children.trimEnd()}</Code>
      ) : (
        <pre>{children}</pre>
      ),
    LivePreview: () => {
      const [preview] = examples[id]
      return (
        <>
          {' '}
          {(id === 'dashboard' || id === 'marketplace') && (
            <Button asChild variant="outline">
              <a href={id === 'dashboard' ? '/applications/' : '/landing/'}>
                Open full reference page ↗
              </a>
            </Button>
          )}
          <h2 id="live-preview">Live preview</h2>
          <div
            className="demo"
            data-w9={
              id === 'marketplace' ? 'marketing' : id === 'documentation' ? 'documentation' : 'product'
            }
          >
            {typeof preview === 'function' ? preview(false) : preview}
          </div>
        </>
      )
    },
    Usage: () => {
      const [, code] = examples[id]
      const names = [...new Set([...code.matchAll(/<([A-Z]\w+)/g)].map((m) => m[1]))]
      return (
        <>
          {' '}
          <h2 id={id === 'dashboard' ? 'compact-server-card' : 'usage'}>
            {id === 'dashboard' ? 'Compact server card' : 'Usage'}
          </h2>
          <Code>
            {(names.length ? `import { ${names.join(', ')} } from '@websoft9/${packageName}'\n\n` : '') +
              code}
          </Code>
          <p>
            <a href="/product/installation/">Install packages</a> ·{' '}
            <a href="/resources/registry/">Registry</a>
          </p>
        </>
      )
    },
    DemoCards,
    RegistryCommand,
    RegistryItems: () => (
      <>
        <div className="listing">
          {registryNames.map((name) => (
            <a key={name} href={`/r/${name}.json`}>
              {name}
            </a>
          ))}
        </div>
      </>
    ),
    Skills: () => (
      <>
        {['design', 'marketing', 'dashboard', 'accessibility'].map((s) => (
          <p key={s}>
            <a href={`/websoft9-${s}.md`} download="SKILL.md">
              websoft9-{s} ↓
            </a>
          </p>
        ))}
      </>
    ),
  }
  return <Article page={id} zh={false} components={components} />
}
