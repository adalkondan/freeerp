import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Vendors } from '../Vendors';
import api from '../../lib/api';

// Mock Lucide icons
vi.mock('lucide-react', () => ({
    Building2: () => <div data-testid="building-icon" />,
    Plus: () => <div data-testid="plus-icon" />,
    Search: () => <div data-testid="search-icon" />,
    Edit2: () => <div data-testid="edit-icon" />,
    Trash2: () => <div data-testid="trash-icon" />,
    X: () => <div data-testid="x-icon" />,
    Phone: () => <div data-testid="phone-icon" />,
    Mail: () => <div data-testid="mail-icon" />,
    Check: () => <div data-testid="check-icon" />,
}));

vi.mock('../../lib/api', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
        put: vi.fn(),
        delete: vi.fn(),
    },
}));

describe('Vendors Page', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders list of vendors', async () => {
        const mockVendors = [
            { id: '1', name: 'Vendor One', contact_person: 'John Doe', email: 'john@vendor.com', phone: '1234567890', vendor_code: 'V001', status: 'Active' },
        ];
        (api.get as any).mockResolvedValue({ data: mockVendors });

        render(<Vendors />);

        await waitFor(() => {
            expect(screen.getByText('Vendor One')).toBeInTheDocument();
            expect(screen.getByText('John Doe')).toBeInTheDocument();
            expect(screen.getByText('V001')).toBeInTheDocument();
        });
    });
});
