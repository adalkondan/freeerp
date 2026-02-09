import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Inventory } from '../Inventory';
import api from '../../lib/api';

// Mock Lucide icons to avoid rendering issues
vi.mock('lucide-react', () => ({
    Package: () => <div data-testid="package-icon" />,
    Plus: () => <div data-testid="plus-icon" />,
    Search: () => <div data-testid="search-icon" />,
    Edit2: () => <div data-testid="edit-icon" />,
    Trash2: () => <div data-testid="trash-icon" />,
    X: () => <div data-testid="x-icon" />,
    Upload: () => <div data-testid="upload-icon" />,
    Download: () => <div data-testid="download-icon" />,
    AlertTriangle: () => <div data-testid="alert-triangle-icon" />,
    Check: () => <div data-testid="check-icon" />,
}));

// Mock API
vi.mock('../../lib/api', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
        put: vi.fn(),
        delete: vi.fn(),
    },
}));

describe('Inventory Page', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders loading state initially', async () => {
        (api.get as any).mockImplementation(() => new Promise(() => { })); // Never resolves
        render(<Inventory />);
        expect(screen.getByText(/loading inventory/i)).toBeInTheDocument();
    });

    it.skip('renders list of products after fetching', async () => {
        const mockProducts = [
            { id: '1', name: 'Product A', sku: 'SKU-001', category: 'Cat A', quantity: 10, unit_price: 100, min_stock_level: 5, status: 'Active' },
            { id: '2', name: 'Product B', sku: 'SKU-002', category: 'Cat B', quantity: 20, unit_price: 200, min_stock_level: 5, status: 'Active' },
        ];
        (api.get as any).mockImplementation((url: string) => {
            if (url === '/products') return Promise.resolve({ data: mockProducts });
            if (url === '/vendors') return Promise.resolve({ data: [] });
            return Promise.resolve({ data: [] });
        });

        render(<Inventory />);

        await waitFor(() => {
            expect(screen.getByText('Product A')).toBeInTheDocument();
            expect(screen.getByText('SKU-001')).toBeInTheDocument();
            expect(screen.getByText('Product B')).toBeInTheDocument();
        });
    });
});
