import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import { SidebarProvider } from './context/SidebarContext';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import ForgotPassword from './pages/ForgotPassword';
import AppLayout from './components/AppLayout';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import NewCustomer from './pages/NewCustomer';
import CustomerDetail from './pages/CustomerDetail';
import Suppliers from './pages/Suppliers';
import SupplierDetail from './pages/SupplierDetail';
import Products from './pages/Products';
import PurchasingContainers from './pages/PurchasingContainers';
import WorkerTransfers from './pages/WorkerTransfers';
import WarehouseTransfers from './pages/WarehouseTransfers';
import Proformas from './pages/Proformas';
import StockOpenings from './pages/StockOpenings';
import Settings from './pages/Settings';
import Warehouses from './pages/Warehouses';
import ProductExchange from './pages/ProductExchange';
import SalesInvoices from './pages/SalesInvoices';
import InvoiceDetail from './pages/InvoiceDetail';
import Statement from './pages/Statement';
import Returns from './pages/Returns';
import Collections from './pages/Collections';
import Cashboxes from './pages/Cashboxes';
import Expenses from './pages/Expenses';
import Reports from './pages/Reports';
import DefaultAI from './pages/DefaultAI';
import WhatsAppAgent from './pages/WhatsAppAgent';
import UsersPermissions from './pages/UsersPermissions';
import AuditLog from './pages/AuditLog';

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <SidebarProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/customers/new" element={<NewCustomer />} />
              <Route path="/customers/:id" element={<CustomerDetail />} />
              <Route path="/suppliers" element={<Suppliers />} />
              <Route path="/suppliers/:id" element={<SupplierDetail />} />
              <Route path="/products" element={<Products />} />
              <Route path="/purchasing" element={<PurchasingContainers />} />
              <Route path="/worker-transfers" element={<WorkerTransfers />} />
              <Route path="/warehouse-transfers" element={<WarehouseTransfers />} />
              <Route path="/stock-openings" element={<StockOpenings />} />
              <Route path="/warehouses" element={<Warehouses />} />
              <Route path="/product-exchange" element={<ProductExchange />} />
              <Route path="/proformas" element={<Proformas />} />
              <Route path="/sales-invoices" element={<SalesInvoices />} />
              <Route path="/sales-invoices/:id" element={<InvoiceDetail />} />
              <Route path="/returns" element={<Returns />} />
              <Route path="/collections" element={<Collections />} />
              <Route path="/cashboxes" element={<Cashboxes />} />
              <Route path="/expenses" element={<Expenses />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/statements/:party/:id" element={<Statement />} />
              <Route path="/default-ai" element={<DefaultAI />} />
              <Route path="/whatsapp-agent" element={<WhatsAppAgent />} />
              <Route path="/users-permissions" element={<UsersPermissions />} />
              <Route path="/audit-log" element={<AuditLog />} />
              <Route path="/settings" element={<Settings />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
        </SidebarProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
