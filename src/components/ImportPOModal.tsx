import { useState, useRef } from 'react';
import { X, Upload, ArrowRight, AlertCircle } from 'lucide-react';
import * as XLSX from 'xlsx';

interface POItem {
    description: string;
    quantity: number;
    unit_price: number;
    uom: string;
    line_total: number;
}

interface ImportPOModalProps {
    onClose: () => void;
    onImport: (items: POItem[]) => void;
}

export function ImportPOModal({ onClose, onImport }: ImportPOModalProps) {
    const [step, setStep] = useState<1 | 2>(1);
    const [file, setFile] = useState<File | null>(null);
    const [data, setData] = useState<any[][]>([]);
    const [headers, setHeaders] = useState<string[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [mapping, setMapping] = useState({
        description: '',
        quantity: '',
        unit_price: '',
        uom: '',
    });

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
            parseFile(selectedFile);
        }
    };

    const parseFile = (file: File) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const binaryStr = e.target?.result;
            const workbook = XLSX.read(binaryStr, { type: 'binary' });
            const sheetName = workbook.SheetNames[0];
            const sheet = workbook.Sheets[sheetName];
            const jsonData = XLSX.utils.sheet_to_json(sheet, { header: 1 });

            if (jsonData.length > 0) {
                setData(jsonData as any[][]);
                // Assume first row is header
                const headerRow = jsonData[0] as string[];
                setHeaders(headerRow.map((h, i) => h || `Column ${i + 1}`));
                setStep(2);
            }
        };
        reader.readAsBinaryString(file);
    };

    const handleImport = () => {
        // Skip header row (index 0) and map data
        const mappedItems: POItem[] = data.slice(1).map((row) => {
            const descIndex = headers.indexOf(mapping.description);
            const qtyIndex = headers.indexOf(mapping.quantity);
            const priceIndex = headers.indexOf(mapping.unit_price);
            const uomIndex = headers.indexOf(mapping.uom);

            const quantity = qtyIndex !== -1 ? Number(row[qtyIndex]) || 0 : 1;
            const unit_price = priceIndex !== -1 ? Number(row[priceIndex]) || 0 : 0;

            return {
                description: descIndex !== -1 ? String(row[descIndex] || '') : '',
                quantity,
                unit_price,
                uom: uomIndex !== -1 ? String(row[uomIndex] || '') : 'Nos',
                line_total: quantity * unit_price,
            };
        }).filter(item => item.description || item.quantity > 0); // Filter out empty rows

        onImport(mappedItems);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-lg max-w-2xl w-full p-6">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-gray-900">Import Items from File</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {step === 1 ? (
                    <div className="space-y-6">
                        <div
                            className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-blue-500 transition-colors cursor-pointer"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                            <p className="text-gray-600 font-medium">Click to upload Excel or CSV file</p>
                            <p className="text-sm text-gray-400 mt-2">Supported formats: .xlsx, .xls, .csv</p>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                className="hidden"
                                accept=".xlsx,.xls,.csv"
                            />
                        </div>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div className="bg-blue-50 p-4 rounded-lg flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                            <div className="text-sm text-blue-700">
                                <p className="font-medium">Map your file columns to system fields</p>
                                <p>Select the column from your file that matches the item details.</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description / Item Name *</label>
                                <select
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    value={mapping.description}
                                    onChange={(e) => setMapping({ ...mapping, description: e.target.value })}
                                >
                                    <option value="">Select Column</option>
                                    {headers.map(h => <option key={h} value={h}>{h}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity *</label>
                                <select
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    value={mapping.quantity}
                                    onChange={(e) => setMapping({ ...mapping, quantity: e.target.value })}
                                >
                                    <option value="">Select Column</option>
                                    {headers.map(h => <option key={h} value={h}>{h}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Unit Price / Rate *</label>
                                <select
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    value={mapping.unit_price}
                                    onChange={(e) => setMapping({ ...mapping, unit_price: e.target.value })}
                                >
                                    <option value="">Select Column</option>
                                    {headers.map(h => <option key={h} value={h}>{h}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">UOM (Optional)</label>
                                <select
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    value={mapping.uom}
                                    onChange={(e) => setMapping({ ...mapping, uom: e.target.value })}
                                >
                                    <option value="">Select Column</option>
                                    {headers.map(h => <option key={h} value={h}>{h}</option>)}
                                </select>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                            <button
                                onClick={() => setStep(1)}
                                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                            >
                                Back
                            </button>
                            <button
                                onClick={handleImport}
                                disabled={!mapping.description || !mapping.quantity}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Import Items <ArrowRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
