import axios from "axios";
import { useEffect, useState } from "react";
import { Bar, Line, Pie } from "react-chartjs-2";
import { API_BASE_URL } from '../config/api';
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

  if (loading) {
    return (
      <div className="w-full">
        <div className="bg-white rounded-xl shadow-sm p-4 mb-4 border border-gray-100">
          <h1 className="text-2xl font-bold text-gray-800">Dashboard Statistics</h1>
          <p className="text-sm text-gray-500">Thống kê doanh thu và sản phẩm</p>
        </div>
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <span className="text-gray-500 text-sm">Đang tải dữ liệu...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* CHARTS GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Doanh thu hằng tháng */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-transparent">
            <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              Doanh thu hằng tháng (2025)
            </h2>
            <p className="text-xs text-gray-500 mt-1">Biểu đồ xu hướng doanh thu theo tháng</p>
          </div>
          <div className="p-4">
            <div className="h-64 sm:h-72 md:h-80">
              <Line
                data={{
                  labels: monthlyRevenue.map((r) => `T${r.month}`),
                  datasets: [
                    {
                      label: "Doanh thu (₫)",
                      data: monthlyRevenue.map((r) => r.revenue),
                      borderColor: "rgba(59, 130, 246, 1)",
                      backgroundColor: "rgba(59, 130, 246, 0.1)",
                      tension: 0.4,
                      fill: true,
                      pointRadius: 4,
                      pointHoverRadius: 6,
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
                        label: (context) => `${context.parsed.y.toLocaleString('vi-VN')} ₫`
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
          </div>
        </div>

        {/* Doanh thu theo năm */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-purple-50 to-transparent">
            <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Doanh thu theo năm
            </h2>
            <p className="text-xs text-gray-500 mt-1">So sánh doanh thu qua các năm</p>
          </div>
          <div className="p-4">
            <div className="h-64 sm:h-72 md:h-80">
              <Bar
                data={{
                  labels: yearlyRevenue.map((r) => r.year),
                  datasets: [
                    {
                      label: "Doanh thu (₫)",
                      data: yearlyRevenue.map((r) => r.revenue),
                      backgroundColor: "rgba(147, 51, 234, 0.7)",
                      borderColor: "rgba(147, 51, 234, 1)",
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
                        label: (context) => `${context.parsed.y.toLocaleString('vi-VN')} ₫`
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
          </div>
        </div>

        {/* Top sản phẩm bán chạy */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-green-50 to-transparent">
            <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Top 5 sản phẩm bán chạy
            </h2>
            <p className="text-xs text-gray-500 mt-1">Sản phẩm có doanh số cao nhất</p>
          </div>
          <div className="p-4">
            <div className="h-64 sm:h-72 md:h-80 flex items-center justify-center">
              <div className="w-full max-w-xs">
                <Pie
                  data={{
                    labels: topProducts.map((p) => p.productName),
                    datasets: [
                      {
                        data: topProducts.map((p) => p.totalSold),
                        backgroundColor: [
                          "rgba(59, 130, 246, 0.8)",
                          "rgba(239, 68, 68, 0.8)",
                          "rgba(251, 191, 36, 0.8)",
                          "rgba(16, 185, 129, 0.8)",
                          "rgba(168, 85, 247, 0.8)",
                        ],
                        borderColor: "#fff",
                        borderWidth: 2,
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
                          padding: 12,
                          font: { size: 11 },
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
          </div>
        </div>

        {/* Top khách hàng */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-orange-50 to-transparent">
            <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              Top khách hàng VIP
            </h2>
            <p className="text-xs text-gray-500 mt-1">Khách hàng chi tiêu nhiều nhất</p>
          </div>
          <div className="p-4">
            {topUsers.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                <svg className="w-16 h-16 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <p>Chưa có dữ liệu</p>
              </div>
            ) : (
              <ul className="divide-y divide-gray-100">
                {topUsers.map((u, i) => (
                  <li key={i} className="py-3 flex items-center justify-between hover:bg-gray-50 transition-colors px-2 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                        i === 0 ? 'bg-gradient-to-br from-yellow-400 to-orange-500' :
                        i === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400' :
                        i === 2 ? 'bg-gradient-to-br from-orange-400 to-orange-600' :
                        'bg-gradient-to-br from-blue-400 to-blue-600'
                      }`}>
                        {i + 1}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{u.username}</p>
                        <p className="text-xs text-gray-500">Khách hàng {i === 0 ? 'VIP' : 'thân thiết'}</p>
                      </div>
                    </div>
                    <span className="font-bold text-green-600 text-sm">
                      {u.totalSpent.toLocaleString("vi-VN")} ₫
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardHome;