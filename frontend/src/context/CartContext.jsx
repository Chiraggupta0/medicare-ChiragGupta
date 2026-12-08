import { createContext, useContext, useState, useEffect } from 'react'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('medicare_cart')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })
  const [prescriptionId, setPrescriptionId] = useState(null)

  useEffect(() => {
    localStorage.setItem('medicare_cart', JSON.stringify(items))
  }, [items])

  const addItem = (medicine, qty = 1, rxId = null) => {
    if (rxId) setPrescriptionId(rxId)
    setItems((prev) => {
      const existing = prev.find((i) => i.medicineId === medicine.id)
      if (existing) {
        return prev.map((i) =>
          i.medicineId === medicine.id ? { ...i, qty: i.qty + qty } : i
        )
      }
      return [
        ...prev,
        {
          medicineId: medicine.id,
          name: medicine.name,
          price: Number(medicine.price),
          stock: medicine.stock,
          expired: medicine.expired,
          qty,
        },
      ]
    })
  }

  const updateQty = (medicineId, qty) => {
    if (qty <= 0) {
      removeItem(medicineId)
      return
    }
    setItems((prev) =>
      prev.map((i) => (i.medicineId === medicineId ? { ...i, qty } : i))
    )
  }

  const removeItem = (medicineId) => {
    setItems((prev) => prev.filter((i) => i.medicineId !== medicineId))
  }

  const clearCart = () => {
    setItems([])
    setPrescriptionId(null)
  }

  const totalAmount = items.reduce((acc, i) => acc + i.price * i.qty, 0)
  const totalCount = items.reduce((acc, i) => acc + i.qty, 0)

  return (
    <CartContext.Provider
      value={{
        items,
        prescriptionId,
        addItem,
        updateQty,
        removeItem,
        clearCart,
        totalAmount,
        totalCount,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
