import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { NotificationProvider } from "@/components/notifications/notification-system";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Transactions from "@/pages/transactions";
import Accounts from "@/pages/accounts";
import Cards from "@/pages/cards";
import Parceladas from "@/pages/parceladas";
import Planning from "@/pages/planning";
import Bills from "@/pages/bills";
import FixedCosts from "@/pages/fixed-costs";
import BottomNavigation from "@/components/layout/bottom-navigation";
import Header from "@/components/layout/header";
import FloatingActionButton from "@/components/layout/floating-action-button";
import AIChat from "@/components/ai-chat/ai-chat";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/transactions" component={Transactions} />
      <Route path="/accounts" component={Accounts} />
      <Route path="/cards" component={Cards} />
      <Route path="/parceladas" component={Parceladas} />
      <Route path="/planning" component={Planning} />
      <Route path="/bills" component={Bills} />
      <Route path="/fixed-costs" component={FixedCosts} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <NotificationProvider>
          <div className="min-h-screen bg-background text-foreground">
            <Header />
            <main className="pb-20">
              <Router />
            </main>
            <BottomNavigation />
            <FloatingActionButton />
            <AIChat />
            <Toaster />
          </div>
        </NotificationProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
