'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, useCallback, useRef, Suspense } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2, Ban, Car, Home, X } from 'lucide-react';
import RequestForm from '@/components/RequestForm';
import { saveRequest, getRequestById, getDriversAvailabilitySummary, type DriverAvailabilitySummary } from '@/lib/storage';
import { fetchAndSyncAllFromSupabase } from '@/lib/supabaseStorage';
import { useSupabaseSync } from '@/hooks/useSupabaseSync';
import { useToast } from '@/components/Toast';
import { useAuth } from '@/lib/AuthContext';
import type { VehicleRequest } from '@/lib/types';

function NewRequestContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const { user } = useAuth();
  const editId = searchParams.get('id');
  const [initialData, setInitialData] = useState<VehicleRequest | undefined>();
  const [loading, setLoading] = useState(!!editId);
  const [driverAvailability, setDriverAvailability] = useState<DriverAvailabilitySummary>(() =>
    getDriversAvailabilitySummary()
  );
  const [showBlockedModal, setShowBlockedModal] = useState(() =>
    getDriversAvailabilitySummary().allDriversBusyOnDuty
  );
  const autoPromptedRef = useRef(driverAvailability.allDriversBusyOnDuty);

  const refreshAvailability = useCallback(() => {
    const summary = getDriversAvailabilitySummary();
    setDriverAvailability(summary);
    if (summary.allDriversBusyOnDuty && !autoPromptedRef.current) {
      autoPromptedRef.current = true;
      setShowBlockedModal(true);
    } else if (!summary.allDriversBusyOnDuty) {
      autoPromptedRef.current = false;
      setShowBlockedModal(false);
    }
  }, []);

  useSupabaseSync(refreshAvailability);

  useEffect(() => {
    if (editId) {
      const existing = getRequestById(editId);
      if (existing) {
        setInitialData(existing);
      }
      setLoading(false);
    }
  }, [editId]);

  useEffect(() => {
    let active = true;
    fetchAndSyncAllFromSupabase().then(() => {
      if (active) refreshAvailability();
    });
    return () => {
      active = false;
    };
  }, [refreshAvailability]);

  const notifyAndReject = useCallback((summary?: DriverAvailabilitySummary) => {
    const current = summary || getDriversAvailabilitySummary();
    setDriverAvailability(current);
    setShowBlockedModal(true);
    showToast(
      `Yêu cầu xin xe bị từ chối: Tất cả tài xế đang ở trạng thái Đang chạy (${current.onDutyDrivers}/${current.totalDrivers} tài xế đang chạy, 0 sẵn sàng).`,
      'error'
    );
  }, [showToast]);

  const handleSaveDraft = (data: Omit<VehicleRequest, 'id' | 'status' | 'createdAt' | 'updatedAt' | 'approvalHistory'>) => {
    const latest = getDriversAvailabilitySummary();
    if (latest.allDriversBusyOnDuty) {
      notifyAndReject(latest);
      return;
    }

    saveRequest({
      ...data,
      ...(editId ? { id: editId } : {}),
      requesterId: user?.id,
      status: 'draft',
    });
    showToast('Đã lưu bản nháp thành công', 'success');
    router.push('/');
  };

  const handlePreview = (data: Omit<VehicleRequest, 'id' | 'status' | 'createdAt' | 'updatedAt' | 'approvalHistory'>) => {
    const latest = getDriversAvailabilitySummary();
    if (latest.allDriversBusyOnDuty) {
      notifyAndReject(latest);
      return;
    }

    // Không tự động gửi TCTH khi Trưởng phòng tạo.
    // Lưu nháp (draft) để xem trước, Trưởng phòng sẽ bấm nút "Gửi Phòng TCTH" tại trang xem trước.
    const saved = saveRequest({
      ...data,
      ...(editId ? { id: editId } : {}),
      requesterId: user?.id,
      status: initialData?.status || 'draft',
    });
    
    showToast('Đã lưu bản nháp & mở trang xem trước', 'info');
    router.push(`/preview?id=${saved.id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#D4A855] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-slate-900/80 backdrop-blur-xl border-b border-white/[0.06]">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center gap-3">
          <Link
            href="/"
            className="p-2 -ml-2 text-[#9CA3AF] hover:text-white transition-colors rounded-lg hover:bg-white/[0.05]"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-lg font-extrabold text-white">
            {editId ? 'Chỉnh sửa đề xuất' : 'Tạo đề xuất điều xe'}
          </h1>
        </div>
      </header>

      {/* Banner từ chối khi tất cả tài xế đang chạy */}
      {driverAvailability.allDriversBusyOnDuty && (
        <div className="max-w-3xl mx-auto px-4 pt-4">
          <div className="rounded-2xl border border-red-500/40 bg-red-950/40 backdrop-blur-xl p-4 shadow-lg shadow-red-500/10">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/20 border border-red-500/30 flex items-center justify-center shrink-0">
                <Ban className="w-5 h-5 text-red-400" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-sm font-extrabold text-red-300">
                  Từ chối tạo yêu cầu xin xe — Tất cả tài xế đang chạy
                </h2>
                <p className="text-xs text-red-100/85 mt-1 leading-relaxed">
                  Hiện tại không còn tài xế nào sẵn sàng (<strong>{driverAvailability.onDutyDrivers}/{driverAvailability.totalDrivers} tài xế đang chạy</strong>
                  {driverAvailability.offDrivers > 0 ? `, ${driverAvailability.offDrivers} tài xế nghỉ` : ''}).
                  Hệ thống tạm từ chối tiếp nhận yêu cầu điều xe mới. Vui lòng thử lại khi có tài xế hoàn thành chuyến.
                </p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <Link
                    href="/fleet"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white transition-colors"
                  >
                    <Car className="w-3.5 h-3.5 text-[#D4A855]" />
                    Xem tình hình đội xe
                  </Link>
                  <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-xs font-bold text-red-200 transition-colors"
                  >
                    <Home className="w-3.5 h-3.5" />
                    Quay về trang chủ
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Form */}
      <main className="max-w-3xl mx-auto px-4 pt-4 pb-8">
        <RequestForm
          initialData={initialData}
          onSubmit={handleSaveDraft}
          onPreview={handlePreview}
          allDriversBusy={driverAvailability.allDriversBusyOnDuty}
          onBlockedSubmit={() => notifyAndReject()}
        />
      </main>

      {/* Modal thông báo từ chối yêu cầu */}
      {showBlockedModal && driverAvailability.allDriversBusyOnDuty && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#090d16]/90 backdrop-blur-xl">
          <div className="relative w-full max-w-md bg-[#121929] border border-red-500/40 rounded-3xl p-6 shadow-2xl shadow-red-500/10 animate-scale-in">
            <button
              type="button"
              onClick={() => setShowBlockedModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-[#9CA3AF] hover:text-white hover:bg-white/5 transition-colors"
              aria-label="Đóng thông báo"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="w-14 h-14 rounded-2xl bg-red-500/20 border border-red-500/30 flex items-center justify-center mb-4">
                <Ban className="w-7 h-7 text-red-400" />
              </div>
              <h3 className="text-lg font-extrabold text-white">
                Yêu cầu xin xe bị từ chối
              </h3>
              <p className="text-xs font-semibold text-red-300 mt-1">
                Tất cả tài xế hiện đang ở trạng thái Đang chạy
              </p>

              <div className="w-full mt-4 p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-xs text-white/90 leading-relaxed space-y-1.5">
                <p>
                  Hiện tại có <strong className="text-red-300">{driverAvailability.onDutyDrivers}/{driverAvailability.totalDrivers} tài xế đang chạy</strong>
                  {driverAvailability.offDrivers > 0 ? ` và ${driverAvailability.offDrivers} tài xế đang nghỉ` : ''}, không còn tài xế nào sẵn sàng nhận chuyến.
                </p>
                <p className="text-[#9CA3AF]">
                  Hệ thống không thể tiếp nhận yêu cầu điều xe vào lúc này. Vui lòng quay lại sau khi có tài xế hoàn thành nhiệm vụ.
                </p>
              </div>

              <div className="w-full flex flex-col gap-2 mt-5">
                <Link
                  href="/fleet"
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#D4A855] to-[#B8902E] text-[#0c1322] font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#D4A855]/20"
                >
                  <Car className="w-4 h-4" />
                  Xem tình hình Đội xe & Tài xế
                </Link>
                <Link
                  href="/"
                  className="w-full py-2.5 px-4 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <Home className="w-4 h-4 text-[#D4A855]" />
                  Quay về trang chủ
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function NewRequestPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-[#D4A855] animate-spin" />
        </div>
      }
    >
      <NewRequestContent />
    </Suspense>
  );
}
