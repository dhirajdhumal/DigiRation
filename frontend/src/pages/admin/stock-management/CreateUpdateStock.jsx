import { useEffect, useState } from 'react'

const STOCK_URL = 'https://digiration-api.onrender.com/stock'

const emptyForm = {
  itemName: '',
  category: 'Rice',
  quantity: '',
  unit: 'kg',
  reorderLevel: '',
}

const CreateUpdateStock = () => {
  const [stockItems, setStockItems] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  const loadStock = async () => {
    setLoading(true)
    setMessage('')

    try {
      const response = await fetch(STOCK_URL)
      if (!response.ok) throw new Error(`Failed to load stock (${response.status})`)

      const data = await response.json()
      setStockItems(data)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadStock()
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')

    const quantity = Number(form.quantity)
    const reorderLevel = Number(form.reorderLevel)

    if (quantity < 0 || reorderLevel < 0) {
      setMessage('Quantity and reorder level cannot be negative.')
      return
    }

    const duplicate = stockItems.find(
      (item) => item.itemName.toLowerCase() === form.itemName.trim().toLowerCase() && item.id !== editingId,
    )

    if (duplicate) {
      setMessage('This stock item already exists.')
      return
    }

    const payload = {
      itemName: form.itemName.trim(),
      category: form.category,
      quantity,
      unit: form.unit,
      reorderLevel,
      updatedAt: new Date().toISOString(),
    }

    try {
      const response = await fetch(editingId ? `${STOCK_URL}/${editingId}` : STOCK_URL, {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!response.ok) throw new Error(`Failed to save stock (${response.status})`)

      setMessage(editingId ? 'Stock item updated successfully.' : 'Stock item added successfully.')
      resetForm()
      await loadStock()
    } catch (error) {
      setMessage(error.message)
    }
  }

  const handleEdit = (item) => {
    setEditingId(item.id)
    setForm({
      itemName: item.itemName,
      category: item.category || 'Rice',
      quantity: String(item.quantity),
      unit: item.unit || 'kg',
      reorderLevel: String(item.reorderLevel ?? 0),
    })
    setMessage('')
  }

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete ${item.itemName} from stock?`)) return

    setMessage('')
    try {
      const response = await fetch(`${STOCK_URL}/${item.id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error(`Failed to delete stock (${response.status})`)

      setStockItems((current) => current.filter((stockItem) => stockItem.id !== item.id))
      if (editingId === item.id) resetForm()
      setMessage('Stock item deleted successfully.')
    } catch (error) {
      setMessage(error.message)
    }
  }

  const visibleStock = stockItems.filter((item) => {
    const term = search.trim().toLowerCase()
    if (!term) return true

    return `${item.itemName} ${item.category} ${item.unit}`.toLowerCase().includes(term)
  })

  const lowStockCount = stockItems.filter((item) => Number(item.quantity) <= Number(item.reorderLevel)).length

  return (
    <div className="main-background px-3 py-4" style={{ minHeight: '100vh' }}>
      <div className="container-xl">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="heading-text mb-1">Stock Management</h2>
            <p className="secondary-text mb-0">Create, update, and monitor ration inventory.</p>
          </div>
          <div className="card-background border rounded px-3 py-2 text-center">
            <strong className="heading-text d-block">{lowStockCount}</strong>
            <small className="secondary-text">Low stock items</small>
          </div>
        </div>

        {message && <div className="alert alert-light border" role="status">{message}</div>}

        <div className="row g-4">
          <div className="col-lg-4">
            <div className="form-container">
              <h4 className="heading-text mb-3">{editingId ? 'Update Stock' : 'Add Stock'}</h4>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label" htmlFor="stock-item-name">Item name</label>
                  <input
                    id="stock-item-name"
                    className="form-input"
                    name="itemName"
                    value={form.itemName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label" htmlFor="stock-category">Category</label>
                  <select id="stock-category" className="form-input" name="category" value={form.category} onChange={handleChange}>
                    <option value="Rice">Rice</option>
                    <option value="Wheat">Wheat</option>
                    <option value="Sugar">Sugar</option>
                    <option value="Oil">Oil</option>
                    <option value="Pulses">Pulses</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-7">
                    <label className="form-label" htmlFor="stock-quantity">Quantity</label>
                    <input
                      id="stock-quantity"
                      className="form-input"
                      name="quantity"
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.quantity}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-5">
                    <label className="form-label" htmlFor="stock-unit">Unit</label>
                    <select id="stock-unit" className="form-input" name="unit" value={form.unit} onChange={handleChange}>
                      <option value="kg">kg</option>
                      <option value="litre">litre</option>
                      <option value="packet">packet</option>
                    </select>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="form-label" htmlFor="stock-reorder-level">Reorder level</label>
                  <input
                    id="stock-reorder-level"
                    className="form-input"
                    name="reorderLevel"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.reorderLevel}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="d-flex gap-2">
                  <button className="primary-button flex-grow-1" type="submit">
                    {editingId ? 'Save Changes' : 'Add Stock'}
                  </button>
                  {editingId && (
                    <button className="outline-button" type="button" onClick={resetForm}>Cancel</button>
                  )}
                </div>
              </form>
            </div>
          </div>

          <div className="col-lg-8">
            <div className="form-container">
              <div className="d-flex justify-content-between align-items-center gap-3 mb-3">
                <h4 className="heading-text mb-0">Inventory</h4>
                <input
                  className="form-input"
                  style={{ maxWidth: '260px' }}
                  type="search"
                  placeholder="Search stock"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              {loading ? (
                <p className="secondary-text mb-0">Loading stock...</p>
              ) : visibleStock.length === 0 ? (
                <p className="secondary-text mb-0">No stock items found.</p>
              ) : (
                <div className="table-responsive">
                  <table className="table align-middle mb-0">
                    <thead>
                      <tr className="table-header">
                        <th className="p-3">Item</th>
                        <th className="p-3">Category</th>
                        <th className="p-3">Available</th>
                        <th className="p-3">Reorder level</th>
                        <th className="p-3 text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleStock.map((item) => {
                        const isLowStock = Number(item.quantity) <= Number(item.reorderLevel)
                        return (
                          <tr className="table-row" key={item.id}>
                            <td className="p-3 fw-semibold">{item.itemName}</td>
                            <td className="p-3">{item.category}</td>
                            <td className="p-3">
                              <span className={isLowStock ? 'text-danger fw-semibold' : 'fw-semibold'}>
                                {item.quantity} {item.unit}
                              </span>
                            </td>
                            <td className="p-3">{item.reorderLevel} {item.unit}</td>
                            <td className="p-3 text-end">
                              <button className="outline-button py-2 px-3 me-2" type="button" onClick={() => handleEdit(item)}>Edit</button>
                              <button className="secondary-button py-2 px-3" type="button" onClick={() => handleDelete(item)}>Delete</button>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CreateUpdateStock
