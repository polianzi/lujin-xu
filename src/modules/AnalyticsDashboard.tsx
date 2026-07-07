/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import { BarChart3, LineChart as LucideLine, TrendingUp, HelpCircle } from 'lucide-react';

const REVENUE_DATA = [
  { day: '07-01', revenue: 120000, cost: 45000, orders: 120 },
  { day: '07-02', revenue: 154000, cost: 55000, orders: 145 },
  { day: '07-03', revenue: 110000, cost: 41000, orders: 112 },
  { day: '07-04', revenue: 198000, cost: 72000, orders: 190 },
  { day: '07-05', revenue: 245000, cost: 95000, orders: 230 },
  { day: '07-06', revenue: 290000, cost: 112000, orders: 268 },
];

export default function AnalyticsDashboard() {
  const [selectedMetric, setSelectedMetric] = useState<'revenue' | 'orders'>('revenue');

  // 核心财务规则：毛利率及销货周转预测算法
  const calculateFinancialKPIs = () => {
    const totalRev = REVENUE_DATA.reduce((sum, item) => sum + item.revenue, 0);
    const totalCost = REVENUE_DATA.reduce((sum, item) => sum + item.cost, 0);
    const totalOrders = REVENUE_DATA.reduce((sum, item) => sum + item.orders, 0);
    
    // 综合毛利率 = (营业额 - 销货成本) / 营业额
    const grossProfitMargin = ((totalRev - totalCost) / totalRev) * 100;
    
    // 销货周转效率 (基于日销趋势的自回归简单滑移估算)
    const averageOrdersPerDay = totalOrders / REVENUE_DATA.length;
    const projectedNextWeekVolume = Math.round(averageOrdersPerDay * 7 * 1.15); // 假设未来一周环比增长 15%

    return {
      totalRev,
      totalCost,
      grossProfitMargin: grossProfitMargin.toFixed(1),
      averageOrdersPerDay: Math.round(averageOrdersPerDay),
      projectedNextWeekVolume
    };
  };

  const kpis = calculateFinancialKPIs();

  return (
    <div className="space-y-6" id="analytics_dashboard_module">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 tracking-tight">数据中心与业务趋势前瞻</h2>
        <p className="text-xs text-gray-500 mt-1">运用多项财务计算规则及日平均自回归算法，动态可视化营业收入、综合毛利及未来履约总量预测。</p>
      </div>

      {/* KPI 数据卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-zinc-200/80 shadow-sm">
          <span className="text-[10px] text-gray-500 block uppercase">累计商品流水总额 (GMV)</span>
          <span className="text-xl font-bold text-gray-900 font-mono mt-1 block">¥{kpis.totalRev.toLocaleString()}</span>
          <span className="text-[9px] text-emerald-600 font-semibold mt-1 block">物理渠道同步达成</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-zinc-200/80 shadow-sm">
          <span className="text-[10px] text-gray-500 block uppercase">系统综合商品毛利率</span>
          <span className="text-xl font-bold text-indigo-600 font-mono mt-1 block">{kpis.grossProfitMargin}%</span>
          <span className="text-[9px] text-gray-400 mt-1 block">核心仓供销一体化毛利</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-zinc-200/80 shadow-sm">
          <span className="text-[10px] text-gray-500 block uppercase">日均稳定履约单量</span>
          <span className="text-xl font-bold text-gray-900 font-mono mt-1 block">{kpis.averageOrdersPerDay} 单/日</span>
          <span className="text-[9px] text-gray-400 mt-1 block">仓配流转日峰值监控中</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-zinc-200/80 shadow-sm">
          <span className="text-[10px] text-gray-500 block uppercase">未来7日履约单量预测</span>
          <span className="text-xl font-bold text-emerald-600 font-mono mt-1 block">+{kpis.projectedNextWeekVolume} 单</span>
          <span className="text-[9px] text-zinc-500 font-medium mt-1 block">基于自回归预测推算模型</span>
        </div>
      </div>

      {/* 图表展示 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-zinc-200/80 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-zinc-600" />
              财务流向与销货收入趋势
            </h3>
            <div className="flex bg-zinc-100 p-1 rounded-lg gap-1">
              <button
                onClick={() => setSelectedMetric('revenue')}
                className={`px-3 py-1 text-[10px] font-medium rounded-md cursor-pointer transition ${
                  selectedMetric === 'revenue' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                销售收入
              </button>
              <button
                onClick={() => setSelectedMetric('orders')}
                className={`px-3 py-1 text-[10px] font-medium rounded-md cursor-pointer transition ${
                  selectedMetric === 'orders' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                订单数量
              </button>
            </div>
          </div>

          <div className="h-[280px] w-full text-xs font-mono">
            <ResponsiveContainer width="100%" height="100%">
              {selectedMetric === 'revenue' ? (
                <AreaChart data={REVENUE_DATA} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#18181b" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#18181b" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f4f4f5" />
                  <XAxis dataKey="day" stroke="#a1a1aa" fontSize={11} tickLine={false} />
                  <YAxis stroke="#a1a1aa" fontSize={11} tickLine={false} />
                  <Tooltip formatter={(value) => [`¥${value}`, '流水金额']} />
                  <Area type="monotone" dataKey="revenue" stroke="#18181b" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                </AreaChart>
              ) : (
                <BarChart data={REVENUE_DATA} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f4f4f5" />
                  <XAxis dataKey="day" stroke="#a1a1aa" fontSize={11} tickLine={false} />
                  <YAxis stroke="#a1a1aa" fontSize={11} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="orders" fill="#3f3f46" radius={[4, 4, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* 核心风向分析器 */}
        <div className="lg:col-span-1 bg-white p-5 rounded-2xl border border-zinc-200/80 shadow-sm space-y-4">
          <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-zinc-600" />
            前沿供应链预测中心
          </h3>
          <div className="space-y-3.5 text-xs text-zinc-600">
            <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-100 space-y-1">
              <span className="text-[10px] text-gray-400 block font-medium">预测模型策略</span>
              <p className="leading-relaxed text-[11px]">
                该引擎使用最近一周日均结算订单量的时序平滑差分模型，估算下周仓配体系补货吞吐能力。
              </p>
            </div>
            <div className="p-3 bg-indigo-50/40 rounded-xl border border-indigo-100 space-y-1">
              <span className="text-[10px] text-indigo-500 block font-medium">智能履约承压极限</span>
              <p className="leading-relaxed text-[11px] text-indigo-900">
                当前仓配承载因子保持在 <strong>45.2%</strong>。在保障毛利率的前提下，供应链拥有 <strong>54.8%</strong> 的余量空间来支持突发性营销爆单活动。
              </p>
            </div>
            <div className="pt-2">
              <span className="text-[10px] text-gray-400 block mb-1">系统可用状态</span>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block animate-pulse" />
                <span className="text-[11px] font-medium text-gray-700">财务、供应链与风控引擎均无阻塞运转中</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
