import { useState } from 'react';
import { useAuth } from './contexts/AuthContext';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { Inventory } from './pages/Inventory';
import { Clients } from './pages/Clients';
import { Vendors } from './pages/Vendors';
import { CustomerPOs } from './pages/CustomerPOs';
import { VendorPOs } from './pages/VendorPOs';
import { VendorPOPrint } from './pages/VendorPOPrint';
import { Payments } from './pages/Payments';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';

function App() {
  const { user } = useAuth();
  const [showRegister, setShowRegister] = useState(false);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [selectedPOId, setSelectedPOId] = useState<string | null>(null);

  if (!user) {
    return (
      <ProtectedRoute>
        {showRegister ? (
          <Register onToggle={() => setShowRegister(false)} />
        ) : (
          <Login onToggle={() => setShowRegister(true)} />
        )}
      </ProtectedRoute>
    );
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'inventory':
        return <Inventory />;
      case 'clients':
        return <Clients />;
      case 'vendors':
        return <Vendors />;
      case 'customer-pos':
        return <CustomerPOs />;
      case 'vendor-pos':
        return <VendorPOs onPrint={(id) => { setSelectedPOId(id); setCurrentPage('vendor-pos-print'); }} />;
      case 'vendor-pos-print':
        return <VendorPOPrint id={selectedPOId} onBack={() => setCurrentPage('vendor-pos')} />;
      case 'payments':
        return <Payments />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout currentPage={currentPage} onNavigate={setCurrentPage}>
      {renderPage()}
    </Layout>
  );
}

export default App;
