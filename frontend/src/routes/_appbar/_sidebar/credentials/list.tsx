import { createFileRoute, useNavigate, useSearch } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { Plus, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

interface Credential {
  name: string
  category: string
  url?: string
  username: string
  password: string
  notes?: string
}

const initialCredentials: Credential[] = [
  {
    name: 'Production VPS',
    category: 'Infrastructure',
    url: 'https://cloud.example.com',
    username: 'admin',
    password: 'X9$mK2!vLp@4wQz',
    notes: 'Main production server – Ubuntu 22.04',
  },
  {
    name: 'Staging VPS',
    category: 'Infrastructure',
    url: 'https://staging.cloud.example.com',
    username: 'deploy',
    password: 'St@g3_s3rv!c3_2024',
    notes: 'Staging environment – auto-resets nightly',
  },
  {
    name: 'Domain Registrar',
    category: 'Infrastructure',
    url: 'https://domains.example.com',
    username: 'ops@company.com',
    password: 'Dm#Reg!2024$secure',
    notes: 'Manages company.com, company.ca',
  },
  {
    name: 'DNS Provider',
    category: 'Infrastructure',
    url: 'https://dns.example.com',
    username: 'dns-admin',
    password: 'Dn$Pr0v!d3r_Key',
  },
  {
    name: 'AWS Console',
    category: 'Cloud',
    url: 'https://aws.amazon.com/console',
    username: 'cloud-admin@company.com',
    password: 'Aw$_C0ns0l3!2024x',
    notes: 'MFA enabled – see authenticator app on admin phone',
  },
  {
    name: 'Google Workspace',
    category: 'SaaS',
    url: 'https://admin.google.com',
    username: 'admin@company.com',
    password: 'Gw$_Adm!n_2024#x',
    notes: 'Super admin account',
  },
  {
    name: 'Sage Intacct',
    category: 'SaaS',
    url: 'https://www.intacct.com',
    username: 'alice.johnson',
    password: 'S@ge!ntacct_8821',
    notes: 'Accounting – admin role',
  },
  {
    name: 'Payworks',
    category: 'SaaS',
    url: 'https://www.payworks.ca',
    username: 'payroll-admin',
    password: 'Pw0rk$_p@yR0ll!',
    notes: 'Payroll processing',
  },
  {
    name: 'CStoreOffice',
    category: 'SaaS',
    url: 'https://cstoreoffice.com',
    username: 'manager',
    password: 'C$t0r3_0ff!c3#24',
    notes: 'Back-office management',
  },
  {
    name: 'Fuel Supplier Portal',
    category: 'SaaS',
    url: 'https://portal.fuelsupply.example.com',
    username: 'fuel-orders@company.com',
    password: 'Fu3l$upply_2024!',
  },
  {
    name: 'Security Camera System',
    category: 'On-Premise',
    url: 'https://192.168.1.50',
    username: 'admin',
    password: 'C@m3ra$_NVR_2024',
    notes: 'Hikvision NVR – all locations',
  },
  {
    name: 'POS System Admin',
    category: 'On-Premise',
    username: 'pos-admin',
    password: 'P0$_@dmin_M@ster!',
    notes: 'Verifone back-office login',
  },
  {
    name: 'Wi-Fi Controller',
    category: 'On-Premise',
    url: 'https://192.168.1.1',
    username: 'ubnt',
    password: 'Un!f1_C0ntr0l#99',
    notes: 'Ubiquiti UniFi controller',
  },
  {
    name: 'GitHub Organization',
    category: 'Development',
    url: 'https://github.com',
    username: 'org-owner@company.com',
    password: 'G!tHub_0rg_2024$',
    notes: 'Org owner – manages all repos',
  },
  {
    name: 'Vercel',
    category: 'Development',
    url: 'https://vercel.com',
    username: 'dev-lead@company.com',
    password: 'V3rc3l_D3pl0y!24',
    notes: 'Frontend deployments',
  },
  {
    name: 'Database (Production)',
    category: 'Infrastructure',
    url: 'db.internal.company.com:5432',
    username: 'app_user',
    password: 'Pr0d_DB_$ecur3!x9',
    notes: 'PostgreSQL – read/write role',
  },
]

export const Route = createFileRoute('/_appbar/_sidebar/credentials/list')({
  component: RouteComponent,
  validateSearch: (search: Record<string, unknown>) => ({
    selected: (search.selected as string) || '',
  }),
})

function RouteComponent() {
  const { selected } = useSearch({ from: '/_appbar/_sidebar/credentials/list' })
  const navigate = useNavigate({ from: '/credentials/list' })
  const [creds, setCreds] = useState(initialCredentials)
  const [altPressed, setAltPressed] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [formName, setFormName] = useState('')
  const [formCategory, setFormCategory] = useState('')
  const [formUrl, setFormUrl] = useState('')
  const [formUsername, setFormUsername] = useState('')
  const [formPassword, setFormPassword] = useState('')
  const [formNotes, setFormNotes] = useState('')
  const nameInputRef = useRef<HTMLInputElement>(null)

  const categories = [...new Set(creds.map((c) => c.category))]

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Alt') setAltPressed(true)
    }
    function handleKeyUp(e: KeyboardEvent) {
      if (e.key === 'Alt') setAltPressed(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  useEffect(() => {
    if (showForm) {
      // Small delay to let the slide animation start before focusing
      const t = setTimeout(() => nameInputRef.current?.focus(), 150)
      return () => clearTimeout(t)
    }
  }, [showForm])

  function closeForm() {
    setShowForm(false)
    setFormName('')
    setFormCategory('')
    setFormUrl('')
    setFormUsername('')
    setFormPassword('')
    setFormNotes('')
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!formName.trim() || !formCategory.trim() || !formUsername.trim() || !formPassword.trim()) return
    const newCred: Credential = {
      name: formName.trim(),
      category: formCategory.trim(),
      url: formUrl.trim() || undefined,
      username: formUsername.trim(),
      password: formPassword.trim(),
      notes: formNotes.trim() || undefined,
    }
    setCreds((prev) => [...prev, newCred])
    navigate({ search: { selected: newCred.name } })
    closeForm()
  }

  const selectedCredential = creds.find((c) => c.name === selected)

  return (
    <div className="flex h-full">
      <div className="w-64 shrink-0 overflow-auto border-r">
        <div className="flex items-center gap-2 px-4 pt-4 pb-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Credentials</span>
          <Button
            variant={showForm ? 'outline' : 'default'}
            size="icon"
            className="h-6 w-6"
            onClick={() => {
              if (showForm) {
                closeForm()
              } else {
                setShowForm(true)
              }
            }}
          >
            {showForm ? <X className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
          </Button>
        </div>
        {categories.map((category) => (
          <div key={category}>
            <div className="px-4 pt-3 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {category}
            </div>
            {creds
              .filter((c) => c.category === category)
              .map((cred) => (
                <button
                  key={cred.name}
                  onClick={() =>
                    navigate({ search: { selected: cred.name } })
                  }
                  className={cn(
                    'w-full px-4 py-2 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground',
                    selected === cred.name &&
                      'bg-accent/80 text-accent-foreground',
                  )}
                >
                  {cred.name}
                </button>
              ))}
          </div>
        ))}
      </div>

      <div className="flex-1 overflow-auto">
        {selectedCredential ? (
          <div className="px-6 pt-4">
            <h2 className="mb-4 text-lg font-semibold">
              {selectedCredential.name}
            </h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-40">Field</TableHead>
                  <TableHead>Value</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium">Category</TableCell>
                  <TableCell>{selectedCredential.category}</TableCell>
                </TableRow>
                {selectedCredential.url && (
                  <TableRow>
                    <TableCell className="font-medium">URL</TableCell>
                    <TableCell>
                      <a
                        href={selectedCredential.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-500 underline underline-offset-2 hover:text-blue-400"
                      >
                        {selectedCredential.url}
                      </a>
                    </TableCell>
                  </TableRow>
                )}
                <TableRow>
                  <TableCell className="font-medium">Username</TableCell>
                  <TableCell className="font-mono text-sm">
                    {selectedCredential.username}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Password</TableCell>
                  <TableCell className="font-mono text-sm">
                    {altPressed ? (
                      selectedCredential.password
                    ) : (
                      <span className="text-muted-foreground">
                        {'•'.repeat(selectedCredential.password.length)}
                        <span className="ml-3 font-sans text-xs text-muted-foreground/60">
                          Hold Alt to reveal
                        </span>
                      </span>
                    )}
                  </TableCell>
                </TableRow>
                {selectedCredential.notes && (
                  <TableRow>
                    <TableCell className="font-medium">Notes</TableCell>
                    <TableCell className="text-muted-foreground">
                      {selectedCredential.notes}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            Select a credential to view details
          </div>
        )}
      </div>

      {/* Slide-in form panel */}
      <div
        className={cn(
          'shrink-0 overflow-hidden border-l bg-background transition-all duration-300 ease-in-out',
          showForm ? 'w-80' : 'w-0 border-l-0',
        )}
      >
        <form onSubmit={handleSubmit} className="flex h-full w-80 flex-col gap-3 p-4">
          <h3 className="text-sm font-semibold">New Credential</h3>
          <Input
            ref={nameInputRef}
            placeholder="Name"
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
          />
          <Input
            placeholder="Category (e.g. Infrastructure)"
            value={formCategory}
            onChange={(e) => setFormCategory(e.target.value)}
          />
          <Input
            placeholder="URL (optional)"
            value={formUrl}
            onChange={(e) => setFormUrl(e.target.value)}
          />
          <Input
            placeholder="Username"
            value={formUsername}
            onChange={(e) => setFormUsername(e.target.value)}
          />
          <Input
            placeholder="Password"
            type="password"
            value={formPassword}
            onChange={(e) => setFormPassword(e.target.value)}
          />
          <Input
            placeholder="Notes (optional)"
            value={formNotes}
            onChange={(e) => setFormNotes(e.target.value)}
          />
          <Button type="submit" className="mt-1">
            Add
          </Button>
        </form>
      </div>
    </div>
  )
}
