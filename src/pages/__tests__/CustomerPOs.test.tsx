import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CustomerPOs } from '../CustomerPOs';
import api from '../../lib/api';

// Mock Lucide icons
vi.mock('lucide-react', () => ({
    FileText: () => <div data-testid="file-text-icon" />,
    Plus: () => <div data-testid="plus-icon" />,
    Search: () => <div data-testid="search-icon" />,
    Edit2: () => <div data-testid="edit-icon" />,
    Trash2: () => <div data-testid="trash-icon" />,
    X: () => <div data-testid="x-icon" />,
    Eye: () => <div data-testid="eye-icon" />,
    Check: () => <div data-testid="check-icon" />,
    Upload: () => <div data-testid="upload-icon" />,
    Download: () => <div data-testid="download-icon" />,
}));

vi.mock('../../lib/api', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
        put: vi.fn(),
        delete: vi.fn(),
    },
}));

describe('CustomerPOs Page', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders list of customer POs', async () => {
        const mockPOs = [
            { id: '1', po_number: 'CPO-100', client: { name: 'Client A' }, status: 'Pending', total_amount: 5000, po_date: '2023-01-01' },
        ];

        (api.get as any).mockImplementation((url: string) => {
            if (url === '/customer-pos') return Promise.resolve({ data: mockPOs });
            return Promise.resolve({ data: [] });
        });

        render(<CustomerPOs />);

        await waitFor(() => {
            expect(screen.getByText('CPO-100')).toBeInTheDocument();
            expect(screen.getByText('Client A')).toBeInTheDocument();
        });
    });
});
