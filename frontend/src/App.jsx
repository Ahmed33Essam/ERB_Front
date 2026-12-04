import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { SidebarProvider } from './context/SidebarContext';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import ForgotPassword from './pages/ForgotPassword';
import AppLayout from './components/AppLayout';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import NewCustomer from './pages/NewCustomer';
import Suppliers from './pages/Suppliers';
import Products from './pages/Products';
import PurchasingContainers from './pages/PurchasingContainers';
import WorkerTransfers from './pages/WorkerTransfers';
import ProductExchange from './pages/ProductExchange';
import SalesInvoices from './pages/SalesInvoices';
import Returns from './pages/Returns';
import Collections from './pages/Collections';
import Cashboxes from './pages/Cashboxes';
import Expenses from './pages/Expenses';
import Reports from './pages/Reports';
import DefaultAI from './pages/DefaultAI';
import WhatsAppAgent from './pages/WhatsAppAgent';
import UsersPermissions from './pages/UsersPermissions';

function App() {
  return (
    <LanguageProvider>
      <SidebarProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/customers/new" element={<NewCustomer />} />
              <Route path="/suppliers" element={<Suppliers />} />
              <Route path="/products" element={<Products />} />
              <Route path="/purchasing" element={<PurchasingContainers />} />
              <Route path="/worker-transfers" element={<WorkerTransfers />} />
              <Route path="/product-exchange" element={<ProductExchange />} />
              <Route path="/sales-invoices" element={<SalesInvoices />} />
              <Route path="/returns" element={<Returns />} />
              <Route path="/collections" element={<Collections />} />
              <Route path="/cashboxes" element={<Cashboxes />} />
              <Route path="/expenses" element={<Expenses />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/default-ai" element={<DefaultAI />} />
              <Route path="/whatsapp-agent" element={<WhatsAppAgent />} />
              <Route path="/users-permissions" element={<UsersPermissions />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </SidebarProvider>
    </LanguageProvider>
  );
}

export default App;
