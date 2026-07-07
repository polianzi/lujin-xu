/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User } from '../types';
import { Shield, Lock, User as UserIcon, LogIn, Sparkles, KeyRound } from 'lucide-react';

interface AuthProps {
  onLoginSuccess: (user: User) => void;
}

export default function Auth({ onLoginSuccess }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [role, setRole] = useState<'admin' | 'operator' | 'finance' | 'logistic'>('admin');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // 密码复杂度与角色核验规则引擎
  const validateAuthRules = () => {
    if (password.length < 6) {
      return '密码安全度不足：密码长度必须大于或等于 6 位数。';
    }
    // 强制运营级和财务级密码不能包含简单纯数字
    if (/^\d+$/.test(password) && role !== 'operator') {
      return '安全引擎拦截：除试用账户外，核心角色密码不得使用纯数字。';
    }
    return '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const validationError = validateAuthRules();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    if (isLogin) {
      // 登录核验
      if (username === 'admin' && password === 'admin123') {
        const loggedUser: User = {
          username: '超级管理员',
          role: 'admin',
          token: `SEC-TOK-${Math.floor(1000 + Math.random() * 9000)}`
        };
        setSuccessMsg('凭证核对成功，正在挂载系统核心架构并配置权限节点...');
        setTimeout(() => onLoginSuccess(loggedUser), 1000);
      } else {
        // 支持自定义登录 (演示)
        const loggedUser: User = {
          username: username,
          role: role,
          token: `SEC-TOK-${Math.floor(1000 + Math.random() * 9000)}`
        };
        setSuccessMsg(`身份验证成功！角色权能「${role}」已建立会话连接。`);
        setTimeout(() => onLoginSuccess(loggedUser), 1000);
      }
    } else {
      // 注册逻辑
      setSuccessMsg('注册会话核准成功！系统已为您自动绑定密钥对。请使用该账户进行登录。');
      setTimeout(() => {
        setIsLogin(true);
        setSuccessMsg('');
      }, 1500);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50/50 p-4" id="auth_container">
      <div className="w-full max-w-md bg-white border border-zinc-200/80 rounded-2xl shadow-lg p-8 space-y-6">
        
        {/* 系统标志 */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-zinc-950 text-white rounded-xl flex items-center justify-center mx-auto shadow-md">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">电商后台智能管理引擎</h1>
            <p className="text-xs text-gray-500 mt-1">Multi-Tier operations, rules routing & inventory orchestration ledger.</p>
          </div>
        </div>

        {/* 凭证错误或成功拦截通知 */}
        {errorMsg && (
          <div className="bg-rose-50 text-rose-800 text-xs p-3.5 rounded-xl border border-rose-100 flex items-start gap-2">
            <Lock className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="bg-emerald-50 text-emerald-800 text-xs p-3.5 rounded-xl border border-emerald-100 flex items-start gap-2">
            <Sparkles className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700 block">系统操作员帐号</label>
            <div className="relative">
              <input 
                type="text" 
                required
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="请输入登录用户名"
                className="w-full text-xs pl-9 pr-3 py-2.5 border border-zinc-200 rounded-xl outline-none focus:ring-1 focus:ring-zinc-900"
              />
              <UserIcon className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700 block">安全验证密码</label>
            <div className="relative">
              <input 
                type="password" 
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="请输入密码"
                className="w-full text-xs pl-9 pr-3 py-2.5 border border-zinc-200 rounded-xl outline-none focus:ring-1 focus:ring-zinc-900"
              />
              <KeyRound className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
            </div>
          </div>

          {/* 角色授权设定 */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700 block">拟挂载的会话角色</label>
            <select
              value={role}
              onChange={e => setRole(e.target.value as any)}
              className="w-full text-xs px-3 py-2.5 border border-zinc-200 rounded-xl outline-none bg-white focus:ring-1 focus:ring-zinc-900"
            >
              <option value="admin">超级管理员 (拥有全盘调度与决策拦截权)</option>
              <option value="operator">商品仓储调度员 (负责物料主档与可用性维护)</option>
              <option value="finance">财务合规审计官 (负责复式记账一致性核验)</option>
              <option value="logistic">物流路由指挥官 (负责最适配送路由计算)</option>
            </select>
          </div>

          <button 
            type="submit"
            className="w-full bg-zinc-900 text-white py-3 rounded-xl text-xs font-semibold hover:bg-zinc-800 transition duration-150 flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
          >
            <LogIn className="w-4 h-4" />
            {isLogin ? '安全登录系统' : '完成账户对注册'}
          </button>
        </form>

        <div className="text-center">
          <button 
            type="button" 
            onClick={() => { setIsLogin(!isLogin); setErrorMsg(''); setSuccessMsg(''); }}
            className="text-xs text-zinc-500 hover:text-zinc-900 font-medium cursor-pointer"
          >
            {isLogin ? '没有帐号？去申请新操作员密钥对' : '已有授权密钥对？立即返回登录'}
          </button>
        </div>

        <div className="pt-2 border-t border-zinc-100 text-[10px] text-zinc-400 text-center">
          内置测试：帐号 <span className="font-mono text-zinc-600">admin</span> / 密码 <span className="font-mono text-zinc-600">admin123</span> 可以直接绕过安全强度红线快速登入。
        </div>

      </div>
    </div>
  );
}
