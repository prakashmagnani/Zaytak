import { Switch, Route, Router as WouterRouter } from 'wouter';
import { ProviderProvider, useProvider } from './context/ProviderContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Requests from './pages/Requests';
import ActiveJobs from './pages/ActiveJobs';
import History from './pages/History';
import BookingDetail from './pages/BookingDetail';
import Profile from './pages/Profile';
import Settings from './pages/Settings';

function AppRoutes() {
  const { isLoggedIn } = useProvider();

  if (!isLoggedIn) return <Login />;

  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/requests" component={Requests} />
        <Route path="/active" component={ActiveJobs} />
        <Route path="/history" component={History} />
        <Route path="/booking/:id" component={BookingDetail} />
        <Route path="/profile" component={Profile} />
        <Route path="/settings" component={Settings} />
        <Route>
          <div className="text-center py-20">
            <div className="text-4xl mb-3">404</div>
            <div className="text-muted-foreground">Page not found</div>
          </div>
        </Route>
      </Switch>
    </Layout>
  );
}

export default function App() {
  return (
    <ProviderProvider>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        <AppRoutes />
      </WouterRouter>
    </ProviderProvider>
  );
}
