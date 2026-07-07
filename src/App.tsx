/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { User } from './types';
import Auth from './modules/Auth';
import Sidebar from './components/Sidebar';
import Header from './components/Header';

// 模块导入
import ProductCatalog from './modules/ProductCatalog';
import OrderFulfillment from './modules/OrderFulfillment';
import MarketingCenter from './modules/MarketingCenter';
import CustomerProfiling from './modules/CustomerProfiling';
import ReturnsRefunds from './modules/ReturnsRefunds';
import AnalyticsDashboard from './modules/AnalyticsDashboard';
import SupplyChain from './modules/SupplyChain';
import FinancialSettlement from './modules/FinancialSettlement';
import MerchantBilling from './modules/MerchantBilling';
import QualityControl from './modules/QualityControl';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<string>('ProductCatalog');

  // 根据当前活动 Tab 动态选择业务模块视图
  const renderContent = () => {
    switch (activeTab) {
      case 'ProductCatalog':
        return <ProductCatalog />;
      case 'OrderFulfillment':
        return <OrderFulfillment />;
      case 'MarketingCenter':
        return <MarketingCenter />;
      case 'CustomerProfiling':
        return <CustomerProfiling />;
      case 'ReturnsRefunds':
        return <ReturnsRefunds />;
      case 'AnalyticsDashboard':
        return <AnalyticsDashboard />;
      case 'SupplyChain':
        return <SupplyChain />;
      case 'FinancialSettlement':
        return <FinancialSettlement />;
      case 'MerchantBilling':
        return <MerchantBilling />;
      case 'QualityControl':
        return <QualityControl />;
      default:
        return <ProductCatalog />;
    }
  };

  const handleLogout = () => {
    setUser(null);
  };

  if (!user) {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key="auth_screen"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.25 }}
        >
          <Auth onLoginSuccess={(loggedInUser) => setUser(loggedInUser)} />
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-zinc-50/40 text-zinc-900 font-sans antialiased" id="main_viewport">
      {/* 侧边导航栏栏位 */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onLogout={handleLogout} 
        userRole={user.role} 
      />

      {/* 主屏区域 */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* 页眉中心 */}
        <Header user={user} />

        {/* 动态组件舞台 */}
        <main className="flex-1 p-8 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="h-full max-w-7xl mx-auto"
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
