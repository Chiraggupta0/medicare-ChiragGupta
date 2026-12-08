import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, ClipboardList, Pill, ArrowRight } from 'lucide-react'
import api, { getErrorMessage } from '../../api/client'
import { useToast } from '../../context/ToastContext'
import { LoadingSkeleton } from '../../components/UI'

export default function PharmacistDashboard() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/dashboard/pharmacist')
      .then((res) => setData(res.data))
      .catch((err) => showToast(getErrorMessage(err, 'Failed to load dashboard'), 'error'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSkeleton rows={5} />

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Pharmacy Dashboard</h1>
          <p className="text-sm text-slate-500">Monitor stock levels, expiry alerts, and pending medicine orders</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => navigate('/pharmacist/medicines')}
            className="px-4 py-2 rounded-xl bg-brand-700 text-white text-sm font-semibold"
          >
            Manage Stock
          </button>
          <button
            onClick={() => navigate('/pharmacist/orders')}
            className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold"
          >
            View Orders
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs text-slate-500 font-medium">Total Medicines</div>
          <div className="text-3xl font-bold text-slate-900 mt-1">{data?.totalMedicines ?? 0}</div>
        </div>
        <div className="bg-white rounded-2xl border border-amber-200 p-5">
          <div className="text-xs text-amber-700 font-medium">Low Stock (&lt;10)</div>
          <div className="text-3xl font-bold text-amber-600 mt-1">{data?.lowStockCount ?? 0}</div>
        </div>
        <div className="bg-white rounded-2xl border border-red-200 p-5">
          <div className="text-xs text-red-700 font-medium">Out of Stock</div>
          <div className="text-3xl font-bold text-red-600 mt-1">{data?.outOfStockCount ?? 0}</div>
        </div>
        <div className="bg-white rounded-2xl border border-rose-200 p-5">
          <div className="text-xs text-rose-700 font-medium">Expired Batches</div>
          <div className="text-3xl font-bold text-rose-600 mt-1">{data?.expiredCount ?? 0}</div>
        </div>
        <div className="bg-white rounded-2xl border border-emerald-200 p-5">
          <div className="text-xs text-emerald-700 font-medium">Pending Orders</div>
          <div className="text-3xl font-bold text-brand-700 mt-1">{data?.pendingOrdersCount ?? 0}</div>
        </div>
      </div>

      {/* Low Stock & Alert Medicines */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" /> Low-Stock &amp; Critical Alerts
          </h2>
          <button
            onClick={() => navigate('/pharmacist/medicines')}
            className="text-sm text-brand-700 font-medium inline-flex items-center gap-1 hover:underline"
          >
            Restock <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {data?.alertMedicines?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-2.5 pr-4">Medicine</th>
                  <th className="py-2.5 pr-4">Category</th>
                  <th className="py-2.5 pr-4">Price</th>
                  <th className="py-2.5 pr-4">Stock</th>
                  <th className="py-2.5">Expiry</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.alertMedicines.map((m) => (
                  <tr key={m.id}>
                    <td className="py-3 pr-4 font-semibold text-slate-900">{m.name}</td>
                    <td className="py-3 pr-4 text-slate-500">{m.category}</td>
                    <td className="py-3 pr-4">₹{m.price}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          m.outOfStock ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {m.outOfStock ? 'Out of stock (0)' : `Low (${m.stock})`}
                      </span>
                    </td>
                    <td className="py-3 text-slate-600">{m.expiryDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-emerald-50 text-emerald-800 text-sm flex items-center gap-2">
            <Pill className="w-4 h-4" /> All active medicines are adequately stocked.
          </div>
        )}
      </div>

      <div className="bg-brand-900 text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <ClipboardList className="w-8 h-8 text-emerald-300" />
          <div>
            <div className="font-bold">Fulfil Pending Patient Orders</div>
            <div className="text-xs text-emerald-100/80">
              {data?.pendingOrdersCount ?? 0} order(s) waiting to be marked Delivered
            </div>
          </div>
        </div>
        <button
          onClick={() => navigate('/pharmacist/orders')}
          className="px-5 py-2.5 rounded-xl bg-emerald-400 text-brand-900 font-bold text-sm"
        >
          Go to Orders →
        </button>
      </div>
    </div>
  )
}
