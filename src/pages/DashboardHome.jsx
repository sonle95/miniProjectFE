import axios from "axios";
import { useEffect, useState } from "react";
import { API_BASE_URL } from '../config/api';
import { Bar, Line, Pie, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingBag,
  Users,
  Package,
  ArrowUp,
  ArrowDown
} from "lucide-react";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Tooltip,
  Legend
);

function DashboardHome() {
  const [monthlyRevenue, setMonthlyRevenue] = useState([]);
  const [yearlyRevenue, setYearlyRevenue] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [topUsers, setTopUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const baseURL = `${API_BASE_URL}/statistics`;

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [monthly, yearly, products, users] = await Promise.all([
          axios.get(`${baseURL}/revenue?year=2025`),
          axios.get(`${baseURL}/revenue/yearly`),
          axios.get(`${baseURL}/revenue/top-products`),
          axios.get(`${baseURL}/revenue/top-users`),
        ]);
        setMonthlyRevenue(monthly.data);
        setYearlyRevenue(yearly.data);
        setTopProducts(products.data);
        setTopUsers(users.data);
      } catch (error) {
        console.error("Error fetching statistics:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Calculate stats
  const totalRevenue = monthlyRevenue.reduce((sum, item) => sum + item.revenue, 0);
  const lastMonthRevenue = monthlyRevenue.length > 0 ? monthlyRevenue[monthlyRevenue.length - 1].revenue : 0;
  const previousMonthRevenue = monthlyRevenue.length > 1 ? monthlyRevenue[monthlyRevenue.length - 2].revenue : 0;
  const revenueGrowth = previousMonthRevenue > 0
    ? ((lastMonthRevenue - previousMonthRevenue) / previousMonthRevenue) * 100
    : 0;

  const totalOrders = topProducts.reduce((sum, item) => sum + item.totalSold, 0);
  const totalCustomers = topUsers.length;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-12rem)]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-black mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Đang tải dữ liệu thống kê...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-black to-gray-800 rounded-2xl p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">Chào mừng trở lại! 👋</h1>
        <p className="text-gray-300">Đây là tổng quan về hiệu suất kinh doanh của bạn</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Tổng doanh thu"
          value={`${(totalRevenue / 1000000).toFixed(1)}M`}
          change={revenueGrowth}
          icon={DollarSign}
          iconColor="bg-green-500"
        />
        <StatsCard
          title="Đơn hàng"
          value={totalOrders}
          change={12.5}
          icon={ShoppingBag}
          iconColor="bg-blue-500"
        />
        <StatsCard
          title="Khách hàng"
          value={totalCustomers}
          change={8.2}
          icon={Users}
          iconColor="bg-purple-500"
        />
        <StatsCard
          title="Sản phẩm bán"
          value={totalOrders}
          change={-2.4}
          icon={Package}
          iconColor="bg-orange-500"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Monthly Revenue */}
        <ChartCard
          title="Doanh thu hàng tháng (2025)"
          subtitle="Biểu đồ xu hướng doanh thu theo tháng"
        >
          <div className="h-80">
            <Line
              data={{
                labels: monthlyRevenue.map((r) => `Tháng ${r.month}`),
                datasets: [
                  {
                    label: "Doanh thu",
                    data: monthlyRevenue.map((r) => r.revenue),
                    borderColor: "rgb(0, 0, 0)",
                    backgroundColor: "rgba(0, 0, 0, 0.1)",
                    tension: 0.4,
                    fill: true,
                    pointRadius: 5,
                    pointHoverRadius: 7,
                    pointBackgroundColor: "rgb(0, 0, 0)",
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false },
                  tooltip: {
                    callbacks: {
                      label: (context) => `${(context.parsed.y / 1000000).toFixed(1)}M ₫`
                    }
                  }
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      callback: (value) => `${(value / 1000000).toFixed(0)}M`
                    }
                  }
                }
              }}
            />
          </div>
        </ChartCard>

        {/* Yearly Revenue */}
        <ChartCard
          title="Doanh thu theo năm"
          subtitle="So sánh doanh thu qua các năm"
        >
          <div className="h-80">
            <Bar
              data={{
                labels: yearlyRevenue.map((r) => r.year),
                datasets: [
                  {
                    label: "Doanh thu",
                    data: yearlyRevenue.map((r) => r.revenue),
                    backgroundColor: "rgba(0, 0, 0, 0.8)",
                    borderColor: "rgb(0, 0, 0)",
                    borderWidth: 1,
                    borderRadius: 8,
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false },
                  tooltip: {
                    callbacks: {
                      label: (context) => `${(context.parsed.y / 1000000).toFixed(1)}M ₫`
                    }
                  }
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      callback: (value) => `${(value / 1000000).toFixed(0)}M`
                    }
                  }
                }
              }}
            />
          </div>
        </ChartCard>

        {/* Top Products */}
        <ChartCard
          title="Top 5 sản phẩm bán chạy"
          subtitle="Sản phẩm có doanh số cao nhất"
        >
          <div className="h-80 flex items-center justify-center">
            <div className="w-full max-w-sm">
              <Doughnut
                data={{
                  labels: topProducts.map((p) => p.productName),
                  datasets: [
                    {
                      data: topProducts.map((p) => p.totalSold),
                      backgroundColor: [
                        "rgba(0, 0, 0, 0.9)",
                        "rgba(59, 130, 246, 0.8)",
                        "rgba(251, 191, 36, 0.8)",
                        "rgba(16, 185, 129, 0.8)",
                        "rgba(168, 85, 247, 0.8)",
                      ],
                      borderColor: "#fff",
                      borderWidth: 3,
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: true,
                  plugins: {
                    legend: {
                      position: "bottom",
                      labels: {
                        padding: 15,
                        font: { size: 12, weight: "500" },
                        generateLabels: (chart) => {
                          const data = chart.data;
                          return data.labels.map((label, i) => ({
                            text: `${label} (${data.datasets[0].data[i]})`,
                            fillStyle: data.datasets[0].backgroundColor[i],
                            hidden: false,
                            index: i
                          }));
                        }
                      }
                    },
                    tooltip: {
                      callbacks: {
                        label: (context) => `Đã bán: ${context.parsed} sản phẩm`
                      }
                    }
                  }
                }}
              />
            </div>
          </div>
        </ChartCard>

        {/* Top Customers */}
        <ChartCard
          title="Top khách hàng VIP"
          subtitle="Khách hàng chi tiêu nhiều nhất"
        >
          <div className="h-80 overflow-y-auto">
            {topUsers.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <Users className="w-16 h-16 mb-2" />
                <p>Chưa có dữ liệu khách hàng</p>
              </div>
            ) : (
              <div className="space-y-3">
                {topUsers.map((user, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg ${
                        index === 0 ? 'bg-gradient-to-br from-yellow-400 to-yellow-600' :
                        index === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-500' :
                        index === 2 ? 'bg-gradient-to-br from-orange-400 to-orange-600' :
                        'bg-gradient-to-br from-blue-400 to-blue-600'
                      }`}>
                        #{index + 1}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{user.username}</p>
                        <p className="text-sm text-gray-500">
                          {index === 0 ? '🏆 Khách hàng VIP' : '⭐ Khách hàng thân thiết'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">
                        {(user.totalSpent / 1000000).toFixed(1)}M ₫
                      </p>
                      <p className="text-xs text-gray-500">Tổng chi tiêu</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </ChartCard>
      </div>
    </div>
  );
}

// Stats Card Component
function StatsCard({ title, value, change, icon: Icon, iconColor }) {
  const isPositive = change >= 0;

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className={`${iconColor} p-3 rounded-lg`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div className={`flex items-center space-x-1 text-sm font-semibold ${
          isPositive ? 'text-green-600' : 'text-red-600'
        }`}>
          {isPositive ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
          <span>{Math.abs(change).toFixed(1)}%</span>
        </div>
      </div>
      <h3 className="text-gray-600 text-sm font-medium mb-1">{title}</h3>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

// Chart Card Component
function ChartCard({ title, subtitle, children }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
      <div className="p-6 border-b border-gray-100">
        <h3 className="text-lg font-bold text-gray-900">{title}</h3>
        <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
      </div>
      <div className="p-6">
        {children}
      </div>
    </div>
  );
}

export default DashboardHome;
