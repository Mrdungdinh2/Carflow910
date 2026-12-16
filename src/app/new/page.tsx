'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2, Ban, Car, Home, X, Clock } from 'lucide-react';
import RequestForm from '@/components/RequestForm';
import {
  saveRequest,
  getRequestById,
  getTimeRangeAvailability,
  type TimeRangeAvailabilitySummary,
} from '@/lib/storage';
import { fetchAndSyncAllFromSupabase } from '@/lib/supabaseStorage';
import { useToast } from '@/components/Toast';
import { useAuth } from '@/lib/AuthContext';
import type { VehicleRequest } from '@/lib/types';

function formatShortDateTime(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const time = d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  const date = d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
  return `${time} ngày ${date}`;
}

function getRejectionHeadline(summary: TimeRangeAvailabilitySummary): string {
  if (summary.rejectionReason === 'no_both') {
    return 'Tất cả tài xế đang chạy & không còn xe trống';
  }
  if (summary.rejectionReason === 'no_vehicle') {
    return 'Không còn xe trống trong khung giờ này';
  }
  return summary.onDutyDrivers > 0
    ? 'Tất cả tài xế đang ở trạng thái Đang chạy'
    : 'Không còn tài xế sẵn sàng trong khung giờ này';
}

function NewRequestContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const { user } = useAuth();
  const editId = searchParams.get('id');
  const [initialData, setInitialData] = useState<VehicleRequest | undefined>();
  const [loading, setLoading] = useState(!!editId);
  const [blockedSummary, setBlockedSummary] = useState<TimeRangeAvailabilitySummary | null>(null);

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
    fetchAndSyncAllFromSupabase();
  }, []);

  const notifyAndReject = useCallback(
    (summary: TimeRangeAvailabilitySummary) => {
      setBlockedSummary(summary);
      const headline = getRejectionHeadline(summary);
      showToast(
        `Từ chối đề xuất: ${headline} (${summary.availableDrivers}/${summary.totalDrivers} tài xế sẵn sàng, ${summary.availableVehicles}/${summary.totalVehicles} xe trống). Vui lòng chọn khung giờ khác.`,
        'error'
      );
    },
    [showToast]
  );

  const handleSaveDraft = (data: Omit<VehicleRequest, 'id' | 'status' | 'createdAt' | 'updatedAt' | 'approvalHistory'>) => {
    const check = getTimeRangeAvailability(data.startDateTime, data.endDateTime, editId || undefined);
    if (check.isRejected) {
      notifyAndReject(check);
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
    const check = getTimeRangeAvailability(data.startDateTime, data.endDateTime, editId || undefined);
    if (check.isRejected) {
      notifyAndReject(check);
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

  const handleJumpToTimePicker = () => {
    setBlockedSummary(null);
    setTimeout(() => {
      const el = document.getElementById('section-time-range');
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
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

      {/* Form */}
      <main className="max-w-3xl mx-auto px-4 pt-4 pb-8">
        <RequestForm
          initialData={initialData}
          onSubmit={handleSaveDraft}
          onPreview={handlePreview}
          onBlockedSubmit={notifyAndReject}
        />
      </main>

      {/* Modal thông báo từ chối yêu cầu trong khung giờ đã chọn */}
      {blockedSummary && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#090d16]/90 backdrop-blur-xl">
          <div className="relative w-full max-w-md bg-[#121929] border border-red-500/40 rounded-3xl p-6 shadow-2xl shadow-red-500/10 animate-scale-in">
            <button
              type="button"
              onClick={() => setBlockedSummary(null)}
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
                Từ chối đề xuất xin xe
              </h3>
              <p className="text-xs font-semibold text-red-300 mt-1">
                {getRejectionHeadline(blockedSummary)}
              </p>

              <div className="w-full mt-4 p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-xs text-white/90 leading-relaxed space-y-1.5">
                <p>
                  Trong khung giờ bạn chọn hiện còn{' '}
                  <strong className="text-red-300">
                    {blockedSummary.availableDrivers}/{blockedSummary.totalDrivers} tài xế sẵn sàng
                  </strong>{' '}
                  và{' '}
                  <strong className={blockedSummary.availableVehicles === 0 ? 'text-red-300' : 'text-[#D4A855]'}>
                    {blockedSummary.availableVehicles}/{blockedSummary.totalVehicles} xe trống
                  </strong>
                  .
                </p>
                {blockedSummary.earliestFreeTime && (
                  <p className="text-[#D4A855] font-semibold">
                    🕒 Dự kiến có tài xế hoàn thành chuyến sau {formatShortDateTime(blockedSummary.earliestFreeTime)}.
                  </p>
                )}
                <p className="text-[#9CA3AF]">
                  Vui lòng chọn khung giờ khác — nếu khung giờ đó còn tài xế sẵn sàng và xe trống, hệ thống sẽ cho phép tạo bình thường.
                </p>
              </div>

              <div className="w-full flex flex-col gap-2 mt-5">
                <button
                  type="button"
                  onClick={handleJumpToTimePicker}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#D4A855] to-[#B8902E] text-[#0c1322] font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#D4A855]/20 cursor-pointer"
                >
                  <Clock className="w-4 h-4" />
                  Chọn lại thời gian công tác
                </button>
                <div className="flex gap-2">
                  <Link
                    href="/fleet"
                    className="flex-1 py-2.5 px-3 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Car className="w-4 h-4 text-[#D4A855]" />
                    Xem đội xe
                  </Link>
                  <Link
                    href="/"
                    className="flex-1 py-2.5 px-3 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Home className="w-4 h-4 text-[#D4A855]" />
                    Trang chủ
                  </Link>
                </div>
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
