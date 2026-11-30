import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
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

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Auth routes */}
        <Route path="/" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* App routes */}
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/customers/new" element={<NewCustomer />} />
          <Route path="/suppliers" element={<Suppliers />} />
          <Route path="/products" element={<Products />} />
          <Route path="/purchasing" element={<PurchasingContainers />} />
          <Route path="/worker-transfers" element={<WorkerTransfers />} />
          <Route path="/product-exchange" element={<ProductExchange />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
