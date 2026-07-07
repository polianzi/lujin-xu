/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AnomalyLog } from '../types';
import { ShieldCheck, Flame, Play, EyeOff, Lock, CheckCircle2 } from 'lucide-react';

const INITIAL_ANOMALIES: AnomalyLog[] = [
  { id: 'AL-901', targetId: 'ORD-1002', type: 'price_leakage', severity: 'high', description: '由于多重优惠码溢出叠加，最终交易单价低于商品基础采购成本，触发防刷机制。', timestamp: '2026-07-06 08:12:05' },
  { id: 'AL-902', targetId: 'CUST-004', type: 'high_frequency', severity: 'medium', description: '同一用户ID在 1.5 秒内发起 12 次抢购接口调用，疑似机器人高频压测抢占库存。', timestamp: '2026-07-06 08:22:15' },
  { id: 'AL-903', targetId: 'ORD-1003', type: 'address_mismatch', severity: 'low', description: '历史注册归属收货地址与本次GPS物流派单定位距离差值大于 250 公里。', timestamp: '2026-07-06 08:29:01' }
];

export default function QualityControl() {
  const [logs, setLogs] = useState<AnomalyLog[]>(INITIAL_ANOMALIES);
  const [resolvedIds, setResolvedIds] = useState<string[]>([]);

  // 核心质检分析算法：动态交易流多维异常识别评级引擎
  const analyzeAnomalySeverity = (log: AnomalyLog) => {
    // 根据异常类型和涉及目标，动态评估是否需要平台立即冻结拦截
    let autoFreeze = false;
    let priorityTag = '正常排查';

    if (log.type === 'price_leakage' && log.severity === 'high') {
      autoFreeze = true;
      priorityTag = '资金安全红线';
    } else if (log.type === 'high_frequency') {
      autoFreeze = true;
      priorityTag = '高危机器刷单';
    } else if (log.type === 'address_mismatch') {
      autoFreeze = false;
      priorityTag = '跨域派送审查';
    }

    return {
      autoFreeze,
      priorityTag,
      actionAdvice: autoFreeze 
        ? '平台已触发预警拦截，建议执行账户或订单紧急冻结止损。' 
        : '无需紧急挂起，交由分仓客服在发货前电话核实即可。'
    };
  };

  const handleResolve = (id: string) => {
    setResolvedIds([...resolvedIds, id]);
  };

  return (
    <div className="space-y-6" id="quality_control_module">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 tracking-tight">智能运营合规质检</h2>
        <p className="text-xs text-gray-500 mt-1">对订单结算、抢购行为进行毫秒级异步质检合规检测，实时阻断异常低价订单或高频机器作弊行为。</p>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-zinc-100 bg-zinc-50/50">
          <span className="text-xs font-semibold text-gray-900 flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-zinc-600" />
            系统合规高危异常流质检监控
          </span>
        </div>

        <div className="divide-y divide-zinc-100">
          {logs.map(log => {
            const isResolved = resolvedIds.includes(log.id);
            const analysis = analyzeAnomalySeverity(log);
            return (
              <div 
                key={log.id} 
                className={`p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
                  isResolved ? 'opacity-55 bg-zinc-50/40' : ''
                }`}
              >
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono font-bold text-zinc-500">{log.id}</span>
                    <span className="text-xs bg-zinc-100 px-2 py-0.5 rounded text-zinc-700">
                      触发对象: {log.targetId}
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                      log.severity === 'high' 
                        ? 'bg-rose-100 text-rose-800' 
                        : log.severity === 'medium' 
                        ? 'bg-amber-100 text-amber-800' 
                        : 'bg-zinc-100 text-zinc-700'
                    }`}>
                      危害度: {log.severity === 'high' ? '严重高危' : log.severity === 'medium' ? '中等风险' : '低微偏差'}
                    </span>
                    <span className="text-[10px] text-gray-400 font-mono">{log.timestamp}</span>
                  </div>

                  <p className="text-xs text-gray-800 font-medium leading-relaxed">
                    {log.description}
                  </p>

                  <div className="bg-zinc-50 p-2.5 rounded-lg border border-zinc-100 text-[10px] text-zinc-600 space-y-1">
                    <div className="flex justify-between">
                      <span>行为策略评估: <strong className="text-zinc-900">{analysis.priorityTag}</strong></span>
                      <span>静默安全拦截: <strong className={analysis.autoFreeze ? 'text-rose-600' : 'text-zinc-600'}>{analysis.autoFreeze ? '已自动阻断' : '仅追踪暂不阻断'}</strong></span>
                    </div>
                    <p className="text-zinc-500 pt-1 border-t border-zinc-200 border-dashed">{analysis.actionAdvice}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isResolved ? (
                    <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> 异常已妥善处理
                    </span>
                  ) : (
                    <div className="flex gap-2">
                      {analysis.autoFreeze && (
                        <button
                          onClick={() => handleResolve(log.id)}
                          className="bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 rounded-lg text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          紧急账户冻结
                        </button>
                      )}
                      <button
                        onClick={() => handleResolve(log.id)}
                        className="bg-zinc-900 hover:bg-zinc-800 text-white px-3 py-1.5 rounded-lg text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        标记为已核对
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
