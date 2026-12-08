import { useEffect, useState } from 'react'
import { CheckCircle, ClipboardList, Search, XCircle } from 'lucide-react'
import api, { getErrorMessage } from '../../api/client'
import { useToast } from '../../context/ToastContext'
import { EmptyState, LoadingSkeleton, Pagination, StatusBadge } from '../../components/UI'

export default function PharmacyOrders() {
  const { showToast } = useToast()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState('')
  const [q, setQ] = useState('')
  const [pageInfo, setPageInfo] = useState({ page: 0, totalPages: 0, totalElements: 0 })

  const load = async (pageNum = 0) => {
    setLoading(true)
    try {
      const params = { page: pageNum, size: 10 }
      if (status) params.status = status
      if (q.trim()) params.q = q.trim()
      const res = await api.get('/orders', { params })
      setOrders(res.data.content)
      setPageInfo({
        page: res.data.page,
        totalPages: res.data.totalPages,
        totalElements: res.data.totalElements,
      })
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load orders'), 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load(0)
  }, [status])

  const updateOrderStatus = async (id, newStatus) => {
    try {
      await api.patch(`/orders/${id}/status`, { status: newStatus })
      showToast(`Order #${id} marked ${newStatus}`)
      load(pageInfo.page)
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update order'), 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Pharmacy Order Fulfilment</h1>
          <p className="text-sm text-slate-500">Verify medicine orders and update status (Pending → Delivered)</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
          >
            <option value="">All Orders</option>
            <option value="PENDING">Pending</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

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
                placeholder="Patient or Order #..."
                className="pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
              />
            </div>
            <button type="submit" className="px-4 py-2 rounded-xl bg-brand-700 text-white text-xs font-semibold">
              Search
            </button>
          </form>
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : orders.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No orders found" />
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-mono text-sm font-bold text-brand-700">Order #{o.id}</span>
                  <span className="mx-2 text-slate-300">•</span>
                  <strong className="text-slate-900">{o.patientName}</strong>
                  <span className="text-xs text-slate-500 ml-2">({o.patientPhone || '—'})</span>
                  {o.prescriptionId && (
                    <span className="ml-2 px-2 py-0.5 rounded bg-sky-50 text-sky-700 text-xs font-medium">
                      Linked #RX-{o.prescriptionId}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={o.status} />
                  <span className="font-bold text-slate-900">₹{o.totalAmount}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {o.items.map((item) => (
                  <span key={item.id} className="px-3 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                    {item.medicineName} &times; {item.qty} (₹{item.lineTotal})
                  </span>
                ))}
              </div>

              {o.status === 'PENDING' && (
                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => updateOrderStatus(o.id, 'DELIVERED')}
                    className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <CheckCircle className="w-3.5 h-3.5" /> Mark Delivered
                  </button>
                  <button
                    onClick={() => updateOrderStatus(o.id, 'CANCELLED')}
                    className="px-4 py-1.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Cancel &amp; Restore Stock
                  </button>
                </div>
              )}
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
