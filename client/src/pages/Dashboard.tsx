import { useDashboardStats } from "@/hooks/use-dashboard";
import { useOrders } from "@/hooks/use-orders";
import { StatCard } from "@/components/StatCard";
import { Users, ShoppingCart, AlertTriangle, DollarSign, Package, Clock, CheckCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { format } from "date-fns";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: recentOrders, isLoading: ordersLoading } = useOrders();

  // Mock data for the chart
  const chartData = [
    { name: "Mon", total: 1200 },
    { name: "Tue", total: 2100 },
    { name: "Wed", total: 1800 },
    { name: "Thu", total: 2400 },
    { name: "Fri", total: 3200 },
    { name: "Sat", total: 1500 },
    { name: "Sun", total: 900 },
  ];

  if (statsLoading || ordersLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-96 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-1">Welcome back! Here's what's happening today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          label="Monthly Revenue"
          value={`$${stats?.monthlyRevenue.toLocaleString()}`}
          icon={DollarSign}
          trend="+12.5%"
          trendUp={true}
        />
        <StatCard
          label="Active Orders"
          value={stats?.activeOrders || 0}
          icon={ShoppingCart}
          trend="+4"
          trendUp={true}
        />
        <StatCard
          label="Total Customers"
          value={stats?.totalCustomers || 0}
          icon={Users}
          trend="+2"
          trendUp={true}
        />
        <StatCard
          label="Low Stock Items"
          value={stats?.lowStockItems || 0}
          icon={AlertTriangle}
          className={stats?.lowStockItems ? "border-amber-200 bg-amber-50" : ""}
          trend={stats?.lowStockItems ? "Action needed" : "All good"}
          trendUp={!stats?.lowStockItems}
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle>Revenue Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis 
                    dataKey="name" 
                    stroke="#888888" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <YAxis 
                    stroke="#888888" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                    tickFormatter={(value) => `$${value}`} 
                  />
                  <Tooltip 
                    cursor={{ fill: 'transparent' }}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="total" radius={[4, 4, 0, 0]}>
                    {chartData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={index === 4 ? "hsl(217, 91%, 60%)" : "hsl(215, 20%, 85%)"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {recentOrders?.slice(0, 5).map((order) => (
                <div key={order.id} className="flex items-center justify-between group cursor-pointer">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "p-2 rounded-full",
                      order.status === 'completed' ? "bg-emerald-100 text-emerald-600" :
                      order.status === 'pending' ? "bg-amber-100 text-amber-600" :
                      "bg-blue-100 text-blue-600"
                    )}>
                      {order.status === 'completed' ? <CheckCircle className="w-4 h-4" /> : 
                       order.status === 'pending' ? <Clock className="w-4 h-4" /> :
                       <Package className="w-4 h-4" />}
                    </div>
                    <div>
                      <p className="font-medium text-sm text-slate-900 group-hover:text-primary transition-colors">
                        Order #{order.id}
                      </p>
                      <p className="text-xs text-slate-500">{order.customer?.firstName} {order.customer?.lastName}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-slate-900">${Number(order.totalAmount).toFixed(2)}</p>
                    <p className="text-xs text-slate-500">{format(new Date(order.createdAt!), 'MMM d')}</p>
                  </div>
                </div>
              ))}
              {(!recentOrders || recentOrders.length === 0) && (
                <div className="text-center py-8 text-slate-500 text-sm">No recent orders found.</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Utility for conditional classnames if not already imported from lib/utils
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
