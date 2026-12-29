import { useState } from 'react'
import { Bot, Plus, Send, Sparkles, Trash2, User } from 'lucide-react'
import { Card } from '../../components/common/Card'
import { PageHeader } from '../../components/common/PageHeader'
import { StatusBadge } from '../../components/common/StatusBadge'
import { useData } from '../../hooks/useData'
import { useToast } from '../../hooks/useToast'
import { generateSimulatedAiResponse, SUGGESTED_QUESTIONS } from '../../utils/aiResponder'
import { formatRelativeTime, generateId } from '../../utils/formatters'

function renderBoldText(text) {
  const parts = String(text).split(/(\*\*.*?\*\*)/g)
  return parts.map((part, idx) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={idx} className="font-semibold text-navy-midnight">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <span key={idx}>{part}</span>
    )
  )
}

export function AiAssistantPage() {
  const data = useData()
  const { conversations, setConversations } = data
  const toast = useToast()

  const [activeId, setActiveId] = useState(conversations[0]?.id || null)
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)

  const activeConv =
    conversations.find((c) => c.id === activeId) || conversations[0] || null

  const createNewConversation = () => {
    const newConv = {
      id: generateId('CONV'),
      title: 'New Conversation',
      createdAt: new Date().toISOString(),
      messages: [
        {
          id: generateId('MSG'),
          role: 'assistant',
          timestamp: new Date().toISOString(),
          content:
            'Started a fresh session (Simulated Demo Mode). Ask me anything about your projects, employees, tasks, or invoices.',
          cards: [],
        },
      ],
    }
    setConversations((prev) => [newConv, ...prev])
    setActiveId(newConv.id)
  }

  const clearCurrentConversation = () => {
    if (!activeConv) return
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConv.id
          ? {
              ...c,
              messages: [
                {
                  id: generateId('MSG'),
                  role: 'assistant',
                  timestamp: new Date().toISOString(),
                  content: 'Conversation cleared. Ready for your next question!',
                  cards: [],
                },
              ],
            }
          : c
      )
    )
    toast.info('Conversation cleared.')
  }

  const sendMessage = (textOverride) => {
    const text = (textOverride ?? input).trim()
    if (!text || typing) return
    if (!activeConv) {
      createNewConversation()
      return
    }

    const userMsg = {
      id: generateId('MSG'),
      role: 'user',
      timestamp: new Date().toISOString(),
      content: text,
      cards: [],
    }

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConv.id
          ? {
              ...c,
              title: c.title === 'New Conversation' ? text.slice(0, 34) : c.title,
              messages: [...c.messages, userMsg],
            }
          : c
      )
    )
    setInput('')
    setTyping(true)

    window.setTimeout(() => {
      const reply = generateSimulatedAiResponse(text, data)
      const assistantMsg = {
        id: generateId('MSG'),
        role: 'assistant',
        timestamp: new Date().toISOString(),
        content: reply.content,
        cards: reply.cards,
      }
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConv.id
            ? { ...c, messages: [...c.messages, assistantMsg] }
            : c
        )
      )
      setTyping(false)
    }, 650)
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Intelligence (Simulated)"
        title="AI Business Assistant"
        subtitle="Frontend simulation reading live workspace records. No external Gemini API key is used."
        actions={
          <>
            <button type="button" onClick={clearCurrentConversation} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-light bg-white px-3.5 text-xs font-semibold text-slate-dark hover:bg-soft-white">
              <Trash2 className="h-3.5 w-3.5" /> Clear Chat
            </button>
            <button type="button" onClick={createNewConversation} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-navy-midnight px-3.5 text-xs font-semibold text-white hover:bg-navy-deep">
              <Plus className="h-4 w-4" /> New Chat
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Conversation History Sidebar */}
        <Card className="p-3 lg:col-span-3">
          <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-muted">
            History
          </p>
          <div className="space-y-1">
            {conversations.map((conv) => (
              <button
                key={conv.id}
                type="button"
                onClick={() => setActiveId(conv.id)}
                className={`w-full rounded-xl px-3 py-2.5 text-left transition-colors ${
                  activeConv?.id === conv.id
                    ? 'bg-violet-soft text-violet-royal'
                    : 'text-slate-dark hover:bg-soft-white'
                }`}
              >
                <p className="truncate text-xs font-semibold">{conv.title}</p>
                <p className="mt-0.5 text-[10.5px] text-slate-muted">
                  {formatRelativeTime(conv.createdAt)} · {conv.messages.length} msgs
                </p>
              </button>
            ))}
          </div>
        </Card>

        {/* Main Chat Panel */}
        <Card className="flex min-h-[540px] flex-col lg:col-span-9">
          <div className="flex items-center justify-between border-b border-border-light px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-soft text-violet-royal">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-navy-midnight">{activeConv?.title || 'Assistant'}</p>
                <p className="text-[11px] text-slate-muted">Simulated responses from local workspace data</p>
              </div>
            </div>
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[10.5px] font-semibold text-amber-700">
              Demo Mode
            </span>
          </div>

          <div className="nexora-scrollbar flex-1 space-y-4 overflow-y-auto p-5">
            {activeConv?.messages.map((msg) => {
              const isUser = msg.role === 'user'
              return (
                <div key={msg.id} className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
                  {!isUser ? (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy-midnight text-teal-accent">
                      <Bot className="h-4 w-4" />
                    </div>
                  ) : null}

                  <div className={`max-w-[85%] space-y-2.5 ${isUser ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`rounded-2xl px-4 py-3 text-[13.5px] leading-relaxed ${
                        isUser
                          ? 'bg-navy-midnight text-white'
                          : 'border border-border-light bg-soft-white text-slate-dark'
                      }`}
                    >
                      {isUser ? msg.content : renderBoldText(msg.content)}
                    </div>

                    {msg.cards?.length > 0 ? (
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {msg.cards.map((card, i) => (
                          <div key={i} className="rounded-xl border border-border-light bg-white p-3 shadow-[var(--shadow-card)]">
                            <div className="flex items-start justify-between gap-2">
                              <p className="truncate text-xs font-bold text-navy-midnight">{card.title}</p>
                              <StatusBadge label={card.badge} />
                            </div>
                            <p className="mt-1 truncate text-[11px] text-slate-muted">{card.subtitle}</p>
                            <p className="tabular-nums mt-1.5 text-sm font-bold text-violet-royal">{card.value}</p>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  {isUser ? (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-soft text-violet-royal">
                      <User className="h-4 w-4" />
                    </div>
                  ) : null}
                </div>
              )
            })}

            {typing ? (
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-midnight text-teal-accent">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="rounded-2xl border border-border-light bg-soft-white px-4 py-3 text-xs text-slate-muted">
                  Analyzing workspace records…
                </div>
              </div>
            ) : null}
          </div>

          {/* Suggested Prompts + Input */}
          <div className="space-y-3 border-t border-border-light bg-soft-white/50 p-4">
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="rounded-full border border-border-light bg-white px-3 py-1 text-[11.5px] font-medium text-slate-dark transition-colors hover:border-violet-royal hover:bg-violet-soft hover:text-violet-royal"
                >
                  {q}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                sendMessage()
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about delayed projects, revenue, overdue invoices..."
                className="h-11 flex-1 rounded-xl border border-border-light bg-white px-4 text-sm text-slate-dark placeholder:text-slate-muted focus:border-violet-royal focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim() || typing}
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-royal px-4 text-sm font-semibold text-white transition-colors hover:bg-violet-hover disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          </div>
        </Card>
      </div>
    </div>
  )
}
