import { useLocation } from "wouter";
import { Home, List, Wallet, CreditCard, Target, Repeat, Calendar, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { path: "/", icon: Home, label: "Dashboard", testId: "nav-dashboard" },
  { path: "/transactions", icon: List, label: "Transações", testId: "nav-transactions" },
  { path: "/accounts", icon: Wallet, label: "Contas", testId: "nav-accounts" },
  { path: "/parceladas", icon: Calendar, label: "Parceladas", testId: "nav-installments" },
  { path: "/planning", icon: Target, label: "Planejamento", testId: "nav-planning" },
  { path: "/chat", icon: MessageSquare, label: "IA Chat", testId: "nav-chat" },
];

export default function BottomNavigation() {
  const [location, setLocation] = useLocation();

  const getActiveIndex = () => {
    const activeIndex = navItems.findIndex(item => item.path === location);
    return activeIndex >= 0 ? activeIndex : 0;
  };

  return (
    <nav className="bottom-nav">
      <div className="flex justify-around items-center py-3 px-2 relative">
        <div 
          className="tab-indicator" 
          style={{ 
            left: `${getActiveIndex() * (100/navItems.length)}%`,
            width: `${100/navItems.length}%` 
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
                "flex flex-col items-center py-2 px-2 transition-all duration-200 touch-target min-w-0 flex-1 rounded-lg",
                isActive ? "text-primary scale-105 font-semibold" : "text-muted-foreground hover:text-foreground",
                "active:scale-95 hover:bg-accent/50"
              )}
              data-testid={item.testId}
            >
              <Icon className="w-5 h-5 mb-1 flex-shrink-0" />
              <span className="text-xs font-medium truncate max-w-full">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
