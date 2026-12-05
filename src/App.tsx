import { Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { PrintPortal } from '@/components/shared/PrintPortal';
import { ProtectedRoute, RoleRoute } from '@/routes/guards';
import { LoginPage } from '@/features/auth/LoginPage';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { PosPage } from '@/features/pos/PosPage';
import { ProductsPage } from '@/features/products/ProductsPage';
import { CategoriesPage } from '@/features/categories/CategoriesPage';
import { InventoryPage } from '@/features/inventory/InventoryPage';
import { TransactionsPage } from '@/features/transactions/TransactionsPage';
import { ReportsPage } from '@/features/reports/ReportsPage';
import { UsersPage } from '@/features/users/UsersPage';
import { SettingsPage } from '@/features/settings/SettingsPage';
import { NotFoundPage } from '@/features/not-found/NotFoundPage';

/**
 * Root aplikasi SimplePOS.
 * Routing utama + guard role + portal cetak (di luar #app-shell).
 */
export default function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route
            path="/"
            element={
              <RoleRoute roles={['owner', 'admin']}>
                <DashboardPage />
              </RoleRoute>
            }
          />
          <Route
            path="/pos"
            element={
              <RoleRoute roles={['owner', 'admin', 'cashier']}>
                <PosPage />
              </RoleRoute>
            }
          />
          <Route
            path="/products"
            element={
              <RoleRoute roles={['owner', 'admin']}>
                <ProductsPage />
              </RoleRoute>
            }
          />
          <Route
            path="/categories"
            element={
              <RoleRoute roles={['owner', 'admin']}>
                <CategoriesPage />
              </RoleRoute>
            }
          />
          <Route
            path="/inventory"
            element={
              <RoleRoute roles={['owner', 'admin']}>
                <InventoryPage />
              </RoleRoute>
            }
          />
          <Route
            path="/transactions"
            element={
              <RoleRoute roles={['owner', 'admin', 'cashier']}>
                <TransactionsPage />
              </RoleRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <RoleRoute roles={['owner', 'admin']}>
                <ReportsPage />
              </RoleRoute>
            }
          />
          <Route
            path="/users"
            element={
              <RoleRoute roles={['owner']}>
                <UsersPage />
              </RoleRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <RoleRoute roles={['owner', 'admin']}>
                <SettingsPage />
              </RoleRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
      <PrintPortal />
    </>
  );
}
