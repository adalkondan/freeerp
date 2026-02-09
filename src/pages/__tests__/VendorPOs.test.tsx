import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { VendorPOs } from '../VendorPOs';
import api from '../../lib/api';

// Mock API
vi.mock('../../lib/api', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
        put: vi.fn(),
        delete: vi.fn(),
    },
}));

describe('VendorPOs Page', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders loading state initially', () => {
        (api.get as any).mockImplementation(() => new Promise(() => { })); // Never resolves
        render(<VendorPOs />);
        expect(screen.getByText(/loading pos/i)).toBeInTheDocument();
    });

    it('renders list of POs after fetching', async () => {
        const mockPOs = [
            { id: '1', po_number: 'PO-123', vendor: { name: 'Vendor A' }, status: 'Pending', total_amount: 1000, amount_in_advance: 0 },
            { id: '2', po_number: 'PO-456', vendor: { name: 'Vendor B' }, status: 'Received', total_amount: 2000, amount_in_advance: 500 },
        ];
        (api.get as any).mockResolvedValue({ data: mockPOs });

        // Mock other calls
        (api.get as any).mockResolvedValueOnce({ data: mockPOs }) // POS
            .mockResolvedValueOnce({ data: [] }) // Vendors
            .mockResolvedValueOnce({ data: [] }) // Products
            .mockResolvedValueOnce({ data: [] }); // Customer POs

        render(<VendorPOs />);

        await waitFor(() => {
            expect(screen.getByText('PO-123')).toBeInTheDocument();
            expect(screen.getByText('PO-456')).toBeInTheDocument();
        });
    });

    it('displays print button for each PO', async () => {
        const mockPOs = [
            { id: '1', po_number: 'PO-123', vendor: { name: 'Vendor A' }, status: 'Pending', total_amount: 1000 },
        ];
        (api.get as any).mockResolvedValue({ data: mockPOs });
        // Mock other calls in order: pos, vendors, products, customerPOs
        (api.get as any).mockImplementation((url: string) => {
            if (url === '/vendor-pos') return Promise.resolve({ data: mockPOs });
            return Promise.resolve({ data: [] });
        });

        render(<VendorPOs onPrint={vi.fn()} />);

        await waitFor(() => {
            expect(screen.getByTitle('Print PO')).toBeInTheDocument();
        });
    });
});
