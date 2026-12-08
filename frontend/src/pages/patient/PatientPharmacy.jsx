import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Pill, Search, ShoppingCart, Trash2, AlertTriangle } from 'lucide-react'
import api, { getErrorMessage } from '../../api/client'
import { useCart } from '../../context/CartContext'
import { useToast } from '../../context/ToastContext'
import { EmptyState, LoadingSkeleton, Pagination, StatusBadge } from '../../components/UI'

export default function PatientPharmacy() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { items: cartItems, prescriptionId, addItem, updateQty, removeItem, clearCart, totalAmount } = useCart()
  const { showToast } = useToast()

  const [tab, setTab] = useState(searchParams.get('tab') || 'catalog')
  const [medicines, setMedicines] = useState([])
  const [categories, setCategories] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [checkingOut, setCheckingOut] = useState(false)

  const [q, setQ] = useState('')
  const [category, setCategory] = useState('All')
  const [medPage, setMedPage] = useState({ page: 0, totalPages: 0, totalElements: 0 })
  const [orderPage, setOrderPage] = useState({ page: 0, totalPages: 0, totalElements: 0 })

  useEffect(() => {
    api.get('/medicines/categories').then((res) => setCategories(res.data)).catch(() => {})
  }, [])

  const loadCatalog = async (pageNum = 0) => {
    setLoading(true)
    try {
      const res = await api.get('/medicines', {
        params: { q: q.trim(), category: category === 'All' ? '' : category, page: pageNum, size: 9 },
      })
      setMedicines(res.data.content)
      setMedPage({
        page: res.data.page,
        totalPages: res.data.totalPages,
        totalElements: res.data.totalElements,
      })
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load medicines'), 'error')
    } finally {
      setLoading(false)
    }
  }

  const loadOrders = async (pageNum = 0) => {
    setLoading(true)
    try {
      const res = await api.get('/orders', { params: { page: pageNum, size: 10 } })
      setOrders(res.data.content)
      setOrderPage({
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
    if (tab === 'catalog') loadCatalog(0)
    if (tab === 'orders') loadOrders(0)
    if (tab === 'cart') setLoading(false)
  }, [tab, category])

  const handleCheckout = async () => {
    if (cartItems.length === 0) return
    setCheckingOut(true)
    try {
      await api.post('/orders', {
        prescriptionId,
        items: cartItems.map((i) => ({ medicineId: i.medicineId, qty: i.qty })),
      })
      clearCart()
      showToast('Order placed! Pharmacy stock updated.')
      setTab('orders')
      setSearchParams({ tab: 'orders' })
    } catch (err) {
      showToast(getErrorMessage(err, 'Checkout failed'), 'error')
    } finally {
      setCheckingOut(false)
    }
  }

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Cancel this pending order and restore stock?')) return
    try {
      await api.patch(`/orders/${orderId}/status`, { status: 'CANCELLED' })
      showToast('Order cancelled')
      loadOrders(orderPage.page)
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to cancel order'), 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">MediCare Pharmacy</h1>
          <p className="text-sm text-slate-500">Live inventory check • Stock decrements automatically on order</p>
        </div>

        <div className="flex gap-2">
          {[
            { key: 'catalog', label: 'Browse Medicines' },
            { key: 'cart', label: `Cart (${cartItems.reduce((a, b) => a + b.qty, 0)})` },
            { key: 'orders', label: 'My Orders' },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => {
                setTab(t.key)
                setSearchParams({ tab: t.key })
              }}
              className={`px-4 py-2 rounded-xl text-xs font-semibold ${
                tab === t.key
                  ? 'bg-brand-700 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* CATALOG TAB */}
      {tab === 'catalog' && (
        <>
          <div className="flex flex-col sm:flex-row gap-3">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                loadCatalog(0)
              }}
              className="flex-1 flex gap-2"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search medicines by name or category..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                />
              </div>
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-semibold">
                Search
              </button>
            </form>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
            >
              <option value="All">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {loading ? (
            <LoadingSkeleton rows={4} />
          ) : medicines.length === 0 ? (
            <EmptyState icon={Pill} title="No medicines found" description="Try another search query." />
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {medicines.map((m) => {
                  const blocked = m.outOfStock || m.expired
                  return (
                    <div key={m.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-bold text-slate-900">{m.name}</h3>
                            <span className="text-xs text-slate-400">{m.category}</span>
                          </div>
                          <span className="text-base font-bold text-slate-900">₹{m.price}</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-2">{m.description}</p>
                        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                          {m.expired ? (
                            <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-semibold">
                              Expired ({m.expiryDate})
                            </span>
                          ) : m.outOfStock ? (
                            <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-600 font-semibold">
                              Out of stock
                            </span>
                          ) : m.lowStock ? (
                            <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-semibold">
                              Low stock • {m.stock} left
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                              In stock • {m.stock}
                            </span>
                          )}
                          <span className="text-slate-400">Exp: {m.expiryDate}</span>
                        </div>
                      </div>

                      <button
                        disabled={blocked}
                        onClick={() => {
                          addItem(m, 1)
                          showToast(`Added ${m.name} to cart`)
                        }}
                        className="mt-4 w-full py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed"
                      >
                        {m.expired ? 'Expired' : m.outOfStock ? 'Out of Stock' : 'Add to Cart'}
                      </button>
                    </div>
                  )
                })}
              </div>
              <Pagination
                page={medPage.page}
                totalPages={medPage.totalPages}
                totalElements={medPage.totalElements}
                onPageChange={(p) => loadCatalog(p)}
              />
            </>
          )}
        </>
      )}

      {/* CART TAB */}
      {tab === 'cart' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          {cartItems.length === 0 ? (
            <EmptyState
              icon={ShoppingCart}
              title="Your cart is empty"
              description="Browse medicines or add directly from your prescriptions."
              action={
                <button
                  onClick={() => setTab('catalog')}
                  className="px-4 py-2 rounded-xl bg-brand-700 text-white text-sm font-semibold"
                >
                  Browse Medicines
                </button>
              }
            />
          ) : (
            <div className="space-y-4">
              <div className="divide-y divide-slate-100">
                {cartItems.map((item) => (
                  <div key={item.medicineId} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold text-slate-900">{item.name}</div>
                      <div className="text-xs text-slate-500">
                        ₹{item.price} each • Available stock: {item.stock}
                      </div>
                      {item.qty > item.stock && (
                        <div className="text-xs text-red-600 flex items-center gap-1 mt-1">
                          <AlertTriangle className="w-3.5 h-3.5" /> Exceeds stock ({item.stock}) — backend will reject
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center border border-slate-300 rounded-xl overflow-hidden">
                        <button
                          onClick={() => updateQty(item.medicineId, item.qty - 1)}
                          className="px-3 py-1 hover:bg-slate-100 font-bold"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min="1"
                          value={item.qty}
                          onChange={(e) => updateQty(item.medicineId, Number(e.target.value) || 1)}
                          className="w-14 text-center text-sm py-1 outline-none"
                        />
                        <button
                          onClick={() => updateQty(item.medicineId, item.qty + 1)}
                          className="px-3 py-1 hover:bg-slate-100 font-bold"
                        >
                          +
                        </button>
                      </div>
                      <div className="w-24 text-right font-bold text-slate-900">
                        ₹{(item.price * item.qty).toFixed(2)}
                      </div>
                      <button onClick={() => removeItem(item.medicineId)} className="text-red-500 hover:text-red-700">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-slate-500">Total Order Amount</div>
                  <div className="text-2xl font-bold text-slate-900">₹{totalAmount.toFixed(2)}</div>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={clearCart}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700"
                  >
                    Clear Cart
                  </button>
                  <button
                    disabled={checkingOut}
                    onClick={handleCheckout}
                    className="px-6 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold disabled:opacity-60"
                  >
                    {checkingOut ? 'Placing Order...' : 'Place Order →'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ORDERS TAB */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {loading ? (
            <LoadingSkeleton rows={4} />
          ) : orders.length === 0 ? (
            <EmptyState icon={Pill} title="No medicine orders yet" description="Orders you place will appear here." />
          ) : (
            <>
              <div className="space-y-3">
                {orders.map((o) => (
                  <div key={o.id} className="bg-white rounded-2xl border border-slate-200 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                      <div>
                        <span className="font-mono text-sm font-bold text-slate-900">Order #{o.id}</span>
                        <span className="text-xs text-slate-400 ml-3">
                          {new Date(o.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <StatusBadge status={o.status} />
                        <span className="font-bold text-slate-900">₹{o.totalAmount}</span>
                        {o.status === 'PENDING' && (
                          <button
                            onClick={() => handleCancelOrder(o.id)}
                            className="text-xs font-semibold text-red-600 hover:underline"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {o.items.map((item) => (
                        <span
                          key={item.id}
                          className="px-3 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700"
                        >
                          {item.medicineName} &times; {item.qty} (₹{item.lineTotal})
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <Pagination
                page={orderPage.page}
                totalPages={orderPage.totalPages}
                totalElements={orderPage.totalElements}
                onPageChange={(p) => loadOrders(p)}
              />
            </>
          )}
        </div>
      )}
    </div>
  )
}
