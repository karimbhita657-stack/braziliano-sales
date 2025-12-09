import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import POS from './components/POS';
import Management from './pages/Management';
import Installments from './pages/Installments';
import Inventory from './pages/Inventory';
import Customers from './pages/Customers';
import Suppliers from './pages/Suppliers';
import Reports from './pages/Reports';
import Manufacturing from './pages/Manufacturing';
import InvoiceViewer from './pages/InvoiceViewer';
import Expenses from './pages/Expenses';
import Users from './pages/Users';
import Settings from './pages/Settings';
import CreateInvoice from './pages/CreateInvoice';
import Purchases from './pages/Purchases';
import Login from './pages/Login';
import Shortages from './pages/Shortages';
import Profile from './pages/Profile';
import ShiftManagement from './pages/ShiftManagement';
import Help from './pages/Help';
import Quotations from './pages/Quotations';
import Maintenance from './pages/Maintenance';
import HR from './pages/HR';
import TaxReport from './pages/TaxReport';
import Delivery from './pages/Delivery';
import Tasks from './pages/Tasks';
import TeamChat from './pages/TeamChat';
import Cheques from './pages/Cheques';
import PurchaseReturns from './pages/PurchaseReturns';
import Treasury from './pages/Treasury';
import { db } from './services/dataService';
import { ShieldAlert } from 'lucide-react';

const Unauthorized: React.FC = () => (
  <div className="flex flex-col items-center justify-center h-full text-center">
    <ShieldAlert size={64} className="text-red-500 mb-4" />
    <h2 className="text-2xl font-bold text-gray-800">غير مصرح لك بالدخول</h2>
    <p className="text-gray-500 mt-2">عذراً، ليس لديك الصلاحيات الكافية لعرض هذه الصفحة.</p>
  </div>
);

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [currentHash, setCurrentHash] = useState(window.location.hash);
  const user = db.getCurrentUser();

  useEffect(() => {
    setIsAuthenticated(db.checkAuth());
    const handleHashChange = () => {
      setCurrentHash(window.location.hash);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Public Routes (Invoice Viewer)
  if (currentHash.startsWith('#/invoice/')) {
    return <InvoiceViewer />;
  }

  // Auth Guard
  if (!isAuthenticated) {
    return <Login onLogin={() => setIsAuthenticated(true)} />;
  }

  // Role Guard Helper
  const ProtectedRoute = ({
    component,
    allowedRoles,
  }: {
    component: React.ReactNode;
    allowedRoles: string[];
  }) => {
    if (!user || !allowedRoles.includes(user.role)) {
      return <Unauthorized />;
    }
    return <>{component}</>;
  };

  const renderContent = () => {
    // Define Roles
    const ALL = ['admin', 'manager', 'cashier'];
    const MGR = ['admin', 'manager'];
    const ADM = ['admin'];

    switch (activeTab) {
      case 'dashboard':
        return <ProtectedRoute allowedRoles={ALL} component={<Dashboard />} />;
      case 'pos':
        return <ProtectedRoute allowedRoles={ALL} component={<POS />} />;
      case 'shifts':
        return <ProtectedRoute allowedRoles={ALL} component={<ShiftManagement />} />;
      case 'create_invoice':
        return <ProtectedRoute allowedRoles={ALL} component={<CreateInvoice />} />;
      case 'delivery':
        return <ProtectedRoute allowedRoles={ALL} component={<Delivery />} />;
      case 'chat':
        return <ProtectedRoute allowedRoles={ALL} component={<TeamChat />} />;
      case 'tasks':
        return <ProtectedRoute allowedRoles={ALL} component={<Tasks />} />;
      case 'quotations':
        return <ProtectedRoute allowedRoles={ALL} component={<Quotations />} />;
      case 'maintenance':
        return <ProtectedRoute allowedRoles={ALL} component={<Maintenance />} />;
      case 'customers':
        return <ProtectedRoute allowedRoles={ALL} component={<Customers />} />;
      case 'inventory':
        return <ProtectedRoute allowedRoles={MGR} component={<Inventory />} />; // Manager+ can edit stock

      // Manager & Admin
      case 'treasury':
        return <ProtectedRoute allowedRoles={MGR} component={<Treasury />} />;
      case 'purchases':
        return <ProtectedRoute allowedRoles={MGR} component={<Purchases />} />;
      case 'purchase_returns':
        return <ProtectedRoute allowedRoles={MGR} component={<PurchaseReturns />} />;
      case 'installments':
        return <ProtectedRoute allowedRoles={MGR} component={<Installments />} />;
      case 'cheques':
        return <ProtectedRoute allowedRoles={MGR} component={<Cheques />} />;
      case 'suppliers':
        return <ProtectedRoute allowedRoles={MGR} component={<Suppliers />} />;
      case 'shortages':
        return <ProtectedRoute allowedRoles={MGR} component={<Shortages />} />;
      case 'reports':
        return <ProtectedRoute allowedRoles={MGR} component={<Reports />} />;
      case 'manufacturing':
        return <ProtectedRoute allowedRoles={MGR} component={<Manufacturing />} />;
      case 'expenses':
        return <ProtectedRoute allowedRoles={MGR} component={<Expenses />} />;

      // Admin Only
      case 'management':
        return <ProtectedRoute allowedRoles={ADM} component={<Management />} />;
      case 'users':
        return <ProtectedRoute allowedRoles={ADM} component={<Users />} />;
      case 'hr':
        return <ProtectedRoute allowedRoles={ADM} component={<HR />} />;
      case 'tax_report':
        return <ProtectedRoute allowedRoles={ADM} component={<TaxReport />} />;
      case 'settings':
        return <ProtectedRoute allowedRoles={ADM} component={<Settings />} />;

      case 'profile':
        return <Profile />;
      case 'help':
        return <Help />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
    </Layout>
  );
};

export default App;
