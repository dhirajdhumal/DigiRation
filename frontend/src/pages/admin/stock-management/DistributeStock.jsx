import { useEffect, useState } from 'react'

const USERS_URL = 'https://digiration-api.onrender.com/users'
const STOCK_URL = 'https://digiration-api.onrender.com/stock'
const RECORDS_URL = 'https://digiration-api.onrender.com/distributionRecords'

const emptyForm = {
  stockId: '',
  villageAdminId: '',
  quantity: '',
  notes: '',
}

const DistributeStock = () => {
  const [stockItems, setStockItems] = useState([])
  const [villageAdmins, setVillageAdmins] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')

  const loadData = async () => {
    setLoading(true)
    setMessage('')

    try {
      const [stockResponse, usersResponse] = await Promise.all([
        fetch(STOCK_URL),
        fetch(USERS_URL),
      ])

      if (!stockResponse.ok) {
        throw new Error(`Failed to load stock (${stockResponse.status})`)
      }

      if (!usersResponse.ok) {
        throw new Error(`Failed to load village admins (${usersResponse.status})`)
      }

      const [stockData, usersData] = await Promise.all([
        stockResponse.json(),
        usersResponse.json(),
      ])

      setStockItems(stockData)
      setVillageAdmins(usersData.filter((user) => user.role === 'village-admin'))
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const selectedStock = stockItems.find((item) => item.id === form.stockId)
  const selectedAdmin = villageAdmins.find((admin) => admin.id === form.villageAdminId)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')

    if (!selectedStock) {
      setMessage('Select a stock item.')
      return
    }

    if (!selectedAdmin) {
      setMessage('Select a village admin.')
      return
    }

    const quantity = Number(form.quantity)

    if (!Number.isFinite(quantity) || quantity <= 0) {
      setMessage('Enter a quantity greater than zero.')
      return
    }

    if (quantity > Number(selectedStock.quantity)) {
      setMessage(`Only ${selectedStock.quantity} ${selectedStock.unit} is available.`)
      return
    }

    setSubmitting(true)

    const record = {
      stockId: selectedStock.id,
      itemName: selectedStock.itemName,
      category: selectedStock.category,
      quantity,
      unit: selectedStock.unit,
      village: selectedAdmin.village || '',
      villageAdminId: selectedAdmin.id,
      villageAdminName: selectedAdmin.name,
      notes: form.notes.trim(),
      distributedAt: new Date().toISOString(),
    }

    try {
      const currentStockResponse = await fetch(`${STOCK_URL}/${selectedStock.id}`)

      if (currentStockResponse.status === 404) {
        throw new Error('This stock item no longer exists. Reload the page or recreate the stock item.')
      }

      if (!currentStockResponse.ok) {
        throw new Error(`Failed to verify stock (${currentStockResponse.status})`)
      }

      const currentStock = await currentStockResponse.json()
      const currentQuantity = Number(currentStock.quantity)

      if (quantity > currentQuantity) {
        throw new Error(`Only ${currentQuantity} ${currentStock.unit} is available.`)
      }

      const stockResponse = await fetch(`${STOCK_URL}/${selectedStock.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quantity: currentQuantity - quantity,
          updatedAt: new Date().toISOString(),
        }),
      })

      if (!stockResponse.ok) {
        throw new Error(`Failed to update stock (${stockResponse.status})`)
      }

      const recordResponse = await fetch(RECORDS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record),
      })

      if (!recordResponse.ok) {
        await fetch(`${STOCK_URL}/${selectedStock.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ quantity: currentQuantity, updatedAt: new Date().toISOString() }),
        })
        throw new Error(`Failed to create distribution record (${recordResponse.status})`)
      }

      setMessage(`Distributed ${quantity} ${selectedStock.unit} of ${selectedStock.itemName} to ${selectedAdmin.village || 'the selected village'}.`)
      setForm(emptyForm)
      await loadData()
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="main-background px-3 py-4" style={{ minHeight: '100vh' }}>
      <div className="container-xl">
        <div className="mb-4">
          <h2 className="heading-text mb-1">Distribute Stock</h2>
          <p className="secondary-text mb-0">Allocate available ration stock to village administrators.</p>
        </div>

        {message && <div className="alert alert-light border" role="status">{message}</div>}

        {loading ? (
          <div className="form-container">Loading stock and village admins...</div>
        ) : (
          <div className="row g-4">
            <div className="col-lg-7">
              <div className="form-container">
                <h4 className="heading-text mb-3">Distribution Details</h4>
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="distribution-stock">Stock item</label>
                    <select
                      id="distribution-stock"
                      className="form-input"
                      name="stockId"
                      value={form.stockId}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select stock item</option>
                      {stockItems.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.itemName} - {item.quantity} {item.unit} available
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label" htmlFor="distribution-admin">Village admin</label>
                    <select
                      id="distribution-admin"
                      className="form-input"
                      name="villageAdminId"
                      value={form.villageAdminId}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select village admin</option>
                      {villageAdmins.map((admin) => (
                        <option key={admin.id} value={admin.id}>
                          {admin.name} - {admin.village || 'Village not assigned'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label" htmlFor="distribution-quantity">
                      Quantity{selectedStock ? ` (${selectedStock.unit})` : ''}
                    </label>
                    <input
                      id="distribution-quantity"
                      className="form-input"
                      name="quantity"
                      type="number"
                      min="0.01"
                      step="0.01"
                      max={selectedStock?.quantity || undefined}
                      value={form.quantity}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label" htmlFor="distribution-notes">Notes</label>
                    <textarea
                      id="distribution-notes"
                      className="form-input"
                      name="notes"
                      rows="3"
                      value={form.notes}
                      onChange={handleChange}
                      placeholder="Optional distribution notes"
                    />
                  </div>

                  <button className="primary-button w-100" type="submit" disabled={submitting}>
                    {submitting ? 'Distributing...' : 'Distribute Stock'}
                  </button>
                </form>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="form-container h-100">
                <h4 className="heading-text mb-3">Distribution Summary</h4>

                {selectedStock ? (
                  <div className="mb-4">
                    <p className="form-label mb-1">Selected item</p>
                    <p className="card-title fw-semibold mb-1">{selectedStock.itemName}</p>
                    <p className="secondary-text mb-0">
                      {selectedStock.quantity} {selectedStock.unit} available
                    </p>
                  </div>
                ) : (
                  <p className="secondary-text">Select a stock item to view availability.</p>
                )}

                {selectedAdmin ? (
                  <div className="mb-4">
                    <p className="form-label mb-1">Destination</p>
                    <p className="card-title fw-semibold mb-1">{selectedAdmin.name}</p>
                    <p className="secondary-text mb-0">Village: {selectedAdmin.village || 'Not assigned'}</p>
                  </div>
                ) : (
                  <p className="secondary-text">Select a village admin for the destination.</p>
                )}

                {selectedStock && form.quantity && (
                  <div className="border-top pt-3">
                    <p className="form-label mb-1">Remaining after distribution</p>
                    <p className="heading-text fs-5 fw-bold mb-0">
                      {Math.max(0, Number(selectedStock.quantity) - Number(form.quantity))} {selectedStock.unit}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default DistributeStock
