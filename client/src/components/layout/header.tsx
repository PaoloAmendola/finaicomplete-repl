import { useState } from "react";
import { Bell, Settings, Zap, Eye, EyeOff, TrendingUp, Plus, MessageCircle, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function Header() {
  const [showBalance, setShowBalance] = useState(true);
  const totalBalance = "R$ 2.847,30";
  const trendPercentage = "+12%";
  const criticalNotifications = 5;

  return (
    <header className="sticky top-0 z-40 bg-background border-b border-border px-4 py-4">
      <div className="space-y-3">
        {/* Main Header Row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <Zap className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Saldo Disponível</p>
              <div className="flex items-center space-x-2">
                <p className="text-lg font-bold text-foreground" data-testid="total-balance">
                  {showBalance ? totalBalance : "R$ ••••••"}
                </p>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="w-5 h-5 p-0"
                  onClick={() => setShowBalance(!showBalance)}
                  data-testid="toggle-balance-visibility"
                >
                  {showBalance ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </Button>
              </div>
              <div className="flex items-center space-x-1 mt-1">
                <TrendingUp className="w-3 h-3 text-success" />
                <span className="text-xs text-success font-medium">{trendPercentage} vs mês anterior</span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button 
              variant="ghost" 
              size="icon" 
              className="relative"
              data-testid="button-notifications"
            >
              <Bell className="w-5 h-5" />
              <Badge 
                variant="destructive" 
                className="absolute -top-1 -right-1 w-5 h-5 text-xs p-0 flex items-center justify-center"
              >
                {criticalNotifications}
              </Badge>
            </Button>
            <Button 
              variant="ghost" 
              size="icon"
              data-testid="button-settings"
            >
              <Settings className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Quick Actions Row */}
        <div className="flex items-center justify-between">
          <div className="flex space-x-2">
            <Button 
              variant="outline" 
              size="sm" 
              className="flex items-center space-x-1"
              data-testid="quick-action-add"
            >
              <Plus className="w-4 h-4" />
              <span className="text-xs">Adicionar</span>
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="flex items-center space-x-1"
              data-testid="quick-action-ai-chat"
            >
              <MessageCircle className="w-4 h-4" />
              <span className="text-xs">IA Chat</span>
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="flex items-center space-x-1"
              data-testid="quick-action-planning"
            >
              <Target className="w-4 h-4" />
              <span className="text-xs">Planejamento</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
