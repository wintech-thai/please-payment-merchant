'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useOrgChange } from '@/hooks/useOrgChange'
import { useLang } from '@/context/LanguageContext'
import { paymentRequestApi } from '@/lib/api/payment-request.api'
import { userApi } from '@/lib/api/user.api'
import type { PayInRequestItem } from '@/lib/api/types'
import { toast } from 'sonner'
import { Loader2, ChevronLeft, ChevronRight, Search, ExternalLink, RefreshCw, Paperclip, X, TriangleAlert, Download, Plus, ChevronDown, MoreVertical, QrCode, Link2, Copy, Check } from 'lucide-react'
import clsx from 'clsx'
import { AdvancedTimeRangeSelector, type TimeRangeValue } from '@/components/AdvancedTimeRangeSelector'
import AuditNoticeDrawer from '@/components/AuditNoticeDrawer'
import ExportCsvModal from '@/components/ExportCsvModal'
import QrPaymentModal from '@/components/QrPaymentModal'
import QrPaymentP2PModal from '@/components/QrPaymentP2PModal'
import QRCode from 'react-qr-code'
import CustodyTypeBadge from '@/components/CustodyTypeBadge'
import type { CsvCell } from '@/lib/csv-export'
import { useFormatDate } from '@/hooks/useFormatDate'

function getTimeFilter(tr: TimeRangeValue) {
  if (tr.type === 'absolute' && tr.start && tr.end) {
    return { fromDate: new Date(tr.start * 1000).toISOString(), toDate: new Date(tr.end * 1000).toISOString() }
  }
  const num = parseInt(tr.value)
  const unit = tr.value.replace(/\d/g, '')
  const now = Date.now()
  const startMs = unit === 'm' ? now - num * 60_000 : unit === 'h' ? now - num * 3_600_000 : now - num * 86_400_000
  return { fromDate: new Date(startMs).toISOString(), toDate: new Date(now).toISOString() }
}

const PAGE_SIZE_OPTIONS = [25, 50, 100]
const DEFAULT_PAGE_SIZE = 25
const HIGHLIGHTED_KEY = 'payInRequests_highlightedId'
const FILTER_KEY = 'merchantPayInRequests_filter'

function formatAge(createdDate?: string | null): string {
  if (!createdDate) return ''
  const diffMs = Date.now() - new Date(createdDate).getTime()
  if (diffMs < 0) return ''
  const totalMin = Math.floor(diffMs / 60_000)
  const hours = Math.floor(totalMin / 60)
  const mins = totalMin % 60
  if (hours === 0) return `${mins}min`
  return `${hours}h ${mins}min`
}

function StatusBadge({ status, createdDate, payinIsPeerToPeer }: { status?: string | null; createdDate?: string | null; payinIsPeerToPeer?: boolean | null }) {
  const s = (status || '').toLowerCase()
  if (s === 'paid' || s === 'approved') return (
    <div className="inline-flex items-center gap-1">
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />{status}
      </span>
      {payinIsPeerToPeer && <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold ring-1 bg-emerald-50 text-emerald-700 ring-emerald-200">P2P</span>}
    </div>
  )
  if (s === 'rejected' || s === 'error') return (
    <div className="inline-flex items-center gap-1">
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 ring-1 ring-red-200">
        <span className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0" />{status}
      </span>
      {payinIsPeerToPeer && <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold ring-1 bg-red-50 text-red-700 ring-red-200">P2P</span>}
    </div>
  )
  const age = formatAge(createdDate)
  return (
    <div className="flex flex-col gap-0.5 items-start">
      <div className="inline-flex items-center gap-1">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 ring-1 ring-amber-200">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" />{status ?? 'Pending'}
        </span>
        {payinIsPeerToPeer && <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold ring-1 bg-amber-50 text-amber-700 ring-amber-200">P2P</span>}
      </div>
      {age && <span className="text-[10px] text-gray-400 ml-1">{age}</span>}
    </div>
  )
}

function BankAccountCell({ item }: { item: PayInRequestItem }) {
  const isPromptPay = item.payinAccountType?.toLowerCase() === 'promptpay'
  return (
    <div>
      {item.payinBankCode || item.payinBankAccountNo ? (
        <p className="text-sm font-semibold text-gray-800">{[item.payinBankCode, item.payinBankAccountNo].filter(Boolean).join(' · ')}</p>
      ) : (
        <p className="text-sm text-gray-400">—</p>
      )}
      {item.payinBankAccountName && <p className="text-xs text-gray-500 mt-0.5">{item.payinBankAccountName}</p>}
      <div className="flex gap-1 mt-1 flex-wrap">
        {item.payinAccountType && (
          <span className="px-1.5 py-0.5 bg-blue-50 text-blue-700 text-[10px] font-bold rounded-full ring-1 ring-blue-200">{item.payinAccountType}</span>
        )}
        {isPromptPay && item.payinPromptPayId && (
          <span className="text-[10px] text-gray-500">{item.payinPromptPayId}</span>
        )}
        {item.payinIsPeerToPeer && (
          <span className="px-1.5 py-0.5 bg-violet-50 text-violet-700 text-[10px] font-bold rounded-full ring-1 ring-violet-200">P2P</span>
        )}
      </div>
    </div>
  )
}

// ── Slip Upload Link Modal ─────────────────────────────────────────────────

function SlipUploadLinkModal({ item, onClose }: { item: PayInRequestItem; onClose: () => void }) {
  const { t } = useLang()
  const m = t.payInRequest
  const [url, setUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    paymentRequestApi.generatePayInSlipUploadToken(item.id)
      .then(res => {
        const d = res.data as any
        const relUrl = d?.slipUploadUrl ?? d?.SlipUploadUrl
        if (!relUrl) throw new Error('no url')
        setUrl(`${window.location.origin}${relUrl}`)
      })
      .catch(() => setErrorMsg(m.slipLinkError))
      .finally(() => setLoading(false))
  }, [item])

  const handleCopy = () => {
    if (!url) return
    navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Link2 className="w-4 h-4 text-primary-600" />
            <h3 className="text-base font-bold text-gray-900">{m.slipLinkTitle}</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-6 py-5">
          {loading ? (
            <div className="flex items-center justify-center py-6 gap-2 text-gray-400">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-sm">{m.slipLinkLoading}</span>
            </div>
          ) : errorMsg ? (
            <p className="text-sm text-red-500 text-center py-4">{errorMsg}</p>
          ) : url ? (
            <div className="space-y-4">
              <p className="text-xs text-gray-500">{m.slipLinkDesc}</p>
              <div className="flex justify-center p-3 bg-white border border-gray-200 rounded-xl">
                <QRCode value={url} size={160} />
              </div>
              <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
                <span className="flex-1 text-xs text-gray-700 font-mono break-all">{url}</span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex-shrink-0 flex items-center gap-1 px-2 py-1 text-xs font-medium text-gray-500 hover:text-gray-800 hover:bg-gray-200 rounded transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs text-primary-600 hover:text-primary-800 hover:underline">
                <ExternalLink className="w-3.5 h-3.5" />
                {m.slipLinkOpen}
              </a>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

// ── Status Link Modal ───────────────────────────────────────────────────────

function StatusLinkModal({ item, onClose }: { item: PayInRequestItem; onClose: () => void }) {
  const { t } = useLang()
  const m = t.payInRequest
  const [url, setUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    paymentRequestApi.generatePayInStatusToken(item.id)
      .then(res => {
        const d = res.data as any
        const relUrl = d?.paymentStatusUrl ?? d?.PaymentStatusUrl
        if (!relUrl) throw new Error('no url')
        setUrl(`${window.location.origin}${relUrl}`)
      })
      .catch(() => setErrorMsg(m.statusLinkError))
      .finally(() => setLoading(false))
  }, [item])

  const handleCopy = () => {
    if (!url) return
    navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Link2 className="w-4 h-4 text-purple-600" />
            <h3 className="text-base font-bold text-gray-900">{m.statusLinkTitle}</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-6 py-5">
          {loading ? (
            <div className="flex items-center justify-center py-6 gap-2 text-gray-400">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-sm">{m.statusLinkLoading}</span>
            </div>
          ) : errorMsg ? (
            <p className="text-sm text-red-500 text-center py-4">{errorMsg}</p>
          ) : url ? (
            <div className="space-y-4">
              <p className="text-xs text-gray-500">{m.statusLinkDesc}</p>
              <div className="flex justify-center p-3 bg-white border border-gray-200 rounded-xl">
                <QRCode value={url} size={160} />
              </div>
              <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
                <span className="flex-1 text-xs text-gray-700 font-mono break-all">{url}</span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex-shrink-0 flex items-center gap-1 px-2 py-1 text-xs font-medium text-gray-500 hover:text-gray-800 hover:bg-gray-200 rounded transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs text-primary-600 hover:text-primary-800 hover:underline">
                <ExternalLink className="w-3.5 h-3.5" />
                {m.statusLinkOpen}
              </a>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

// ── Approve Modal ────────────────────────────────────────────────────────────

function ApproveConfirmModal({ item, onSuccess, onClose, mode = 'approve' }: { item: PayInRequestItem; onSuccess: () => void; onClose: () => void; mode?: 'approve' | 'reapprove' }) {
  const { t } = useLang()
  const m = t.payInRequest
  const [reason, setReason] = useState('')
  const [loading, setLoading] = useState(false)

  const handleConfirm = async () => {
    setLoading(true)
    try {
      if (mode === 'reapprove') {
        await paymentRequestApi.approveRejectedPayInRequestById(item.id, { StatusReason: reason.trim() || undefined })
      } else {
        await paymentRequestApi.createPaymentTxByPayInRequestId(item.id, { StatusReason: reason.trim() || undefined })
      }
      toast.success(mode === 'reapprove' ? m.requestToastReapproveSuccess : m.requestToastApproveSuccess)
      onSuccess()
      onClose()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : (mode === 'reapprove' ? m.requestToastReapproveFailed : m.requestToastApproveFailed))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl">
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100">
          <h3 className="text-base font-bold text-gray-900">{mode === 'reapprove' ? m.requestReapproveTitle : m.requestApproveTitle}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm">
            {(item.merchantCode || item.merchantName) && (
              <div className="flex justify-between gap-2">
                <span className="text-gray-500 font-medium">{m.fieldMerchant}</span>
                <span className="font-semibold text-gray-800 text-right">{item.merchantCode ?? item.merchantName}</span>
              </div>
            )}
            {(item.payinBankCode || item.payinBankAccountNo) && (
              <div className="flex justify-between gap-2">
                <span className="text-gray-500 font-medium">{m.fieldAccountNo}</span>
                <span className="font-semibold text-gray-800 text-right">{[item.payinBankCode, item.payinBankAccountNo].filter(Boolean).join(' · ')}</span>
              </div>
            )}
            <div className="flex justify-between gap-2">
              <span className="text-gray-500 font-medium">{m.fieldAmount}</span>
              <span className="font-bold text-gray-900 tabular-nums">
                {item.generatedAmount != null ? Number(item.generatedAmount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—'} {item.currency ?? ''}
              </span>
            </div>
            {item.refId1 && (
              <div className="flex justify-between gap-2">
                <span className="text-gray-500 font-medium">{m.fieldRefId}</span>
                <span className="text-gray-700 text-right truncate max-w-[180px]">{item.refId1}</span>
              </div>
            )}
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">{m.requestApproveReasonLabel}</label>
            <textarea
              value={reason}
              onChange={e => setReason(e.target.value)}
              placeholder={m.requestApproveReasonPlaceholder}
              rows={2}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-primary-500 resize-none"
            />
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
              {m.requestBtnCancel}
            </button>
            <button type="button" onClick={handleConfirm} disabled={loading} className="flex-1 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors disabled:opacity-60">
              {loading ? '...' : m.requestBtnApprove}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Reject Modal ──────────────────────────────────────────────────────────────

function RejectModal({ item, onSuccess, onClose }: { item: PayInRequestItem; onSuccess: () => void; onClose: () => void }) {
  const { t } = useLang()
  const m = t.payInRequest
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!reason.trim()) { setReasonError(m.requestRejectReasonRequired); return }
    setLoading(true)
    try {
      await paymentRequestApi.rejectPendingPayInRequestById(item.id, reason.trim())
      toast.success(m.requestToastRejectSuccess)
      onSuccess()
      onClose()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : m.requestToastRejectFailed)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl">
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100">
          <h3 className="text-base font-bold text-gray-900">{m.requestRejectTitle}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
              {m.requestRejectReasonLabel} <span className="text-red-500">*</span>
            </label>
            <textarea
              value={reason}
              onChange={e => { setReason(e.target.value); setReasonError('') }}
              placeholder={m.requestRejectReasonPlaceholder}
              rows={3}
              className={clsx(
                'w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 resize-none',
                reasonError ? 'border-red-400 focus:ring-red-400' : 'border-gray-200 focus:ring-red-500'
              )}
            />
            {reasonError && <p className="text-red-500 text-xs mt-1">{reasonError}</p>}
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
              {m.requestBtnCancel}
            </button>
            <button type="submit" disabled={loading} className="flex-1 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors disabled:opacity-60">
              {loading ? '...' : m.requestBtnReject}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Action Menu ───────────────────────────────────────────────────────────────

function ActionMenu({ item, canManage, onApprove, onReject, onApproveRejected, onSlipLink, onStatusLink }: {
  item: PayInRequestItem
  canManage: boolean
  onApprove: () => void
  onReject: () => void
  onApproveRejected: () => void
  onSlipLink: () => void
  onStatusLink: () => void
}) {
  const { t } = useLang()
  const m = t.payInRequest
  const [open, setOpen] = useState(false)
  const [dropUp, setDropUp] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const btnRef = useRef<HTMLButtonElement>(null)
  const isPending = item.status?.toLowerCase() === 'pending'
  // Re-approve a Rejected request (canManage already guarantees MerchantOwn)
  const isRejected = item.status?.toLowerCase() === 'rejected'

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const handleToggle = () => {
    if (!open && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect()
      setDropUp(window.innerHeight - rect.bottom < 150)
    }
    setOpen(o => !o)
  }

  return (
    <div ref={ref} className="relative" onClick={e => e.stopPropagation()}>
      <button ref={btnRef} type="button" onClick={handleToggle} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors">
        <MoreVertical className="w-4 h-4" />
      </button>
      {open && (
        <div className={clsx('absolute right-0 z-20 w-40 bg-white border border-gray-200 rounded-xl shadow-lg py-1 overflow-hidden', dropUp ? 'bottom-8' : 'top-8')}>
          {canManage && (
            <>
              <button type="button" disabled={!isPending} onClick={() => { setOpen(false); onApprove() }}
                className="w-full px-3 py-2 text-left text-sm font-medium text-emerald-700 hover:bg-emerald-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                {m.menuApprove}
              </button>
              <button type="button" disabled={!isPending} onClick={() => { setOpen(false); onReject() }}
                className="w-full px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                {m.menuReject}
              </button>
              <button type="button" disabled={!isRejected} onClick={() => { setOpen(false); onApproveRejected() }}
                className="w-full px-3 py-2 text-left text-sm font-medium text-emerald-700 hover:bg-emerald-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                {m.menuApproveRejected}
              </button>
            </>
          )}
          <button type="button" onClick={() => { setOpen(false); onSlipLink() }} className="w-full px-3 py-2 text-left text-sm font-medium text-blue-600 hover:bg-blue-50 transition-colors">
            {m.menuSlipLink}
          </button>
          <button type="button" onClick={() => { setOpen(false); onStatusLink() }} className="w-full px-3 py-2 text-left text-sm font-medium text-purple-600 hover:bg-purple-50 transition-colors">
            {m.menuStatusLink}
          </button>
        </div>
      )}
    </div>
  )
}

export default function PayInRequestsPage() {
  const { t } = useLang()
  const tr = t.payInRequest
  const { fmtDateTime } = useFormatDate()
  const router = useRouter()

  const [items, setItems] = useState<PayInRequestItem[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [inputSearch, setInputSearch] = useState<string>(() =>
    typeof window !== 'undefined' ? (JSON.parse(sessionStorage.getItem(FILTER_KEY) ?? 'null')?.search ?? '') : ''
  )
  const [search, setSearch] = useState<string>(() =>
    typeof window !== 'undefined' ? (JSON.parse(sessionStorage.getItem(FILTER_KEY) ?? 'null')?.search ?? '') : ''
  )
  const [status, setStatus] = useState<string>(() =>
    typeof window !== 'undefined' ? (JSON.parse(sessionStorage.getItem(FILTER_KEY) ?? 'null')?.status ?? '') : ''
  )
  const [p2p, setP2p] = useState<string>(() =>
    typeof window !== 'undefined' ? (JSON.parse(sessionStorage.getItem(FILTER_KEY) ?? 'null')?.p2p ?? '') : ''
  )
  const [timeRange, setTimeRange] = useState<TimeRangeValue>(() =>
    typeof window !== 'undefined' ? (JSON.parse(sessionStorage.getItem(FILTER_KEY) ?? 'null')?.timeRange ?? { type: 'relative', value: '30d' }) : { type: 'relative', value: '30d' }
  )
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [highlightedId, setHighlightedId] = useState<string>(() =>
    typeof window !== 'undefined' ? sessionStorage.getItem(HIGHLIGHTED_KEY) ?? '' : ''
  )
  const [slipViewerTarget, setSlipViewerTarget] = useState<PayInRequestItem | null>(null)
  const [slipViewerSlips, setSlipViewerSlips] = useState<{ imageBase64: string; uploadedAt: string; first4?: string | null; last4?: string | null; note?: string | null }[]>([])
  const [slipViewerIdx, setSlipViewerIdx] = useState(0)
  const [slipViewerLoading, setSlipViewerLoading] = useState(false)
  const [noticeTarget, setNoticeTarget] = useState<string | null>(null)
  const [exportOpen, setExportOpen] = useState(false)

  const [isMerchantOwn, setIsMerchantOwn] = useState(false)
  const [myMerchantId, setMyMerchantId] = useState<string | null>(null)
  const [createMenuOpen, setCreateMenuOpen] = useState(false)
  const createMenuRef = useRef<HTMLDivElement>(null)
  const [qrOpen, setQrOpen] = useState<{ isP2P: boolean } | null>(null)
  const [approveTarget, setApproveTarget] = useState<PayInRequestItem | null>(null)
  const [reapproveTarget, setReapproveTarget] = useState<PayInRequestItem | null>(null)
  const [rejectTarget, setRejectTarget] = useState<PayInRequestItem | null>(null)
  const [slipLinkTarget, setSlipLinkTarget] = useState<PayInRequestItem | null>(null)
  const [statusLinkTarget, setStatusLinkTarget] = useState<PayInRequestItem | null>(null)

  useEffect(() => {
    const loadMerchantInfo = () => {
      userApi.getMyMerchantInfo()
        .then(res => {
          const d = res.data as any
          const detail = d?.merchant ?? d?.merchantInfo ?? d?.data ?? d
          setIsMerchantOwn(detail?.payInBankCustodyType === 'MerchantOwn')
          setMyMerchantId(detail?.id ?? detail?.Id ?? null)
        })
        .catch(() => {})
    }
    loadMerchantInfo()
    window.addEventListener('orgchange', loadMerchantInfo)
    return () => window.removeEventListener('orgchange', loadMerchantInfo)
  }, [])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (createMenuRef.current && !createMenuRef.current.contains(e.target as Node)) setCreateMenuOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const load = useCallback(async () => {
    if (typeof window !== 'undefined') sessionStorage.setItem(FILTER_KEY, JSON.stringify({ search, status, p2p, timeRange }))
    setLoading(true)
    try {
      const payload = {
        fullTextSearch: search || undefined,
        status: status || undefined,
        isPeerToPeer: p2p ? p2p === 'true' : undefined,
        direction: 'PayIn',
        ...getTimeFilter(timeRange),
        offset: (page - 1) * pageSize,
        limit: pageSize,
      }
      const [listRes, countRes] = await Promise.allSettled([
        paymentRequestApi.getPayInRequests(payload),
        paymentRequestApi.getPayInRequestCount(payload),
      ])
      if (listRes.status === 'rejected') throw listRes.reason
      const d = listRes.value.data as any
      setItems(Array.isArray(d) ? d : (d?.paymentRequests ?? d?.items ?? []))
      if (countRes.status === 'fulfilled') {
        const d = countRes.value.data as any
        setTotal(typeof d === 'number' ? d : (d?.count ?? 0))
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : tr.noData)
    } finally {
      setLoading(false)
    }
  }, [search, status, p2p, timeRange, page, pageSize])

  useEffect(() => { load() }, [load])
  useOrgChange(load)

  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const rangeStart = total === 0 ? 0 : (page - 1) * pageSize + 1
  const rangeEnd = Math.min(page * pageSize, total)

  const handleSearch = () => {
    setSearch(inputSearch)
    setPage(1)
  }

  const handleRowHighlight = (id: string) => {
    setHighlightedId(id)
    sessionStorage.setItem(HIGHLIGHTED_KEY, id)
  }

  const handleTimeRangeChange = (tr: TimeRangeValue) => {
    setTimeRange(tr)
    setPage(1)
  }

  const handleOpenSlipViewer = (item: PayInRequestItem) => {
    setSlipViewerTarget(item)
    setSlipViewerIdx(0)
    setSlipViewerSlips([])
    setSlipViewerLoading(true)
    paymentRequestApi.getPayInSlipUploads(item.id)
      .then(r => {
        const d = r.data as any
        const list: any[] = Array.isArray(d) ? d : (d?.slips ?? d?.Slips ?? [])
        setSlipViewerSlips(list.map(s => ({
          imageBase64: s.imageBase64 ?? s.ImageBase64 ?? '',
          uploadedAt: s.uploadedAt ?? s.UploadedAt ?? '',
          first4: s.first4 ?? s.First4 ?? null,
          last4: s.last4 ?? s.Last4 ?? null,
          note: s.note ?? s.Note ?? null,
        })).sort((a, b) => new Date(b.uploadedAt || 0).getTime() - new Date(a.uploadedAt || 0).getTime()))
      })
      .catch(() => {})
      .finally(() => setSlipViewerLoading(false))
  }

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Header */}
      <div className="flex-none flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">{tr.title}</h1>
          <p className="text-sm text-gray-500 mt-0.5">{tr.subtitle}</p>
        </div>
        {isMerchantOwn && (
          <div ref={createMenuRef} className="relative">
            <button
              onClick={() => setCreateMenuOpen(v => !v)}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              {tr.createRequest}
              <ChevronDown className={clsx('w-4 h-4 transition-transform', createMenuOpen && 'rotate-180')} />
            </button>
            {createMenuOpen && (
              <div className="absolute right-0 z-30 w-56 mt-1.5 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden py-1">
                <button
                  onClick={() => { setCreateMenuOpen(false); setQrOpen({ isP2P: false }) }}
                  className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <QrCode className="w-4 h-4 flex-shrink-0" />
                  {tr.createRequestNonP2P}
                </button>
                <button
                  onClick={() => { setCreateMenuOpen(false); setQrOpen({ isP2P: true }) }}
                  className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <QrCode className="w-4 h-4 flex-shrink-0" />
                  {tr.createRequestP2P}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-wrap gap-3 items-center flex-none">
        <div className="flex items-center gap-2 flex-1 min-w-[220px]">
          <select className="text-sm border border-gray-200 rounded-lg px-3 py-2 text-gray-600 bg-gray-50 focus:outline-none focus:ring-1 focus:ring-primary-300 whitespace-nowrap flex-shrink-0">
            <option>{tr.searchField}</option>
          </select>
          <input
            value={inputSearch}
            onChange={e => setInputSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            placeholder={tr.search}
            className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-2 text-gray-700 focus:outline-none focus:ring-1 focus:ring-primary-300"
          />
          <button
            onClick={handleSearch}
            disabled={loading}
            className="px-3 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 transition disabled:opacity-60"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>
        <select
          value={status}
          onChange={e => { setStatus(e.target.value); setPage(1) }}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 text-gray-600 bg-white focus:outline-none focus:ring-1 focus:ring-primary-300"
        >
          <option value="">{tr.statusAll}</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
          <option value="Error">Error</option>
        </select>
        <select
          value={p2p}
          onChange={e => { setP2p(e.target.value); setPage(1) }}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 text-gray-600 bg-white focus:outline-none focus:ring-1 focus:ring-primary-300"
        >
          <option value="">{tr.p2pAll}</option>
          <option value="true">{tr.p2pOnly}</option>
          <option value="false">{tr.p2pNone}</option>
        </select>
        <AdvancedTimeRangeSelector value={timeRange} onChange={handleTimeRangeChange} disabled={loading} />
        <button onClick={() => { setPage(1); load() }} disabled={loading} title={tr.refresh}
          className="p-2 text-gray-500 hover:text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-60">
          <RefreshCw className={clsx('w-4 h-4', loading && 'animate-spin')} />
        </button>
        <button
          onClick={() => setExportOpen(true)}
          className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <Download className="w-4 h-4" />
          {t.common.export.button}
        </button>
      </div>

      {/* Table */}
      <div className="flex-1 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col min-h-0">
        <div className="flex-1 overflow-auto custom-scrollbar">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100 sticky top-0 z-10">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{tr.colDate}</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{tr.colMerchant}</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">{tr.colAmount}</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">{tr.colFee}</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{tr.colBankAccount}</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{tr.colPayer}</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{tr.colStatus}</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">REF</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">{tr.colAction}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} className="px-4 py-16 text-center">
                    <div className="flex items-center justify-center gap-2 text-gray-400">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span className="text-sm">{tr.loading}</span>
                    </div>
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-16 text-center text-sm text-gray-400">{tr.noData}</td>
                </tr>
              ) : items.map((item, idx) => (
                <tr
                  key={item.id}
                  onClick={() => handleRowHighlight(item.id)}
                  className={clsx(
                    'cursor-pointer transition-colors',
                    highlightedId === item.id
                      ? '!bg-primary-100 border-l-[3px] border-l-primary-500'
                      : idx % 2 === 0 ? 'bg-white hover:bg-gray-50' : 'bg-gray-50/40 hover:bg-gray-100/50'
                  )}
                >
                  <td
                    className="px-4 py-3 border-b border-gray-100 whitespace-nowrap cursor-pointer group"
                    onClick={e => { e.stopPropagation(); handleRowHighlight(item.id); router.push(`/payment/pay-in-requests/${item.id}`) }}
                  >
                    <div className="text-sm font-medium text-gray-700 group-hover:text-primary-600 group-hover:underline">{item.createdDate ? fmtDateTime(item.createdDate) : '—'}</div>
                    <div className="text-xs text-gray-400 truncate max-w-[160px]">{item.refId1 || '—'}</div>
                  </td>
                  <td className="px-4 py-3 border-b border-gray-100">
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-gray-800">
                      <CustodyTypeBadge custodyType={item.payInBankCustodyType} platformLabel={t.merchantInfo.custodyTypePlatformOwn} merchantLabel={t.merchantInfo.custodyTypeMerchantOwn} />
                      {item.merchantCode || '—'}
                    </div>
                    <div className="text-xs text-gray-400 pl-[22px]">{item.merchantName || ''}</div>
                  </td>
                  <td className="px-4 py-3 border-b border-gray-100 text-right">
                    <div className="text-sm font-semibold text-gray-800">
                      {item.generatedAmount != null ? Number(item.generatedAmount).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—'}
                    </div>
                    {item.requestedAmount != null && item.requestedAmount !== item.generatedAmount && (
                      <div className="text-xs text-gray-400">{Number(item.requestedAmount).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                    )}
                    <div className="text-[10px] text-gray-400">{item.currency || 'THB'}</div>
                  </td>
                  <td className="px-4 py-3 border-b border-gray-100 text-right whitespace-nowrap">
                    {item.payInFeePct != null && item.payInFeePct > 0 ? (
                      <>
                        {item.generatedAmount != null && (
                          <p className="text-sm font-semibold tabular-nums text-gray-800">{Number(item.generatedAmount * item.payInFeePct / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                        )}
                        <p className="text-xs text-gray-400">{item.payInFeePct}%</p>
                      </>
                    ) : <span className="text-sm text-gray-400">—</span>}
                  </td>
                  <td className="px-4 py-3 border-b border-gray-100"><BankAccountCell item={item} /></td>
                  <td className="px-4 py-3 border-b border-gray-100 whitespace-nowrap">
                    <p className="text-sm text-gray-700">{item.payerName ?? '—'}</p>
                  </td>
                  <td className="px-4 py-3 border-b border-gray-100">
                    <div className="flex items-start gap-2 flex-wrap">
                      <StatusBadge status={item.status} createdDate={item.createdDate} payinIsPeerToPeer={item.payinIsPeerToPeer} />
                      {(item.payInSlipUploadCount ?? 0) > 0 && (
                        <button
                          type="button"
                          onClick={e => { e.stopPropagation(); handleOpenSlipViewer(item) }}
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 ring-1 ring-blue-200 hover:bg-blue-100 transition-colors"
                        >
                          <Paperclip className="w-3 h-3" />
                          {item.payInSlipUploadCount}
                        </button>
                      )}
                      {(item.noticeCount ?? 0) > 0 && (
                        <button
                          type="button"
                          onClick={e => { e.stopPropagation(); setNoticeTarget(item.id) }}
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 ring-1 ring-amber-200 hover:bg-amber-100 transition-colors"
                        >
                          <TriangleAlert className="w-3 h-3" />
                          {item.noticeCount}
                        </button>
                      )}
                    </div>
                    {(item.status?.toLowerCase() === 'paid' || item.status?.toLowerCase() === 'approved') && item.paymentTxId && (
                      <a
                        href={`/payment/pay-in-transactions/${item.paymentTxId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={e => e.stopPropagation()}
                        className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-800 hover:underline mt-1"
                      >
                        <span className="truncate max-w-[130px]">{item.paymentTxId}</span>
                        <ExternalLink className="w-3 h-3 flex-shrink-0" />
                      </a>
                    )}
                    {(item.status?.toLowerCase() === 'pending' || item.status?.toLowerCase() === 'approved') && item.payinPeer2PeerPayoutId && (
                      <button
                        type="button"
                        title="Payout Request (P2P)"
                        onClick={async e => {
                          e.stopPropagation()
                          try {
                            await paymentRequestApi.getPayOutRequestById(item.payinPeer2PeerPayoutId!)
                            window.open(`/payment/pay-out-requests/${item.payinPeer2PeerPayoutId}`, '_blank', 'noopener,noreferrer')
                          } catch {
                            toast.error(t.merchantInfo.crossMerchantTitle, { description: t.merchantInfo.crossMerchantDesc })
                          }
                        }}
                        className="flex items-center gap-1 text-xs text-violet-600 hover:text-violet-800 hover:underline mt-1"
                      >
                        <span className="truncate max-w-[130px]">{item.payinPeer2PeerPayoutId}</span>
                        <ExternalLink className="w-3 h-3 flex-shrink-0" />
                      </button>
                    )}
                    {item.status?.toLowerCase() === 'approved' && item.statusReason && (
                      <span className="text-[10px] text-emerald-600 mt-0.5 max-w-[160px] truncate block" title={item.statusReason}>
                        {item.statusReason}
                      </span>
                    )}
                    {item.status?.toLowerCase() === 'rejected' && item.statusReason && (
                      <span className="text-[10px] text-red-500 mt-0.5 max-w-[160px] truncate block" title={item.statusReason}>
                        {item.statusReason}
                      </span>
                    )}
                    </td>
                  <td className="px-4 py-3 border-b border-gray-100">
                    <div className="flex flex-col gap-0.5">
                      {item.refId1 ? <span className="text-xs text-gray-600 whitespace-nowrap">{item.refId1}</span> : null}
                      {item.refId2 ? <span className="text-xs text-gray-600 whitespace-nowrap">{item.refId2}</span> : null}
                      {item.refId3 ? <span className="text-xs text-gray-600 whitespace-nowrap">{item.refId3}</span> : null}
                      {!item.refId1 && !item.refId2 && !item.refId3 && <span className="text-xs text-gray-400">—</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3 border-b border-gray-100 text-right">
                    <ActionMenu
                      item={item}
                      canManage={isMerchantOwn}
                      onApprove={() => setApproveTarget(item)}
                      onReject={() => setRejectTarget(item)}
                      onApproveRejected={() => setReapproveTarget(item)}
                      onSlipLink={() => setSlipLinkTarget(item)}
                      onStatusLink={() => setStatusLinkTarget(item)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100 flex-none">
          <span className="text-sm text-gray-500">
            <span className="font-semibold text-gray-800">{total}</span> {tr.foundCount}
          </span>
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <span>{t.admin.rowsPerPage}</span>
              <select
                value={pageSize}
                onChange={e => { setPageSize(Number(e.target.value)); setPage(1) }}
                className="bg-transparent border-none text-gray-700 focus:ring-0 cursor-pointer font-medium outline-none text-sm"
              >
                {PAGE_SIZE_OPTIONS.map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xs text-gray-400">{total === 0 ? '0-0' : `${rangeStart}-${rangeEnd}`} of {total}</span>
              <div className="flex items-center gap-1">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}
                  className="p-1.5 rounded hover:bg-gray-100 text-gray-400 disabled:opacity-30 transition-colors">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages || total === 0}
                  className="p-1.5 rounded hover:bg-gray-100 text-gray-400 disabled:opacity-30 transition-colors">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Slip Viewer Modal */}
      {slipViewerTarget && (
        <div className="fixed inset-0 z-50 flex flex-col bg-black/90" onClick={() => setSlipViewerTarget(null)}>
          <div className="flex-none flex items-center justify-between px-5 py-3" onClick={e => e.stopPropagation()}>
            <span className="text-white text-sm font-semibold">{tr.slipViewerTitle} ({slipViewerSlips.length === 0 ? '—' : `${slipViewerIdx + 1} / ${slipViewerSlips.length}`})</span>
            <button onClick={() => setSlipViewerTarget(null)} className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 flex items-stretch gap-0 min-h-0" onClick={e => e.stopPropagation()}>
            {/* Left metadata panel */}
            {!slipViewerLoading && slipViewerSlips.length > 0 && (
              <div className="flex-none w-52 flex flex-col px-4 py-4 overflow-y-auto">
                <div className="flex flex-col gap-3">
                  {(slipViewerTarget.payinBankCode || slipViewerTarget.payinBankAccountName || slipViewerTarget.payinBankAccountNo || slipViewerTarget.payinPromptPayId) && (
                    <div className="bg-teal-900/60 border border-teal-500/40 rounded-xl px-3 py-3">
                      <p className="text-[9px] text-teal-300/70 uppercase tracking-widest mb-2">Destination</p>
                      <div className="flex items-center gap-1.5 mb-1.5">
                        {slipViewerTarget.payinBankCode && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-teal-500 text-white uppercase tracking-wide">{slipViewerTarget.payinBankCode}</span>
                        )}
                        {slipViewerTarget.payinIsPeerToPeer && (
                          <span className="px-1.5 py-0.5 rounded-md text-[9px] font-extrabold bg-purple-500/80 text-white uppercase tracking-wide">P2P</span>
                        )}
                      </div>
                      {slipViewerTarget.payinBankAccountNo && <p className="text-sm font-mono font-bold text-white leading-tight">{slipViewerTarget.payinBankAccountNo}</p>}
                      {slipViewerTarget.payinBankAccountName && <p className="text-xs text-teal-100 font-medium mt-1">{slipViewerTarget.payinBankAccountName}</p>}
                      {slipViewerTarget.payinPromptPayId && (
                        <div className="mt-2 pt-2 border-t border-teal-700/50">
                          <p className="text-[9px] font-bold text-teal-400 uppercase tracking-wide mb-0.5">PromptPay</p>
                          <p className="text-xs font-mono font-bold text-yellow-300">{slipViewerTarget.payinPromptPayId}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                {slipViewerTarget.generatedAmount != null && (
                  <div className="mt-3 bg-amber-500/20 border border-amber-400/30 rounded-xl px-3 py-3">
                    <p className="text-[9px] text-amber-300/80 uppercase tracking-widest mb-1">{tr.slipAmount}</p>
                    <p className="text-base font-bold text-amber-300 tabular-nums">{Number(slipViewerTarget.generatedAmount).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                  </div>
                )}
                {slipViewerTarget.payerName && (
                  <div className="mt-3 bg-white/10 rounded-xl px-3 py-3">
                    <p className="text-[9px] text-white/50 uppercase tracking-widest mb-1">{tr.slipPayerName ?? 'Payer'}</p>
                    <p className="text-sm text-white font-medium leading-snug">{slipViewerTarget.payerName}</p>
                  </div>
                )}
                <div className="mt-auto flex flex-col gap-3 pt-3">
                  {(slipViewerSlips[slipViewerIdx]?.first4 || slipViewerSlips[slipViewerIdx]?.last4) && (
                    <div className="bg-white/10 rounded-xl px-3 py-3">
                      <p className="text-[9px] text-white/50 uppercase tracking-widest mb-1.5">Ref</p>
                      <p className="text-sm font-mono font-bold text-yellow-300 tracking-wider">{slipViewerSlips[slipViewerIdx].first4} — {slipViewerSlips[slipViewerIdx].last4}</p>
                    </div>
                  )}
                  {slipViewerSlips[slipViewerIdx]?.note && (
                    <div className="bg-white/10 rounded-xl px-3 py-3">
                      <p className="text-[9px] text-white/50 uppercase tracking-widest mb-1.5">Note</p>
                      <p className="text-sm text-white font-medium leading-snug">{slipViewerSlips[slipViewerIdx].note}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Nav + image */}
            <div className="flex-1 flex items-center gap-4 px-4 min-h-0">
              {slipViewerLoading ? (
                <div className="flex-1 flex items-center justify-center">
                  <Loader2 className="w-8 h-8 animate-spin text-white/60" />
                </div>
              ) : slipViewerSlips.length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-white/60 text-sm">No slips</div>
              ) : (
                <>
                  <button onClick={() => setSlipViewerIdx(i => Math.max(0, i - 1))} disabled={slipViewerIdx <= 0} className="flex-shrink-0 w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center text-white disabled:opacity-30 transition-colors">
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <div className="flex-1 flex items-center justify-center min-h-0">
                    <img
                      src={`data:image/jpeg;base64,${slipViewerSlips[slipViewerIdx]?.imageBase64}`}
                      alt={`slip ${slipViewerIdx + 1}`}
                      className="max-h-[calc(100vh-120px)] max-w-full rounded-xl shadow-2xl object-contain"
                    />
                  </div>
                  <button onClick={() => setSlipViewerIdx(i => Math.min(slipViewerSlips.length - 1, i + 1))} disabled={slipViewerIdx >= slipViewerSlips.length - 1} className="flex-shrink-0 w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center text-white disabled:opacity-30 transition-colors">
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
      {noticeTarget && <AuditNoticeDrawer rowId={noticeTarget} onClose={() => setNoticeTarget(null)} />}

      {qrOpen && !qrOpen.isP2P && myMerchantId && (
        <QrPaymentModal merchantId={myMerchantId} onClose={() => { setQrOpen(null); load() }} onSuccess={id => { load(); if (id) handleRowHighlight(id) }} />
      )}
      {qrOpen && qrOpen.isP2P && myMerchantId && (
        <QrPaymentP2PModal merchantId={myMerchantId} onClose={() => { setQrOpen(null); load() }} onSuccess={id => { load(); if (id) handleRowHighlight(id) }} />
      )}
      {approveTarget && (
        <ApproveConfirmModal item={approveTarget} onClose={() => setApproveTarget(null)} onSuccess={load} />
      )}
      {reapproveTarget && (
        <ApproveConfirmModal item={reapproveTarget} mode="reapprove" onClose={() => setReapproveTarget(null)} onSuccess={load} />
      )}
      {rejectTarget && (
        <RejectModal item={rejectTarget} onClose={() => setRejectTarget(null)} onSuccess={load} />
      )}
      {slipLinkTarget && (
        <SlipUploadLinkModal item={slipLinkTarget} onClose={() => setSlipLinkTarget(null)} />
      )}
      {statusLinkTarget && (
        <StatusLinkModal item={statusLinkTarget} onClose={() => setStatusLinkTarget(null)} />
      )}

      {exportOpen && (
        <ExportCsvModal<PayInRequestItem>
          onClose={() => setExportOpen(false)}
          filenamePrefix="pay-in-requests"
          getTimeFilter={getTimeFilter}
          showP2pFilter
          statusOptions={[
            { value: 'Paid', label: 'Paid' },
            { value: 'Pending', label: 'Pending' },
            { value: 'Error', label: 'Error' },
          ]}
          headers={[
            'Date/Time', 'Merchant Code', 'Merchant Name', 'Amount', 'Currency', 'Fee Amount', 'Fee %',
            'Bank Code', 'Bank Account No', 'Bank Account Name', 'Account Type', 'PromptPay ID', 'Is P2P',
            'Payer Name', 'Status', 'Status Reason', 'Payment Tx Id', 'Ref1', 'Ref2', 'Ref3',
          ]}
          mapRow={(item): CsvCell[] => [
            item.createdDate ? fmtDateTime(item.createdDate) : '',
            item.merchantCode ?? '',
            item.merchantName ?? '',
            item.generatedAmount ?? '',
            item.currency ?? '',
            item.payInFeePct != null && item.generatedAmount != null ? (item.generatedAmount * item.payInFeePct / 100).toFixed(2) : '',
            item.payInFeePct ?? '',
            item.payinBankCode ?? '',
            item.payinBankAccountNo ?? '',
            item.payinBankAccountName ?? '',
            item.payinAccountType ?? '',
            item.payinPromptPayId ?? '',
            item.payinIsPeerToPeer ? 'Yes' : 'No',
            item.payerName ?? '',
            item.status ?? '',
            item.statusReason ?? '',
            item.paymentTxId ?? '',
            item.refId1 ?? '',
            item.refId2 ?? '',
            item.refId3 ?? '',
          ]}
          fetchCount={async params => {
            const payload = { direction: 'PayIn', ...params }
            const res = await paymentRequestApi.getPayInRequestCount(payload)
            const d = res.data as any
            return typeof d === 'number' ? d : (d?.count ?? 0)
          }}
          fetchPage={async (params, offset, limit) => {
            const payload = { direction: 'PayIn', ...params, offset, limit }
            const res = await paymentRequestApi.getPayInRequests(payload)
            const d = res.data as any
            return Array.isArray(d) ? d : (d?.paymentRequests ?? d?.items ?? [])
          }}
        />
      )}
    </div>
  )
}
