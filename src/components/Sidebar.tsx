/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Package, Truck, Tag, Users, ShieldAlert, BarChart3, Map, Scale, Store, Flame, LogOut
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  userRole: string;
}

export default function Sidebar({ activeTab, setActiveTab, onLogout, userRole }: SidebarProps) {
  const menus = [
    { id: 'ProductCatalog', label: '商品主档管理', icon: Package },
    { id: 'OrderFulfillment', label: '智能订单履约', icon: Truck },
    { id: 'MarketingCenter', label: '折扣规则编译', icon: Tag },
    { id: 'CustomerProfiling', label: '客户 RFM 画像', icon: Users },
    { id: 'ReturnsRefunds', label: '退款欺诈风控', icon: ShieldAlert },
    { id: 'AnalyticsDashboard', label: '业务数据看板', icon: BarChart3 },
    { id: 'SupplyChain', label: '供应链多仓路由', icon: Map },
    { id: 'FinancialSettlement', label: '财务复式稽核', icon: Scale },
    { id: 'MerchantBilling', label: '商户技术佣金', icon: Store },
    { id: 'QualityControl', label: '合规质检流监控', icon: Flame },
  ];

  return (
    <aside className="w-64 bg-zinc-950 text-zinc-400 flex flex-col justify-between border-r border-zinc-900 shrink-0" id="sidebar_container">
      <div className="p-6 space-y-6">
        {/* 系统标志 */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-white text-zinc-950 rounded-lg flex items-center justify-center font-bold text-sm shadow-md">
            EC
          </div>
          <div>
            <h1 className="text-xs font-bold text-white tracking-wider">电商后台智能引擎</h1>
            <span className="text-[9px] text-zinc-500 font-mono block">V 1.0.0 PRO</span>
          </div>
        </div>

        {/* 导航按钮 */}
        <nav className="space-y-1">
          {menus.map(menu => {
            const Icon = menu.icon;
            const isActive = activeTab === menu.id;
            return (
              <button
                key={menu.id}
                onClick={() => setActiveTab(menu.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                  isActive 
                    ? 'bg-white text-zinc-950 font-semibold shadow-sm' 
                    : 'hover:bg-zinc-900/60 hover:text-zinc-100'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-zinc-950' : 'text-zinc-500'}`} />
                {menu.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* 底部登出与操作员指标 */}
      <div className="p-4 border-t border-zinc-900 space-y-4">
        <div className="p-3 bg-zinc-900/40 rounded-xl space-y-1 text-[10px]">
          <span className="text-zinc-500 block uppercase font-semibold">会话安全权能层级</span>
          <span className="text-zinc-200 font-medium">
            {userRole === 'admin' ? '全盘特权操作官' : userRole === 'finance' ? '财务核销总监' : userRole === 'logistic' ? '供应链调度官' : '常规业务操作员'}
          </span>
        </div>

        <button
          onClick={onLogout}
          className="w-full flex items-center gap-2 px-3 py-2 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg text-xs font-medium cursor-pointer transition"
        >
          <LogOut className="w-4 h-4" />
          注销当前管理会话
        </button>
      </div>
    </aside>
  );
}
