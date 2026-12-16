'use client';

import React from 'react';
import Link from 'next/link';
import { Users, Car, Building, FileText } from 'lucide-react';
import { GlassCard } from '@/components/GlassCard';
import { useAuth } from '@/lib/AuthContext';
import { useSupabaseSync } from '@/hooks/useSupabaseSync';

export default function AdminDashboard() {
  const { user } = useAuth();

  useSupabaseSync(() => {
    // Dashboard is static navigation — no local data to refresh
  });

  if (user?.role !== 'admin') {
    return <div className="p-4 text-center pb-24 text-white">Bạn không có quyền truy cập trang này.</div>;
  }

  return (
    <div className="p-4 pb-28 max-w-lg mx-auto animate-fade-in">
      <h1 className="text-xl font-extrabold mb-6 text-white text-center">Quản trị Hệ thống CarFlow 910</h1>
      
      <div className="grid grid-cols-1 gap-4">
        <Link href="/admin/users">
          <GlassCard className="p-5 flex items-center gap-4 hover:bg-white/10 transition-colors">
            <div className="p-3 rounded-2xl bg-blue-500/20 text-[#D4A855]">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Quản lý Người dùng</h2>
              <p className="text-xs text-[#9CA3AF]">Thêm, sửa, xóa tài khoản & phân quyền</p>
            </div>
          </GlassCard>
        </Link>

        <Link href="/admin/vehicles">
          <GlassCard className="p-5 flex items-center gap-4 hover:bg-white/10 transition-colors">
            <div className="p-3 rounded-2xl bg-emerald-500/20 text-[#D4A855]">
              <Car className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Quản lý Phương tiện</h2>
              <p className="text-xs text-[#9CA3AF]">Danh sách xe, sức chứa & biển số</p>
            </div>
          </GlassCard>
        </Link>

        <Link href="/admin/departments">
          <GlassCard className="p-5 flex items-center gap-4 hover:bg-white/10 transition-colors">
            <div className="p-3 rounded-2xl bg-purple-500/20 text-[#D4A855]">
              <Building className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Quản lý Phòng ban</h2>
              <p className="text-xs text-[#9CA3AF]">Danh sách các đơn vị phòng ban</p>
            </div>
          </GlassCard>
        </Link>

        <Link href="/admin/requests">
          <GlassCard className="p-5 flex items-center gap-4 hover:bg-white/10 transition-colors border-cyan-500/20">
            <div className="p-3 rounded-2xl bg-rose-500/20 text-[#D4A855]">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Quản lý Đề xuất</h2>
              <p className="text-xs text-[#9CA3AF]">Xem, thống kê, lọc & xóa đề xuất điều xe</p>
            </div>
          </GlassCard>
        </Link>
      </div>
    </div>
  );
}
