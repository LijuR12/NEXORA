import { useMemo, useState } from 'react'
import {
  FileText,
  Inbox,
  Mail,
  MailOpen,
  PenSquare,
  Reply,
  Send,
  Star,
  Trash2,
} from 'lucide-react'
import { Card } from '../../components/common/Card'
import { EmptyState } from '../../components/common/EmptyState'
import { Modal } from '../../components/common/Modal'
import { PageHeader } from '../../components/common/PageHeader'
import { SearchBar } from '../../components/common/SearchBar'
import { FormInput } from '../../components/forms/FormInput'
import { useApp } from '../../hooks/useApp'
import { useData } from '../../hooks/useData'
import { useToast } from '../../hooks/useToast'
import { formatDateTime, formatRelativeTime } from '../../utils/formatters'

const FOLDERS = [
  { key: 'inbox', label: 'Inbox', icon: Inbox },
  { key: 'sent', label: 'Sent', icon: Send },
  { key: 'drafts', label: 'Drafts', icon: FileText },
]

export function EmailsPage() {
  const { currentUser } = useApp()
  const { emails, sendEmail, toggleEmailRead, toggleEmailStar, deleteEmail } = useData()
  const toast = useToast()

  const [folder, setFolder] = useState('inbox')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [composeOpen, setComposeOpen] = useState(false)
  const [compose, setCompose] = useState({ to: '', subject: '', body: '' })

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return emails.filter((e) => {
      const matchFolder = e.folder === folder
      const matchSearch =
        !q ||
        e.subject.toLowerCase().includes(q) ||
        e.from.toLowerCase().includes(q) ||
        e.to.toLowerCase().includes(q) ||
        e.body.toLowerCase().includes(q)
      return matchFolder && matchSearch
    })
  }, [emails, folder, search])

  const selectedEmail = filtered.find((e) => e.id === selectedId) || filtered[0] || null

  const openCompose = (prefill = {}) => {
    setCompose({ to: prefill.to || '', subject: prefill.subject || '', body: prefill.body || '' })
    setComposeOpen(true)
  }

  const handleSend = (saveAsDraft = false) => {
    if (!compose.to.trim() || !compose.subject.trim()) {
      toast.error('Recipient and subject are required.')
      return
    }
    sendEmail(
      { ...compose, folder: saveAsDraft ? 'drafts' : 'sent' },
      currentUser
    )
    setComposeOpen(false)
    toast.success(saveAsDraft ? 'Saved to Drafts (demo).' : 'Simulated email added to Sent folder.')
    setFolder(saveAsDraft ? 'drafts' : 'sent')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Communications (Demo UI)"
        title="Email Management"
        subtitle="Mock inbox, sent, and drafts interface. No real emails are transmitted."
        actions={
          <button type="button" onClick={() => openCompose()} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-navy-midnight px-4 text-sm font-semibold text-white hover:bg-navy-deep">
            <PenSquare className="h-4 w-4" /> Compose
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Folders */}
        <Card className="p-3 lg:col-span-2">
          <div className="flex flex-row gap-1 lg:flex-col">
            {FOLDERS.map((f) => {
              const Icon = f.icon
              const count = emails.filter((e) => e.folder === f.key).length
              const active = folder === f.key
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => { setFolder(f.key); setSelectedId(null) }}
                  className={`flex flex-1 items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors lg:w-full ${
                    active ? 'bg-violet-soft text-violet-royal' : 'text-slate-dark hover:bg-soft-white'
                  }`}
                >
                  <span className="flex items-center gap-2"><Icon className="h-4 w-4" />{f.label}</span>
                  <span className="tabular-nums text-[11px] opacity-75">{count}</span>
                </button>
              )
            })}
          </div>
        </Card>

        {/* Email List */}
        <Card className="flex flex-col overflow-hidden lg:col-span-4">
          <div className="border-b border-border-light p-3">
            <SearchBar value={search} onChange={setSearch} placeholder="Search emails..." />
          </div>
          <div className="nexora-scrollbar max-h-[520px] flex-1 divide-y divide-border-light overflow-y-auto">
            {filtered.length > 0 ? filtered.map((e) => (
              <button
                key={e.id}
                type="button"
                onClick={() => setSelectedId(e.id)}
                className={`block w-full px-4 py-3.5 text-left transition-colors hover:bg-soft-white ${
                  selectedEmail?.id === e.id ? 'bg-violet-soft/45' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className={`truncate text-xs ${e.read ? 'font-medium text-slate-dark' : 'font-bold text-navy-midnight'}`}>
                    {folder === 'sent' ? `To: ${e.to}` : e.from.split('<')[0].trim()}
                  </p>
                  <span className="shrink-0 text-[10.5px] text-slate-muted">{formatRelativeTime(e.timestamp)}</span>
                </div>
                <p className={`mt-1 truncate text-[13px] ${e.read ? 'text-slate-dark' : 'font-semibold text-navy-midnight'}`}>
                  {e.subject}
                </p>
                <p className="mt-0.5 truncate text-xs text-slate-muted">{e.body}</p>
              </button>
            )) : <EmptyState icon={Mail} title="No emails here" description="Try another folder or clear search." />}
          </div>
        </Card>

        {/* Reader Pane */}
        <Card className="flex min-h-[420px] flex-col lg:col-span-6">
          {selectedEmail ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-light p-5">
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-navy-midnight">{selectedEmail.subject}</h3>
                  <p className="mt-1 text-xs text-slate-muted">From: {selectedEmail.from}</p>
                  <p className="text-xs text-slate-muted">To: {selectedEmail.to} · {formatDateTime(selectedEmail.timestamp)}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => toggleEmailStar(selectedEmail.id)} aria-label="Star email" className="rounded-lg p-2 hover:bg-soft-white">
                    <Star className={`h-4 w-4 ${selectedEmail.starred ? 'fill-amber-400 text-amber-400' : 'text-slate-muted'}`} />
                  </button>
                  <button type="button" onClick={() => toggleEmailRead(selectedEmail.id)} title={selectedEmail.read ? 'Mark unread' : 'Mark read'} className="rounded-lg p-2 text-slate-muted hover:bg-soft-white">
                    {selectedEmail.read ? <Mail className="h-4 w-4" /> : <MailOpen className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => openCompose({ to: selectedEmail.from, subject: `Re: ${selectedEmail.subject}`, body: `\n\n--- Original Message ---\n${selectedEmail.body}` })}
                    className="inline-flex items-center gap-1 rounded-lg bg-violet-soft px-2.5 py-1.5 text-xs font-semibold text-violet-royal"
                  >
                    <Reply className="h-3.5 w-3.5" /> Reply
                  </button>
                  <button
                    type="button"
                    onClick={() => { deleteEmail(selectedEmail.id); toast.info('Email deleted.') }}
                    className="rounded-lg p-2 text-slate-muted hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="whitespace-pre-line p-6 text-sm leading-relaxed text-slate-dark">
                {selectedEmail.body}
              </div>
            </>
          ) : (
            <EmptyState icon={Mail} title="Select an email" description="Choose a message from the list to read or reply." />
          )}
        </Card>
      </div>

      <Modal
        open={composeOpen}
        onClose={() => setComposeOpen(false)}
        title="Compose Email (Simulated)"
        subtitle="Saves locally inside Sent or Drafts. No external SMTP server is connected."
        footer={
          <>
            <button type="button" onClick={() => handleSend(true)} className="min-h-10 rounded-xl border border-border-light bg-white px-4 text-sm font-medium text-slate-dark hover:bg-soft-white">Save Draft</button>
            <button type="button" onClick={() => handleSend(false)} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-navy-midnight px-4 text-sm font-semibold text-white hover:bg-navy-deep">
              <Send className="h-4 w-4" /> Send (Demo)
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <FormInput label="To" name="to" required value={compose.to} onChange={(e) => setCompose((c) => ({ ...c, to: e.target.value }))} placeholder="recipient@company.ae" />
          <FormInput label="Subject" name="subject" required value={compose.subject} onChange={(e) => setCompose((c) => ({ ...c, subject: e.target.value }))} placeholder="Project update" />
          <FormInput label="Message" name="body" multiline rows={6} value={compose.body} onChange={(e) => setCompose((c) => ({ ...c, body: e.target.value }))} placeholder="Write your message..." />
        </div>
      </Modal>
    </div>
  )
}
