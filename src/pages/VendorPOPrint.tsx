import { useState, useMemo, useEffect } from 'react';
import api from '../lib/api';

interface POItem {
    description: string;
    quantity: number;
    unit_price: number;
    uom: string;
    line_total: number;
}

interface VendorPOPrintProps {
    id: string | null;
    onBack: () => void;
}

const numToWords = (n: number) => {
    if (n === 0) return "Zero Only";
    const units = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
    const teens = ["Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
    const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
    const convertGroup = (num: number): string => {
        let str = "";
        if (num >= 100) { str += units[Math.floor(num / 100)] + " Hundred "; num %= 100; }
        if (num >= 20) { str += tens[Math.floor(num / 10)] + " "; num %= 10; }
        if (num >= 10) { str += teens[num - 10] + " "; num = 0; }
        if (num > 0) { str += units[num] + " "; }
        return str;
    }
    let integerPart = Math.floor(n);
    let decimalPart = Math.round((n - integerPart) * 100);
    let words = "";
    if (integerPart >= 10000000) { words += convertGroup(Math.floor(integerPart / 10000000)) + "Crore "; integerPart %= 10000000; }
    if (integerPart >= 100000) { words += convertGroup(Math.floor(integerPart / 100000)) + "Lakh "; integerPart %= 100000; }
    if (integerPart >= 1000) { words += convertGroup(Math.floor(integerPart / 1000)) + "Thousand "; integerPart %= 1000; }
    words += convertGroup(integerPart);
    let result = "Indian Rupees " + words.trim();
    if (decimalPart > 0) result += " and " + convertGroup(decimalPart).trim() + " Paise";
    return result + " Only";
};

export function VendorPOPrint({ id, onBack }: VendorPOPrintProps) {
    const [loading, setLoading] = useState(true);

    // --- STATE VARIABLES ---
    const [poNumber, setPoNumber] = useState('');
    const [poDate, setPoDate] = useState('');

    // Header
    const [companyName, setCompanyName] = useState('ALTMH AUTOMATION LLP');
    const [companyEmail, setCompanyEmail] = useState('info@altmh.co.in');
    const [companyWebsite, setCompanyWebsite] = useState('www.altmh.co.in');
    const [companyLogo, setCompanyLogo] = useState('');
    const [watermark, setWatermark] = useState('');

    // Vendor
    const [vendorName, setVendorName] = useState('');
    const [vendorAddress, setVendorAddress] = useState('');
    const [vendorCode, setVendorCode] = useState('');
    const [vendorContact, setVendorContact] = useState('');
    const [vendorPhone, setVendorPhone] = useState('');
    const [vendorEmail, setVendorEmail] = useState('');
    const [vendorGSTIN, setVendorGSTIN] = useState('');

    // Purchaser
    const [purchaserName, setPurchaserName] = useState('ALTMH AUTOMATION LLP');
    const [purchaserContact, setPurchaserContact] = useState('');
    const [purchaserEmail, setPurchaserEmail] = useState('');
    const [purchaserPhone, setPurchaserPhone] = useState('');
    const [invoiceAddress, setInvoiceAddress] = useState('');
    const [deliveryAddress, setDeliveryAddress] = useState('');
    const [companyGSTIN, setCompanyGSTIN] = useState('');

    // Items
    const [items, setItems] = useState<POItem[]>([]);

    // Commercials
    const [deliveryDate, setDeliveryDate] = useState('');
    const [incoterms, setIncoterms] = useState('');
    const [packaging, setPackaging] = useState('Included in vendor scope');
    const [handling, setHandling] = useState('Included in vendor scope');
    const [dispatchMode, setDispatchMode] = useState('By Road/Courier');
    const [packingInstr, setPackingInstr] = useState('As per standard');
    const [insurance, setInsurance] = useState('NA');
    const [ldClause, setLdClause] = useState('NA');
    const [paymentTerms, setPaymentTerms] = useState('100% Advance');
    const [warranty, setWarranty] = useState('12 Months');

    // Footer
    const [footerAddress, setFooterAddress] = useState('Registered Office: 123, Industrial Area, MIDC, Pune, Maharashtra - 411001');
    const [footerContacts, setFooterContacts] = useState('Phone: +91 98765 43210 | Email: accounts@altmh.co.in');
    const [footerGST, setFooterGST] = useState('GSTIN: 27ABCDE1234F1Z5');
    const [footerQrCode, setFooterQrCode] = useState('');

    // Taxes
    const [taxType, setTaxType] = useState('local');
    const [cgstRate, setCgstRate] = useState(9);
    const [sgstRate, setSgstRate] = useState(9);

    const [termsAndConditions, setTermsAndConditions] = useState(`1. Disputes subject to local jurisdiction.\n2. Material must be new.`);
    const [preparedBy, setPreparedBy] = useState('John Doe');
    const [approvedBy, setApprovedBy] = useState('Jane Smith');
    const [preparedBySig, setPreparedBySig] = useState('');
    const [approvedBySig, setApprovedBySig] = useState('');

    useEffect(() => {
        const fetchPO = async () => {
            if (!id) return;
            try {
                const res = await api.get(`/vendor-pos/${id}`);
                const po = res.data;

                setPoNumber(po.po_number);
                setPoDate(new Date(po.order_date).toISOString().split('T')[0]);

                if (po.vendor) {
                    setVendorName(po.vendor.name || '');
                    setVendorAddress(po.vendor.address || '');
                    setVendorCode(po.vendor.code || '');
                    setVendorContact(po.vendor.contact_person || '');
                    setVendorPhone(po.vendor.phone || '');
                    setVendorEmail(po.vendor.email || '');
                    setVendorGSTIN(po.vendor.gst || '');
                    if (po.vendor.payment_terms) setPaymentTerms(po.vendor.payment_terms);
                }

                if (po.items) {
                    setItems(po.items.map((item: any) => ({
                        description: item.product ? item.product.name : 'Unknown Item',
                        quantity: Number(item.quantity),
                        unit_price: Number(item.unit_price),
                        uom: item.uom || 'Nos',
                        line_total: Number(item.line_total)
                    })));
                }

                if (po.expected_delivery_date) {
                    setDeliveryDate(new Date(po.expected_delivery_date).toLocaleDateString());
                }

            } catch (err) {
                console.error("Failed to fetch PO", err);
            } finally {
                setLoading(false);
            }
        };
        fetchPO();
    }, [id]);


    const adjustHeight = (e: any) => { e.target.style.height = "auto"; e.target.style.height = (e.target.scrollHeight) + "px"; };

    const handleItemChange = (i: number, f: string, v: any) => {
        const n: any = [...items];
        n[i][f] = v;
        if (f === 'quantity' || f === 'unit_price') {
            n[i].line_total = (parseFloat(n[i].quantity) || 0) * (parseFloat(n[i].unit_price) || 0);
        }
        setItems(n);
    };

    const addItem = () => setItems([...items, { description: '', quantity: 0, uom: 'Nos', unit_price: 0, line_total: 0 }]);
    const removeItem = (i: number) => setItems(items.filter((_, idx) => idx !== i));

    const totals = useMemo(() => {
        const subtotal = items.reduce((s, i) => s + (i.line_total || 0), 0);
        let cgst = 0, sgst = 0, igst = 0;
        if (taxType === 'local') { cgst = subtotal * (cgstRate / 100); sgst = subtotal * (sgstRate / 100); }
        else { igst = subtotal * ((Number(cgstRate) + Number(sgstRate)) / 100); }
        return { subtotal, cgst, sgst, igst, grandTotal: subtotal + cgst + sgst + igst };
    }, [items, cgstRate, sgstRate, taxType]);

    const priceInWords = totals.grandTotal > 0 ? numToWords(totals.grandTotal) : '';

    const handleImageUpload = (e: any, setter: any) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setter(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div>
            {/* --- EDIT PANEL --- */}
            <div className="no-print max-w-6xl mx-auto mb-4 p-4 bg-white shadow rounded mt-4 space-y-4">
                <div className="flex justify-between items-center border-b pb-2">
                    <button onClick={onBack} className="text-gray-600 hover:text-gray-900 font-medium">← Back to List</button>
                    <h2 className="text-xl font-bold">Purchase Order Settings</h2>
                    <div className="w-20"></div> {/* Spacer for centering */}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                    {/* STEP 1: HEADER & TAXES */}
                    <div className="border p-2 bg-gray-50 rounded space-y-2">
                        <h4 className="font-bold border-b pb-1">1. Header & Images</h4>
                        <input className="w-full border p-1" placeholder="Company Name" value={companyName} onChange={e => setCompanyName(e.target.value)} />
                        <input className="w-full border p-1" placeholder="Company Email" value={companyEmail} onChange={e => setCompanyEmail(e.target.value)} />
                        <input className="w-full border p-1" placeholder="Company Website" value={companyWebsite} onChange={e => setCompanyWebsite(e.target.value)} />
                        <input className="w-full border p-1" placeholder="PO No" value={poNumber} onChange={e => setPoNumber(e.target.value)} />
                        <input className="w-full border p-1" placeholder="PO Date" type="date" value={poDate} onChange={e => setPoDate(e.target.value)} />

                        {/* LOGO & WATERMARK UPLOAD */}
                        <div className="space-y-1 bg-white p-1 border rounded">
                            <label className="block font-semibold">Company Logo:</label>
                            <input className="w-full border p-1 mb-1" placeholder="Or paste Image URL" value={companyLogo} onChange={e => setCompanyLogo(e.target.value)} />
                            <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, setCompanyLogo)} className="w-full" />
                        </div>
                        <div className="space-y-1 bg-white p-1 border rounded">
                            <label className="block font-semibold">Watermark:</label>
                            <input className="w-full border p-1 mb-1" placeholder="Or paste Image URL" value={watermark} onChange={e => setWatermark(e.target.value)} />
                            <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, setWatermark)} className="w-full" />
                        </div>

                        <select className="w-full border p-1" value={taxType} onChange={e => setTaxType(e.target.value)}>
                            <option value="local">Local (CGST+SGST)</option>
                            <option value="interstate">Interstate (IGST)</option>
                        </select>
                        <div className="flex gap-1">
                            <input className="w-1/2 border p-1" type="number" placeholder="CGST%" value={cgstRate} onChange={e => setCgstRate(Number(e.target.value))} />
                            <input className="w-1/2 border p-1" type="number" placeholder="SGST%" value={sgstRate} onChange={e => setSgstRate(Number(e.target.value))} />
                        </div>
                    </div>

                    {/* STEP 2: VENDOR */}
                    <div className="border p-2 bg-green-50 rounded space-y-2">
                        <h4 className="font-bold border-b pb-1">2. Vendor Info</h4>
                        <input className="w-full border p-1" placeholder="Vendor Code" value={vendorCode} onChange={e => setVendorCode(e.target.value)} />
                        <input className="w-full border p-1" placeholder="Vendor Name" value={vendorName} onChange={e => setVendorName(e.target.value)} />
                        <input className="w-full border p-1" placeholder="GSTIN" value={vendorGSTIN} onChange={e => setVendorGSTIN(e.target.value)} />
                        <input className="w-full border p-1" placeholder="Contact Person" value={vendorContact} onChange={e => setVendorContact(e.target.value)} />
                        <input className="w-full border p-1" placeholder="Phone" value={vendorPhone} onChange={e => setVendorPhone(e.target.value)} />
                        <input className="w-full border p-1" placeholder="Email" value={vendorEmail} onChange={e => setVendorEmail(e.target.value)} />
                    </div>

                    {/* STEP 3: PURCHASER */}
                    <div className="border p-2 bg-blue-50 rounded space-y-2">
                        <h4 className="font-bold border-b pb-1">3. Purchaser Info</h4>
                        <input className="w-full border p-1" placeholder="Contact Person" value={purchaserName} onChange={e => setPurchaserName(e.target.value)} />
                        <input className="w-full border p-1" placeholder="Phone" value={purchaserPhone} onChange={e => setPurchaserPhone(e.target.value)} />
                        <input className="w-full border p-1" placeholder="Email" value={purchaserEmail} onChange={e => setPurchaserEmail(e.target.value)} />
                        <input className="w-full border p-1" placeholder="AltMH GSTIN" value={companyGSTIN} onChange={e => setCompanyGSTIN(e.target.value)} />
                        <textarea className="w-full border p-1" rows={2} placeholder="Invoice Addr" value={invoiceAddress} onChange={e => setInvoiceAddress(e.target.value)}></textarea>
                        <textarea className="w-full border p-1" rows={2} placeholder="Delivery Addr" value={deliveryAddress} onChange={e => setDeliveryAddress(e.target.value)}></textarea>
                    </div>

                    {/* STEP 4: FOOTER & SIGS */}
                    <div className="border p-2 bg-yellow-50 rounded space-y-2">
                        <h4 className="font-bold border-b pb-1">4. Footer & Signatories</h4>
                        <input className="w-full border p-1" placeholder="Footer Address" value={footerAddress} onChange={e => setFooterAddress(e.target.value)} />
                        <input className="w-full border p-1" placeholder="Footer Contacts" value={footerContacts} onChange={e => setFooterContacts(e.target.value)} />
                        <input className="w-full border p-1" placeholder="Footer GST" value={footerGST} onChange={e => setFooterGST(e.target.value)} />

                        {/* SIGNATURE UPLOADS */}
                        <div className="bg-white p-1 border rounded">
                            <label className="block font-semibold">Prepared By:</label>
                            <input className="w-full border p-1 mb-1" placeholder="Name" value={preparedBy} onChange={e => setPreparedBy(e.target.value)} />
                            <input className="w-full border p-1 mb-1" placeholder="Or paste Sig URL" value={preparedBySig} onChange={e => setPreparedBySig(e.target.value)} />
                            <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, setPreparedBySig)} className="w-full" />
                        </div>
                        <div className="bg-white p-1 border rounded">
                            <label className="block font-semibold">Approved By:</label>
                            <input className="w-full border p-1 mb-1" placeholder="Name" value={approvedBy} onChange={e => setApprovedBy(e.target.value)} />
                            <input className="w-full border p-1 mb-1" placeholder="Or paste Sig URL" value={approvedBySig} onChange={e => setApprovedBySig(e.target.value)} />
                            <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, setApprovedBySig)} className="w-full" />
                        </div>

                        <div className="bg-white p-1 border rounded">
                            <label className="block font-semibold">Footer QR Code:</label>
                            <input className="w-full border p-1 mb-1" placeholder="Or paste QR URL" value={footerQrCode} onChange={e => setFooterQrCode(e.target.value)} />
                            <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, setFooterQrCode)} className="w-full" />
                        </div>
                    </div>
                </div>

                {/* STEP 5: COMMERCIAL TERMS */}
                <details className="bg-purple-50 p-2 rounded border border-purple-200">
                    <summary className="font-bold text-purple-800 cursor-pointer">Step 5: Commercial Terms (All Fields)</summary>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mt-2 text-xs">
                        <input className="border p-1" placeholder="Payment Terms" value={paymentTerms} onChange={e => setPaymentTerms(e.target.value)} />
                        <input className="border p-1" placeholder="Delivery Date (Text)" value={deliveryDate} onChange={e => setDeliveryDate(e.target.value)} />
                        <input className="border p-1" placeholder="Packaging" value={packaging} onChange={e => setPackaging(e.target.value)} />
                        <input className="border p-1" placeholder="Handling Charges" value={handling} onChange={e => setHandling(e.target.value)} />
                        <input className="border p-1" placeholder="Incoterms" value={incoterms} onChange={e => setIncoterms(e.target.value)} />
                        <input className="border p-1" placeholder="Dispatch Mode" value={dispatchMode} onChange={e => setDispatchMode(e.target.value)} />
                        <input className="border p-1" placeholder="Packing Instr" value={packingInstr} onChange={e => setPackingInstr(e.target.value)} />
                        <input className="border p-1" placeholder="Insurance" value={insurance} onChange={e => setInsurance(e.target.value)} />
                        <input className="border p-1" placeholder="LD Clause" value={ldClause} onChange={e => setLdClause(e.target.value)} />
                        <input className="border p-1" placeholder="Warranty" value={warranty} onChange={e => setWarranty(e.target.value)} />
                    </div>
                </details>

                <button onClick={() => window.print()} className="w-full bg-blue-600 text-white py-2 font-bold rounded">🖨️ PRINT</button>
            </div>

            {/* --- A4 SHEET --- */}
            <div className="a4-sheet bg-white mx-auto shadow-lg relative flex flex-col" style={{ width: '210mm', minHeight: '297mm' }}>
                {watermark && <img src={watermark} className="watermark-container absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[70%] z-0 pointer-events-none opacity-[0.08] grayscale" />}

                <table className="w-full relative z-10 print:w-full">
                    {/* HEADER (REPEATS) */}
                    <thead>
                        <tr>
                            <td className="p-0 border-0">
                                {/* COLOR: #2546b3 (Royal Blue) */}
                                <div className="bg-[#2546b3] text-white px-8 py-5 w-full print:bg-[#2546b3] print:text-white">
                                    <div className="flex justify-between items-center">
                                        <div className="flex flex-col justify-center gap-0.5 text-white">
                                            {companyLogo && <img src={companyLogo} className="h-10 w-auto self-start bg-white rounded p-0.5 mb-1" />}
                                            <h1 className="text-2xl font-bold uppercase tracking-wide">{companyName}</h1>
                                            <div className="text-xs flex items-center gap-2"><span>✉️ {companyEmail}</span></div>
                                            <div className="text-xs flex items-center gap-2"><span>🌐 {companyWebsite}</span></div>
                                        </div>
                                        <div className="text-right text-white">
                                            <h2 className="text-2xl font-bold border-b-2 border-white pb-1 mb-1 uppercase tracking-wide">Purchase Order</h2>
                                            <div className="text-sm font-bold">NO: {poNumber}</div>
                                            <div className="text-xs">Date: {poDate}</div>
                                        </div>
                                    </div>
                                </div>
                                <div className="h-6 w-full bg-white"></div>
                            </td>
                        </tr>
                    </thead>

                    {/* BODY */}
                    <tbody className="text-xs">

                        {/* ADDRESS BLOCK */}
                        <tr>
                            <td className="px-10 pb-4">
                                <table className="address-table w-full border-collapse border border-black text-[11px]">
                                    <thead>
                                        <tr>
                                            <th className="w-1/2 text-center border border-black p-1 bg-white">VENDOR DETAILS (Vendor Code: {vendorCode})</th>
                                            <th className="w-1/2 text-center border border-black p-1 bg-white">PURCHASER DETAILS</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {/* NAMES */}
                                        <tr>
                                            <td className="font-bold text-center bg-gray-50 border border-black p-1">
                                                <input value={vendorName} onChange={e => setVendorName(e.target.value)} className="w-full text-center bg-transparent font-bold" />
                                            </td>
                                            <td className="font-bold text-center bg-gray-50 border border-black p-1">
                                                <input value={purchaserName} onChange={e => setPurchaserName(e.target.value)} className="w-full text-center bg-transparent font-bold" />
                                            </td>
                                        </tr>
                                        {/* ADDRESSES */}
                                        <tr>
                                            <td className="border border-black p-1 align-top">
                                                <span className="font-bold underline block mb-1">Vendor Address:</span>
                                                <textarea value={vendorAddress} onChange={e => setVendorAddress(e.target.value)} className="w-full bg-transparent resize-none h-16" />
                                            </td>
                                            <td className="border border-black p-1 align-top">
                                                <span className="font-bold underline block mb-1">Invoice Address:</span>
                                                <textarea value={invoiceAddress} onChange={e => setInvoiceAddress(e.target.value)} className="w-full bg-transparent resize-none h-16" />
                                            </td>
                                        </tr>
                                        {/* DELIVERY ADDR */}
                                        <tr>
                                            <td className="bg-gray-50 border border-black p-1"></td>
                                            <td className="border border-black p-1 align-top">
                                                <span className="font-bold underline block mb-1">Delivery Address:</span>
                                                <textarea value={deliveryAddress} onChange={e => setDeliveryAddress(e.target.value)} className="w-full bg-transparent resize-none h-12" />
                                            </td>
                                        </tr>
                                        {/* CONTACT PERSON */}
                                        <tr>
                                            <td className="border border-black p-1">
                                                <span className="font-bold underline block">Contact Person:</span>
                                                <input value={vendorContact} onChange={e => setVendorContact(e.target.value)} className="w-full bg-transparent mt-1" />
                                            </td>
                                            <td className="border border-black p-1">
                                                <span className="font-bold underline block">Contact Person:</span>
                                                <input value={purchaserContact} onChange={e => setPurchaserContact(e.target.value)} className="w-full bg-transparent mt-1" />
                                            </td>
                                        </tr>
                                        {/* EMAIL / PHONE */}
                                        <tr>
                                            <td className="border border-black p-1">
                                                <div className="flex"><span className="w-16 font-semibold">Email:</span> <input value={vendorEmail} onChange={e => setVendorEmail(e.target.value)} className="w-full bg-transparent" /></div>
                                                <div className="flex"><span className="w-16 font-semibold">Contact:</span> <input value={vendorPhone} onChange={e => setVendorPhone(e.target.value)} className="w-full bg-transparent" /></div>
                                            </td>
                                            <td className="border border-black p-1">
                                                <div className="flex"><span className="w-16 font-semibold">Email:</span> <input value={purchaserEmail} onChange={e => setPurchaserEmail(e.target.value)} className="w-full bg-transparent" /></div>
                                                <div className="flex"><span className="w-16 font-semibold">Contact:</span> <input value={purchaserPhone} onChange={e => setPurchaserPhone(e.target.value)} className="w-full bg-transparent" /></div>
                                            </td>
                                        </tr>
                                        {/* GSTIN */}
                                        <tr>
                                            <td className="border border-black p-1">
                                                <span className="font-bold">Vendor GSTIN: </span>
                                                <input value={vendorGSTIN} onChange={e => setVendorGSTIN(e.target.value)} className="bg-transparent font-bold" />
                                            </td>
                                            <td className="border border-black p-1">
                                                <span className="font-bold">AltMH GSTIN: </span>
                                                <input value={companyGSTIN} onChange={e => setCompanyGSTIN(e.target.value)} className="bg-transparent font-bold" />
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </td>
                        </tr>

                        {/* ITEMS TABLE */}
                        <tr>
                            <td className="px-10 py-2">
                                <table className="w-full border-collapse border border-black text-xs">
                                    <thead className="bg-gray-100">
                                        <tr>
                                            <th className="border border-black p-1 w-[5%]">S.No</th>
                                            <th className="border border-black p-1 w-[45%] text-left">Description</th>
                                            <th className="border border-black p-1 w-[10%]">Qty</th>
                                            <th className="border border-black p-1 w-[10%]">Unit</th>
                                            <th className="border border-black p-1 w-[15%] text-right">Unit Price</th>
                                            <th className="border border-black p-1 w-[15%] text-right">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {items.map((item, idx) => (
                                            <tr key={idx}>
                                                <td className="border border-black p-1 text-center align-top">{idx + 1}</td>
                                                <td className="border border-black p-1 align-top">
                                                    <textarea
                                                        value={item.description}
                                                        onChange={e => { handleItemChange(idx, 'description', e.target.value); adjustHeight(e); }}
                                                        className="w-full bg-transparent auto-expand-textarea resize-none overflow-hidden min-h-[1.2rem]"
                                                        placeholder="Item Description"
                                                    ></textarea>
                                                    <div className="no-print text-red-500 text-[9px] cursor-pointer" onClick={() => removeItem(idx)}>[Remove]</div>
                                                </td>
                                                <td className="border border-black p-1 text-center align-top"><input type="number" value={item.quantity} onChange={e => handleItemChange(idx, 'quantity', e.target.value)} className="w-full text-center bg-transparent" /></td>
                                                <td className="border border-black p-1 text-center align-top"><input value={item.uom} onChange={e => handleItemChange(idx, 'uom', e.target.value)} className="w-full text-center bg-transparent" /></td>
                                                <td className="border border-black p-1 text-right align-top"><input type="number" value={item.unit_price} onChange={e => handleItemChange(idx, 'unit_price', e.target.value)} className="w-full text-right bg-transparent" /></td>
                                                <td className="border border-black p-1 text-right align-top font-bold">₹{item.line_total.toFixed(2)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                <div className="no-print mt-1"><button onClick={addItem} className="text-green-600 font-bold text-xs">+ Add Item</button></div>
                            </td>
                        </tr>

                        {/* TOTALS */}
                        <tr>
                            <td className="px-10 pt-2">
                                <div className="flex justify-end">
                                    <div className="w-72 border border-black p-2 bg-gray-50 text-xs">
                                        <div className="flex justify-between mb-1"><span>Subtotal:</span> <span className="font-bold">₹{totals.subtotal.toFixed(2)}</span></div>
                                        {taxType === 'local' ? (
                                            <>
                                                <div className="flex justify-between mb-1"><span>CGST ({cgstRate}%):</span> <span>₹{totals.cgst.toFixed(2)}</span></div>
                                                <div className="flex justify-between mb-1"><span>SGST ({sgstRate}%):</span> <span>₹{totals.sgst.toFixed(2)}</span></div>
                                            </>
                                        ) : (
                                            <div className="flex justify-between mb-1"><span>IGST ({Number(cgstRate) + Number(sgstRate)}%):</span> <span>₹{totals.igst.toFixed(2)}</span></div>
                                        )}
                                        <div className="flex justify-between border-t border-black pt-1 font-bold text-blue-900 text-sm">
                                            <span>Grand Total:</span> <span>₹{totals.grandTotal.toFixed(2)}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="px-1 mt-2 text-xs font-bold italic border-b border-gray-300 pb-2">
                                    {priceInWords}
                                </div>
                            </td>
                        </tr>

                        {/* TERMS - EXPANDABLE TEXTAREAS */}
                        <tr>
                            <td className="px-10 py-4">
                                <div className="grid grid-cols-2 gap-8">
                                    <div>
                                        <h3 className="font-bold underline mb-2 text-xs">Commercial Terms</h3>
                                        <div className="grid grid-cols-2 gap-y-1 text-[10px]">
                                            <span className="font-semibold align-top">Payment:</span>
                                            <textarea value={paymentTerms} onChange={e => { setPaymentTerms(e.target.value); adjustHeight(e) }} className="bg-transparent auto-expand-textarea resize-none overflow-hidden min-h-[1.2rem]"></textarea>

                                            <span className="font-semibold align-top">Delivery:</span>
                                            <textarea value={deliveryDate} onChange={e => { setDeliveryDate(e.target.value); adjustHeight(e) }} className="bg-transparent auto-expand-textarea resize-none overflow-hidden min-h-[1.2rem]"></textarea>

                                            <span className="font-semibold align-top">Packaging:</span>
                                            <textarea value={packaging} onChange={e => { setPackaging(e.target.value); adjustHeight(e) }} className="bg-transparent auto-expand-textarea resize-none overflow-hidden min-h-[1.2rem]"></textarea>

                                            <span className="font-semibold align-top">Handling:</span>
                                            <textarea value={handling} onChange={e => { setHandling(e.target.value); adjustHeight(e) }} className="bg-transparent auto-expand-textarea resize-none overflow-hidden min-h-[1.2rem]"></textarea>

                                            <span className="font-semibold align-top">Warranty:</span>
                                            <textarea value={warranty} onChange={e => { setWarranty(e.target.value); adjustHeight(e) }} className="bg-transparent auto-expand-textarea resize-none overflow-hidden min-h-[1.2rem]"></textarea>

                                            <span className="font-semibold align-top">Incoterms:</span>
                                            <textarea value={incoterms} onChange={e => { setIncoterms(e.target.value); adjustHeight(e) }} className="bg-transparent auto-expand-textarea resize-none overflow-hidden min-h-[1.2rem]"></textarea>

                                            <span className="font-semibold align-top">Dispatch:</span>
                                            <textarea value={dispatchMode} onChange={e => { setDispatchMode(e.target.value); adjustHeight(e) }} className="bg-transparent auto-expand-textarea resize-none overflow-hidden min-h-[1.2rem]"></textarea>

                                            <span className="font-semibold align-top">Packing:</span>
                                            <textarea value={packingInstr} onChange={e => { setPackingInstr(e.target.value); adjustHeight(e) }} className="bg-transparent auto-expand-textarea resize-none overflow-hidden min-h-[1.2rem]"></textarea>

                                            <span className="font-semibold align-top">Insurance:</span>
                                            <textarea value={insurance} onChange={e => { setInsurance(e.target.value); adjustHeight(e) }} className="bg-transparent auto-expand-textarea resize-none overflow-hidden min-h-[1.2rem]"></textarea>

                                            <span className="font-semibold align-top">LD Clause:</span>
                                            <textarea value={ldClause} onChange={e => { setLdClause(e.target.value); adjustHeight(e) }} className="bg-transparent auto-expand-textarea resize-none overflow-hidden min-h-[1.2rem]"></textarea>
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="font-bold underline mb-2 text-xs">Terms & Conditions</h3>
                                        <textarea value={termsAndConditions} onChange={e => setTermsAndConditions(e.target.value)} className="w-full text-[10px] bg-transparent resize-none h-32 border border-gray-200 p-1"></textarea>
                                    </div>
                                </div>
                            </td>
                        </tr>

                        {/* SIGNATURES */}
                        <tr>
                            <td className="px-10 pb-10">
                                <div className="flex justify-between mt-8">
                                    <div className="text-center w-40">
                                        <div className="h-10 mb-1 flex justify-center">{preparedBySig && <img src={preparedBySig} className="h-full object-contain" />}</div>
                                        <div className="border-t border-black pt-1"><p className="font-bold text-sm">{preparedBy}</p><p className="text-[10px]">Prepared By</p></div>
                                    </div>
                                    <div className="text-center w-40">
                                        <div className="h-10 mb-1 flex justify-center">{approvedBySig && <img src={approvedBySig} className="h-full object-contain" />}</div>
                                        <div className="border-t border-black pt-1"><p className="font-bold text-sm">{approvedBy}</p><p className="text-[10px]">Authorized Signatory</p></div>
                                    </div>
                                </div>
                            </td>
                        </tr>
                    </tbody>

                    {/* FOOTER SPACER */}
                    <tfoot><tr><td className="p-0 border-0"><div className="h-[120px] w-full"></div></td></tr></tfoot>
                </table>

                {/* FIXED FOOTER (VISUAL) */}
                <div className="fixed-footer-visual w-full absolute bottom-0 left-0 print:fixed print:bottom-0 print:left-0">
                    <div className="bg-[#1e3a8a] text-white px-10 py-4 print:bg-[#1e3a8a] print:text-white">
                        <h2 className="font-bold text-sm mb-1">{companyName}</h2>
                        <div className="text-[10px] opacity-90 space-y-0.5">
                            <p>{footerAddress}</p>
                            <p>{footerGST}</p>
                            <p>{footerContacts}</p>
                        </div>
                        {footerQrCode && <div className="absolute right-10 top-4 bg-white p-1"><img src={footerQrCode} className="h-12 w-12" /></div>}
                    </div>
                    {/* THE YELLOW STRIP */}
                    <div className="h-4 bg-[#fbbf24] w-full print:bg-[#fbbf24]"></div>
                </div>

            </div>

            <style>{`
                @media print {
                    .no-print { display: none !important; }
                    .a4-sheet { 
                        box-shadow: none; 
                        margin: 0; 
                        width: 100%; 
                        height: auto; 
                        min-height: auto; 
                    }
                    body { 
                        background: white; 
                    }
                    /* Ensure background colors are printed */
                    * {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    thead { display: table-header-group; } 
                    tfoot { display: table-footer-group; }
                    tr { page-break-inside: avoid; }
                    
                    /* FIXED FOOTER Positioning for Print */
                    .fixed-footer-visual {
                        position: fixed;
                        bottom: 0;
                        left: 0;
                        width: 100%;
                        z-index: 50;
                    }
                }
            `}</style>
        </div>
    );
}
