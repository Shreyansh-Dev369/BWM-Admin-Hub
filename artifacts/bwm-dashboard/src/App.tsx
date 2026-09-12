import { useState } from 'react';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ThemeProvider } from '@/hooks/useTheme';
import { TimeRangeProvider } from '@/context/TimeRangeContext';
import { AnimatePresence } from 'framer-motion';
import { Preloader } from '@/components/shared/Preloader';
import NotFound from '@/pages/not-found';

// Layout
import { AdminLayout } from '@/app/layout/AdminLayout';

// Pages
import { Dashboard } from '@/pages/dashboard/Dashboard';
import { VendorList } from '@/pages/vendors/VendorList';
import { CustomerList } from '@/pages/customers/CustomerList';
import { BookingList } from '@/pages/bookings/BookingList';
import { BookingDetail } from '@/pages/bookings/BookingDetail';
import { WalletDashboard } from '@/pages/wallet/WalletDashboard';
import { TransactionList } from '@/pages/transactions/TransactionList';
import { CommissionList } from '@/pages/commission/CommissionList';
import { Reports } from '@/pages/reports/Reports';
import { Analytics } from '@/pages/analytics/Analytics';
import { Notifications } from '@/pages/notifications/Notifications';
import { RoleManagement } from '@/pages/roles/RoleManagement';
import { BackendTeamPage } from '@/pages/team/BackendTeamPage';
import { RegistrationApprovals } from '@/pages/approvals/RegistrationApprovals';
import { Settings } from '@/pages/settings/Settings';
import { MaterialCatalog } from '@/pages/materials/MaterialCatalog';
import { FormBuilderPage } from '@/pages/formBuilder/FormBuilderPage';
import { Profile } from '@/pages/profile/Profile';

// Dynamic Product Form Builder Module
import { ProductListPage } from '@/pages/products/ProductListPage';
import { ProductBuilderPage } from '@/pages/products/ProductBuilderPage';
import { ProductFormBuilderStudio } from '@/pages/formBuilder/ProductFormBuilderStudio';
import { UserProductFormPage } from '@/pages/products/UserProductFormPage';
import { ProductSubmissionsPage } from '@/pages/products/ProductSubmissionsPage';

const queryClient = new QueryClient();

function Router() {
  return (
    <AdminLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        
        {/* Registration Approval System */}
        <Route path="/approvals" component={RegistrationApprovals} />

        {/* Dynamic Product & Form Builder Module */}
        <Route path="/products" component={ProductListPage} />
        <Route path="/products/:productId" component={ProductBuilderPage} />
        <Route path="/products/:productId/categories/:categoryId/builder" component={ProductFormBuilderStudio} />
        <Route path="/products/:productId/categories/:categoryId/form" component={UserProductFormPage} />
        <Route path="/form-submissions" component={ProductSubmissionsPage} />
        
        {/* Core Management Flows */}
        <Route path="/vendors" component={VendorList} />
        <Route path="/customers" component={CustomerList} />
        <Route path="/bookings" component={BookingList} />
        <Route path="/bookings/:id" component={BookingDetail} />
        <Route path="/materials" component={MaterialCatalog} />
        <Route path="/form-builder" component={FormBuilderPage} />
        
        {/* Finance Flows */}
        <Route path="/wallet" component={WalletDashboard} />
        <Route path="/transactions" component={TransactionList} />
        <Route path="/commission" component={CommissionList} />
        <Route path="/reports" component={Reports} />
        
        {/* Backend Team, Roles, Analytics & System */}
        <Route path="/team" component={BackendTeamPage} />
        <Route path="/roles" component={RoleManagement} />
        <Route path="/analytics" component={Analytics} />
        <Route path="/notifications" component={Notifications} />
        <Route path="/settings" component={Settings} />
        <Route path="/profile" component={Profile} />
        
        <Route component={NotFound} />
      </Switch>
    </AdminLayout>
  );
}

function App() {
  const [loaded, setLoaded] = useState(false);

  return (
    <ThemeProvider defaultTheme="system" storageKey="bwm-theme">
      <TimeRangeProvider>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <AnimatePresence>
              {!loaded && <Preloader onComplete={() => setLoaded(true)} />}
            </AnimatePresence>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
              <Router />
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
        </QueryClientProvider>
      </TimeRangeProvider>
    </ThemeProvider>
  );
}

export default App;
