import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { Web3Provider } from "./contexts/Web3Context";
import Home from "./pages/Home";
import Login from "./pages/Login";
import RoleSelection from "./pages/RoleSelection";
import AutoRedirect from "./pages/AutoRedirect";
import PatientDashboard from "./pages/dashboards/PatientDashboard";
import DoctorDashboard from "./pages/dashboards/DoctorDashboard";
import NurseDashboard from "./pages/dashboards/NurseDashboard";
import AdminDashboard from "./pages/dashboards/AdminDashboard";
import FamilyDashboard from "./pages/dashboards/FamilyDashboard";
import InstituteDashboard from "./pages/dashboards/InstituteDashboard";

function Router() {
  return (
    <Switch>
      {/* Auto-redirect based on wallet connection and role status */}
      <Route path="/" component={AutoRedirect} />
      
      {/* Public pages */}
      <Route path="/home" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/role-selection" component={RoleSelection} />
      
      {/* Dashboard routes */}
      <Route path="/dashboard/patient" component={PatientDashboard} />
      <Route path="/dashboard/doctor" component={DoctorDashboard} />
      <Route path="/dashboard/nurse" component={NurseDashboard} />
      <Route path="/dashboard/admin" component={AdminDashboard} />
      <Route path="/dashboard/family" component={FamilyDashboard} />
      <Route path="/dashboard/institute" component={InstituteDashboard} />
      
      {/* Error pages */}
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <Web3Provider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </Web3Provider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
