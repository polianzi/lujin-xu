/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CustomerSegment } from '../types';
import { Users, Filter, TrendingUp, Award, RefreshCw, Star } from 'lucide-react';

const INITIAL_CUSTOMERS: CustomerSegment[] = [
  { id: 'CUST-001', name: '陈志远', recencyDays: 2, frequency: 18, monetary: 8900, scoreR: 5, scoreF: 5, scoreM: 5, clusterTag: '' },
  { id: 'CUST-002', name: '周小波', recencyDays: 45, frequency: 2, monetary: 450, scoreR: 2, scoreF: 1, scoreM: 1, clusterTag: '' },
  { id: 'CUST-003', name: '高玉兰', recencyDays: 14, frequency: 12, monetary: 5400, scoreR: 4, scoreF: 4, scoreM: 4, clusterTag: '' },
  { id: 'CUST-004', name: '马化云', recencyDays: 120, frequency: 25, monetary: 42000, scoreR: 1, scoreF: 5, scoreM: 5, clusterTag: '' },
  { id: 'CUST-005', name: '孙国华', recencyDays: 5, frequency: 1, monetary: 199, scoreR: 5, scoreF: 1, scoreM: 1, clusterTag: '' },
  { id: 'CUST-006', name: '赵雅芝', recencyDays: 30, frequency: 5, monetary: 2100, scoreR: 3, scoreF: 3, scoreM: 3, clusterTag: '' }
];

export default function CustomerProfiling() {
  const [customers, setCustomers] = useState<CustomerSegment[]>(INITIAL_CUSTOMERS);
  const [filterTag, setFilterTag] = useState<string>('all');

  // 核心聚类算法：RFM 规则分类器
  const runRFMClustering = (cust: CustomerSegment): { scoreR: number; scoreF: number; scoreM: number; tag: string } => {
    // 1. 计算 R 得分 (上次购买时间越短，得分越高 1-5)
    let r = 1;
    if (cust.recencyDays <= 7) r = 5;
    else if (cust.recencyDays <= 15) r = 4;
    else if (cust.recencyDays <= 30) r = 3;
    else if (cust.recencyDays <= 60) r = 2;

    // 2. 计算 F 得分 (频次越高得分越高 1-5)
    let f = 1;
    if (cust.frequency >= 15) f = 5;
    else if (cust.frequency >= 8) f = 4;
    else if (cust.frequency >= 4) f = 3;
    else if (cust.frequency >= 2) f = 2;

    // 3. 计算 M 得分 (总金额越大得分越高 1-5)
    let m = 1;
    if (cust.monetary >= 10000) m = 5;
    else if (cust.monetary >= 5000) m = 4;
    else if (cust.monetary >= 2000) m = 3;
    else if (cust.monetary >= 500) m = 2;

    // 4. RFM 规则矩阵判定分类
    let tag = '常规维护用户';
    if (r >= 4 && f >= 4 && m >= 4) {
      tag = '核心高价值用户';
    } else if (r <= 2 && f >= 4 && m >= 4) {
      tag = '核心挽留流失用户';
    } else if (r >= 4 && f <= 2 && m <= 2) {
      tag = '新增低客单潜力用户';
    } else if (r >= 3 && f >= 3 && m >= 3) {
      tag = '中产稳定价值用户';
    } else if (r <= 2 && f <= 2 && m <= 2) {
      tag = '休眠沉寂用户';
    }

    return { scoreR: r, scoreF: f, scoreM: m, tag };
  };

  // 运行算法批处理更新
  const handleRecalculate = () => {
    const updated = customers.map(cust => {
      const results = runRFMClustering(cust);
      return {
        ...cust,
        scoreR: results.scoreR,
        scoreF: results.scoreF,
        scoreM: results.scoreM,
        clusterTag: results.tag
      };
    });
    setCustomers(updated);
  };

  // 页面初始化或初次点击时加载聚类数据
  React.useEffect(() => {
    handleRecalculate();
  }, []);

  const filtered = filterTag === 'all' 
    ? customers 
    : customers.filter(c => c.clusterTag === filterTag);

  // 统计各类客户群数量
  const tagCounts = customers.reduce((acc, c) => {
    acc[c.clusterTag] = (acc[c.clusterTag] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-6" id="customer_profiling_module">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 tracking-tight">客户画像与 RFM 分群</h2>
          <p className="text-xs text-gray-500 mt-1">计算客户消费新鲜度、消费频率及金额，运行聚类矩阵对全平台注册买家实施精细标签分配。</p>
        </div>
        <button
          onClick={handleRecalculate}
          className="bg-zinc-900 text-white px-3.5 py-1.5 rounded-lg text-xs font-medium hover:bg-zinc-800 transition duration-150 flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          运行聚类分析
        </button>
      </div>

      {/* 聚类统计摘要看板 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: '核心高价值用户', count: tagCounts['核心高价值用户'] || 0, color: 'text-amber-600 bg-amber-50 border-amber-100', icon: Award },
          { label: '核心挽留流失用户', count: tagCounts['核心挽留流失用户'] || 0, color: 'text-rose-600 bg-rose-50 border-rose-100', icon: TrendingUp },
          { label: '新增低客单潜力用户', count: tagCounts['新增低客单潜力用户'] || 0, color: 'text-blue-600 bg-blue-50 border-blue-100', icon: Star },
          { label: '休眠沉寂用户', count: tagCounts['休眠沉寂用户'] || 0, color: 'text-zinc-500 bg-zinc-50 border-zinc-100', icon: Users },
        ].map((item, idx) => {
          const IconComponent = item.icon;
          return (
            <div key={idx} className={`p-4 rounded-xl border ${item.color} flex justify-between items-center`}>
              <div>
                <span className="text-[10px] uppercase font-semibold tracking-wider block opacity-75">{item.label}</span>
                <span className="text-2xl font-bold font-mono mt-1 block">{item.count}</span>
              </div>
              <IconComponent className="w-8 h-8 opacity-45" />
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-sm overflow-hidden">
        {/* 工具栏过滤 */}
        <div className="p-4 border-b border-zinc-100 bg-zinc-50/50 flex flex-wrap gap-2 items-center justify-between">
          <span className="text-xs font-semibold text-gray-900 flex items-center gap-1.5">
            <Filter className="w-4 h-4 text-zinc-600" />
            RFM 精细过滤
          </span>
          <div className="flex gap-1.5">
            {['all', '核心高价值用户', '核心挽留流失用户', '新增低客单潜力用户', '中产稳定价值用户', '休眠沉寂用户'].map(tag => (
              <button
                key={tag}
                onClick={() => setFilterTag(tag)}
                className={`px-2.5 py-1 rounded-md text-[10px] font-medium transition cursor-pointer ${
                  filterTag === tag 
                    ? 'bg-zinc-900 text-white shadow-sm' 
                    : 'bg-white text-zinc-600 border border-zinc-200 hover:bg-zinc-50'
                }`}
              >
                {tag === 'all' ? '全部群组' : tag}
              </button>
            ))}
          </div>
        </div>

        {/* 客户分群列表 */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50/20 border-b border-zinc-200 text-xs text-gray-500 font-medium">
                <th className="p-3.5 pl-5">用户编号</th>
                <th className="p-3.5">姓名</th>
                <th className="p-3.5 text-center">R (最近消费天数)</th>
                <th className="p-3.5 text-center">F (消费频次次数)</th>
                <th className="p-3.5 text-center">M (消费总金额)</th>
                <th className="p-3.5 text-center">R-F-M 指标权重 (1-5阶)</th>
                <th className="p-3.5 text-right pr-5">智能聚类分类</th>
              </tr>
            </thead>
            <tbody className="text-xs divide-y divide-zinc-100">
              {filtered.map(cust => (
                <tr key={cust.id} className="hover:bg-zinc-50/30">
                  <td className="p-3.5 pl-5 font-mono text-zinc-500 font-medium">{cust.id}</td>
                  <td className="p-3.5 font-medium text-zinc-900">{cust.name}</td>
                  <td className="p-3.5 text-center text-zinc-600 font-mono">{cust.recencyDays} 天前</td>
                  <td className="p-3.5 text-center text-zinc-600 font-mono">{cust.frequency} 次</td>
                  <td className="p-3.5 text-center text-zinc-900 font-semibold font-mono">¥{cust.monetary}</td>
                  <td className="p-3.5">
                    <div className="flex justify-center gap-1 font-mono text-[10px]">
                      <span className="bg-rose-50 text-rose-700 px-1.5 py-0.5 rounded">R:{cust.scoreR}</span>
                      <span className="bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded">F:{cust.scoreF}</span>
                      <span className="bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded">M:{cust.scoreM}</span>
                    </div>
                  </td>
                  <td className="p-3.5 text-right pr-5">
                    <span className={`px-2 py-1 rounded-md text-[10px] font-semibold ${
                      cust.clusterTag === '核心高价值用户' 
                        ? 'bg-amber-100 text-amber-800' 
                        : cust.clusterTag === '核心挽留流失用户' 
                        ? 'bg-rose-100 text-rose-800' 
                        : cust.clusterTag === '新增低客单潜力用户' 
                        ? 'bg-blue-100 text-blue-800' 
                        : cust.clusterTag === '中产稳定价值用户'
                        ? 'bg-indigo-100 text-indigo-800'
                        : 'bg-zinc-100 text-zinc-600'
                    }`}>
                      {cust.clusterTag}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
