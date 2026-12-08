import { useEffect, useState } from 'react'
import { FileText, Printer, Search } from 'lucide-react'
import api, { getErrorMessage } from '../../api/client'
import { useToast } from '../../context/ToastContext'
import { EmptyState, LoadingSkeleton, Pagination } from '../../components/UI'

export default function DoctorPrescriptions() {
  const { showToast } = useToast()
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [pageInfo, setPageInfo] = useState({ page: 0, totalPages: 0, totalElements: 0 })

  const load = async (pageNum = 0) => {
    setLoading(true)
    try {
      const res = await api.get('/prescriptions', { params: { q: q.trim(), page: pageNum, size: 10 } })
      setList(res.data.content)
      setPageInfo({
        page: res.data.page,
        totalPages: res.data.totalPages,
        totalElements: res.data.totalElements,
      })
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load prescriptions'), 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load(0)
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Prescriptions Written</h1>
          <p className="text-sm text-slate-500">View and print digital prescriptions for your patients</p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            load(0)
          }}
          className="flex gap-2"
        >
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search patient or notes..."
              className="pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
            />
          </div>
          <button type="submit" className="px-4 py-2 rounded-xl bg-brand-700 text-white text-xs font-semibold">
            Search
          </button>
        </form>
      </div>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : list.length === 0 ? (
        <EmptyState icon={FileText} title="No prescriptions yet" />
      ) : (
        <div className="space-y-4">
          {list.map((rx) => (
            <div key={rx.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                <div>
                  <span className="font-mono text-xs text-brand-700 font-semibold">#RX-{rx.id}</span>
                  <h3 className="font-bold text-slate-900">
                    {rx.patientName} ({rx.patientAge || '—'} yrs, {rx.patientGender || '—'})
                  </h3>
                  <div className="text-xs text-slate-500">Visit Date: {rx.appointmentDate}</div>
                </div>
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold inline-flex items-center gap-1 no-print"
                >
                  <Printer className="w-3.5 h-3.5" /> Print
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {rx.items.map((i) => (
                  <span key={i.id} className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                    <strong>{i.medicineName}</strong> • {i.dose} • {i.frequency} • {i.duration} (Qty: {i.quantity})
                  </span>
                ))}
              </div>
              {rx.notes && <p className="text-xs text-slate-600">Advice: {rx.notes}</p>}
            </div>
          ))}
          <Pagination
            page={pageInfo.page}
            totalPages={pageInfo.totalPages}
            totalElements={pageInfo.totalElements}
            onPageChange={(p) => load(p)}
          />
        </div>
      )}
    </div>
  )
}
