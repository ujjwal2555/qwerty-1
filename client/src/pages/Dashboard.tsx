import { MetricCard } from '@/components/MetricCard';
import { Users, Clock, Calendar, Wallet } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { getDataStore } from '@/lib/dataStore';
import { LineChart, Line, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format, subDays } from 'date-fns';

export default function Dashboard() {
  const { currentUser } = useAuth();
  const data = getDataStore();

  const totalEmployees = data.users.length;
  const today = format(new Date(), 'yyyy-MM-dd');
  const presentToday = data.attendance.filter(a => a.date === today && a.status === 'Present').length;
  const pendingLeaves = data.leaves.filter(l => l.status === 'Pending').length;
  const currentMonth = format(new Date(), 'yyyy-MM');
  const payrollThisMonth = data.payruns.find(p => p.month === currentMonth)?.totalPayroll || 0;

  const attendanceData = Array.from({ length: 30 }, (_, i) => {
    const date = format(subDays(new Date(), 29 - i), 'yyyy-MM-dd');
    const count = data.attendance.filter(a => a.date === date && a.status === 'Present').length;
    return {
      date: format(subDays(new Date(), 29 - i), 'MMM dd'),
      present: count
    };
  });

  const leaveTypeData = [
    { name: 'Annual', value: data.leaves.filter(l => l.type === 'Annual').length, color: '#8b5cf6' },
    { name: 'Sick', value: data.leaves.filter(l => l.type === 'Sick').length, color: '#06b6d4' },
    { name: 'Casual', value: data.leaves.filter(l => l.type === 'Casual').length, color: '#10b981' }
  ];

  const payrollData = [
    { month: 'Jul', amount: 78000 },
    { month: 'Aug', amount: 82000 },
    { month: 'Sep', amount: 85000 },
    { month: 'Oct', amount: payrollThisMonth || 88000 }
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {currentUser?.name}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Employees"
          value={totalEmployees}
          icon={Users}
          color="text-purple-600"
        />
        <MetricCard
          title="Present Today"
          value={presentToday}
          icon={Clock}
          color="text-teal-600"
          trend={{ value: '+2 from yesterday', positive: true }}
        />
        <MetricCard
          title="Pending Leaves"
          value={pendingLeaves}
          icon={Calendar}
          color="text-blue-600"
        />
        {(currentUser?.role === 'admin' || currentUser?.role === 'payroll') && (
          <MetricCard
            title="Payroll This Month"
            value={`₹${(payrollThisMonth / 1000).toFixed(0)}K`}
            icon={Wallet}
            color="text-indigo-600"
          />
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Attendance Trend (30 Days)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={attendanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--popover))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '0.375rem'
                }}
              />
              <Line type="monotone" dataKey="present" stroke="hsl(var(--chart-1))" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Leave Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={leaveTypeData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {leaveTypeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {(currentUser?.role === 'admin' || currentUser?.role === 'payroll') && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Payroll Cost Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={payrollData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
              <YAxis stroke="hsl(var(--muted-foreground))" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--popover))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '0.375rem'
                }}
              />
              <Bar dataKey="amount" fill="hsl(var(--chart-2))" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}
    </div>
  );
}
