import { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, X, Check, Eye, Trash, Printer } from 'lucide-react';
import api from '../lib/api';

interface POItem {
  id?: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  line_total: number;
  drawing_no?: string;
  uom?: string;
}

interface VendorPO {
  id: string;
  po_number: string;
  vendor_id: string;
  vendor?: { name: string };
  customer_po_id?: string;
  customerPo?: { po_number: string };
  order_date: string;
  expected_delivery_date: string;
  status: string;
  total_amount: number;
  tax_amount: number;
  transport_amount: number;
  amount_in_advance: number;
  notes: string;
  items?: POItem[];
}

interface Vendor {
  id: string;
  name: string;
}

interface Product {
  id: string;
  name: string;
  price: number;
}

interface CustomerPO {
  id: string;
  po_number: string;
}

interface VendorPOsProps {
  onPrint?: (id: string) => void;
}

export function VendorPOs({ onPrint }: VendorPOsProps) {
  const [pos, setPos] = useState<VendorPO[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customerPOs, setCustomerPOs] = useState<CustomerPO[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPO, setEditingPO] = useState<VendorPO | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState({
    po_number: '',
    vendor_id: '',
    customer_po_id: '',
    order_date: new Date().toISOString().split('T')[0],
    expected_delivery_date: '',
    status: 'Pending',
    items: [] as POItem[],
    total_amount: 0,
    tax_amount: 0,
    transport_amount: 0,
    amount_in_advance: 0,
    notes: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [posRes, vendorsRes, productsRes, customerPOsRes] = await Promise.all([
        api.get('/vendor-pos'),
        api.get('/vendors'),
        api.get('/products'),
        api.get('/customer-pos'),
      ]);
      setPos(posRes.data);
      setVendors(vendorsRes.data);
      setProducts(productsRes.data);
      setCustomerPOs(customerPOsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotal = (items: POItem[], tax: number, transport: number) => {
    const itemsTotal = items.reduce((sum, item) => sum + (Number(item.quantity) * Number(item.unit_price)), 0);
    return itemsTotal + Number(tax) + Number(transport);
  };

  const handleAddItem = () => {
    setFormData({
      ...formData,
      items: [
        ...formData.items,
        { product_id: '', quantity: 1, unit_price: 0, line_total: 0, drawing_no: '', uom: 'Nos' }
      ]
    });
  };

  const handleRemoveItem = (index: number) => {
    const newItems = formData.items.filter((_, i) => i !== index);
    setFormData({ ...formData, items: newItems });
  };

  const handleItemChange = (index: number, field: keyof POItem, value: any) => {
    const newItems = [...formData.items];
    const item = { ...newItems[index], [field]: value };

    // Auto-fill price if product selected
    if (field === 'product_id') {
      const product = products.find(p => p.id === value);
      if (product) {
        item.unit_price = Number(product.price);
      }
    }

    // Recalculate line total
    item.line_total = Number(item.quantity) * Number(item.unit_price);

    newItems[index] = item;
    setFormData({ ...formData, items: newItems });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        order_date: new Date(formData.order_date).toISOString(),
        expected_delivery_date: formData.expected_delivery_date ? new Date(formData.expected_delivery_date).toISOString() : null,
      };

      if (editingPO) {
        const { data } = await api.put(`/vendor-pos/${editingPO.id}`, payload);
        setPos(pos.map((p) => (p.id === editingPO.id ? data : p)));
      } else {
        const { data } = await api.post('/vendor-pos', payload);
        setPos([data, ...pos]);
      }
      setShowModal(false);
      setEditingPO(null);
      resetForm();
    } catch (error) {
      console.error('Error saving PO:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this PO?')) {
      try {
        await api.delete(`/vendor-pos/${id}`);
        setPos(pos.filter((p) => p.id !== id));
      } catch (error) {
        console.error('Error deleting PO:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      po_number: '',
      vendor_id: '',
      customer_po_id: '',
      order_date: new Date().toISOString().split('T')[0],
      expected_delivery_date: '',
      status: 'Pending',
      items: [],
      total_amount: 0,
      tax_amount: 0,
      transport_amount: 0,
      amount_in_advance: 0,
      notes: '',
    });
  };

  const handleEdit = (po: VendorPO) => {
    setEditingPO(po);
    setFormData({
      po_number: po.po_number,
      vendor_id: po.vendor_id,
      customer_po_id: po.customer_po_id || '',
      order_date: po.order_date.split('T')[0],
      expected_delivery_date: po.expected_delivery_date ? po.expected_delivery_date.split('T')[0] : '',
      status: po.status,
      items: po.items || [],
      total_amount: po.total_amount,
      tax_amount: Number(po.tax_amount),
      transport_amount: Number(po.transport_amount),
      amount_in_advance: Number(po.amount_in_advance),
      notes: po.notes || '',
    });
    setShowModal(true);
  };

  const filteredPOs = pos.filter(
    (po) =>
      (po.po_number?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (po.vendor?.name?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  );

  const grandTotal = calculateTotal(formData.items, formData.tax_amount, formData.transport_amount);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Vendor Purchase Orders</h1>
        <button
          onClick={() => {
            setEditingPO(null);
            resetForm();
            setShowModal(true);
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          Create PO
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search POs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  PO Number
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Vendor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Project No (Cust PO)
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Advance Paid
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                    Loading POs...
                  </td>
                </tr>
              ) : filteredPOs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                    No POs found
                  </td>
                </tr>
              ) : (
                filteredPOs.map((po) => (
                  <tr key={po.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{po.po_number}</td>
                    <td className="px-6 py-4 text-gray-500">{po.vendor?.name}</td>
                    <td className="px-6 py-4 text-gray-500">{po.customerPo?.po_number || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      ${Number(po.total_amount).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      ${Number(po.amount_in_advance).toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${po.status === 'Received'
                          ? 'bg-green-100 text-green-800'
                          : po.status === 'Pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                          }`}
                      >
                        {po.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => onPrint?.(po.id)}
                        className="text-gray-600 hover:text-gray-900 mr-2"
                        title="Print PO"
                      >
                        <Printer className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleEdit(po)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(po.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-lg max-w-4xl w-full p-6 my-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">
                {editingPO ? 'Edit Vendor PO' : 'Create Vendor PO'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    PO Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.po_number}
                    onChange={(e) => setFormData({ ...formData, po_number: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Vendor *
                  </label>
                  <select
                    required
                    value={formData.vendor_id}
                    onChange={(e) => setFormData({ ...formData, vendor_id: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Vendor</option>
                    {vendors.map((vendor) => (
                      <option key={vendor.id} value={vendor.id}>
                        {vendor.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Project No (Customer PO)
                  </label>
                  <select
                    value={formData.customer_po_id}
                    onChange={(e) => setFormData({ ...formData, customer_po_id: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Customer PO Link</option>
                    {customerPOs.map((po) => (
                      <option key={po.id} value={po.id}>
                        {po.po_number}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Received">Received</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Order Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.order_date}
                    onChange={(e) => setFormData({ ...formData, order_date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Delivery Date
                  </label>
                  <input
                    type="date"
                    value={formData.expected_delivery_date}
                    onChange={(e) => setFormData({ ...formData, expected_delivery_date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Line Items Section */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium text-gray-900">Line Items</h3>
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" /> Add Item
                  </button>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 space-y-4">
                  {formData.items.map((item, index) => (
                    <div key={index} className="grid grid-cols-12 gap-2 items-end">
                      <div className="col-span-3">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Product</label>
                        <select
                          value={item.product_id}
                          onChange={(e) => handleItemChange(index, 'product_id', e.target.value)}
                          className="w-full px-2 py-1 text-sm border border-gray-300 rounded"
                        >
                          <option value="">Select Product</option>
                          {products.map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="col-span-2">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Drawing No</label>
                        <input
                          type="text"
                          value={item.drawing_no || ''}
                          onChange={(e) => handleItemChange(index, 'drawing_no', e.target.value)}
                          className="w-full px-2 py-1 text-sm border border-gray-300 rounded"
                        />
                      </div>
                      <div className="col-span-1">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Qty</label>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleItemChange(index, 'quantity', Number(e.target.value))}
                          className="w-full px-2 py-1 text-sm border border-gray-300 rounded"
                        />
                      </div>
                      <div className="col-span-1">
                        <label className="block text-xs font-medium text-gray-500 mb-1">UOM</label>
                        <input
                          type="text"
                          value={item.uom || ''}
                          onChange={(e) => handleItemChange(index, 'uom', e.target.value)}
                          className="w-full px-2 py-1 text-sm border border-gray-300 rounded"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Rate</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.unit_price}
                          onChange={(e) => handleItemChange(index, 'unit_price', Number(e.target.value))}
                          className="w-full px-2 py-1 text-sm border border-gray-300 rounded"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Total</label>
                        <div className="py-1 text-sm font-medium">
                          {((item.quantity || 0) * (item.unit_price || 0)).toFixed(2)}
                        </div>
                      </div>
                      <div className="col-span-1">
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(index)}
                          className="text-red-500 hover:text-red-700 p-1"
                        >
                          <Trash className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <div className="flex justify-end space-y-2">
                  <div className="w-64 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Subtotal:</span>
                      <span className="text-sm font-medium">
                        ${formData.items.reduce((sum, item) => sum + (Number(item.quantity) * Number(item.unit_price)), 0).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Transport:</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={formData.transport_amount}
                        onChange={(e) => setFormData({ ...formData, transport_amount: Number(e.target.value) })}
                        className="w-24 px-2 py-1 text-sm border border-gray-300 rounded text-right"
                      />
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Tax / GST:</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={formData.tax_amount}
                        onChange={(e) => setFormData({ ...formData, tax_amount: Number(e.target.value) })}
                        className="w-24 px-2 py-1 text-sm border border-gray-300 rounded text-right"
                      />
                    </div>
                    <div className="flex justify-between items-center border-t border-gray-200 pt-2">
                      <span className="text-sm font-medium text-gray-900">Grand Total:</span>
                      <span className="font-bold text-blue-600">${grandTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-sm text-gray-600">Advance Paid:</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={formData.amount_in_advance}
                        onChange={(e) => setFormData({ ...formData, amount_in_advance: Number(e.target.value) })}
                        className="w-24 px-2 py-1 text-sm border border-gray-300 rounded text-right"
                      />
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-sm font-medium text-red-600">Balance:</span>
                      <span className="font-bold text-red-600">${(grandTotal - formData.amount_in_advance).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows={2}
                />
              </div>

              <div className="flex justify-end pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="mr-3 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  {editingPO ? 'Update PO' : 'Create PO'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
