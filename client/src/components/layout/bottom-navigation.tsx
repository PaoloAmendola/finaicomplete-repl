import { useLocation } from "wouter";
import { Home, List, Wallet, CreditCard, Target, Repeat } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { path: "/", icon: Home, label: "Dashboard", testId: "nav-dashboard" },
  { path: "/transactions", icon: List, label: "Transações", testId: "nav-transactions" },
  { path: "/accounts", icon: Wallet, label: "Contas", testId: "nav-accounts" },
  { path: "/fixed-costs", icon: Repeat, label: "Custos Fixos", testId: "nav-fixed-costs" },
  { path: "/planning", icon: Target, label: "Planejamento", testId: "nav-planning" },
];

export default function BottomNavigation() {
  const [location, setLocation] = useLocation();

  const getActiveIndex = () => {
    const activeIndex = navItems.findIndex(item => item.path === location);
    return activeIndex >= 0 ? activeIndex : 0;
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50">
      <div className="flex justify-around items-center py-2 relative">
        <div 
          className="tab-indicator w-1/5" 
          style={{ 
            left: `${getActiveIndex() * 20}%`,
            width: "20%" 
          }}
        />
        {navItems.map((item, index) => {
          const isActive = location === item.path;
          const Icon = item.icon;
          
          return (
            <button
              key={item.path}
              onClick={() => setLocation(item.path)}
              className={cn(
                "flex flex-col items-center py-2 px-4 transition-colors",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
              data-testid={item.testId}
            >
              <Icon className="w-5 h-5 mb-1" />
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
