/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { SKU } from '../types';
import { ShieldAlert, Plus, Edit, Trash, Check, AlertTriangle } from 'lucide-react';

const INITIAL_SKUS: SKU[] = [
  { id: 'SKU-001', name: '智能降噪耳机旗舰版', price: 1299, costPrice: 450, stock: 120, reservedStock: 15, safetyStock: 30, category: '数码影音', weight: 320 },
  { id: 'SKU-002', name: '极简牛皮双肩背包', price: 499, costPrice: 150, stock: 25, reservedStock: 8, safetyStock: 20, category: '箱包配饰', weight: 850 },
  { id: 'SKU-003', name: '全自动高机能咖啡机', price: 3599, costPrice: 1800, stock: 12, reservedStock: 3, safetyStock: 15, category: '厨房家电', weight: 4200 },
  { id: 'SKU-004', name: '智能感应保温杯', price: 199, costPrice: 45, stock: 180, reservedStock: 45, safetyStock: 40, category: '居家百货', weight: 450 },
];

export default function ProductCatalog() {
  const [skus, setSkus] = useState<SKU[]>(INITIAL_SKUS);
  const [editingSku, setEditingSku] = useState<SKU | null>(null);
  const [formData, setFormData] = useState<Partial<SKU>>({});

  // 核心规则引擎：校验库存健康等级与配销可行性
  const evaluateInventoryRules = (sku: SKU) => {
    const availableStock = sku.stock - sku.reservedStock;
    const isBelowSafety = sku.stock <= sku.safetyStock;
    const alertLevel = availableStock <= 0 ? 'critical' : isBelowSafety ? 'warning' : 'healthy';
    
    return {
      availableStock,
      alertLevel,
      description: alertLevel === 'critical' 
        ? '可用库存已经完全耗尽，所有履约配给挂起。' 
        : alertLevel === 'warning' 
        ? '库存已降至安全红线以下，建议立即向供应链调度中心申请补货。' 
        : '库存水位处于安全边界内。'
    };
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.price || !formData.stock) return;

    if (editingSku) {
      setSkus(skus.map(s => s.id === editingSku.id ? { ...s, ...formData } as SKU : s));
      setEditingSku(null);
    } else {
      const newSku: SKU = {
        id: `SKU-${Math.floor(100 + Math.random() * 900)}`,
        name: formData.name,
        price: Number(formData.price),
        costPrice: Number(formData.costPrice || formData.price * 0.4),
        stock: Number(formData.stock),
        reservedStock: 0,
        safetyStock: Number(formData.safetyStock || 20),
        category: formData.category || '未分类',
        weight: Number(formData.weight || 500)
      };
      setSkus([...skus, newSku]);
    }
    setFormData({});
  };

  const handleEdit = (sku: SKU) => {
    setEditingSku(sku);
    setFormData(sku);
  };

  const handleDelete = (id: string) => {
    setSkus(skus.filter(s => s.id !== id));
  };

  return (
    <div className="space-y-6" id="product_catalog_module">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 tracking-tight">商品主档管理</h2>
          <p className="text-xs text-gray-500 mt-1">监管全局 SKU、多维属性设定及库存健康度业务逻辑检查。</p>
        </div>
        <button
          onClick={() => { setEditingSku(null); setFormData({}); }}
          className="bg-zinc-900 text-white px-3.5 py-1.5 rounded-lg text-xs font-medium hover:bg-zinc-800 transition duration-150 flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          新增 SKU 商品
        </button>
      </div>

      {/* 库存健康度规则引擎看板 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {skus.map(sku => {
          const ruleResult = evaluateInventoryRules(sku);
          return (
            <div 
              key={sku.id} 
              className={`p-4 rounded-xl border transition-all ${
                ruleResult.alertLevel === 'critical' 
                  ? 'bg-rose-50/50 border-rose-200' 
                  : ruleResult.alertLevel === 'warning' 
                  ? 'bg-amber-50/50 border-amber-200' 
                  : 'bg-zinc-50/40 border-zinc-200'
              }`}
            >
              <div className="flex justify-between items-start">
                <span className="text-xs font-mono text-zinc-500">{sku.id}</span>
                {ruleResult.alertLevel === 'critical' ? (
                  <span className="bg-rose-100 text-rose-700 px-2 py-0.5 rounded text-[10px] font-medium flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3" /> 严重短缺
                  </span>
                ) : ruleResult.alertLevel === 'warning' ? (
                  <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded text-[10px] font-medium flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> 安全红线
                  </span>
                ) : (
                  <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded text-[10px] font-medium flex items-center gap-1">
                    <Check className="w-3 h-3" /> 水位正常
                  </span>
                )}
              </div>
              <h4 className="text-sm font-medium text-gray-900 mt-2 truncate">{sku.name}</h4>
              
              <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
                <div>
                  <span className="text-gray-500 block text-[10px]">销售标价 / 采购成本</span>
                  <span className="font-semibold text-gray-800">¥{sku.price} / ¥{sku.costPrice}</span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[10px]">当前物理库存</span>
                  <span className="font-semibold text-gray-800">{sku.stock} 件</span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[10px]">销售锁仓占用</span>
                  <span className="font-semibold text-rose-600">{sku.reservedStock} 件</span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[10px]">可用供给库存</span>
                  <span className="font-semibold text-emerald-600">{ruleResult.availableStock} 件</span>
                </div>
              </div>
              <p className="text-[10px] text-gray-500 mt-3 border-t border-dashed border-gray-200 pt-2 line-clamp-2">
                {ruleResult.description}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 数据表单 */}
        <div className="bg-white p-5 rounded-2xl border border-zinc-200/80 shadow-sm space-y-4">
          <h3 className="text-sm font-semibold text-gray-900">
            {editingSku ? '编辑商品规则' : '录入新商品规则'}
          </h3>
          <form onSubmit={handleSave} className="space-y-3">
            <div>
              <label className="text-xs text-gray-600 block mb-1">商品名称</label>
              <input
                type="text"
                required
                placeholder="请输入销售商品标题"
                value={formData.name || ''}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="w-full text-xs px-3 py-2 border border-zinc-200 rounded-lg outline-none focus:ring-1 focus:ring-zinc-900"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-gray-600 block mb-1">物理库存</label>
                <input
                  type="number"
                  required
                  placeholder="0"
                  value={formData.stock || ''}
                  onChange={e => setFormData({ ...formData, stock: Number(e.target.value) })}
                  className="w-full text-xs px-3 py-2 border border-zinc-200 rounded-lg outline-none focus:ring-1 focus:ring-zinc-900"
                />
              </div>
              <div>
                <label className="text-xs text-gray-600 block mb-1">安全库存红线</label>
                <input
                  type="number"
                  placeholder="20"
                  value={formData.safetyStock || ''}
                  onChange={e => setFormData({ ...formData, safetyStock: Number(e.target.value) })}
                  className="w-full text-xs px-3 py-2 border border-zinc-200 rounded-lg outline-none focus:ring-1 focus:ring-zinc-900"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-gray-600 block mb-1">销售价格 (¥)</label>
                <input
                  type="number"
                  required
                  placeholder="0.00"
                  value={formData.price || ''}
                  onChange={e => setFormData({ ...formData, price: Number(e.target.value) })}
                  className="w-full text-xs px-3 py-2 border border-zinc-200 rounded-lg outline-none focus:ring-1 focus:ring-zinc-900"
                />
              </div>
              <div>
                <label className="text-xs text-gray-600 block mb-1">采购价格 (¥)</label>
                <input
                  type="number"
                  placeholder="0.00"
                  value={formData.costPrice || ''}
                  onChange={e => setFormData({ ...formData, costPrice: Number(e.target.value) })}
                  className="w-full text-xs px-3 py-2 border border-zinc-200 rounded-lg outline-none focus:ring-1 focus:ring-zinc-900"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-gray-600 block mb-1">分类</label>
                <input
                  type="text"
                  placeholder="分类"
                  value={formData.category || ''}
                  onChange={e => setFormData({ ...formData, category: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-zinc-200 rounded-lg outline-none focus:ring-1 focus:ring-zinc-900"
                />
              </div>
              <div>
                <label className="text-xs text-gray-600 block mb-1">发货重量 (克)</label>
                <input
                  type="number"
                  placeholder="500"
                  value={formData.weight || ''}
                  onChange={e => setFormData({ ...formData, weight: Number(e.target.value) })}
                  className="w-full text-xs px-3 py-2 border border-zinc-200 rounded-lg outline-none focus:ring-1 focus:ring-zinc-900"
                />
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                className="w-full bg-zinc-900 text-white py-2 rounded-lg text-xs font-medium hover:bg-zinc-800 cursor-pointer"
              >
                {editingSku ? '确定修改' : '确认录入'}
              </button>
              {editingSku && (
                <button
                  type="button"
                  onClick={() => { setEditingSku(null); setFormData({}); }}
                  className="border border-zinc-200 px-3 rounded-lg text-xs hover:bg-zinc-50 cursor-pointer"
                >
                  取消
                </button>
              )}
            </div>
          </form>
        </div>

        {/* 物理 SKU 清单列表 */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-zinc-200/80 shadow-sm overflow-hidden flex flex-col justify-between">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-50/60 border-b border-zinc-200 text-xs text-gray-500 font-medium">
                  <th className="p-3.5 pl-5">SKU 编号</th>
                  <th className="p-3.5">商品描述</th>
                  <th className="p-3.5">分类</th>
                  <th className="p-3.5">零售价/采购价</th>
                  <th className="p-3.5">物理库存</th>
                  <th className="p-3.5 text-right pr-5">操作</th>
                </tr>
              </thead>
              <tbody className="text-xs divide-y divide-zinc-100">
                {skus.map(sku => (
                  <tr key={sku.id} className="hover:bg-zinc-50/40">
                    <td className="p-3.5 pl-5 font-mono text-zinc-500 font-medium">{sku.id}</td>
                    <td className="p-3.5 font-medium text-zinc-900">{sku.name}</td>
                    <td className="p-3.5 text-zinc-500">{sku.category}</td>
                    <td className="p-3.5 font-medium text-zinc-700">
                      ¥{sku.price} <span className="text-zinc-400 font-normal">/ ¥{sku.costPrice}</span>
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                        sku.stock <= sku.safetyStock ? 'bg-amber-100 text-amber-800' : 'bg-zinc-100 text-zinc-700'
                      }`}>
                        {sku.stock} 件
                      </span>
                    </td>
                    <td className="p-3.5 text-right pr-5">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => handleEdit(sku)}
                          className="p-1 text-zinc-500 hover:text-zinc-900 rounded hover:bg-zinc-100 cursor-pointer"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(sku.id)}
                          className="p-1 text-rose-500 hover:text-rose-700 rounded hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-3.5 border-t border-zinc-100 text-[10px] text-zinc-500 pl-5">
            共有 {skus.length} 项 SKU。库存健康引擎已对每一个物料运行了安全冗余系数校验。
          </div>
        </div>
      </div>
    </div>
  );
}
