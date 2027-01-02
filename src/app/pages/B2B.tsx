import BlogGuideLink from '@/app/components/BlogGuideLink';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { readHandover } from '@/lib/rentalHandover';
import {
  ArrowRight, BriefcaseBusiness, Building2, CalendarDays, Car, Check, CheckCircle2,
  Copy, Gauge, Home, Mail, MessageCircle, Printer, RefreshCw, Send, ShieldCheck, Sparkles, Users, Wrench, Zap,
} from 'lucide-react';
import { useVehicles } from '@/hooks/useVehicles';
import { submitLead, type LeadPayload } from '@/hooks/useLeads';
import { formatPrice, type Car as CarModel } from '@/data/cars';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ZaloFAB from '../components/ZaloFAB';
import { useSEO } from '@/hooks/useSEO';
import { trackCtaClick, trackEvent, trackPhoneClick, trackZaloClick } from '@/lib/analytics';
import { optimizedImageSrcSet, optimizedImageUrl } from '@/lib/imageUrl';
import { estimatedMonthlyVat, monthlyDeposit, MONTHLY_VAT_LABEL, RENTAL_MONTH_OPTIONS } from '@/data/monthlyTerms.mjs';
import { dateLabel, monthlyRequest, monthlyToday } from '@/lib/monthlyGuide';
import { rentalPages } from '@/lib/rentalDiscovery';
import { initialSchedule, isValidRange, selectionQuery } from '@/lib/rentalPlanner';

const ZALO_LINK = 'https://zalo.me/0971163290';
const PHONE_LINK = 'tel:0971163290';
const MONTHLY_INCLUDED_KM = '4.000 km/xe/tháng';

type CustomerType = 'business' | 'personal';
type Scenario = 'sales' | 'project' | 'manager' | 'fleet' | 'commute' | 'family' | 'expert' | 'temporary';
type VehicleGroup = 'city' | 'sedan' | 'mpv' | 'premium' | 'flex';
type PreferredChannel = 'zalo' | 'email' | 'both';

interface AudienceConfig {
  pickupDate?: string;
  wantsReservation?: boolean;
  scenario: Scenario;
  vehicleGroup: VehicleGroup;
  vehicleId: string;
  months: number;
  expectedKm: number;
  deliveryArea: string;
  notes: string;
  quantity: number;
  invoiceRequired: boolean;
  formalQuoteRequired: boolean;
  contractSampleRequested: boolean;
  preferredChannel: PreferredChannel;
}

interface ContactForm {
  companyName: string;
  taxCode: string;
  contactName: string;
  phone: string;
  email: string;
}

interface ScenarioPreset {
  vehicleGroup: VehicleGroup;
  preferredModels: string[];
  quantity: number;
  months: number;
  expectedKm: number;
}

const groupLabels: Record<VehicleGroup, string> = {
  city: 'Xe đô thị / xe điện nhỏ',
  sedan: 'Sedan / CUV 5 chỗ',
  mpv: 'MPV / xe 7 chỗ',
  premium: 'SUV / MPV cao cấp',
  flex: 'Tất cả các mẫu xe',
};

const scenarioItems: Record<CustomerType, Array<{ id: Scenario; icon: typeof Car; title: string; description: string; recommendedGroup: VehicleGroup }>> = {
  business: [
    { id: 'sales', icon: BriefcaseBusiness, title: 'Nhân viên gặp khách, đối tác', description: 'Di chuyển nội thành, gặp khách nhiều điểm, lịch dùng liên tục.', recommendedGroup: 'city' },
    { id: 'project', icon: Gauge, title: 'Kỹ thuật, khảo sát, công trình', description: 'Đi tỉnh, chở thiết bị và cần chốt rõ km dự kiến.', recommendedGroup: 'mpv' },
    { id: 'manager', icon: ShieldCheck, title: 'Xe phục vụ quản lý, lãnh đạo', description: 'Ưu tiên hình ảnh, lịch sử dụng riêng và yêu cầu cao.', recommendedGroup: 'sedan' },
    { id: 'fleet', icon: Users, title: 'Thuê nhiều xe cho phòng ban', description: 'Cần hợp đồng, đối soát và ngân sách tập trung.', recommendedGroup: 'flex' },
  ],
  personal: [
    { id: 'commute', icon: ArrowRight, title: 'Đi làm hằng ngày', description: 'Có xe riêng đi làm, đi lại nội thành, chủ động lịch cá nhân.', recommendedGroup: 'city' },
    { id: 'family', icon: Home, title: 'Gia đình sử dụng dài hạn', description: 'Đưa đón con, đi chơi cuối tuần, về quê và đi tỉnh.', recommendedGroup: 'mpv' },
    { id: 'expert', icon: Sparkles, title: 'Chuyên gia lưu trú tại Hà Nội', description: 'Cần phương tiện trong vài tháng làm việc hoặc sinh sống.', recommendedGroup: 'sedan' },
    { id: 'temporary', icon: CalendarDays, title: 'Cần xe tạm thời', description: 'Trong thời gian chờ mua xe, sửa xe hoặc chưa muốn sở hữu.', recommendedGroup: 'city' },
  ],
};

const scenarioLabels = Object.fromEntries(
  Object.values(scenarioItems).flat().map((item) => [item.id, item.title]),
) as Record<Scenario, string>;

const scenarioPresets: Record<Scenario, ScenarioPreset> = {
  sales: { vehicleGroup: 'city', preferredModels: ['vf5 2025', 'vf5'], quantity: 1, months: 1, expectedKm: 4000 },
  project: { vehicleGroup: 'mpv', preferredModels: ['xpander 2023', 'xpander'], quantity: 1, months: 1, expectedKm: 4000 },
  manager: { vehicleGroup: 'sedan', preferredModels: ['vf6', 'vf7s 2025', 'vf7'], quantity: 1, months: 1, expectedKm: 4000 },
  fleet: { vehicleGroup: 'flex', preferredModels: [], quantity: 2, months: 1, expectedKm: 4000 },
  commute: { vehicleGroup: 'city', preferredModels: ['vf3 2025', 'vf3'], quantity: 1, months: 1, expectedKm: 4000 },
  family: { vehicleGroup: 'mpv', preferredModels: ['xpander 2023', 'xpander', 'vf6'], quantity: 1, months: 1, expectedKm: 4000 },
  expert: { vehicleGroup: 'sedan', preferredModels: ['vf6'], quantity: 1, months: 1, expectedKm: 4000 },
  temporary: { vehicleGroup: 'city', preferredModels: ['vf3 2025', 'vf3'], quantity: 1, months: 1, expectedKm: 4000 },
};

const businessFaqs = [
  { question: 'Có thể yêu cầu hóa đơn VAT theo tên và mã số thuế công ty không?', answer: `Có. Vui lòng gửi tên pháp lý, địa chỉ, mã số thuế và email nhận hóa đơn. Giá niêm yết chưa gồm VAT ${MONTHLY_VAT_LABEL}. Báo giá từng kỳ ghi riêng tiền thuế và tổng tiền.` },
  { question: 'Báo giá chính thức để trình duyệt cần những thông tin gì?', answer: 'Doanh nghiệp nên gửi số xe, nhóm xe, thời hạn, địa điểm bàn giao, nhu cầu hóa đơn và người phụ trách. Gói thuê áp dụng trọn 30 ngày, tự lái và định mức 4.000 km/xe/tháng.' },
  { question: 'Thuê dài hạn hoặc nhiều xe có được chiết khấu không?', answer: 'Car Match ghi nhận số tháng và số lượng để lập phương án. Không có mức giảm mặc định trên trang; mọi ưu đãi chỉ có hiệu lực khi được ghi trong báo giá chính thức.' },
];

const personalFaqs = [
  { question: 'Tôi chỉ cần thuê xe một tháng, Car Match có nhận không?', answer: 'Có thể nhận nhu cầu 1 tháng nếu có mẫu xe và lịch phù hợp. Car Match sẽ kiểm tra lịch xe trước khi gửi báo giá và hướng dẫn cọc.' },
  { question: 'Thuê xe tháng cá nhân cần đặt cọc bao nhiêu?', answer: 'Bảng giá hiển thị cọc bảo đảm tham khảo cho từng mẫu xe có thông tin. Tiền giữ lịch được báo riêng theo xe và hợp đồng sau khi xác nhận xe và hồ sơ. Bạn chưa cần chuyển tiền khi gửi yêu cầu.' },
  { question: 'Tôi có được nhận xe tại chung cư hoặc khu đô thị không?', answer: 'Bạn có thể gửi khu vực nhận xe mong muốn tại Hà Nội. Điểm hẹn, thời gian và phí giao nhận nếu có sẽ được xác nhận trước khi bàn giao.' },
  { question: 'Thuê xe theo tháng có giới hạn km và đi tỉnh được không?', answer: 'Gói thuê tháng áp dụng định mức 4.000 km/xe/tháng. Phạm vi đi tỉnh và phí vượt km được xác nhận trong báo giá và hợp đồng trước khi nhận xe.' },
  { question: 'Có thể gia hạn hoặc đổi mẫu xe sau tháng đầu không?', answer: 'Có thể đề nghị gia hạn hoặc đổi nhóm xe, nhưng còn phụ thuộc lịch xe và điều kiện hợp đồng. Car Match sẽ xác nhận lại trước kỳ tiếp theo.' },
  { question: 'Chuyên gia nước ngoài có thể thuê xe tháng không?', answer: 'Có thể gửi nhu cầu để kiểm tra hồ sơ người thuê và người lái. Giấy phép lái xe, giấy tờ lưu trú và điều kiện sử dụng phải được đối chiếu trước khi ký.' },
];

const businessProcess = [
  ['01 / Gửi nhu cầu', 'Cho biết xe dùng làm gì', 'Số xe, thời hạn, km, địa điểm và người phụ trách.'],
  ['02 / Kiểm tra xe', 'Đối chiếu phương án', 'Xác minh xe, lịch, giá tháng và điều kiện giao nhận.'],
  ['03 / Trình duyệt', 'Nhận báo giá & hồ sơ', 'Gửi báo giá chính thức, thông tin hợp đồng và VAT nếu đủ điều kiện.'],
  ['04 / Triển khai', 'Ký và bàn giao', 'Thống nhất người lái, thanh toán, tài sản bảo đảm và thời gian sử dụng.'],
];

const personalProcess = [
  ['01 / Gửi nhu cầu', 'Chọn nhu cầu', 'Nhập thời hạn, loại xe, km dự kiến và điểm nhận.'],
  ['02 / Kiểm tra xe', 'Kiểm tra xe & lịch', 'Car Match đối chiếu xe, lịch thuê tháng và điều kiện áp dụng.'],
  ['03 / Chuẩn bị', 'Nhận báo giá & chuẩn bị', 'Thống nhất tiền thuê, cọc, giấy tờ và phạm vi sử dụng.'],
  ['04 / Sử dụng', 'Bàn giao & sử dụng', 'Hẹn nhận xe, kiểm tra hiện trạng và hoàn tất thủ tục.'],
];

const monthlyGuides = [
  ['/en/monthly-car-rental-hanoi', 'Monthly car rental in English'],
  ['/blog/thue-xe-3-6-12-thang-ha-noi', 'So giá thuê 3, 6 và 12 tháng'],
  ['/blog/thue-xe-cho-du-an-ngan-han-ha-noi', 'Xe cho dự án 2 tháng'],
  ['/blog/mau-yeu-cau-bao-gia-thue-xe-thang', 'Mẫu yêu cầu báo giá xe tháng'],
  ['/blog/thue-xe-thang-doi-xe-huy-som', 'Đổi xe hoặc trả trước hạn'],
  ['/blog/thue-xe-10-14-ngay-hay-theo-thang', 'Thuê 10–14 ngày hay chọn gói tháng?'],
  ['/blog/thue-xe-dien-hay-xe-xang-theo-thang', 'So chi phí xe điện và xe xăng theo tháng'],
  ['/blog/goi-thue-xe-22-ngay-va-30-ngay-khac-gi-nhau', 'So sánh gói 22 và 30 ngày'],
  ['/blog/thue-vf5-theo-ngay-hay-theo-thang', 'Thuê VF5 theo ngày hay theo tháng?'],
  ['/thue-xe-co-lai-theo-thang-ha-noi', 'Báo giá xe tháng kèm tài xế'],
  ['/blog/thue-xe-thang-cho-doanh-nghiep-nho', 'Thuê xe tháng cho doanh nghiệp nhỏ'],
  ['/blog/thue-xe-thang-cho-chuyen-gia-nuoc-ngoai', 'Xe tháng cho chuyên gia nước ngoài'],
  ['/blog/thue-xe-thang-cho-nhan-vien-di-cong-tac', 'Xe tháng cho nhân viên công tác'],
  ['/blog/thue-xe-thang-co-xuat-hoa-don-khong', 'Hóa đơn khi thuê xe tháng'],
  ['/blog/hop-dong-thue-xe-thang-can-dieu-khoan-gi', 'Điều khoản hợp đồng xe tháng'],
  ['/blog/thue-xe-thang-co-gioi-han-km-khong', 'Giới hạn km và phí vượt km'],
  ['/blog/xe-thay-the-khi-bao-duong-xu-ly-the-nao', 'Xe thay thế khi bảo dưỡng'],
  ['/blog/thue-xe-thang-hay-mua-xe', 'Thuê xe tháng hay mua xe?'],
  ['/blog/thue-xe-thang-co-bao-gom-bao-duong-khong', 'Bảo dưỡng trong kỳ thuê'],
] as const;

const businessDefault: AudienceConfig = {
  scenario: 'sales', vehicleGroup: 'city', vehicleId: '', months: 1, expectedKm: 4000,
  deliveryArea: '', notes: '', quantity: 1,
  invoiceRequired: true, formalQuoteRequired: true, contractSampleRequested: false, preferredChannel: 'zalo',
};

const personalDefault: AudienceConfig = {
  scenario: 'commute', vehicleGroup: 'city', vehicleId: '', months: 1, expectedKm: 4000,
  deliveryArea: '', notes: '', quantity: 1,
  invoiceRequired: false, formalQuoteRequired: false, contractSampleRequested: false, preferredChannel: 'zalo',
};

function groupForCar(car: CarModel): VehicleGroup {
  const name = car.name.toLowerCase();
  if (name.includes('vf8') || name.includes('carnival')) return 'premium';
  if (car.seats >= 7) return 'mpv';
  if (name.includes('vf3') || name.includes('vf5') || name.includes('fadil')) return 'city';
  return 'sedan';
}

function carFitsGroup(car: CarModel, group: VehicleGroup) {
  return group === 'flex' || groupForCar(car) === group;
}

function displayVehicleName(name: string) {
  return name.replace(/\bVinfast\b/gi, 'VinFast');
}

function monthlyCarFamily(car: CarModel) {
  const name = displayVehicleName(car.name).toLowerCase();
  for (const family of ['vf3', 'fadil', 'vf5', 'xpander', 'vf6', 'creta', 'vf7', 'vf8', 'carnival']) {
    if (name.includes(family)) return family;
  }
  return name
    .replace(/\b(?:19|20)\d{2}\b/g, '')
    .replace(/\b(?:plus|premium|luxury|standard|base)\b/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim() || car.id;
}

function representativePriority(car: CarModel) {
  const name = displayVehicleName(car.name).toLowerCase();
  const year = Number(name.match(/\b(20\d{2})\b/)?.[1] || 0);
  const variantPenalty = /\b(?:plus|premium|luxury)\b/.test(name) ? 10000 : 0;
  const approvedMonthlyPrice = typeof car.priceMonth === 'number' && car.priceMonth > 0 ? 100000 : 0;
  return approvedMonthlyPrice + year - variantPenalty;
}

function uniqueMonthlyCars(cars: CarModel[]) {
  const representatives = new Map<string, CarModel>();
  for (const car of cars) {
    const family = monthlyCarFamily(car);
    const current = representatives.get(family);
    if (!current || representativePriority(car) > representativePriority(current)) {
      representatives.set(family, car);
    }
  }
  return [...representatives.values()];
}

function monthlyDepositForCar(car: CarModel) {
  return monthlyDeposit(car.name);
}

function findPreferredCar(cars: CarModel[], preset: ScenarioPreset) {
  for (const model of preset.preferredModels) {
    const match = cars.find((car) => displayVehicleName(car.name).toLowerCase().includes(model));
    if (match) return match;
  }
  return cars.find((car) => carFitsGroup(car, preset.vehicleGroup)) || null;
}

function newIdempotencyKey() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return `monthly:${crypto.randomUUID()}`;
  return `monthly:${Date.now()}:${Math.random().toString(36).slice(2)}`;
}

function channelLabel(channel: PreferredChannel) {
  if (channel === 'both') return 'Zalo và Email';
  return channel === 'email' ? 'Email' : 'Zalo';
}

function formatBudget(value: number | null) {
  return value ? formatPrice(value) : 'Cần báo riêng';
}

export default function B2B() {
  const [search] = useSearchParams();
  const incoming = initialSchedule(search, 1);
  const dailyQuery = incoming.pickupDate === search.get('from') && incoming.returnDate === search.get('to') && isValidRange(incoming)
    ? '?' + selectionQuery(incoming, readHandover(search), search) : '';
  useSEO({
    title: 'Thuê Xe Tự Lái Theo Tháng Hà Nội Cho Công Ty & Cá Nhân',
    description: rentalPages['/thue-xe-thang'].description,
    canonical: 'https://www.carmatch.vn/thue-xe-thang',
  });

  const { cars } = useVehicles();
  const [customerType, setCustomerType] = useState<CustomerType>('business');
  const [configs, setConfigs] = useState<Record<CustomerType, AudienceConfig>>({ business: businessDefault, personal: personalDefault });
  const [initializedAudience, setInitializedAudience] = useState<Record<CustomerType, boolean>>({ business: true, personal: false });
  const [contact, setContact] = useState<ContactForm>({ companyName: '', taxCode: '', contactName: '', phone: '', email: '' });
  const [gasCalculator, setGasCalculator] = useState({ km: 3000, consumption: 7.5, price: 24000 });
  const [submitState, setSubmitState] = useState<
    { status: 'idle' | 'loading' } | { status: 'error'; message?: string } |
    { status: 'success'; requestId: string; selection: string; channel: PreferredChannel; reserve: boolean }
  >({ status: 'idle' });
  const lastPayload = useRef('');
  const sending = useRef(false);
  const [copy, setCopy] = useState<{ kind: 'estimate' | 'followup'; manual?: string }>();
  const [formVisible, setFormVisible] = useState(false);
  const [builderVisible, setBuilderVisible] = useState(false);
  const [seenQuote, setSeenQuote] = useState(false);
  const impressions = useRef(new Set<string>());

  const idempotencyRef = useRef('');
  const configStartedRef = useRef<Set<CustomerType>>(new Set());

  const config = configs[customerType];
  const updateConfig = (patch: Partial<AudienceConfig>, track = true) => {
    if (sending.current) return;
    setCopy(undefined);
    setConfigs((current) => ({ ...current, [customerType]: { ...current[customerType], ...patch } }));
    if (track) {
      if (!configStartedRef.current.has(customerType)) {
        configStartedRef.current.add(customerType);
        trackEvent('monthly_config_started', { customer_type: customerType });
      }
      trackEvent('monthly_config_changed', { customer_type: customerType, changed_fields: Object.keys(patch).join(',') });
    }
  };

  const requestedSlug = search.get('vehicle');
  const uniqueCatalogCars = useMemo(() => {
    const representatives = uniqueMonthlyCars(cars);
    // Keep the exact model year selected on the daily page, even for a grouped family.
    const preferred = cars.find(car => car.slug === requestedSlug && car.available && (car.priceMonth ?? 0) > 0);
    return preferred ? representatives.map(car =>
      monthlyCarFamily(car) === monthlyCarFamily(preferred) ? preferred : car
    ) : representatives;
  }, [cars, requestedSlug]);
  const sortedMonthlyCars = useMemo(
    () => uniqueCatalogCars
      .filter((car) => typeof car.priceMonth === 'number' && car.priceMonth > 0)
      .sort((a, b) => (a.priceMonth || 0) - (b.priceMonth || 0)),
    [uniqueCatalogCars],
  );
  const advisoryCars = useMemo(
    () => uniqueCatalogCars
      .filter((car) => !car.priceMonth || car.priceMonth <= 0)
      .sort((a, b) => (a.price || 0) - (b.price || 0)),
    [uniqueCatalogCars],
  );
  const pricingTableCars = useMemo(
    () => [...sortedMonthlyCars, ...advisoryCars],
    [sortedMonthlyCars, advisoryCars],
  );
  const groupCars = [...sortedMonthlyCars, ...advisoryCars].filter((car) => carFitsGroup(car, config.vehicleGroup));
  const selectedCar = uniqueCatalogCars.find((car) => car.id === config.vehicleId) || groupCars[0] || null;
  const baseMonthlyPrice = selectedCar?.priceMonth || null;
  const rentalBudget = (priceMonth: number | undefined) =>
    priceMonth && priceMonth > 0 ? priceMonth * config.quantity * config.months : null;
  const baseBudget = rentalBudget(baseMonthlyPrice ?? undefined);
  const priceForPeriod = baseMonthlyPrice ? baseMonthlyPrice * config.quantity : null;
  const depositEstimate = selectedCar?.priceMonth ? monthlyDepositForCar(selectedCar) : null;
  const totalDeposit = depositEstimate ? formatPrice(depositEstimate * config.quantity) : 'Theo báo giá';
  const periodWithVat = priceForPeriod ? formatPrice(priceForPeriod + estimatedMonthlyVat(priceForPeriod)) : null;
  const startingPrice = sortedMonthlyCars[0]?.priceMonth || null;
  const heroCar = sortedMonthlyCars.find((car) => car.images[0]) || cars.find((car) => car.images[0]) || null;
  const fuelBudget = Math.max(0, gasCalculator.km * gasCalculator.consumption / 100 * gasCalculator.price);
  const vf3MonthlyPrice = sortedMonthlyCars.find((car) => displayVehicleName(car.name).toLowerCase().includes('vf3'))?.priceMonth || 10000000;
  const fuelToVf3Percent = Math.round((fuelBudget / vf3MonthlyPrice) * 100);

  const vehicleName = selectedCar ? displayVehicleName(selectedCar.name) : groupLabels[config.vehicleGroup];
  const selection = [vehicleName, config.quantity + ' xe', config.months + ' tháng',
    config.pickupDate ? 'từ ' + dateLabel(config.pickupDate) : 'chưa chốt ngày'].join(' · ');

  useEffect(() => {
    const form = document.getElementById('monthly-lead-form');
    if (!form || !('IntersectionObserver' in window)) return;
    const builder = document.getElementById('monthly-audience');
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target === form) setFormVisible(entry.isIntersecting);
        if (entry.target === builder) setBuilderVisible(entry.isIntersecting);
      }
    }, { rootMargin: '-66px 0px -80px' });
    observer.observe(form);
    if (builder) observer.observe(builder);
    return () => observer.disconnect();
  }, []);

  // Count an estimate only when its price is actually visible. A copy or an anchor click is a separate action.
  useEffect(() => {
    const block = document.getElementById('monthly-quote');
    if (!block || !selectedCar || !('IntersectionObserver' in window)) return;
    const key = [customerType, selectedCar.id, priceForPeriod, config.quantity, config.months].join('/');
    if (impressions.current.has(key)) return;
    let timer: number | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      window.clearTimeout(timer);
      if (entry.intersectionRatio < 0.6) return;
      timer = window.setTimeout(() => {
        if (impressions.current.has(key)) return;
        impressions.current.add(key);
        setSeenQuote(true);
        if (priceForPeriod) {
          trackEvent('monthly_quote_preview', {
            customer_type: customerType, vehicle_group: config.vehicleGroup, duration_months: config.months,
            vehicle_count: config.quantity, vehicle_id: selectedCar.id,
          });
        } else {
          trackCtaClick('monthly_advisory_view', { customer_type: customerType, vehicle_group: config.vehicleGroup });
        }
        observer.disconnect();
      }, 650);
    }, { threshold: 0.6, rootMargin: '-66px 0px -68px' });
    observer.observe(block);
    return () => { window.clearTimeout(timer); observer.disconnect(); };
  }, [customerType, selectedCar?.id, priceForPeriod, config.vehicleGroup, config.months, config.quantity]);

  useEffect(() => {
    if (submitState.status === 'success') {
      const receipt = document.getElementById('monthly-receipt');
      receipt?.focus({ preventScroll: true });
      receipt?.scrollIntoView({ block: 'start' });
    }
  }, [submitState.status]);

  const copyMessage = async (kind: 'estimate' | 'followup', message: string) => {
    try {
      await navigator.clipboard.writeText(message);
      setCopy({ kind });
      trackCtaClick(kind === 'estimate' ? 'monthly_quote_copy' : 'monthly_followup_copy', { customer_type: customerType });
    } catch {
      setCopy({ kind, manual: message });
    }
  };

  const copyFeedback = (kind: 'estimate' | 'followup') => copy?.kind === kind && (
    <div role="status" className="mt-2 text-sm font-medium text-teal-800">
      {copy.manual ? <label>Chọn và sao chép nội dung bên dưới
        <textarea readOnly rows={4} className="mt-1 w-full rounded-lg border p-2" onFocus={e => e.target.select()} value={copy.manual} />
      </label> : kind === 'estimate' ? 'Đã sao chép dự toán.' : 'Đã sao chép. Bạn có thể dán tin nhắn vào Zalo.'}
    </div>
  );
  useEffect(() => {
    if (!config.vehicleId || groupCars.some((car) => car.id === config.vehicleId)) return;
    setConfigs((current) => ({ ...current, [customerType]: { ...current[customerType], vehicleId: '' } }));
  }, [config.vehicleGroup, config.vehicleId, customerType, groupCars]);

  // Static HTML can consume the fragment before React mounts the interactive calculator.
  useEffect(() => {
    const anchor = window.location.hash.slice(1);
    if (!['monthly-builder', 'monthly-quote', 'monthly-audience', 'monthly-lead-form', 'monthly-pricing'].includes(anchor)) return;
    const frame = requestAnimationFrame(() => {
      if (window.location.hash === '#' + anchor) document.getElementById(anchor)?.scrollIntoView({ block: 'start' });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  // Carry a request for a quote into the monthly form once, without overwriting later edits.
  const appliedSchedule = useRef(false);
  const [scheduleWarning, setScheduleWarning] = useState('');
  useEffect(() => {
    if (appliedSchedule.current || !sortedMonthlyCars.length || window.location.hash !== '#monthly-builder') return;
    const params = new URLSearchParams(window.location.search);
    const car = sortedMonthlyCars.find(item => item.slug === params.get('vehicle'));
    if (params.get('guide') === 'monthly') {
      const request = monthlyRequest(params);
      if (!request || !car?.available) {
        setScheduleWarning('Lịch hoặc mẫu xe từ bài viết không còn phù hợp. Vui lòng chọn lại trước khi gửi.');
        return;
      }
      appliedSchedule.current = true;
      setScheduleWarning('');
      const audience = request.business ? 'business' : 'personal';
      setConfigs(current => ({
        ...current,
        [audience]: {
          ...current[audience], scenario: request.business ? (request.intent === 'project' ? 'project' : 'fleet') : 'commute',
          vehicleGroup: groupForCar(car), vehicleId: car.id, months: request.months, quantity: request.units,
          invoiceRequired: request.business || request.intent === 'invoice',
          contractSampleRequested: request.business && ['term', 'rfq', 'change'].includes(request.intent),
          pickupDate: request.start, notes: request.notes.replace(/^Nhận xe dự kiến ngày [\d/]+\.\s*/, ''),
        },
      }));
      setInitializedAudience(current => ({ ...current, [audience]: true }));
      setCustomerType(audience);
      trackEvent('monthly_guide_applied', { intent: request.intent, duration_months: request.months, vehicle_count: request.units });
      requestAnimationFrame(() => document.getElementById('monthly-builder')?.scrollIntoView({ block: 'start' }));
      return;
    }
    const range = initialSchedule(params, 1);
    if (!params.has('vehicle')) return;
    if (!car?.available || range.pickupDate !== params.get('from') || range.returnDate !== params.get('to') || !isValidRange(range)) {
      setScheduleWarning('Chưa áp dụng được lịch hoặc xe đã chọn. Kiểm tra lại trước khi gửi yêu cầu.');
      return;
    }
    setScheduleWarning('');
    appliedSchedule.current = true;
    const date = (iso: string) => iso.split('-').reverse().join('/');
    const notes = `Lịch ban đầu để so giá theo ngày từ ${range.pickupHour}h ngày ${date(range.pickupDate)} đến ${range.returnHour}h ngày ${date(range.returnDate)}. Nhờ so giá thuê theo ngày với gói một tháng.`;
    setConfigs(current => ({
      ...current, personal: { ...current.personal, vehicleGroup: groupForCar(car), vehicleId: car.id, pickupDate: range.pickupDate, notes },
    }));
    setInitializedAudience(current => ({ ...current, personal: true }));
    setCustomerType('personal');
    const frame = requestAnimationFrame(() => document.getElementById('monthly-builder')?.scrollIntoView({ block: 'start' }));
    return () => cancelAnimationFrame(frame);
  }, [sortedMonthlyCars]);

  const selectCustomerType = (nextType: CustomerType) => {
    if (sending.current || nextType === customerType) return;
    if (!initializedAudience[nextType]) {
      const shared = configs[customerType];
      const audienceDefault = nextType === 'business' ? businessDefault : personalDefault;
      setConfigs((current) => ({
        ...current,
        [nextType]: {
          ...audienceDefault,
          vehicleGroup: shared.vehicleGroup,
          vehicleId: shared.vehicleId,
          months: shared.months,
          pickupDate: shared.pickupDate,
          deliveryArea: shared.deliveryArea, notes: shared.notes,
        },
      }));
      setInitializedAudience((current) => ({ ...current, [nextType]: true }));
    }
    setCustomerType(nextType);
    setCopy(undefined);
    lastPayload.current = '';
    idempotencyRef.current = '';
    setSubmitState({ status: 'idle' });
    trackEvent('monthly_audience_selected', { customer_type: nextType });
  };

  const selectScenario = (scenario: Scenario) => {
    const preset = scenarioPresets[scenario];
    const preferredCar = findPreferredCar(sortedMonthlyCars, preset);
    updateConfig({
      scenario,
      // When a vehicle was already chosen in the price table or a guide, keep that choice.
      ...(!config.vehicleId && {
        vehicleGroup: preset.vehicleGroup, vehicleId: preferredCar?.id || '',
      }),
      expectedKm: preset.expectedKm,
    });
    trackEvent('monthly_scenario_selected', { customer_type: customerType, scenario, vehicle_group: preset.vehicleGroup });
  };

  const chooseCarForEstimate = (car: CarModel) => {
    if (sending.current) return;
    const vehicleGroup = groupForCar(car);
    updateConfig({ vehicleGroup, vehicleId: car.id });
    trackEvent('monthly_vehicle_selected_from_pricing', { customer_type: customerType, vehicle_id: car.id, vehicle_group: vehicleGroup });
    document.getElementById('monthly-builder')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handlePrint = () => {
    trackEvent('monthly_print_a4', { customer_type: customerType, scenario: config.scenario, vehicle_group: config.vehicleGroup });
    document.body.classList.add('cm-monthly-printing');
    const cleanup = () => document.body.classList.remove('cm-monthly-printing');
    window.addEventListener('afterprint', cleanup, { once: true });
    window.print();
    window.setTimeout(cleanup, 1200);
  };

  const copySummary = async () => {
    const summary = [
      `Nhóm khách: ${customerType === 'business' ? 'Doanh nghiệp / Công ty' : 'Cá nhân / Gia đình / Chuyên gia'}`,
      `Nhu cầu: ${scenarioLabels[config.scenario]}`,
      `Nhóm xe: ${groupLabels[config.vehicleGroup]}`,
      `Mẫu xe cơ sở: ${selectedCar ? displayVehicleName(selectedCar.name) : 'Cần chuyên viên tư vấn'}`,
      `Số xe: ${config.quantity} · Thời hạn: ${config.months} tháng`,
      config.pickupDate ? 'Ngày nhận dự kiến: ' + dateLabel(config.pickupDate) : 'Chưa chốt ngày nhận',
      `Định mức: ${config.expectedKm.toLocaleString('vi-VN')} km/xe/30 ngày`,
      config.notes,
      `Dự toán tiền thuê cơ sở: ${formatBudget(baseBudget)}`,
      `Tiền thuê mỗi kỳ 30 ngày gồm VAT tạm tính: ${periodWithVat || 'Theo báo giá'}`,
      `Cọc bảo đảm cho ${config.quantity} xe (tham khảo): ${totalDeposit}`,
      'Tiền giữ lịch báo riêng theo xe và hợp đồng.',
      `Giá cơ sở chưa gồm VAT ${MONTHLY_VAT_LABEL}, cọc và phí giao nhận. Xác nhận theo từng kỳ.`,
    ].join('\n');
    await copyMessage('estimate', summary);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending.current || submitState.status === 'loading' || submitState.status === 'success') return;
    if (!contact.contactName.trim() || !/^[+\d][\d ().-]*$/.test(contact.phone.trim()) || contact.phone.replace(/\D/g, '').length < 8) {
      setSubmitState({ status: 'error', message: 'Kiểm tra lại họ tên và số điện thoại để Car Match liên hệ.' });
      return;
    }
    if (config.pickupDate && config.pickupDate < monthlyToday()) {
      setSubmitState({ status: 'error', message: 'Ngày nhận đã qua. Hãy chọn lại ngày hoặc để trống.' });
      return;
    }
    const emailRequired = config.preferredChannel === 'email' || config.preferredChannel === 'both';
    if (emailRequired && !contact.email.trim()) {
      setSubmitState({ status: 'error', message: 'Vui lòng nhập email để nhận báo giá qua Email hoặc Cả hai.' });
      return;
    }
    if (customerType === 'business' && !contact.companyName.trim()) {
      setSubmitState({ status: 'error', message: 'Vui lòng nhập tên doanh nghiệp.' });
      return;
    }

    const payload: LeadPayload = {
      source: 'b2b',
      form_type: customerType === 'business' ? 'monthly_business_lead' : 'monthly_personal_lead',
      customer_type: customerType,
      name: contact.contactName,
      phone: contact.phone,
      email: emailRequired ? contact.email.trim() : undefined,
      company_name: customerType === 'business' ? contact.companyName : undefined,
      tax_code: customerType === 'business' ? contact.taxCode || undefined : undefined,
      scenario: config.scenario,
      vehicle_group: config.vehicleGroup,
      vehicle_id: selectedCar?.id || undefined,
      quantity: String(config.quantity),
      duration: String(config.months),
      car_model: selectedCar ? displayVehicleName(selectedCar.name) : groupLabels[config.vehicleGroup],
      building: config.deliveryArea,
      expected_km_per_vehicle_month: config.expectedKm,
      days_plan: '30',
      operation_mode: 'self',
      invoice_required: config.invoiceRequired,
      formal_quote_required: config.formalQuoteRequired,
      preferred_contact_channel: config.preferredChannel,
      contract_sample_requested: customerType === 'business' && config.contractSampleRequested,
      note: config.notes,
      monthly_pickup_date: config.pickupDate || undefined,
      monthly_followup: config.wantsReservation ? 'reserve' : 'quote',
      source_page: '/thue-xe-thang',
    };
    const fingerprint = JSON.stringify(payload);
    if (fingerprint !== lastPayload.current) {
      lastPayload.current = fingerprint;
      idempotencyRef.current = newIdempotencyKey();
    }
    sending.current = true;
    setSubmitState({ status: 'loading' });
    const trackingPayload = {
      customer_type: customerType, scenario: config.scenario, vehicle_group: config.vehicleGroup,
      vehicle_count: config.quantity, duration_months: config.months, days_plan: '30',
      operation_mode: 'self', preferred_contact_channel: config.preferredChannel,
    };
    trackEvent('monthly_quote_submit_attempt', trackingPayload);
    const result = await submitLead({ ...payload, idempotency_key: idempotencyRef.current });
    sending.current = false;
    if (!result.ok || !result.requestId || !/^CMTH-[A-F0-9]{12}$/.test(result.requestId)) {
      const customerMessage = result.errorCode === 'timeout' || result.errorCode === 'network_error'
        ? result.error
        : 'Chưa gửi được yêu cầu. Vui lòng thử lại hoặc liên hệ Car Match qua Zalo.';
      setSubmitState({ status: 'error', message: customerMessage });
      trackEvent('monthly_quote_submit_error', { ...trackingPayload, error_code: result.errorCode || 'unconfirmed' });
      return;
    }
    setSubmitState({ status: 'success', requestId: result.requestId, selection, channel: config.preferredChannel, reserve: Boolean(config.wantsReservation) });
    if (!result.duplicate) trackEvent('monthly_quote_submit_success', { ...trackingPayload, duplicate_replay: false });
  };

  const followup = submitState.status === 'success'
    ? ['Chào Car Match, tôi đã gửi yêu cầu ' + submitState.requestId + ' (' + submitState.selection + ').',
      submitState.reserve ? 'Tôi muốn giữ xe nếu phù hợp.' : '',
      'Nhờ bạn kiểm tra lịch, báo tổng tiền từng kỳ, tiền giữ lịch và điều kiện hoàn cọc.'].filter(Boolean).join(' ')
    : '';
  const openContact = () => trackCtaClick('monthly_contact_open', { customer_type: customerType, vehicle_group: config.vehicleGroup });
  const isSubmitted = submitState.status === 'success';
  const nextAnchor = isSubmitted ? '#monthly-lead-form' : builderVisible ? '#monthly-quote'
    : seenQuote ? '#monthly-lead-form' : '#monthly-builder';

  const activeScenarios = scenarioItems[customerType];
  const processSteps = customerType === 'business' ? businessProcess : personalProcess;
  const emailRequired = config.preferredChannel === 'email' || config.preferredChannel === 'both';

  return (
    <div className="min-h-screen bg-[#f7f5ef] pb-20 text-[#101936] lg:pb-0" style={{ fontFamily: "'Be Vietnam Pro', 'Inter', sans-serif" }}>
      <Navbar />
      <div className="hidden lg:block"><ZaloFAB /></div>
      <main id="main-content">
        <section className="relative overflow-hidden bg-[#0d1934] px-4 pb-8 pt-24 text-white sm:pb-20 sm:pt-32">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_90%_20%,rgba(10,132,111,0.34),transparent_34%),linear-gradient(120deg,transparent_55%,rgba(8,93,82,0.18))]" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.03fr_0.97fr]">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.22em] text-[#8cf0d3]">Thuê xe tự lái theo tháng · Hà Nội</p>
              <h1 className="mt-5 max-w-3xl text-4xl font-black leading-[1.04] tracking-[-0.045em] sm:text-6xl">Thuê xe tự lái theo tháng tại Hà Nội</h1>
              <p className="mt-6 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">{startingPrice ? `Giá từ ${formatPrice(startingPrice)}/xe/tháng, chưa gồm VAT. ` : ''}Chọn mẫu xe và thời hạn từ 1 đến 12 tháng để xem tiền thuê, cọc dự kiến và hạn mức km.</p>
              <a href="/thue-xe-thang-cho-doanh-nghiep-ha-noi" className="mt-4 inline-flex items-center gap-2 font-bold text-white underline underline-offset-4">Lập dự toán nhiều xe cho doanh nghiệp <ArrowRight size={16} /></a>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row"><a href="#monthly-builder" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#91f0d2] px-6 text-sm font-black text-[#0d1934] hover:bg-white">Xem giá và cọc <ArrowRight className="h-4 w-4" /></a><a href="#monthly-pricing" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-white px-6 text-sm font-black text-[#0d1934] hover:bg-[#eefaf6]">Xem bảng giá theo xe</a></div>
              <div className="mt-7 flex flex-wrap gap-2 text-xs font-bold text-slate-200">{['Xe tháng cho công ty & cá nhân', 'Thuê từ 1–12 tháng', 'Xem giá trước khi gửi'].map((item) => <span key={item} className="rounded-full border border-white/15 bg-white/5 px-3 py-2">✓ {item}</span>)}</div>
            </div>
            <div className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#122446] shadow-2xl">
              {heroCar?.images[0] ? <img src={optimizedImageUrl(heroCar.images[0], 1100, 70)} srcSet={optimizedImageSrcSet(heroCar.images[0], [640, 960, 1280], 70)} sizes="(min-width: 1024px) 560px, 100vw" alt={`${displayVehicleName(heroCar.name)} (${heroCar.seats} chỗ, ${heroCar.fuel}) cho thuê theo tháng tại Hà Nội`} className="h-72 w-full object-cover sm:h-[390px]" width={1280} height={720} loading="eager" decoding="async" fetchPriority="high" /> : <div className="flex h-72 items-center justify-center sm:h-[390px]"><Car className="h-20 w-20 text-white/20" /></div>}
              <div className="absolute inset-0 bg-gradient-to-t from-[#071126] via-transparent to-transparent" />
              <div className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-widest text-white/60">Phương án xe tháng</p><p className="mt-1 text-xl font-black">Chủ động công việc. Rõ ngân sách.</p></div><span className="rounded-full border border-white/25 bg-[#071126]/65 px-3 py-2 text-xs font-black">01–12 tháng</span></div>
              <div className="absolute right-5 top-5 max-w-52 rounded-2xl bg-white p-4 text-[#101936] shadow-xl"><p className="text-[10px] font-black uppercase tracking-widest text-[#07856e]">Giá thuê tháng chỉ từ</p><p className="mt-1 text-lg font-black">{startingPrice ? `${formatPrice(startingPrice)}/tháng` : 'Liên hệ để nhận giá'}</p><p className="mt-1 text-xs leading-5 text-slate-500">Đơn giá tiêu chuẩn • Minh bạch theo từng dòng xe</p></div>
            </div>
          </div>
        </section>

        <section id="monthly-builder" className="scroll-mt-20 bg-[#eef3ef] px-4 pt-7 sm:pt-12">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-2xl font-black tracking-tight">Tính tiền thuê xe theo tháng</h2>
              <a href="#monthly-pricing" className="text-sm font-bold text-teal-800 underline">So giá các mẫu xe</a>
            </div>
            {scheduleWarning && <p role="alert" className="mt-4 rounded-xl bg-amber-50 p-4 text-amber-950">{scheduleWarning}</p>}
            <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
              <fieldset id="monthly-audience" disabled={submitState.status === 'loading'} className="min-w-0 scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
                <h3 className="text-base font-bold">Bạn muốn thuê xe theo tháng cho ai?</h3>
                <div className="mt-3 grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1">
                  {([['business', Building2, 'Công ty'], ['personal', Home, 'Cá nhân']] as const).map(([type, Icon, title]) => (
                    <button key={type} type="button" aria-pressed={customerType === type} onClick={() => selectCustomerType(type)}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-bold text-slate-600 aria-pressed:bg-[#101936] aria-pressed:text-white">
                      <Icon size={17} />{title}
                    </button>
                  ))}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 [&_select]:min-w-0 [&_select]:max-w-full">
                  <label className="col-span-2 min-w-0 text-sm font-bold">Nhóm xe<select aria-label="Nhóm xe mong muốn" value={config.vehicleGroup} onChange={(event) => updateConfig({ vehicleGroup: event.target.value as VehicleGroup, vehicleId: '' })} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium">{Object.entries(groupLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
                  <label className="col-span-2 min-w-0 text-sm font-bold">Mẫu xe
                    <select aria-label="Mẫu xe làm cơ sở" aria-describedby="monthly-unit-price" value={config.vehicleId || groupCars[0]?.id || ''}
                      onChange={(event) => updateConfig({ vehicleId: event.target.value })}
                      className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium">
                      {!groupCars.length && <option value="">Nhờ tư vấn xe</option>}
                      {groupCars.map((car) => <option key={car.id} value={car.id}>{displayVehicleName(car.name)}</option>)}
                    </select>
                    <span id="monthly-unit-price" className="mt-2 block text-sm font-medium text-slate-600" aria-live="polite">
                      {baseMonthlyPrice ? `${formatPrice(baseMonthlyPrice)}/xe mỗi 30 ngày, chưa VAT` : 'Cần báo giá riêng cho mẫu xe này.'}
                    </span>
                  </label>
                  <label className={customerType === 'personal' ? 'col-span-2 text-sm font-bold' : 'min-w-0 text-sm font-bold'}>Thời hạn thuê<select aria-label="Thời hạn thuê" value={config.months} onChange={(event) => updateConfig({ months: Number(event.target.value) })} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium">{RENTAL_MONTH_OPTIONS.map((months) => <option key={months} value={months}>{String(months).padStart(2, '0')} tháng</option>)}</select></label>
                  {customerType === 'business' && <label className="text-sm font-bold">Số lượng xe<input aria-label="Số lượng xe" type="number" min={1} max={50} value={config.quantity} onChange={(event) => updateConfig({ quantity: Math.min(50, Math.max(1, Math.floor(Number(event.target.value)) || 1)) })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-medium" /></label>}
                  <label className="col-span-2 min-w-0 text-sm font-bold">Ngày nhận dự kiến <span className="font-normal text-slate-500">(có thể để trống)</span>
                    <input type="date" aria-label="Ngày nhận dự kiến" form="monthly-contact" min={monthlyToday()} max="2099-12-31"
                      value={config.pickupDate || ''} onChange={event => updateConfig({ pickupDate: event.target.value })}
                      className="mt-2 block min-h-12 w-full min-w-0 appearance-none rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium" />
                  </label>
                </div>
                <details className="mt-4 border-t border-slate-100 pt-3 text-sm">
                  <summary className="cursor-pointer py-1 font-bold text-teal-800">Gợi ý xe theo mục đích sử dụng</summary>
                  <div className="mt-2 grid gap-2">
                    {activeScenarios.map(item => (
                      <button key={item.id} type="button" aria-pressed={config.scenario === item.id} onClick={() => selectScenario(item.id)}
                        className="rounded-xl border border-slate-200 p-3 text-left aria-pressed:border-teal-600 aria-pressed:bg-teal-50">
                        <strong>{item.title}</strong>
                        <span className="block text-xs leading-5 text-slate-600">{item.description}</span>
                      </button>
                    ))}
                  </div>
                </details>
              </fieldset>
              <aside className="min-w-0 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                <div id="monthly-quote" aria-live="polite" className="scroll-mt-20 bg-[#101936] p-5 text-white sm:p-6">
                  <h3 className="text-sm font-bold text-teal-200">{vehicleName} · {config.quantity} xe · {config.months} tháng</h3>
                  <p className="mt-2 text-3xl font-black tracking-tight">{periodWithVat || 'Cần báo giá riêng'}</p>
                  <p className="mt-1 text-sm text-slate-200">{periodWithVat ? `Mỗi 30 ngày, đã gồm VAT tạm tính ${MONTHLY_VAT_LABEL}` : 'Car Match sẽ kiểm tra giá và lịch xe.'}</p>
                </div>
                <div className="p-4 sm:p-6">
                  <dl className="space-y-2 text-sm">
                    {[
                      ...(priceForPeriod ? [
                        ['Tiền thuê mỗi kỳ', formatPrice(priceForPeriod)],
                        [`VAT ${MONTHLY_VAT_LABEL} tạm tính`, formatPrice(estimatedMonthlyVat(priceForPeriod))],
                        ...(config.months > 1 ? [['Cả ' + config.months + ' tháng, chưa VAT', formatBudget(baseBudget)]] : []),
                      ] : []),
                      ['Định mức', MONTHLY_INCLUDED_KM],
                      ['Hóa đơn VAT', config.invoiceRequired ? 'Có yêu cầu' : 'Không yêu cầu'],
                    ].map(([label, value]) => (
                      <div key={label} className="flex flex-wrap justify-between gap-x-3"><dt className="text-slate-600">{label}</dt><dd className="font-bold">{value}</dd></div>
                    ))}
                  </dl>
                  <div className="mt-4 rounded-2xl bg-teal-50 p-3 text-sm leading-5 text-teal-950">
                    <p className="flex flex-wrap justify-between gap-x-3 font-bold"><span>Cọc bảo đảm · {config.quantity} xe</span><span>{totalDeposit}</span></p>
                    <p className="mt-1">{depositEstimate ? 'Mức cọc trên để tham khảo. ' : ''}Tiền giữ lịch được báo riêng theo xe và hợp đồng.</p>
                  </div>
                  <p className="mt-3 text-xs leading-5 text-slate-600">Chưa gồm phí giao nhận. Hợp đồng 3–12 tháng thanh toán từng tháng.</p>
                  <a href="#monthly-lead-form" onClick={openContact} className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#087462] px-3 text-sm font-bold text-white">
                    {isSubmitted ? 'Xem yêu cầu đã gửi' : 'Kiểm tra lịch và nhận báo giá'} <ArrowRight size={17} />
                  </a>
                  <div className="mt-3 grid grid-cols-2 gap-2"><button type="button" onClick={copySummary} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 text-xs font-bold"><Copy className="h-4 w-4" /> Sao chép tóm tắt</button><button type="button" onClick={handlePrint} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 text-xs font-bold"><Printer className="h-4 w-4" /> In phiếu A4</button></div>
                  {copyFeedback('estimate')}
                </div>
              </aside>
            </div>
          </div>
        </section>

        <section id="monthly-lead-form" className="scroll-mt-20 bg-[#eef3ef] px-4 py-5 sm:pb-12">
          {submitState.status === 'success' ? (
            <div id="monthly-receipt" tabIndex={-1} role="status" className="mx-auto max-w-2xl scroll-mt-24 rounded-3xl bg-white p-5 shadow-sm outline-none sm:p-8">
              <p className="flex items-center gap-2 text-sm font-bold text-teal-800"><CheckCircle2 size={18} /> Đã nhận yêu cầu thuê tháng</p>
              <h2 className="mt-2 text-xl font-black">{submitState.requestId}</h2>
              <p className="mt-2 font-medium">{submitState.selection}</p>
              <p className="mt-4 text-sm leading-6">Car Match sẽ liên hệ qua {channelLabel(submitState.channel)} để kiểm tra lịch xe, hồ sơ và gửi báo giá. Xe chưa được giữ lịch.</p>
              <p className="mt-3 rounded-xl bg-teal-50 p-3 text-sm leading-6 text-teal-950">Trước khi đặt cọc, hãy đối chiếu mã yêu cầu, tiền giữ lịch, cọc bảo đảm và điều kiện hoàn cọc với Car Match qua 0971 163 290.</p>
              <h3 className="mt-5 font-bold">Muốn trao đổi ngay?</h3>
              <p className="mt-1 text-sm leading-6 text-slate-600">{followup}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => copyMessage('followup', followup)} className="rounded-xl border border-slate-300 px-3 py-3 text-sm font-bold">Sao chép tin nhắn</button>
                <a href={ZALO_LINK} target="_blank" rel="noopener noreferrer" onClick={() => trackZaloClick('monthly_receipt')} className="rounded-xl bg-[#101936] px-4 py-3 text-sm font-bold text-white">Mở Zalo</a>
                <a href={PHONE_LINK} onClick={() => trackPhoneClick('monthly_receipt')} className="px-2 py-3 text-sm font-bold text-teal-800">Gọi Car Match</a>
              </div>
              {copyFeedback('followup')}
              <button type="button" onClick={() => {
                idempotencyRef.current = '';
                setSubmitState({ status: 'idle' });
                setCopy(undefined);
                updateConfig({ wantsReservation: false }, false);
                document.getElementById('monthly-builder')?.scrollIntoView({ block: 'start' });
              }} className="mt-4 py-2 text-sm font-bold underline">Lập yêu cầu khác</button>
            </div>
          ) : (
          <div className="mx-auto grid max-w-6xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:grid-cols-[0.88fr_1.12fr]">
            <div className="bg-[#101936] p-5 text-white sm:p-8">
              <h2 className="text-2xl font-black">Nhận báo giá và điều kiện cọc</h2>
              <p className="mt-3 hidden text-sm leading-6 text-slate-200 lg:block">{customerType === 'business' ? 'Biết trước ngân sách. Gửi đúng yêu cầu báo giá.' : 'Chọn xe tháng. Ước tính chi phí dễ dàng.'}</p>
              <div className="mt-4 rounded-xl bg-white/10 p-4 text-sm">
                <div className="flex flex-wrap justify-between gap-2"><span>Phương án đang chọn</span><a className="font-bold text-teal-200 underline" href="#monthly-builder">Chỉnh sửa</a></div>
                <p className="mt-2 font-bold">{selection}</p>
                <p className="mt-1">{periodWithVat ? periodWithVat + ' mỗi 30 ngày, gồm VAT tạm tính' : 'Giá theo yêu cầu'}</p>
              </div>
              <ol className="mt-5 hidden list-decimal space-y-3 pl-5 text-sm leading-6 text-slate-100 lg:block">
                <li>Car Match kiểm tra lịch xe và hồ sơ người thuê.</li>
                <li>Bạn nhận báo giá từng kỳ, phí giao nhận và điều kiện hoàn cọc.</li>
                <li>Khi hai bên thống nhất, Car Match hướng dẫn đặt cọc theo xe và hợp đồng.</li>
              </ol>
            </div>
            <form id="monthly-contact" onSubmit={handleSubmit} className="min-w-0 p-4 sm:p-7">
              <fieldset disabled={submitState.status === 'loading'} className="min-w-0">
              <fieldset className="min-w-0"><legend className="text-sm font-bold">Bạn muốn nhận báo giá qua đâu?</legend><div className="mt-3 flex flex-wrap gap-2">{(['zalo', 'email', 'both'] as PreferredChannel[]).map((channel) => <label key={channel} className={`cursor-pointer rounded-xl border px-3 py-3 text-sm font-bold ${config.preferredChannel === channel ? 'border-[#159c83] bg-[#e9f8f2] text-[#087462]' : 'border-slate-200'}`}><input type="radio" name="preferred-channel" value={channel} checked={config.preferredChannel === channel} onChange={() => updateConfig({ preferredChannel: channel })} className="mr-2 accent-[#07856e]" />{channel === 'both' ? 'Cả hai' : channel === 'email' ? 'Email' : 'Zalo'}</label>)}</div></fieldset>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {customerType === 'business' && <label className="text-sm font-bold sm:col-span-2">Tên doanh nghiệp *<input autoComplete="organization" required value={contact.companyName} onChange={(event) => setContact((current) => ({ ...current, companyName: event.target.value }))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" placeholder="VD: Công ty TNHH ABC" /></label>}
                <label className="text-sm font-bold">{customerType === 'business' ? 'Người phụ trách *' : 'Họ tên người thuê *'}<input autoComplete="name" required value={contact.contactName} onChange={(event) => setContact((current) => ({ ...current, contactName: event.target.value }))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" placeholder="VD: Nguyễn Văn Minh" /></label>
                <label className="text-sm font-bold">Số điện thoại *<input autoComplete="tel" required maxLength={32} type="tel" minLength={8} value={contact.phone} onChange={(event) => setContact((current) => ({ ...current, phone: event.target.value }))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" placeholder="09xx xxx xxx" /></label>
                {emailRequired && <label className="text-sm font-bold">Email *<input autoComplete="email" required={emailRequired} type="email" value={contact.email} onChange={(event) => setContact((current) => ({ ...current, email: event.target.value }))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" placeholder={customerType === 'business' ? 'ten@congty.vn' : 'nguyenvanminh@gmail.com'} /></label>}
                <label className="text-sm font-bold sm:col-span-2">Khu vực nhận xe (nếu biết)<input value={config.deliveryArea} onChange={(event) => updateConfig({ deliveryArea: event.target.value }, false)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" placeholder="VD: Cầu Giấy, Ocean Park, Hà Nội" /></label>
              </div>
              <details className="mt-4 text-sm" open={config.notes ? true : undefined}>
                <summary className="cursor-pointer py-2 font-bold text-teal-800">Hóa đơn, hợp đồng và yêu cầu riêng</summary>
                {customerType === 'business' && <label className="text-sm font-bold">Mã số thuế (không bắt buộc)<input value={contact.taxCode} onChange={(event) => setContact((current) => ({ ...current, taxCode: event.target.value }))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" placeholder="Để trao đổi về hóa đơn" /></label>}
                <div className="mt-3 space-y-3 text-sm"><label className="flex items-start gap-3"><input type="checkbox" checked={config.invoiceRequired} onChange={(event) => updateConfig({ invoiceRequired: event.target.checked })} className="mt-1 accent-[#07856e]" /><span>{customerType === 'business' ? 'Cần hóa đơn VAT theo thông tin doanh nghiệp.' : 'Cần hóa đơn VAT.'}</span></label>{customerType === 'business' && <label className="flex items-start gap-3"><input type="checkbox" checked={config.formalQuoteRequired} onChange={(event) => updateConfig({ formalQuoteRequired: event.target.checked })} className="mt-1 accent-[#07856e]" /><span>Cần báo giá chính thức có điều khoản để trình quản lý phê duyệt.</span></label>}</div>
              {customerType === 'business' && <label className="mt-5 flex items-start gap-3 text-sm"><input type="checkbox" checked={config.contractSampleRequested} onChange={(event) => updateConfig({ contractSampleRequested: event.target.checked })} className="mt-1 accent-[#07856e]" /><span>Đề nghị gửi dự thảo hợp đồng phù hợp với phương án thuê.</span></label>}
                  <label className="mt-3 block sm:col-span-2 text-sm font-bold">Yêu cầu riêng (không bắt buộc)<textarea aria-label="Yêu cầu riêng" rows={3} maxLength={1300} value={config.notes} onChange={(event) => updateConfig({ notes: event.target.value })} placeholder="Lịch dùng, đi tỉnh, địa điểm giao nhận, yêu cầu thay xe khi bảo dưỡng…" className="mt-2 w-full resize-none rounded-xl border border-slate-200 px-4 py-3 font-medium" /></label>
              </details>
              <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-xl border border-teal-200 bg-teal-50 p-3 text-sm text-teal-950">
                <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-teal-700" checked={Boolean(config.wantsReservation)}
                  onChange={event => {
                    updateConfig({ wantsReservation: event.target.checked });
                    if (event.target.checked) trackCtaClick('monthly_hold_interest', { customer_type: customerType });
                  }} />
                <span><strong>Tôi muốn giữ xe nếu giá và lịch phù hợp</strong>
                  <span className="mt-1 block leading-5">Nhờ Car Match hướng dẫn đặt cọc sau khi xác nhận hồ sơ và xe.</span>
                </span>
              </label>
              {submitState.status === 'error' && <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-700">{submitState.message} Dữ liệu bạn nhập vẫn được giữ nguyên.</div>}
              <button type="submit" disabled={submitState.status === 'loading'} className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#101936] px-5 text-sm font-black text-white disabled:cursor-not-allowed disabled:opacity-60"><Send className="h-4 w-4" />{submitState.status === 'loading' ? 'Đang gửi yêu cầu…' : config.wantsReservation ? 'Nhận báo giá và hướng dẫn cọc' : 'Gửi yêu cầu báo giá'}</button>
              <p className="mt-2 text-center text-xs leading-5 text-slate-600">Gửi yêu cầu chưa giữ xe và chưa cần chuyển tiền.</p>
              </fieldset>
              <div className="mt-3 grid gap-3 sm:grid-cols-2"><a href={ZALO_LINK} target="_blank" rel="noopener noreferrer" onClick={() => { trackEvent('monthly_zalo_click', { customer_type: customerType, source: 'monthly_form' }); trackZaloClick('monthly_form', { customer_type: customerType }); }} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 text-sm font-bold"><MessageCircle className="h-4 w-4" /> Mở Zalo 0971 163 290</a><a href="mailto:info@carmatch.vn" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 text-sm font-bold"><Mail className="h-4 w-4" /> info@carmatch.vn</a></div>
              <p className="mt-5 text-xs leading-5 text-slate-500">Hệ thống sẽ cấp mã tiếp nhận ngay sau khi gửi. Chuyên viên Car Match sẽ đối chiếu lịch xe và gửi báo giá chính thức, kèm dự thảo hợp đồng nếu phù hợp, qua Zalo hoặc Email của bạn.</p>
            </form>
          </div>
          )}
        </section>

        <section id="monthly-pricing" className="scroll-mt-24 border-b border-slate-200 bg-white px-4 py-10 sm:py-14">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 id="monthly-pricing-title" className="text-2xl font-black tracking-tight sm:text-4xl">Bảng giá thuê xe tự lái theo tháng tại Hà Nội</h2>
                <BlogGuideLink href="/blog/khi-nao-nen-thue-xe-theo-thang">Khi nào thuê tháng có lợi hơn thuê theo ngày?</BlogGuideLink>
                <p id="monthly-pricing-note" className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
                  Định mức gói tiêu chuẩn {MONTHLY_INCLUDED_KM}. Giá thuê chưa gồm VAT {MONTHLY_VAT_LABEL}, cọc và phí giao nhận. Gia hạn theo lịch xe và đơn giá được xác nhận.
                </p>
              </div>
              <label className="block text-sm font-bold">
                Thời hạn so giá
                <select value={config.months} onChange={(event) => updateConfig({ months: Number(event.target.value) })} className="mt-1 block min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm">
                  {RENTAL_MONTH_OPTIONS.map((months) => <option key={months} value={months}>{months} tháng</option>)}
                </select>
              </label>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-700">Chỉ cần xe vài ngày?{' '}
              <Link className="font-bold text-emerald-800 underline" to="/xe">Xem giá theo lịch</Link> hoặc{' '}
              <Link className="font-bold text-emerald-800 underline" to="/thue-xe-tu-lai-theo-tuan-ha-noi">so giá thuê theo tuần</Link>.
            </p>
            <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200">
              <table className="w-full table-fixed text-left text-sm" aria-labelledby="monthly-pricing-title" aria-describedby="monthly-pricing-note">
                <thead className="bg-[#10483f] text-white">
                  <tr>
                    <th scope="col" className="w-[47%] px-3 py-3 sm:px-5">Mẫu xe</th>
                    <th scope="col" className="px-3 py-3 sm:px-5">Tiền thuê {config.months} tháng{config.quantity > 1 ? ` · ${config.quantity} xe` : ''}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {pricingTableCars.length > 0 ? pricingTableCars.map((car) => {
                    const monthlyPrice = car.priceMonth || 0;
                    const budget = rentalBudget(monthlyPrice);
                    const deposit = budget !== null ? monthlyDepositForCar(car) : null;
                    return (
                      <tr key={car.id} className="align-top odd:bg-white even:bg-[#f5f8f6]">
                        <th scope="row" className="px-3 py-3 font-normal sm:px-5">
                          <Link to={`/xe/${car.slug}`} className="font-black hover:underline">{displayVehicleName(car.name)}</Link>
                          <span className="mt-1 block text-xs text-slate-600">{car.seats} chỗ · {car.fuel}</span>
                          {car.available && car.price > 0 && <Link className="mt-1 inline-block py-2 text-xs font-bold text-emerald-800 underline"
                            to={`/xe/${car.slug}${dailyQuery}#booking`} aria-label={`Xem giá theo ngày của ${car.name}`}>So giá theo ngày</Link>}
                          <span className="mt-1 block text-xs text-slate-600">{deposit ? `Cọc tham khảo ${formatPrice(deposit)}/xe` : 'Cọc theo báo giá'}</span>
                        </th>
                        <td className="px-3 py-3 sm:px-5">
                          <strong className="block break-words text-base text-[#07856e]">{formatBudget(budget)}</strong>
                          {monthlyPrice > 0 && <span className="mt-1 block text-xs text-slate-600">{formatPrice(monthlyPrice)}/xe/tháng</span>}
                          <button type="button" onClick={() => chooseCarForEstimate(car)} aria-label={`${budget !== null ? 'Tính dự toán' : 'Hỏi giá tháng'} ${displayVehicleName(car.name)}`} className="mt-1 inline-flex min-h-11 items-center text-sm font-bold text-brand-800 hover:underline">
                            {budget !== null ? 'Tính dự toán' : 'Hỏi giá tháng'} <ArrowRight className="ml-1 h-3.5 w-3.5 shrink-0" />
                          </button>
                        </td>
                      </tr>
                    );
                  }) : <tr><td colSpan={2} className="px-4 py-6 text-slate-600">Danh sách đang được cập nhật. Bạn có thể gửi nhu cầu để Car Match kiểm tra xe và giá.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </section>


        <section className="bg-[#eaf3ef] px-4 py-16">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 lg:grid-cols-2">
            <div><p className="text-xs font-black uppercase tracking-[0.2em] text-[#07856e]">04 / Xe điện & ngân sách nhiên liệu</p><h2 className="mt-3 text-3xl font-black tracking-[-0.035em] sm:text-4xl">{customerType === 'business' ? 'Chạy nhiều km mỗi tháng? Hãy so chi phí xăng.' : 'Đi lại thường xuyên? Thử tính chi phí xăng.'}</h2><p className="mt-5 max-w-xl leading-7 text-slate-600">Nhập số km, mức tiêu hao và giá xăng để hình dung ngân sách xăng của xe tương đương. Đây không phải khoản tiết kiệm ròng và không tự cộng chi phí sạc ngoài hợp đồng.</p><div className="mt-7 rounded-2xl border border-slate-200 bg-white p-5"><Zap className="h-6 w-6 text-[#07856e]" /><p className="mt-3 font-black">Xe điện cho hành trình đều đặn</p><p className="mt-2 text-sm leading-6 text-slate-500">So giá thuê, phạm vi sạc, thời gian dừng và lịch đi tỉnh — không chỉ tiền xăng.</p><Link to="/thue-xe-dien-ha-noi" className="mt-3 inline-block text-sm font-black text-[#07856e]">Xem xe điện tự lái →</Link></div></div>
            <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"><h3 className="text-xl font-black">Tính nhanh cho 1 xe / tháng</h3><div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2"><label className="text-xs font-bold">Quãng đường (km/tháng)<input type="number" min={0} value={gasCalculator.km} onChange={(event) => setGasCalculator((current) => ({ ...current, km: Number(event.target.value) }))} className="mt-2 w-full min-w-0 rounded-xl border border-slate-200 px-4 py-3" /></label><label className="text-xs font-bold">Xe xăng (lít/100 km)<input type="number" min={0} step="0.1" value={gasCalculator.consumption} onChange={(event) => setGasCalculator((current) => ({ ...current, consumption: Number(event.target.value) }))} className="mt-2 w-full min-w-0 rounded-xl border border-slate-200 px-4 py-3" /></label><label className="text-xs font-bold sm:col-span-2">Giá xăng giả định (đồng/lít)<input type="number" min={0} step={100} value={gasCalculator.price} onChange={(event) => setGasCalculator((current) => ({ ...current, price: Number(event.target.value) }))} className="mt-2 w-full min-w-0 rounded-xl border border-slate-200 px-4 py-3" /></label></div><div className="mt-5 rounded-2xl bg-[#e7f7ef] p-5"><p className="text-xs text-slate-500">Ngân sách xăng tham khảo của xe xăng tương đương</p><p className="mt-2 text-3xl font-black text-[#087462]">{formatPrice(Math.round(fuelBudget))}/tháng</p><p className="mt-4 border-t border-[#b9e5d6] pt-4 text-sm font-bold leading-6 text-[#145d50]">💡 Với mức di chuyển này, riêng chi phí đổ xăng mỗi tháng đã tương đương {fuelToVf3Percent}% tiền thuê trọn tháng một chiếc VinFast VF3 ({formatPrice(vf3MonthlyPrice)}/tháng). Chuyển sang thuê xe điện có thể giúp tối ưu đáng kể ngân sách vận hành.</p></div><p className="mt-4 text-xs leading-5 text-slate-500">Không phải mức tiết kiệm ròng. Cần cộng chênh lệch tiền thuê xe, phí cầu đường, sạc ngoài phạm vi chính sách và thời gian dừng sạc nếu có.</p></div>
          </div>
        </section>

        <section className="bg-white px-4 py-16">
          <div className="mx-auto max-w-7xl">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#07856e]">05 / Điều kiện thuê dài hạn</p><h2 className="mt-3 text-3xl font-black tracking-[-0.035em] sm:text-4xl">{customerType === 'business' ? 'Thuê lâu hơn. Thương lượng một phương án rõ hơn.' : 'Thuê theo tháng dễ hiểu. Chọn xe đúng nhu cầu.'}</h2>
            <div hidden={customerType !== 'business'} className="mt-8 grid gap-4 md:grid-cols-3"><InfoCard kicker="01–02 tháng" title="Thử nghiệm / dự án ngắn" text="Xem giá, cọc, gói km, thời gian giao xe và điều kiện đổi xe." /><InfoCard dark kicker="03–06 tháng" title="Gói doanh nghiệp" text="Có thể đề xuất đơn giá tốt hơn theo số tháng và số lượng; không tự áp chiết khấu." /><InfoCard kicker="06–12 tháng / nhiều xe" title="Đội xe theo dự án" text="Đàm phán đối soát, phụ lục người lái và thanh toán theo kỳ." /></div>
            <div hidden={customerType !== 'personal'} className="mt-8 grid gap-4 md:grid-cols-3"><InfoCard kicker="01–02 tháng" title="Cần xe ngay trong thời gian ngắn" text="Cho công việc, gia đình hoặc chờ xe riêng. Xem giá, cọc và khả năng gia hạn." /><InfoCard dark kicker="03–06 tháng" title="Đi làm hoặc lưu trú dài hạn" text="Chọn xe theo quãng đường mỗi tháng, nơi đỗ và khu vực nhận xe." /><InfoCard kicker="Gia đình / chuyên gia" title="Chọn xe theo người sử dụng" text="Cân nhắc chỗ ngồi, người lái đủ điều kiện và nhu cầu đi tỉnh." /></div>
            <div className="mt-12 overflow-x-auto rounded-2xl border border-slate-200"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-[#10483f] text-white"><tr><th className="px-5 py-4">Tiêu chí</th><th className="px-5 py-4">Thuê xe tháng</th><th className="px-5 py-4">Tự mua xe</th><th className="px-5 py-4">Gọi xe theo chuyến</th></tr></thead><tbody className="divide-y divide-slate-200">{[['Vốn ban đầu', 'Cọc và kỳ thuê theo thỏa thuận', 'Vốn mua hoặc khoản trả trước', 'Không cần mua xe'], ['Kiểm soát ngân sách', 'Tiền thuê theo hợp đồng; phát sinh đối soát', 'Khấu hao, bảo dưỡng, bảo hiểm', 'Chi phí theo từng chuyến'], ['Mức linh hoạt', 'Phù hợp nhu cầu có thời hạn', 'Sở hữu lâu dài, chịu rủi ro tài sản', 'Phù hợp nhu cầu không thường xuyên']].map((row) => <tr key={row[0]} className="odd:bg-white even:bg-[#f5f8f6]">{row.map((cell, index) => <td key={cell} className={`px-5 py-4 ${index === 0 ? 'font-black' : 'text-slate-600'}`}>{cell}</td>)}</tr>)}</tbody></table></div>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              <article className="rounded-2xl border border-[#b9e5d6] bg-[#effaf6] p-5"><Wrench className="h-6 w-6 text-[#07856e]" /><h3 className="mt-4 font-black">Bảo dưỡng theo phạm vi hợp đồng</h3><p className="mt-2 text-sm leading-6 text-slate-600">Lịch bảo dưỡng định kỳ, đăng kiểm và bảo hiểm bắt buộc được phân định rõ trong báo giá và hợp đồng của từng phương án.</p></article>
              <article className="rounded-2xl border border-[#b9e5d6] bg-[#effaf6] p-5"><Car className="h-6 w-6 text-[#07856e]" /><h3 className="mt-4 font-black">Phương án xe thay thế</h3><p className="mt-2 text-sm leading-6 text-slate-600">Có thể thỏa thuận phương án bố trí xe tương đương khi xe cần nằm xưởng, tùy nguyên nhân, lịch xe và điều kiện hợp đồng.</p></article>
              <article className="rounded-2xl border border-[#b9e5d6] bg-[#effaf6] p-5"><RefreshCw className="h-6 w-6 text-[#07856e]" /><h3 className="mt-4 font-black">Linh hoạt đổi dòng xe theo kỳ</h3><p className="mt-2 text-sm leading-6 text-slate-600">Có thể đề nghị nâng cấp hoặc chuyển đổi mẫu xe ở kỳ tiếp theo khi nhu cầu thay đổi, tùy lịch xe và phụ lục được xác nhận.</p></article>
            </div>
          </div>
        </section>

        <section className={`${customerType === 'business' ? 'bg-[#0d1934] text-white' : 'bg-[#f0f5f2]'} px-4 py-16`}>
          <div className="mx-auto grid max-w-7xl items-start gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            <div><p className="text-xs font-black uppercase tracking-[0.2em] text-[#20a98e]">06 / {customerType === 'business' ? 'Hồ sơ để trình duyệt' : 'Chuẩn bị thuê xe'}</p><h2 className="mt-3 text-3xl font-black tracking-[-0.035em] sm:text-4xl">{customerType === 'business' ? 'Báo giá không chỉ có một con số.' : 'Trước khi nhận xe bạn cần biết gì?'}</h2><p className={`mt-5 leading-7 ${customerType === 'business' ? 'text-slate-300' : 'text-slate-600'}`}>{customerType === 'business' ? 'Người duyệt cần nhìn thấy chi phí, phạm vi phục vụ, điều kiện vận hành, VAT và chứng từ. Phiếu A4 chỉ là tóm tắt dự toán để tham khảo nội bộ.' : 'Không cần thông tin doanh nghiệp. Car Match trao đổi rõ giấy tờ, tiền cọc, điều kiện sử dụng, giao nhận và gia hạn.'}</p><button type="button" onClick={handlePrint} className={`mt-7 inline-flex min-h-12 items-center gap-2 rounded-xl px-5 text-sm font-black ${customerType === 'business' ? 'bg-[#91f0d2] text-[#0d1934]' : 'bg-[#101936] text-white'}`}><Printer className="h-4 w-4" /> {customerType === 'business' ? 'In phiếu đề xuất A4' : 'In phiếu tóm tắt A4'}</button></div>
            <div hidden={customerType !== 'business'} className="grid gap-4 sm:grid-cols-2">{['Danh sách mẫu xe, số lượng', 'Ngày nhận và số tháng thuê', 'Đơn giá và ưu đãi áp dụng', 'Định mức km và phí vượt', 'Hợp đồng, hóa đơn điện tử GTGT', 'Cọc, thanh toán, công nợ', 'Phụ lục người lái đủ điều kiện', 'Bảo dưỡng, VETC, phạt nguội'].map((item) => <div key={item} className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4 text-sm"><CheckCircle2 className="h-5 w-5 shrink-0 text-[#91f0d2]" /><span>{item}</span></div>)}</div>
            <div hidden={customerType !== 'personal'} className="grid gap-4 sm:grid-cols-2"><InfoCard kicker="01" title="Giấy tờ người thuê" text="CCCD, giấy phép lái xe và thông tin người trực tiếp lái theo điều kiện áp dụng." /><InfoCard kicker="02" title="Tiền thuê & khoản cọc" text="Tách rõ tiền thuê, tiền cọc và tài sản bảo đảm; xác nhận hoàn trả, khấu trừ khi có phát sinh." /><InfoCard kicker="03" title="Số km & đi tỉnh" text="Chọn định mức km/tháng theo lộ trình và xác nhận phụ phí vượt km nếu có." /><InfoCard kicker="04" title="Giao nhận & gia hạn" text="Hẹn điểm nhận tại Hà Nội, xem lịch gia hạn và trách nhiệm khi phát sinh sự cố." /></div>
          </div>
        </section>

        <section className="bg-[#fbfaf6] px-4 py-16"><div className="mx-auto max-w-7xl"><div className="grid gap-4 sm:grid-cols-[1fr_0.55fr] sm:items-end"><div><p className="text-xs font-black uppercase tracking-[0.2em] text-[#07856e]">07 / Quy trình theo nhóm khách</p><h2 className="mt-3 text-3xl font-black tracking-[-0.035em] sm:text-4xl">{customerType === 'business' ? 'Rõ người duyệt. Rõ điều kiện sử dụng.' : 'Gửi nhu cầu nhanh. Nhận xe đúng hẹn.'}</h2></div><p className="text-sm leading-6 text-slate-500">Ngay khi tiếp nhận yêu cầu, chuyên viên Car Match sẽ kiểm tra lịch xe thực tế và phản hồi phương án chi tiết qua kênh bạn đã chọn.</p></div><div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{processSteps.map(([kicker, title, text]) => <div key={kicker} className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-[10px] font-black uppercase tracking-wider text-[#07856e]">{kicker}</p><h3 className="mt-3 font-black">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{text}</p></div>)}</div></div></section>

        <section className="bg-white px-4 py-16"><div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.7fr_1.3fr]"><div><p className="text-xs font-black uppercase tracking-[0.2em] text-[#07856e]">08 / Giải đáp {customerType === 'business' ? 'doanh nghiệp' : 'khách cá nhân'}</p><h2 className="mt-3 text-3xl font-black tracking-[-0.035em] sm:text-4xl">{customerType === 'business' ? 'Điều cần làm rõ trước khi trình ký.' : 'Thuê xe tháng: bạn cần biết gì?'}</h2><p className="mt-5 leading-7 text-slate-500">VAT {MONTHLY_VAT_LABEL}, cọc, định mức 4.000 km/tháng, giao nhận và ưu đãi đều được đối chiếu theo phương án thực tế.</p></div><div>{(['business', 'personal'] as CustomerType[]).map((type) => <div key={type} hidden={customerType !== type}>{(type === 'business' ? businessFaqs : personalFaqs).map((faq) => <details key={faq.question} className="group border-b border-slate-200 py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-black"><span>{faq.question}</span><span className="text-xl text-[#07856e] group-open:rotate-45">+</span></summary><p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600">{faq.answer}</p></details>)}</div>)}</div></div></section>

        <section className="bg-white px-4 py-12"><div className="mx-auto max-w-7xl"><h2 className="text-xl font-black">Tìm hiểu thêm trước khi thuê xe tháng</h2><div className="mt-5 flex flex-wrap gap-3">{monthlyGuides.map(([to, label]) => <Link key={to} to={to} className="rounded-full border border-slate-200 bg-[#fbfaf6] px-4 py-2 text-sm font-bold hover:border-[#159c83]">{label}</Link>)}<Link to="/xe" className="rounded-full border border-slate-200 bg-[#fbfaf6] px-4 py-2 text-sm font-bold">Danh sách xe</Link><Link to="/thue-xe-7-cho-tu-lai-ha-noi" className="rounded-full border border-slate-200 bg-[#fbfaf6] px-4 py-2 text-sm font-bold">Xe 7 chỗ</Link><Link to="/chinh-sach" className="rounded-full border border-slate-200 bg-[#fbfaf6] px-4 py-2 text-sm font-bold">Giấy tờ & điều kiện</Link></div></div></section>
      </main>

      <div id="monthly-print-sheet" aria-hidden="true" className="hidden">
        <div className="flex items-start justify-between border-b-2 border-[#101936] pb-5"><div><p className="text-sm font-black text-[#07856e]">CAR MATCH · MONTHLY RENTAL</p><h2 className="mt-2 text-2xl font-black">{customerType === 'business' ? 'PHIẾU ĐỀ XUẤT PHƯƠNG ÁN THUÊ XE' : 'PHIẾU TÓM TẮT NHU CẦU THUÊ XE THÁNG'}</h2></div><span className="border border-[#07856e] px-3 py-2 text-xs font-black text-[#07856e]">DỰ TOÁN THAM KHẢO</span></div>
        <p className="mt-4 text-sm leading-6">Phiếu tự lập từ nhu cầu đã chọn, không phải báo giá, hợp đồng hay hóa đơn chính thức. Mọi giá, xe, VAT, cọc và điều kiện cần được Car Match xác nhận.</p>
        <dl className="mt-6 grid grid-cols-2 gap-x-8 gap-y-3 text-sm">{customerType === 'business' && <><dt className="font-bold">Khách hàng</dt><dd>{contact.companyName || 'Chưa nhập'}</dd></>}<dt className="font-bold">Người liên hệ</dt><dd>{contact.contactName || 'Chưa nhập'} · {contact.phone || 'Chưa nhập'}</dd><dt className="font-bold">Mục đích</dt><dd>{scenarioLabels[config.scenario]}</dd><dt className="font-bold">Phương án xe</dt><dd>{selectedCar ? displayVehicleName(selectedCar.name) : groupLabels[config.vehicleGroup]}</dd><dt className="font-bold">Số xe / thời hạn</dt><dd>{config.quantity} xe · {config.months} tháng</dd><dt className="font-bold">Định mức gói</dt><dd>{config.expectedKm.toLocaleString('vi-VN')} km/xe/30 ngày</dd><dt className="font-bold">Hóa đơn VAT</dt><dd>{config.invoiceRequired ? 'Có yêu cầu' : 'Không yêu cầu'}</dd><dt className="font-bold">Nơi nhận</dt><dd>{config.deliveryArea || 'Chưa nhập'}</dd><dt className="font-bold">Ngân sách thuê cơ sở</dt><dd className="font-black text-[#07856e]">{formatBudget(baseBudget)}</dd>
          <dt className="font-bold">Mỗi kỳ 30 ngày gồm VAT tạm tính {MONTHLY_VAT_LABEL}</dt><dd>{periodWithVat || 'Theo báo giá'}</dd>
          <dt>Ngày nhận dự kiến</dt><dd>{config.pickupDate ? dateLabel(config.pickupDate) : 'Chưa chốt'}</dd>
          <dt>Tiền giữ lịch</dt><dd>Báo riêng theo xe và hợp đồng</dd>
          <dt className="font-bold">Cọc bảo đảm cho {config.quantity} xe · tham khảo</dt><dd>{totalDeposit}</dd>
        </dl>
        {config.notes && <p className="mt-4 whitespace-pre-wrap break-words text-sm"><strong>Lịch và yêu cầu riêng</strong> · {config.notes}</p>}
        <div className="mt-6 rounded-xl bg-[#eef8f4] p-5"><h2 className="font-black">Cần xác nhận trước khi thuê</h2><ul className="mt-3 grid grid-cols-2 gap-2 text-sm"><li>• Xe và lịch thực tế</li><li>• Phí vượt 4.000 km</li><li>• Khoản cọc theo dòng xe</li><li>• VAT theo từng kỳ và chứng từ</li><li>• Giao nhận và đi tỉnh</li><li>• Ưu đãi dài hạn nếu có</li></ul></div>
        {customerType === 'business' ? <div className="mt-10 grid grid-cols-2 gap-16 text-center text-sm"><div className="border-t border-slate-400 pt-3 font-bold">Người lập phương án</div><div className="border-t border-slate-400 pt-3 font-bold">Người phê duyệt</div></div> : <div className="mt-8 rounded-xl border border-slate-200 p-5 text-sm"><strong>Liên hệ Car Match:</strong> Zalo/Điện thoại 0971 163 290 · info@carmatch.vn</div>}
        <p className="absolute bottom-8 left-10 right-10 border-t border-slate-200 pt-3 text-center text-xs text-slate-500">Car Match · Thuê xe tự lái theo tháng tại Hà Nội · Phiếu dự toán tham khảo</p>
      </div>

      {!formVisible && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-3 py-3 shadow-lg backdrop-blur lg:hidden">
          <div className="mx-auto grid max-w-xl grid-cols-2 gap-3">
            <a href={nextAnchor} onClick={() => { if (nextAnchor === '#monthly-lead-form' && !isSubmitted) openContact(); }}
              className="flex min-h-11 items-center justify-center rounded-xl bg-[#101936] text-sm font-black text-white">
              {isSubmitted ? 'Xem mã yêu cầu' : nextAnchor === '#monthly-lead-form' ? 'Nhận báo giá' : 'Xem giá và cọc'}
            </a>
            <a href={PHONE_LINK} onClick={() => {
              trackEvent('monthly_phone_click', { customer_type: customerType, source: 'monthly_sticky' });
              trackPhoneClick('monthly_sticky', { customer_type: customerType });
            }} className="flex min-h-11 items-center justify-center rounded-xl border border-slate-200 text-sm font-black">Gọi 0971 163 290</a>
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
}

function InfoCard({ kicker, title, text, dark = false }: { kicker: string; title: string; text: string; dark?: boolean }) {
  return <article className={`rounded-2xl border p-6 ${dark ? 'border-[#10483f] bg-[#10483f] text-white' : 'border-slate-200 bg-[#f5f8f6]'}`}><p className={`text-xs font-black uppercase tracking-wider ${dark ? 'text-[#91f0d2]' : 'text-[#07856e]'}`}>{kicker}</p><h3 className="mt-4 text-lg font-black">{title}</h3><p className={`mt-3 text-sm leading-6 ${dark ? 'text-white/75' : 'text-slate-600'}`}>{text}</p></article>;
}
