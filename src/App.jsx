import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ShoppingBag, LayoutDashboard, Receipt, Wallet, Users, Settings,
  Plus, Minus, Trash2, Search, Check, X, ChevronLeft, ChevronRight,
  Car, Coffee, Sparkles, Droplets, ShieldCheck, KeyRound, Eye, EyeOff,
  Calendar as CalendarIcon, Download, FileSpreadsheet, FileText,
  Printer, RefreshCw, LogOut, Menu, Sun, Moon, ArrowUp, Upload,
  Image as ImageIcon, Database, Lock, UserPlus, Edit3, AlertCircle,
  CheckCircle2, DollarSign, CreditCard, Banknote, Clock, Filter
} from 'lucide-react';

// ============================================================================
// 1. CONSTANTS, THEME TOKENS & DEFAULT MASTER DATA
// ============================================================================
const BRAND = {
  primary: '#4B63E7',
  primaryHover: '#3B52D4',
  primarySoft: '#EEF1FD',
  darkBg: '#0F172A',
  darkCard: '#1E293B',
  darkBorder: '#334155',
};

const COMMISSION_RATE = 0.30;
const MEAL_ALLOWANCE_PER_DAY = 15000;

const DEFAULT_APP_CONFIG = {
  appName: 'Wash & Brew',
  appSubtitle: 'Car Wash & Coffee POS',
  appLogo: '',
  receiptFooter: 'Terima kasih atas kunjungan Anda! Kendaraan bersih, kopi nikmat.',
  receiptLogo: '',
  dbEndpointUrl: '',
};

const INITIAL_SERVICES = [
  { id: 'srv-1', name: 'Cuci Mobil Reguler', category: 'Car Wash', price: 45000, icon: 'car' },
  { id: 'srv-2', name: 'Cuci Mobil Hidrolik + Wax', category: 'Car Wash', price: 65000, icon: 'sparkles' },
  { id: 'srv-3', name: 'Cuci Motor Lengkap', category: 'Car Wash', price: 20000, icon: 'droplets' },
  { id: 'srv-4', name: 'Cuci Ekspres Body Only', category: 'Car Wash', price: 30000, icon: 'car' },
  { id: 'srv-5', name: 'Kopi Susu Gula Aren', category: 'Kedai Kopi', price: 18000, icon: 'coffee' },
  { id: 'srv-6', name: 'Americano Ice / Hot', category: 'Kedai Kopi', price: 15000, icon: 'coffee' },
  { id: 'srv-7', name: 'Caffe Latte', category: 'Kedai Kopi', price: 22000, icon: 'coffee' },
  { id: 'srv-8', name: 'Matcha Latte', category: 'Kedai Kopi', price: 24000, icon: 'coffee' },
  { id: 'srv-9', name: 'Kentang Goreng', category: 'Kedai Kopi', price: 16000, icon: 'coffee' },
];

const INITIAL_EMPLOYEES = [
  { id: 'emp-1', name: 'Budi Santoso', role: 'Washer', active: true, payType: 'share_fee', fixedSalary: 0, hasMealAllowance: true },
  { id: 'emp-2', name: 'Andi Pratama', role: 'Washer', active: true, payType: 'share_fee', fixedSalary: 0, hasMealAllowance: true },
  { id: 'emp-3', name: 'Rina Marlina', role: 'Barista', active: true, payType: 'fixed', fixedSalary: 2200000, hasMealAllowance: true },
  { id: 'emp-4', name: 'Siti Aminah', role: 'Kasir', active: true, payType: 'fixed', fixedSalary: 2000000, hasMealAllowance: false },
];

const DEFAULT_PERMISSIONS_STAFF = {
  viewDashboard: true,
  accessPOS: true,
  editExpenses: false,
  editPayrollKasbon: false,
  editServices: false,
  editEmployees: false,
};

const FULL_PERMISSIONS = {
  viewDashboard: true,
  accessPOS: true,
  editExpenses: true,
  editPayrollKasbon: true,
  editServices: true,
  editEmployees: true,
};

const INITIAL_USERS = [
  { id: 'usr-1', username: 'owner', password: '123', name: 'Owner Utama', role: 'owner', permissions: FULL_PERMISSIONS },
  { id: 'usr-2', username: 'admin', password: '123', name: 'Admin Operasional', role: 'admin', permissions: FULL_PERMISSIONS },
  { id: 'usr-3', username: 'kasir1', password: '123', name: 'Siti (Kasir Pagi)', role: 'kasir', permissions: DEFAULT_PERMISSIONS_STAFF },
];

const getTodayISO = () => new Date().toISOString().slice(0, 10);

const INITIAL_TRANSACTIONS = [
  {
    id: 'TRX-20261128-001',
    date: getTodayISO(),
    time: '09:15',
    customerName: 'Pak Hendra',
    plateNumber: 'BM 1420 AA',
    paymentMethod: 'QRIS',
    cashReceived: 83000,
    change: 0,
    total: 83000,
    items: [
      { uid: 'i-1', serviceId: 'srv-2', name: 'Cuci Mobil Hidrolik + Wax', category: 'Car Wash', price: 65000, qty: 1, washerId: 'emp-1', washerName: 'Budi Santoso' },
      { uid: 'i-2', serviceId: 'srv-5', name: 'Kopi Susu Gula Aren', category: 'Kedai Kopi', price: 18000, qty: 1, washerId: '', washerName: '' },
    ],
  },
  {
    id: 'TRX-20261128-002',
    date: getTodayISO(),
    time: '10:05',
    customerName: 'Deni',
    plateNumber: 'BM 8891 QZ',
    paymentMethod: 'Tunai',
    cashReceived: 50000,
    change: 5000,
    total: 45000,
    items: [
      { uid: 'i-3', serviceId: 'srv-1', name: 'Cuci Mobil Reguler', category: 'Car Wash', price: 45000, qty: 1, washerId: 'emp-2', washerName: 'Andi Pratama' },
    ],
  },
];

const INITIAL_EXPENSES = [
  { id: 'exp-1', date: getTodayISO(), category: 'Bahan Baku Car Wash', description: 'Shampo Snow Wash 5 Liter', amount: 85000, note: 'Stok mingguan' },
  { id: 'exp-2', date: getTodayISO(), category: 'Bahan Baku Kedai Kopi', description: 'Susu UHT Full Cream 4 Karton', amount: 76000, note: 'Barista Rina' },
];

const INITIAL_KASBON = [
  { id: 'kb-1', date: getTodayISO(), employeeId: 'emp-1', type: 'uang_makan', amount: 15000, note: 'Uang makan harian' },
  { id: 'kb-2', date: getTodayISO(), employeeId: 'emp-2', type: 'kasbon', amount: 50000, note: 'Keperluan mendadak' },
];

// ============================================================================
// 2. UTILITY, VALIDATION & SPREADSHEET / PDF HELPERS
// ============================================================================
const formatIDR = (num) => {
  const safe = Number(num) || 0;
  return 'Rp ' + safe.toLocaleString('id-ID');
};

const sanitizeText = (val, maxLen = 120) => {
  if (typeof val !== 'string') return '';
  return val.replace(/[<>]/g, '').trim().slice(0, maxLen);
};

const validatePositiveNumber = (val, max = 1000000000) => {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(Math.round(n), max);
};

const generateDefaultCredentials = (fullName, existingUsers) => {
  const base = (fullName || 'user')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 10) || 'kasir';
  let candidate = base;
  let counter = 1;
  while (existingUsers.some((u) => u.username.toLowerCase() === candidate)) {
    candidate = `${base}${counter}`;
    counter += 1;
  }
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return {
    username: candidate,
    password: `wb${randomDigits}`,
  };
};

const compressImageFile = (file, maxWidth = 320, quality = 0.82) =>
  new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('File harus berupa gambar'));
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, maxWidth / img.width);
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/png', quality));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const xmlEscape = (str) =>
  String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const buildMultiSheetXml = (sheets) => {
  const worksheetsXml = sheets
    .map((sheet) => {
      const rowsXml = sheet.rows
        .map((row, rIdx) => {
          const isHeader = rIdx === 0;
          const cellsXml = row
            .map((cell) => {
              if (cell && typeof cell === 'object' && cell.formula) {
                const styleId = cell.style || 'sCurrency';
                const val = Number(cell.value ?? 0);
                return `<Cell ss:Formula="${xmlEscape(cell.formula)}" ss:StyleID="${styleId}"><Data ss:Type="Number">${val}</Data></Cell>`;
              }
              if (typeof cell === 'number') {
                return `<Cell ss:StyleID="${isHeader ? 'sHeader' : 'sCurrency'}"><Data ss:Type="Number">${cell}</Data></Cell>`;
              }
              return `<Cell ss:StyleID="${isHeader ? 'sHeader' : 'sText'}"><Data ss:Type="String">${xmlEscape(cell)}</Data></Cell>`;
            })
            .join('');
          return `<Row>${cellsXml}</Row>`;
        })
        .join('');
      return `<Worksheet ss:Name="${xmlEscape(sheet.name.slice(0, 31))}"><Table>${rowsXml}</Table></Worksheet>`;
    })
    .join('');

  return `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="Default" ss:Name="Normal"><Alignment ss:Vertical="Center"/><Font ss:FontName="Calibri" ss:Size="11"/></Style>
  <Style ss:ID="sHeader"><Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#4B63E7" ss:Pattern="Solid"/></Style>
  <Style ss:ID="sText"><Font ss:FontName="Calibri" ss:Size="11"/></Style>
  <Style ss:ID="sCurrency"><Font ss:FontName="Calibri" ss:Size="11"/><NumberFormat ss:Format="#,##0"/></Style>
  <Style ss:ID="sTotal"><Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1"/><Interior ss:Color="#EEF1FD" ss:Pattern="Solid"/><NumberFormat ss:Format="#,##0"/></Style>
 </Styles>
 ${worksheetsXml}
</Workbook>`;
};

const openOfflinePayslipPrint = ({ appConfig, employee, periodLabel, summary, washerJobs }) => {
  const isWasher = employee.role === 'Washer' && employee.payType === 'share_fee';
  const jobsHtml = isWasher
    ? `
      <h3>Rincian Pekerjaan Car Wash</h3>
      <table>
        <thead>
          <tr><th>Tanggal</th><th>No. Struk</th><th>Layanan</th><th>Nopol</th><th style="text-align:right">Harga</th><th style="text-align:right">Komisi 30%</th></tr>
        </thead>
        <tbody>
          ${
            washerJobs.length === 0
              ? '<tr><td colspan="6" style="text-align:center;color:#64748b">Belum ada transaksi cuci pada periode ini</td></tr>'
              : washerJobs
                  .map(
                    (j) =>
                      `<tr><td>${j.date}</td><td>${j.trxId}</td><td>${j.serviceName}</td><td>${j.plateNumber || '-'}</td><td style="text-align:right">${formatIDR(j.subtotal)}</td><td style="text-align:right">${formatIDR(j.commission)}</td></tr>`
                  )
                  .join('')
          }
        </tbody>
      </table>
    `
    : '';

  const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8"/>
<title>Slip_Gaji_${employee.name.replace(/\s+/g, '_')}</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0f172a; padding: 28px; max-width: 760px; margin: auto; }
  .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #4B63E7; padding-bottom: 14px; margin-bottom: 18px; }
  .brand { font-size: 20px; font-weight: 800; color: #4B63E7; }
  .meta { font-size: 13px; color: #475569; margin-bottom: 18px; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; background: #f8fafc; padding: 12px; border-radius: 8px; }
  table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 13px; }
  th, td { border: 1px solid #e2e8f0; padding: 8px 10px; text-align: left; }
  th { background: #4B63E7; color: #fff; }
  .summary-box { margin-top: 18px; border: 1px solid #cbd5e1; border-radius: 8px; padding: 14px; background: #f8fafc; }
  .row-sum { display: flex; justify-content: space-between; padding: 6px 0; font-size: 14px; }
  .row-total { display: flex; justify-content: space-between; padding-top: 10px; margin-top: 8px; border-top: 2px solid #cbd5e1; font-weight: 800; font-size: 16px; color: #4B63E7; }
  @media print { body { padding: 0; } }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">${appConfig.appName}</div>
      <div style="font-size:12px;color:#64748b">${appConfig.appSubtitle}</div>
    </div>
    <div style="text-align:right">
      <div style="font-weight:700;font-size:16px">SLIP GAJI PEGAWAI</div>
      <div style="font-size:12px;color:#64748b">Periode: ${periodLabel}</div>
    </div>
  </div>
  <div class="meta">
    <div><strong>Nama Pegawai:</strong> ${employee.name}</div>
    <div><strong>Jabatan:</strong> ${employee.role}</div>
    <div><strong>Skema Gaji:</strong> ${employee.payType === 'fixed' ? 'Gaji Tetap (Fix)' : 'Share Fee 30%'}</div>
    <div><strong>Uang Makan:</strong> ${employee.hasMealAllowance ? 'Aktif (Rp 15.000/hari)' : 'Tidak Aktif'}</div>
  </div>
  ${jobsHtml}
  <div class="summary-box">
    <div class="row-sum"><span>${employee.payType === 'fixed' ? 'Gaji Pokok Tetap' : 'Total Komisi (30%)'}</span><strong>${formatIDR(summary.basePay)}</strong></div>
    ${employee.hasMealAllowance ? `<div class="row-sum"><span>Sisa Uang Makan</span><strong>${formatIDR(summary.mealRemaining)}</strong></div>` : ''}
    <div class="row-sum" style="color:#dc2626"><span>Potongan Kasbon</span><strong>- ${formatIDR(summary.kasbonTotal)}</strong></div>
    <div class="row-total"><span>TOTAL GAJI DITERIMA</span><span>${formatIDR(summary.netPay)}</span></div>
  </div>
  <script>window.onload = function(){ window.print(); };</script>
</body>
</html>`;
  const win = window.open('', '_blank');
  if (win) {
    win.document.write(html);
    win.document.close();
  }
};

// ============================================================================
// 3. REUSABLE UI COMPONENTS (SWIPEABLE ITEM & LOGO RENDERER)
// ============================================================================
const BrandLogo = ({ logo, size = 36, className = '' }) => {
  if (logo) {
    return (
      <img
        src={logo}
        alt="Logo"
        style={{ width: size, height: size }}
        className={`rounded-xl object-cover shrink-0 ${className}`}
      />
    );
  }
  return (
    <div
      style={{ width: size, height: size, backgroundColor: BRAND.primary }}
      className={`rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm ${className}`}
    >
      <Sparkles size={Math.round(size * 0.52)} />
    </div>
  );
};

const SwipeableCartItem = ({ item, employees, darkMode, onUpdateQty, onAssignWasher, onRemove }) => {
  const [offsetX, setOffsetX] = useState(0);
  const startXRef = useRef(null);

  const handleTouchStart = (e) => {
    startXRef.current = e.touches[0].clientX;
  };
  const handleTouchMove = (e) => {
    if (startXRef.current === null) return;
    const diff = e.touches[0].clientX - startXRef.current;
    if (diff < 0) setOffsetX(Math.max(diff, -84));
    else setOffsetX(0);
  };
  const handleTouchEnd = () => {
    if (offsetX < -45) setOffsetX(-76);
    else setOffsetX(0);
    startXRef.current = null;
  };

  const washers = employees.filter((e) => e.active && e.role === 'Washer');

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
      <button
        type="button"
        onClick={() => onRemove(item.uid)}
        className="absolute inset-y-0 right-0 w-20 bg-rose-600 text-white flex flex-col items-center justify-center text-xs font-semibold"
      >
        <Trash2 size={16} />
        <span className="mt-1">Hapus</span>
      </button>
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{ transform: `translateX(${offsetX}px)` }}
        className={`relative transition-transform duration-150 p-3 ${
          darkMode ? 'bg-slate-800 text-slate-100' : 'bg-white text-slate-800'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-sm truncate">{item.name}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {formatIDR(item.price)} x {item.qty}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onUpdateQty(item.uid, item.qty - 1)}
              className="w-7 h-7 rounded-lg border border-slate-300 dark:border-slate-600 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              <Minus size={13} />
            </button>
            <span className="w-6 text-center text-xs font-bold">{item.qty}</span>
            <button
              type="button"
              onClick={() => onUpdateQty(item.uid, item.qty + 1)}
              className="w-7 h-7 rounded-lg border border-slate-300 dark:border-slate-600 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              <Plus size={13} />
            </button>
            <button
              type="button"
              onClick={() => onRemove(item.uid)}
              title="Hapus Item"
              className="ml-1 p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>

        {item.category === 'Car Wash' && (
          <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-700 flex items-center gap-2">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 shrink-0">Washer:</span>
            <select
              value={item.washerId || ''}
              onChange={(e) => onAssignWasher(item.uid, e.target.value)}
              className={`min-w-0 flex-1 text-xs rounded-lg px-2 py-1.5 border ${
                darkMode
                  ? 'bg-slate-900 border-slate-700 text-slate-100'
                  : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              <option value="">-- Pilih Washer --</option>
              {washers.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 4. ROOT APPLICATION CONTROLLER
// ============================================================================
export default function App() {
  // Persistent State (Backed by Google Sheets API when configured)
  const [appConfig, setAppConfig] = useState(DEFAULT_APP_CONFIG);
  const [services, setServices] = useState(INITIAL_SERVICES);
  const [employees, setEmployees] = useState(INITIAL_EMPLOYEES);
  const [users, setUsers] = useState(INITIAL_USERS);
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [expenses, setExpenses] = useState(INITIAL_EXPENSES);
  const [kasbonRecords, setKasbonRecords] = useState(INITIAL_KASBON);

  // Session & Navigation State
  const [currentUser, setCurrentUser] = useState(null);
  const [sessionToken, setSessionToken] = useState('');
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState('pos');
  const [dashboardDetailSection, setDashboardDetailSection] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [syncStatus, setSyncStatus] = useState('idle'); // idle | syncing | synced | error
  const [toastMsg, setToastMsg] = useState('');

  // POS Cart State
  const [posCategory, setPosCategory] = useState('Semua');
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [plateNumber, setPlateNumber] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Tunai');
  const [cashReceived, setCashReceived] = useState('');
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  // Dashboard & Payroll Filters
  const [selectedMonth, setSelectedMonth] = useState(getTodayISO().slice(0, 7));
  const [selectedDateFilter, setSelectedDateFilter] = useState('');
  const [selectedEmployeeDetailId, setSelectedEmployeeDetailId] = useState(null);

  // Modals / Forms State
  const [newExpense, setNewExpense] = useState({ date: getTodayISO(), category: 'Operasional', description: '', amount: '', note: '' });
  const [newKasbon, setNewKasbon] = useState({ date: getTodayISO(), employeeId: 'emp-1', type: 'kasbon', amount: '', note: '' });
  const [serviceForm, setServiceForm] = useState({ id: '', name: '', category: 'Car Wash', price: '', icon: 'car' });
  const [employeeForm, setEmployeeForm] = useState({ id: '', name: '', role: 'Washer', active: true, payType: 'share_fee', fixedSalary: '', hasMealAllowance: true });
  const [userForm, setUserForm] = useState({ name: '', role: 'kasir' });
  const [passwordForm, setPasswordForm] = useState({ currentPass: '', newPass: '', confirmPass: '' });

  const mainScrollRef = useRef(null);

  const notify = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3200);
  };

  // Role & Permission Helpers
  const isFullAccessRole = currentUser && (currentUser.role === 'owner' || currentUser.role === 'admin');
  const canEdit = (permKey) => {
    if (!currentUser) return false;
    if (isFullAccessRole) return true;
    return Boolean(currentUser.permissions?.[permKey]);
  };

  // Scroll to top on page/section switch + Jump-to-top listener
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeTab, dashboardDetailSection, selectedEmployeeDetailId]);

  useEffect(() => {
    const onScroll = () => {
      const winY = window.scrollY || document.documentElement.scrollTop;
      const boxY = mainScrollRef.current ? mainScrollRef.current.scrollTop : 0;
      setShowScrollTop(Math.max(winY, boxY) > 260);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    const box = mainScrollRef.current;
    if (box) box.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (box) box.removeEventListener('scroll', onScroll);
    };
  }, [currentUser]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // ==========================================================================
  // GOOGLE SHEETS SYNC ENGINE (VIA SESSION-SCOPED BACKEND GATEWAY)
  // ==========================================================================
  const syncSheetToBackend = async (sheetName, headers, rows) => {
    if (!appConfig.dbEndpointUrl) return;
    try {
      setSyncStatus('syncing');
      const res = await fetch(appConfig.dbEndpointUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          sessionToken,
          actorRole: currentUser?.role || 'guest',
          sheetName,
          headers,
          rows,
        }),
      });
      if (!res.ok) throw new Error('Sync HTTP error');
      setSyncStatus('synced');
    } catch {
      setSyncStatus('error');
    }
  };

  const pullAllFromGoogleSheets = async (urlOverride) => {
    const endpoint = urlOverride || appConfig.dbEndpointUrl;
    if (!endpoint) {
      notify('Masukkan URL Web App Google Sheets terlebih dahulu.');
      return;
    }
    try {
      setSyncStatus('syncing');
      const res = await fetch(endpoint);
      const json = await res.json();
      if (json?.status === 'ok' && json.data) {
        const d = json.data;
        if (Array.isArray(d.Layanan_Menu) && d.Layanan_Menu.length > 0) {
          setServices(
            d.Layanan_Menu.map((s) => ({
              id: String(s.id),
              name: sanitizeText(String(s.name)),
              category: String(s.category),
              price: validatePositiveNumber(s.price),
              icon: String(s.icon || 'car'),
            }))
          );
        }
        if (Array.isArray(d.Pegawai) && d.Pegawai.length > 0) {
          setEmployees(
            d.Pegawai.map((e) => ({
              id: String(e.id),
              name: sanitizeText(String(e.name)),
              role: String(e.role || 'Washer'),
              active: String(e.active) !== 'false' && e.active !== false,
              payType: String(e.payType || 'share_fee'),
              fixedSalary: validatePositiveNumber(e.fixedSalary),
              hasMealAllowance: String(e.hasMealAllowance) !== 'false' && e.hasMealAllowance !== false,
            }))
          );
        }
        if (Array.isArray(d.Transaksi) && d.Transaksi.length > 0) {
          setTransactions(
            d.Transaksi.map((t) => ({
              id: String(t.id),
              date: String(t.date),
              time: String(t.time || '00:00'),
              customerName: sanitizeText(String(t.customerName || 'Pelanggan')),
              plateNumber: sanitizeText(String(t.plateNumber || '')),
              paymentMethod: String(t.paymentMethod || 'Tunai'),
              cashReceived: validatePositiveNumber(t.cashReceived),
              change: validatePositiveNumber(t.change),
              total: validatePositiveNumber(t.total),
              items: typeof t.items_json === 'string' ? JSON.parse(t.items_json || '[]') : t.items || [],
            }))
          );
        }
        if (Array.isArray(d.Pengeluaran) && d.Pengeluaran.length > 0) {
          setExpenses(
            d.Pengeluaran.map((x) => ({
              id: String(x.id),
              date: String(x.date),
              category: sanitizeText(String(x.category)),
              description: sanitizeText(String(x.description)),
              amount: validatePositiveNumber(x.amount),
              note: sanitizeText(String(x.note || '')),
            }))
          );
        }
        if (Array.isArray(d.Kasbon_UangMakan) && d.Kasbon_UangMakan.length > 0) {
          setKasbonRecords(
            d.Kasbon_UangMakan.map((k) => ({
              id: String(k.id),
              date: String(k.date),
              employeeId: String(k.employeeId),
              type: String(k.type),
              amount: validatePositiveNumber(k.amount),
              note: sanitizeText(String(k.note || '')),
            }))
          );
        }
        if (Array.isArray(d.Users_Otoritas) && d.Users_Otoritas.length > 0) {
          setUsers(
            d.Users_Otoritas.map((u) => ({
              id: String(u.id),
              username: sanitizeText(String(u.username), 40),
              password: String(u.password || '123'),
              name: sanitizeText(String(u.name), 60),
              role: String(u.role || 'kasir'),
              permissions:
                typeof u.permissions_json === 'string'
                  ? JSON.parse(u.permissions_json || '{}')
                  : DEFAULT_PERMISSIONS_STAFF,
            }))
          );
        }
        if (Array.isArray(d.Pengaturan_App) && d.Pengaturan_App.length > 0) {
          const cfg = { ...appConfig, dbEndpointUrl: endpoint };
          d.Pengaturan_App.forEach((row) => {
            if (row.key && row.key !== 'dbEndpointUrl') cfg[row.key] = String(row.value ?? '');
          });
          setAppConfig(cfg);
        }
        setSyncStatus('synced');
        notify('Berhasil sinkronisasi dengan database Google Sheets!');
      } else {
        throw new Error('Format respons tidak valid');
      }
    } catch {
      setSyncStatus('error');
      notify('Gagal terhubung ke Google Sheets. Periksa URL Web App Anda.');
    }
  };

  // ==========================================================================
  // AUTH HANDLERS
  // ==========================================================================
  const handleLogin = (e) => {
    e.preventDefault();
    const cleanUser = sanitizeText(loginUsername, 40).toLowerCase();
    const found = users.find(
      (u) => u.username.toLowerCase() === cleanUser && u.password === loginPassword
    );
    if (!found) {
      setLoginError('Username atau password salah.');
      return;
    }
    setCurrentUser(found);
    setSessionToken(`sess_${found.id}_${Date.now()}`);
    setLoginError('');
    setLoginUsername('');
    setLoginPassword('');
    setActiveTab('pos');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setSessionToken('');
    setCartDrawerOpen(false);
    setSidebarOpen(false);
  };

  // ==========================================================================
  // POS CART & CHECKOUT HANDLERS
  // ==========================================================================
  const addToCart = (srv) => {
    setCart((prev) => {
      if (srv.category === 'Kedai Kopi') {
        const existing = prev.find((i) => i.serviceId === srv.id);
        if (existing) {
          return prev.map((i) => (i.uid === existing.uid ? { ...i, qty: i.qty + 1 } : i));
        }
      }
      return [
        ...prev,
        {
          uid: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          serviceId: srv.id,
          name: srv.name,
          category: srv.category,
          price: srv.price,
          qty: 1,
          washerId: '',
          washerName: '',
        },
      ];
    });
  };

  const updateCartQty = (uid, nextQty) => {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((i) => i.uid !== uid));
      return;
    }
    setCart((prev) => prev.map((i) => (i.uid === uid ? { ...i, qty: nextQty } : i)));
  };

  const assignCartWasher = (uid, washerId) => {
    const emp = employees.find((e) => e.id === washerId);
    setCart((prev) =>
      prev.map((i) =>
        i.uid === uid ? { ...i, washerId, washerName: emp ? emp.name : '' } : i
      )
    );
  };

  const removeCartItem = (uid) => {
    setCart((prev) => prev.filter((i) => i.uid !== uid));
  };

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart]
  );

  const handleCheckout = () => {
    if (cart.length === 0) return;
    const missingWasher = cart.some((i) => i.category === 'Car Wash' && !i.washerId);
    if (missingWasher) {
      notify('Pilih petugas Washer terlebih dahulu untuk layanan Car Wash.');
      return;
    }
    const received = paymentMethod === 'Tunai' ? validatePositiveNumber(cashReceived) : cartTotal;
    if (paymentMethod === 'Tunai' && received < cartTotal) {
      notify('Nominal uang tunai kurang dari total tagihan.');
      return;
    }
    const now = new Date();
    const newTrx = {
      id: `TRX-${now.toISOString().slice(0, 10).replace(/-/g, '')}-${String(transactions.length + 1).padStart(3, '0')}`,
      date: now.toISOString().slice(0, 10),
      time: now.toTimeString().slice(0, 5),
      customerName: sanitizeText(customerName, 50) || 'Pelanggan Umum',
      plateNumber: sanitizeText(plateNumber, 20).toUpperCase(),
      paymentMethod,
      cashReceived: received,
      change: Math.max(0, received - cartTotal),
      total: cartTotal,
      items: cart,
    };

    const updatedTrx = [newTrx, ...transactions];
    setTransactions(updatedTrx);
    setCart([]);
    setCustomerName('');
    setPlateNumber('');
    setCashReceived('');
    setCartDrawerOpen(false);
    setSelectedReceipt(newTrx);
    notify('Transaksi berhasil disimpan!');

    syncSheetToBackend(
      'Transaksi',
      ['id', 'date', 'time', 'customerName', 'plateNumber', 'paymentMethod', 'cashReceived', 'change', 'total', 'items_json'],
      updatedTrx.map((t) => ({ ...t, items_json: JSON.stringify(t.items) }))
    );
  };

  // ==========================================================================
  // ANALYTICS, PAYROLL & MULTI-SHEET FORMULA EXPORT
  // ==========================================================================
  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      if (selectedDateFilter) return t.date === selectedDateFilter;
      return t.date.startsWith(selectedMonth);
    });
  }, [transactions, selectedMonth, selectedDateFilter]);

  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      if (selectedDateFilter) return e.date === selectedDateFilter;
      return e.date.startsWith(selectedMonth);
    });
  }, [expenses, selectedMonth, selectedDateFilter]);

  const filteredKasbon = useMemo(() => {
    return kasbonRecords.filter((k) => {
      if (selectedDateFilter) return k.date === selectedDateFilter;
      return k.date.startsWith(selectedMonth);
    });
  }, [kasbonRecords, selectedMonth, selectedDateFilter]);

  const metrics = useMemo(() => {
    let carWashRev = 0;
    let coffeeRev = 0;
    filteredTransactions.forEach((t) => {
      t.items.forEach((item) => {
        const sub = item.price * item.qty;
        if (item.category === 'Car Wash') carWashRev += sub;
        else coffeeRev += sub;
      });
    });
    const totalRev = carWashRev + coffeeRev;
    const totalExpense = filteredExpenses.reduce((s, e) => s + e.amount, 0);

    const payrollList = employees.map((emp) => {
      const jobs = [];
      filteredTransactions.forEach((t) => {
        t.items.forEach((item) => {
          if (item.category === 'Car Wash' && item.washerId === emp.id) {
            const sub = item.price * item.qty;
            jobs.push({
              date: t.date,
              trxId: t.id,
              serviceName: item.name,
              plateNumber: t.plateNumber,
              subtotal: sub,
              commission: Math.round(sub * COMMISSION_RATE),
            });
          }
        });
      });

      const commissionSum = jobs.reduce((s, j) => s + j.commission, 0);
      const basePay = emp.payType === 'fixed' ? emp.fixedSalary : commissionSum;

      const empRecords = filteredKasbon.filter((k) => k.employeeId === emp.id);
      const mealTaken = empRecords
        .filter((k) => k.type === 'uang_makan')
        .reduce((s, k) => s + k.amount, 0);
      const kasbonTotal = empRecords
        .filter((k) => k.type === 'kasbon')
        .reduce((s, k) => s + k.amount, 0);

      const workDays = new Set(jobs.map((j) => j.date)).size || (emp.payType === 'fixed' ? 26 : 0);
      const mealEntitlement = emp.hasMealAllowance ? workDays * MEAL_ALLOWANCE_PER_DAY : 0;
      const mealRemaining = emp.hasMealAllowance ? Math.max(0, mealEntitlement - mealTaken) : 0;
      const netPay = Math.max(0, basePay + mealRemaining - kasbonTotal);

      return {
        employee: emp,
        jobs,
        basePay,
        mealEntitlement,
        mealTaken,
        mealRemaining,
        kasbonTotal,
        netPay,
      };
    });

    const totalCommission = payrollList.reduce((s, p) => s + p.basePay, 0);
    const totalNetPayroll = payrollList.reduce((s, p) => s + p.netPay, 0);
    const netProfit = totalRev - totalExpense - totalNetPayroll;

    return {
      totalRev,
      carWashRev,
      coffeeRev,
      totalExpense,
      totalCommission,
      totalNetPayroll,
      netProfit,
      payrollList,
    };
  }, [filteredTransactions, filteredExpenses, filteredKasbon, employees]);

  const handleExportMultiSheetExcel = () => {
    const trxRows = [
      ['No Struk', 'Tanggal', 'Jam', 'Pelanggan', 'Nopol', 'Metode', 'Kategori', 'Layanan/Menu', 'Petugas Washer', 'Qty', 'Harga', 'Subtotal', 'Komisi 30%'],
    ];
    filteredTransactions.forEach((t) => {
      t.items.forEach((item) => {
        const rIdx = trxRows.length + 1;
        const sub = item.price * item.qty;
        const comm = item.category === 'Car Wash' ? Math.round(sub * COMMISSION_RATE) : 0;
        trxRows.push([
          t.id,
          t.date,
          t.time,
          t.customerName,
          t.plateNumber || '-',
          t.paymentMethod,
          item.category,
          item.name,
          item.washerName || '-',
          item.qty,
          item.price,
          { formula: `=J${rIdx}*K${rIdx}`, value: sub },
          { formula: `=IF(G${rIdx}="Car Wash",ROUND(L${rIdx}*0.3,0),0)`, value: comm },
        ]);
      });
    });

    const lastTrxRow = Math.max(2, trxRows.length);
    const summaryRows = [
      ['Keterangan Ringkasan', 'Nominal (Rp)'],
      ['Total Pendapatan Car Wash', { formula: `=SUMPRODUCT((Transaksi!G2:G${lastTrxRow}="Car Wash")*(Transaksi!L2:L${lastTrxRow}))`, value: metrics.carWashRev }],
      ['Total Pendapatan Kedai Kopi', { formula: `=SUMPRODUCT((Transaksi!G2:G${lastTrxRow}="Kedai Kopi")*(Transaksi!L2:L${lastTrxRow}))`, value: metrics.coffeeRev }],
      ['Total Omzet Kotor', { formula: '=B2+B3', value: metrics.totalRev }],
      ['Total Pengeluaran Operasional', metrics.totalExpense],
      ['Total Gaji & Komisi Bersih', metrics.totalNetPayroll],
      ['Estimasi Laba Bersih', { formula: '=B4-B5-B6', value: metrics.netProfit, style: 'sTotal' }],
    ];

    const empSheets = metrics.payrollList.map((p) => {
      const rows = [
        ['Pegawai', p.employee.name, 'Jabatan', p.employee.role],
        ['Komponen Gaji', 'Nominal'],
        ['Gaji Pokok / Komisi', p.basePay],
        ['Sisa Uang Makan', p.mealRemaining],
        ['Potongan Kasbon', p.kasbonTotal],
        ['Total Diterima', { formula: '=MAX(0,B3+B4-B5)', value: p.netPay, style: 'sTotal' }],
      ];
      return { name: p.employee.name, rows };
    });

    const xml = buildMultiSheetXml([
      { name: 'Ringkasan', rows: summaryRows },
      { name: 'Transaksi', rows: trxRows },
      ...empSheets,
    ]);

    const blob = new Blob([xml], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Laporan_${appConfig.appName.replace(/\s+/g, '_')}_${selectedDateFilter || selectedMonth}.xls`;
    a.click();
    URL.revokeObjectURL(url);
    notify('File Excel multi-sheet berumus aktif berhasil diunduh!');
  };

  // ==========================================================================
  // RENDER: LOGIN SCREEN
  // ==========================================================================
  if (!currentUser) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
        <div className={`w-full max-w-md rounded-2xl p-6 sm:p-8 shadow-xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="flex flex-col items-center text-center mb-6">
            <BrandLogo logo={appConfig.appLogo} size={56} />
            <h1 className="mt-4 text-2xl font-extrabold tracking-tight">{appConfig.appName}</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{appConfig.appSubtitle}</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Username</label>
              <input
                type="text"
                required
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                placeholder="Masukkan username..."
                className={`w-full min-w-0 rounded-xl px-3.5 py-2.5 text-sm border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Password</label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Masukkan password..."
                className={`w-full min-w-0 rounded-xl px-3.5 py-2.5 text-sm border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              />
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle size={15} className="shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              style={{ backgroundColor: BRAND.primary }}
              className="w-full py-3 rounded-xl text-white font-semibold text-sm shadow-md hover:opacity-95 transition"
            >
              Masuk ke Aplikasi
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 space-y-1">
            <p className="font-semibold text-slate-600 dark:text-slate-300">Akun Demo Default:</p>
            <p>• Owner: <code>owner</code> / <code>123</code></p>
            <p>• Admin: <code>admin</code> / <code>123</code></p>
            <p>• Kasir: <code>kasir1</code> / <code>123</code></p>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // NAVIGATION MENU DEFINITION
  // ==========================================================================
  const navGroups = [
    {
      title: 'Operasional Utama',
      items: [
        { id: 'pos', label: 'Kasir POS', icon: ShoppingBag, visible: true },
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, visible: true },
      ],
    },
    {
      title: 'Keuangan & SDM',
      items: [
        { id: 'expenses', label: 'Pengeluaran', icon: Receipt, visible: isFullAccessRole || canEdit('editExpenses') },
        { id: 'kasbon', label: 'Kasbon & Uang Makan', icon: Wallet, visible: isFullAccessRole || canEdit('editPayrollKasbon') },
        { id: 'employees', label: 'Data Pegawai', icon: Users, visible: isFullAccessRole || canEdit('editEmployees') },
      ],
    },
    {
      title: 'Pengaturan & Admin',
      items: [
        { id: 'services', label: 'Layanan & Menu', icon: Coffee, visible: isFullAccessRole || canEdit('editServices') },
        { id: 'users', label: 'User & Otoritas', icon: ShieldCheck, visible: true },
        { id: 'settings', label: 'Pengaturan lainnya', icon: Settings, visible: isFullAccessRole },
      ],
    },
  ];

  // ==========================================================================
  // RENDER: AUTHENTICATED APPLICATION SHELL
  // ==========================================================================
  return (
    <div className={`min-h-screen flex ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#F8FAFC] text-slate-900'}`}>
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-4 right-4 z-50 bg-slate-900 text-white text-xs font-medium px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 border border-slate-700">
          <CheckCircle2 size={15} className="text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-slate-900/50 z-30 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 transform transition-transform duration-200 flex flex-col border-r ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}
      >
        <div className="p-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo logo={appConfig.appLogo} size={38} />
            <div className="min-w-0">
              <p className="font-extrabold text-sm truncate">{appConfig.appName}</p>
              <p className="text-[11px] text-slate-500 truncate">{appConfig.appSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-5">
          {navGroups.map((group) => {
            const visibleItems = group.items.filter((it) => it.visible);
            if (visibleItems.length === 0) return null;
            return (
              <div key={group.title}>
                <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {group.title}
                </p>
                <div className="space-y-1">
                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(item.id);
                          setDashboardDetailSection(null);
                          setSelectedEmployeeDetailId(null);
                          setSidebarOpen(false);
                        }}
                        style={active ? { backgroundColor: BRAND.primary } : undefined}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
                          active
                            ? 'text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Icon size={16} />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Theme & Logout Footer */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
          <div className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-xs font-bold truncate">{currentUser.name}</p>
              <p className="text-[10px] uppercase font-semibold text-indigo-600 dark:text-indigo-400">
                {currentUser.role}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              title="Ganti Tema"
              className="p-2 rounded-lg bg-white dark:bg-slate-700 shadow-xs"
            >
              {darkMode ? <Sun size={14} className="text-amber-400" /> : <Moon size={14} />}
            </button>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
          >
            <LogOut size={15} />
            <span>Keluar Akun</span>
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Header (No Search Bar) */}
        <header
          className={`sticky top-0 z-20 px-4 py-3 border-b flex items-center justify-between gap-3 ${
            darkMode ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-slate-200'
          } backdrop-blur`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700"
            >
              <Menu size={18} />
            </button>
            <div className="min-w-0">
              <h2 className="font-bold text-sm sm:text-base truncate">
                {navGroups.flatMap((g) => g.items).find((i) => i.id === activeTab)?.label || appConfig.appName}
              </h2>
              <p className="text-[11px] text-slate-500 truncate">
                {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {appConfig.dbEndpointUrl && (
              <button
                type="button"
                onClick={() => pullAllFromGoogleSheets()}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
              >
                <RefreshCw size={12} className={syncStatus === 'syncing' ? 'animate-spin' : ''} />
                <span className="hidden sm:inline">
                  {syncStatus === 'syncing' ? 'Menyinkronkan...' : 'Google Sheets Aktif'}
                </span>
              </button>
            )}
          </div>
        </header>

        {/* Scrollable Workspace */}
        <main ref={mainScrollRef} className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto pb-24">
          {/* ================================================================
              VIEW 1: KASIR POS
             ================================================================ */}
          {activeTab === 'pos' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Catalog Column */}
              <div className="lg:col-span-7 xl:col-span-8 space-y-4">
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {['Semua', 'Car Wash', 'Kedai Kopi'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setPosCategory(cat)}
                      style={posCategory === cat ? { backgroundColor: BRAND.primary } : undefined}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold shrink-0 transition ${
                        posCategory === cat
                          ? 'text-white shadow-sm'
                          : darkMode
                          ? 'bg-slate-900 text-slate-300 border border-slate-800'
                          : 'bg-white text-slate-600 border border-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {services
                    .filter((s) => posCategory === 'Semua' || s.category === posCategory)
                    .map((srv) => (
                      <button
                        key={srv.id}
                        type="button"
                        onClick={() => addToCart(srv)}
                        className={`text-left p-3.5 rounded-2xl border transition hover:shadow-md flex flex-col justify-between ${
                          darkMode
                            ? 'bg-slate-900 border-slate-800 hover:border-indigo-500'
                            : 'bg-white border-slate-200 hover:border-indigo-400'
                        }`}
                      >
                        <div>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                              srv.category === 'Car Wash'
                                ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                                : 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                            }`}
                          >
                            {srv.category === 'Car Wash' ? <Car size={11} /> : <Coffee size={11} />}
                            {srv.category}
                          </span>
                          <p className="mt-2 font-bold text-xs sm:text-sm line-clamp-2">{srv.name}</p>
                        </div>
                        <p className="mt-3 font-extrabold text-sm" style={{ color: BRAND.primary }}>
                          {formatIDR(srv.price)}
                        </p>
                      </button>
                    ))}
                </div>
              </div>

              {/* Desktop Single-Scroll Cart Panel */}
              <div className="hidden lg:block lg:col-span-5 xl:col-span-4">
                <div
                  className={`rounded-2xl border p-4 space-y-4 sticky top-20 ${
                    darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-sm flex items-center gap-2">
                      <ShoppingBag size={16} style={{ color: BRAND.primary }} />
                      Keranjang Pesanan ({cart.reduce((s, i) => s + i.qty, 0)})
                    </h3>
                    {cart.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setCart([])}
                        className="text-xs text-rose-500 font-semibold"
                      >
                        Kosongkan
                      </button>
                    )}
                  </div>

                  {/* Single Primary Scroll Container (No Nested Item Scroll) */}
                  <div className="space-y-2.5">
                    {cart.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-8">
                        Pilih layanan Car Wash atau menu Kedai Kopi di samping.
                      </p>
                    ) : (
                      cart.map((item) => (
                        <SwipeableCartItem
                          key={item.uid}
                          item={item}
                          employees={employees}
                          darkMode={darkMode}
                          onUpdateQty={updateCartQty}
                          onAssignWasher={assignCartWasher}
                          onRemove={removeCartItem}
                        />
                      ))
                    )}
                  </div>

                  {/* Customer & Payment Inputs */}
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Nama Pelanggan"
                        className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border ${
                          darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                        }`}
                      />
                      <input
                        type="text"
                        value={plateNumber}
                        onChange={(e) => setPlateNumber(e.target.value)}
                        placeholder="No. Polisi (Opsional)"
                        className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border uppercase ${
                          darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                        }`}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {['Tunai', 'QRIS'].map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setPaymentMethod(m)}
                          style={paymentMethod === m ? { backgroundColor: BRAND.primary } : undefined}
                          className={`py-2 rounded-xl text-xs font-semibold border ${
                            paymentMethod === m
                              ? 'text-white border-transparent'
                              : darkMode
                              ? 'border-slate-700 text-slate-300'
                              : 'border-slate-200 text-slate-700'
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>

                    {paymentMethod === 'Tunai' && (
                      <input
                        type="number"
                        value={cashReceived}
                        onChange={(e) => setCashReceived(e.target.value)}
                        placeholder="Uang Tunai Diterima (Rp)"
                        className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border ${
                          darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                        }`}
                      />
                    )}

                    <div className="flex items-center justify-between text-sm font-extrabold pt-1">
                      <span>Total Tagihan</span>
                      <span style={{ color: BRAND.primary }}>{formatIDR(cartTotal)}</span>
                    </div>

                    <button
                      type="button"
                      disabled={cart.length === 0}
                      onClick={handleCheckout}
                      style={{ backgroundColor: BRAND.primary }}
                      className="w-full py-3 rounded-xl text-white text-xs font-bold disabled:opacity-40"
                    >
                      Bayar & Cetak Struk
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Mobile Floating Cart Bar */}
          {activeTab === 'pos' && cart.length > 0 && (
            <div className="fixed bottom-4 inset-x-4 z-20 lg:hidden">
              <button
                type="button"
                onClick={() => setCartDrawerOpen(true)}
                style={{ backgroundColor: BRAND.primary }}
                className="w-full py-3.5 px-4 rounded-2xl text-white shadow-xl flex items-center justify-between font-bold text-xs"
              >
                <span className="flex items-center gap-2">
                  <ShoppingBag size={16} />
                  {cart.reduce((s, i) => s + i.qty, 0)} Item di Keranjang
                </span>
                <span>{formatIDR(cartTotal)} →</span>
              </button>
            </div>
          )}

          {/* Mobile Single-Scroll Cart Drawer */}
          {cartDrawerOpen && (
            <div className="fixed inset-0 z-50 lg:hidden bg-slate-950/60 flex items-end">
              <div
                className={`w-full max-h-[90vh] overflow-y-auto rounded-t-3xl p-4 space-y-4 ${
                  darkMode ? 'bg-slate-900 text-slate-100' : 'bg-white text-slate-900'
                }`}
              >
                <div className="flex items-center justify-between sticky top-0 py-1 bg-inherit z-10">
                  <h3 className="font-bold text-sm">Detail Keranjang Pesanan</h3>
                  <button
                    type="button"
                    onClick={() => setCartDrawerOpen(false)}
                    className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Single Primary Scroll (No Secondary Inner Scroll) */}
                <div className="space-y-2.5">
                  {cart.map((item) => (
                    <SwipeableCartItem
                      key={item.uid}
                      item={item}
                      employees={employees}
                      darkMode={darkMode}
                      onUpdateQty={updateCartQty}
                      onAssignWasher={assignCartWasher}
                      onRemove={removeCartItem}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setCartDrawerOpen(false)}
                  className="w-full py-2.5 rounded-xl border border-dashed border-indigo-400 text-indigo-600 dark:text-indigo-300 text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Plus size={14} />
                  <span>Layanan</span>
                </button>

                <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nama Pelanggan"
                    className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                  <input
                    type="text"
                    value={plateNumber}
                    onChange={(e) => setPlateNumber(e.target.value)}
                    placeholder="No. Polisi (Opsional)"
                    className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border uppercase ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    {['Tunai', 'QRIS'].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setPaymentMethod(m)}
                        style={paymentMethod === m ? { backgroundColor: BRAND.primary } : undefined}
                        className={`py-2 rounded-xl text-xs font-semibold border ${
                          paymentMethod === m ? 'text-white border-transparent' : 'border-slate-300 dark:border-slate-700'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                  {paymentMethod === 'Tunai' && (
                    <input
                      type="number"
                      value={cashReceived}
                      onChange={(e) => setCashReceived(e.target.value)}
                      placeholder="Uang Tunai Diterima (Rp)"
                      className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border ${
                        darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                      }`}
                    />
                  )}
                  <div className="flex items-center justify-between font-extrabold text-sm">
                    <span>Total Tagihan</span>
                    <span style={{ color: BRAND.primary }}>{formatIDR(cartTotal)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCheckout}
                    style={{ backgroundColor: BRAND.primary }}
                    className="w-full py-3 rounded-xl text-white font-bold text-xs"
                  >
                    Bayar & Cetak Struk
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================
              VIEW 2: DASHBOARD & PAYROLL ANALYTICS
             ================================================================ */}
          {activeTab === 'dashboard' && (
            <div className="space-y-5">
              {/* Filter Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="month"
                    value={selectedMonth}
                    onChange={(e) => {
                      setSelectedMonth(e.target.value);
                      setSelectedDateFilter('');
                    }}
                    className={`min-w-0 rounded-xl px-3 py-2 text-xs border ${
                      darkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'
                    }`}
                  />
                  {selectedDateFilter && (
                    <button
                      type="button"
                      onClick={() => setSelectedDateFilter('')}
                      className="px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                    >
                      Tanggal: {selectedDateFilter} ×
                    </button>
                  )}
                </div>

                {isFullAccessRole && (
                  <button
                    type="button"
                    onClick={handleExportMultiSheetExcel}
                    style={{ backgroundColor: BRAND.primary }}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-xs font-semibold shadow-sm"
                  >
                    <FileSpreadsheet size={15} />
                    <span>Export Excel / Sheet (Berumus)</span>
                  </button>
                )}
              </div>

              {/* KPI Cards: Non-Owner/Admin sees ONLY Total Omzet, Car Wash, Kedai Kopi */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                  <p className="text-xs text-slate-500">Total Omzet</p>
                  <p className="mt-1 text-xl font-extrabold" style={{ color: BRAND.primary }}>
                    {formatIDR(metrics.totalRev)}
                  </p>
                </div>
                <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                  <p className="text-xs text-slate-500">Pendapatan Car Wash</p>
                  <p className="mt-1 text-xl font-extrabold">{formatIDR(metrics.carWashRev)}</p>
                </div>
                <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                  <p className="text-xs text-slate-500">Pendapatan Kedai Kopi</p>
                  <p className="mt-1 text-xl font-extrabold">{formatIDR(metrics.coffeeRev)}</p>
                </div>

                {isFullAccessRole && (
                  <>
                    <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                      <p className="text-xs text-slate-500">Komisi</p>
                      <p className="mt-1 text-xl font-extrabold text-amber-600">{formatIDR(metrics.totalCommission)}</p>
                    </div>
                    <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                      <p className="text-xs text-slate-500">Pengeluaran Operasional</p>
                      <p className="mt-1 text-xl font-extrabold text-rose-600">{formatIDR(metrics.totalExpense)}</p>
                    </div>
                    <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                      <p className="text-xs text-slate-500">Estimasi Laba Bersih</p>
                      <p className="mt-1 text-xl font-extrabold text-emerald-600">{formatIDR(metrics.netProfit)}</p>
                    </div>
                  </>
                )}
              </div>

              {/* Operational Calendar Filter */}
              <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-sm flex items-center gap-2">
                    <CalendarIcon size={16} style={{ color: BRAND.primary }} />
                    Kalender Operasional ({selectedMonth})
                  </h3>
                  <span className="text-[11px] text-slate-500">Klik tanggal untuk filter harian</span>
                </div>
                <div className="grid grid-cols-7 gap-1.5">
                  {Array.from({ length: 31 }, (_, idx) => {
                    const dayStr = String(idx + 1).padStart(2, '0');
                    const fullDate = `${selectedMonth}-${dayStr}`;
                    const hasTrx = transactions.some((t) => t.date === fullDate);
                    const isSelected = selectedDateFilter === fullDate;
                    return (
                      <button
                        key={fullDate}
                        type="button"
                        onClick={() => setSelectedDateFilter(isSelected ? '' : fullDate)}
                        style={isSelected ? { backgroundColor: BRAND.primary } : undefined}
                        className={`py-2 rounded-lg text-xs font-semibold border transition ${
                          isSelected
                            ? 'text-white border-transparent'
                            : hasTrx
                            ? 'bg-indigo-50/80 dark:bg-indigo-950/50 border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300'
                            : darkMode
                            ? 'border-slate-800 text-slate-500'
                            : 'border-slate-100 text-slate-500'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Payroll Summary & Payslip (Owner / Admin Only) */}
              {isFullAccessRole && (
                <div className={`p-4 rounded-2xl border space-y-4 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                  <h3 className="font-bold text-sm">Rekap Penggajian & Slip Gaji Pegawai</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {metrics.payrollList.map((p) => (
                      <div
                        key={p.employee.id}
                        className={`p-3.5 rounded-xl border space-y-2 ${
                          darkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-bold text-sm truncate">{p.employee.name}</p>
                            <p className="text-[11px] text-slate-500">
                              {p.employee.role} • {p.employee.payType === 'fixed' ? 'Gaji Fix' : 'Share Fee 30%'}
                            </p>
                          </div>
                          <p className="font-extrabold text-sm text-emerald-600 shrink-0">
                            {formatIDR(p.netPay)}
                          </p>
                        </div>

                        <div className="text-xs space-y-1 text-slate-600 dark:text-slate-300">
                          <div className="flex justify-between">
                            <span>{p.employee.payType === 'fixed' ? 'Gaji Tetap:' : 'Komisi:'}</span>
                            <span>{formatIDR(p.basePay)}</span>
                          </div>
                          {p.employee.hasMealAllowance && (
                            <div className="flex justify-between">
                              <span>Sisa Uang Makan:</span>
                              <span>{formatIDR(p.mealRemaining)}</span>
                            </div>
                          )}
                          <div className="flex justify-between text-rose-500">
                            <span>Kasbon:</span>
                            <span>- {formatIDR(p.kasbonTotal)}</span>
                          </div>
                        </div>

                        <div className="pt-2 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedEmployeeDetailId(
                                selectedEmployeeDetailId === p.employee.id ? null : p.employee.id
                              )
                            }
                            className="flex-1 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-600"
                          >
                            {selectedEmployeeDetailId === p.employee.id ? 'Tutup Detail' : 'Lihat Detail'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              openOfflinePayslipPrint({
                                appConfig,
                                employee: p.employee,
                                periodLabel: selectedDateFilter || selectedMonth,
                                summary: p,
                                washerJobs: p.jobs,
                              })
                            }
                            style={{ backgroundColor: BRAND.primary }}
                            className="flex-1 py-1.5 rounded-lg text-xs font-semibold text-white flex items-center justify-center gap-1"
                          >
                            <FileText size={13} />
                            <span>Slip PDF</span>
                          </button>
                        </div>

                        {/* Job Details shown ONLY for Washer with Share Fee */}
                        {selectedEmployeeDetailId === p.employee.id &&
                          p.employee.role === 'Washer' &&
                          p.employee.payType === 'share_fee' && (
                            <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-700 space-y-1">
                              <p className="text-[11px] font-bold">Daftar Pekerjaan Car Wash:</p>
                              {p.jobs.length === 0 ? (
                                <p className="text-[11px] text-slate-400">Tidak ada pekerjaan cuci.</p>
                              ) : (
                                p.jobs.map((j, idx) => (
                                  <div key={idx} className="flex justify-between text-[11px]">
                                    <span className="truncate">{j.date} • {j.serviceName}</span>
                                    <span className="font-semibold shrink-0">{formatIDR(j.commission)}</span>
                                  </div>
                                ))
                              )}
                            </div>
                          )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent Transactions Activity (Clickable for ALL Users to open Receipt Popup) */}
              <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                <h3 className="font-bold text-sm mb-3">Aktivitas Transaksi Terbaru (Klik untuk Struk)</h3>
                {filteredTransactions.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">Belum ada transaksi pada periode ini.</p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredTransactions.map((trx) => (
                      <button
                        key={trx.id}
                        type="button"
                        onClick={() => setSelectedReceipt(trx)}
                        className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 px-2 rounded-xl transition"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-xs sm:text-sm truncate">
                            {trx.customerName} {trx.plateNumber ? `(${trx.plateNumber})` : ''}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {trx.id} • {trx.date} {trx.time} • {trx.paymentMethod}
                          </p>
                        </div>
                        <span className="font-extrabold text-xs sm:text-sm shrink-0" style={{ color: BRAND.primary }}>
                          {formatIDR(trx.total)}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================================================================
              VIEW 3: PENGELUARAN
             ================================================================ */}
          {activeTab === 'expenses' && (
            <div className="space-y-5">
              {canEdit('editExpenses') && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const amt = validatePositiveNumber(newExpense.amount);
                    if (!newExpense.description || amt <= 0) return;
                    const created = {
                      id: `exp-${Date.now()}`,
                      date: newExpense.date || getTodayISO(),
                      category: sanitizeText(newExpense.category, 40) || 'Operasional',
                      description: sanitizeText(newExpense.description, 100),
                      amount: amt,
                      note: sanitizeText(newExpense.note, 100),
                    };
                    const next = [created, ...expenses];
                    setExpenses(next);
                    setNewExpense({ date: getTodayISO(), category: 'Operasional', description: '', amount: '', note: '' });
                    notify('Pengeluaran berhasil dicatat.');
                    syncSheetToBackend('Pengeluaran', ['id', 'date', 'category', 'description', 'amount', 'note'], next);
                  }}
                  className={`p-4 rounded-2xl border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 ${
                    darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                  }`}
                >
                  <input
                    type="date"
                    value={newExpense.date}
                    onChange={(e) => setNewExpense({ ...newExpense, date: e.target.value })}
                    className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                  />
                  <input
                    type="text"
                    value={newExpense.category}
                    onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
                    placeholder="Kategori"
                    className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                  />
                  <input
                    type="text"
                    required
                    value={newExpense.description}
                    onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                    placeholder="Deskripsi Pengeluaran"
                    className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                  />
                  <input
                    type="number"
                    required
                    value={newExpense.amount}
                    onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                    placeholder="Nominal (Rp)"
                    className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                  />
                  <button
                    type="submit"
                    style={{ backgroundColor: BRAND.primary }}
                    className="py-2 px-4 rounded-xl text-white text-xs font-bold"
                  >
                    + Tambah Pengeluaran
                  </button>
                </form>
              )}

              <div className={`p-4 rounded-2xl border divide-y divide-slate-100 dark:divide-slate-800 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                {expenses.map((exp) => (
                  <div key={exp.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-bold text-xs sm:text-sm truncate">{exp.description}</p>
                      <p className="text-[11px] text-slate-500">{exp.date} • {exp.category}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-bold text-xs sm:text-sm text-rose-600">{formatIDR(exp.amount)}</span>
                      {canEdit('editExpenses') && (
                        <button
                          type="button"
                          onClick={() => {
                            const next = expenses.filter((x) => x.id !== exp.id);
                            setExpenses(next);
                            syncSheetToBackend('Pengeluaran', ['id', 'date', 'category', 'description', 'amount', 'note'], next);
                          }}
                          className="p-1.5 text-rose-500"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================================================================
              VIEW 4: KASBON & UANG MAKAN
             ================================================================ */}
          {activeTab === 'kasbon' && (
            <div className="space-y-5">
              {canEdit('editPayrollKasbon') && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const amt = validatePositiveNumber(newKasbon.amount);
                    if (!newKasbon.employeeId || amt <= 0) return;
                    const created = {
                      id: `kb-${Date.now()}`,
                      date: newKasbon.date || getTodayISO(),
                      employeeId: newKasbon.employeeId,
                      type: newKasbon.type,
                      amount: amt,
                      note: sanitizeText(newKasbon.note, 80),
                    };
                    const next = [created, ...kasbonRecords];
                    setKasbonRecords(next);
                    setNewKasbon({ ...newKasbon, amount: '', note: '' });
                    notify('Catatan kasbon / uang makan tersimpan.');
                    syncSheetToBackend('Kasbon_UangMakan', ['id', 'date', 'employeeId', 'type', 'amount', 'note'], next);
                  }}
                  className={`p-4 rounded-2xl border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 ${
                    darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                  }`}
                >
                  <select
                    value={newKasbon.employeeId}
                    onChange={(e) => setNewKasbon({ ...newKasbon, employeeId: e.target.value })}
                    className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                  >
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>{emp.name}</option>
                    ))}
                  </select>
                  <select
                    value={newKasbon.type}
                    onChange={(e) => setNewKasbon({ ...newKasbon, type: e.target.value })}
                    className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                  >
                    <option value="kasbon">Kasbon Pinjaman</option>
                    <option value="uang_makan">Ambil Uang Makan</option>
                  </select>
                  <input
                    type="number"
                    required
                    value={newKasbon.amount}
                    onChange={(e) => setNewKasbon({ ...newKasbon, amount: e.target.value })}
                    placeholder="Nominal (Rp)"
                    className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                  />
                  <input
                    type="text"
                    value={newKasbon.note}
                    onChange={(e) => setNewKasbon({ ...newKasbon, note: e.target.value })}
                    placeholder="Catatan"
                    className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                  />
                  <button
                    type="submit"
                    style={{ backgroundColor: BRAND.primary }}
                    className="py-2 px-4 rounded-xl text-white text-xs font-bold"
                  >
                    + Simpan Catatan
                  </button>
                </form>
              )}

              <div className={`p-4 rounded-2xl border divide-y divide-slate-100 dark:divide-slate-800 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                {kasbonRecords.map((k) => {
                  const emp = employees.find((e) => e.id === k.employeeId);
                  return (
                    <div key={k.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-bold text-xs sm:text-sm truncate">
                          {emp?.name || 'Pegawai'} • {k.type === 'kasbon' ? 'Kasbon' : 'Uang Makan'}
                        </p>
                        <p className="text-[11px] text-slate-500">{k.date} {k.note ? `• ${k.note}` : ''}</p>
                      </div>
                      <span className="font-bold text-xs sm:text-sm shrink-0">{formatIDR(k.amount)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================================================================
              VIEW 5: DATA PEGAWAI (SKEMA GAJI FIX / SHARE FEE & UANG MAKAN)
             ================================================================ */}
          {activeTab === 'employees' && (
            <div className="space-y-5">
              {canEdit('editEmployees') && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!employeeForm.name.trim()) return;
                    const payload = {
                      id: employeeForm.id || `emp-${Date.now()}`,
                      name: sanitizeText(employeeForm.name, 50),
                      role: employeeForm.role,
                      active: Boolean(employeeForm.active),
                      payType: employeeForm.payType,
                      fixedSalary: employeeForm.payType === 'fixed' ? validatePositiveNumber(employeeForm.fixedSalary) : 0,
                      hasMealAllowance: Boolean(employeeForm.hasMealAllowance),
                    };
                    const next = employeeForm.id
                      ? employees.map((x) => (x.id === employeeForm.id ? payload : x))
                      : [...employees, payload];
                    setEmployees(next);
                    setEmployeeForm({ id: '', name: '', role: 'Washer', active: true, payType: 'share_fee', fixedSalary: '', hasMealAllowance: true });
                    notify('Data pegawai tersimpan.');
                    syncSheetToBackend('Pegawai', ['id', 'name', 'role', 'active', 'payType', 'fixedSalary', 'hasMealAllowance'], next);
                  }}
                  className={`p-4 rounded-2xl border space-y-3 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}
                >
                  <p className="font-bold text-xs">{employeeForm.id ? 'Edit Data Pegawai' : 'Tambah Pegawai Baru'}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <input
                      type="text"
                      required
                      value={employeeForm.name}
                      onChange={(e) => setEmployeeForm({ ...employeeForm, name: e.target.value })}
                      placeholder="Nama Pegawai"
                      className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                    />
                    <select
                      value={employeeForm.role}
                      onChange={(e) => setEmployeeForm({ ...employeeForm, role: e.target.value })}
                      className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                    >
                      <option value="Washer">Washer</option>
                      <option value="Barista">Barista</option>
                      <option value="Kasir">Kasir</option>
                    </select>
                    <select
                      value={employeeForm.payType}
                      onChange={(e) => setEmployeeForm({ ...employeeForm, payType: e.target.value })}
                      className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                    >
                      <option value="share_fee">Share Fee (Komisi 30%)</option>
                      <option value="fixed">Gaji Fix / Tetap</option>
                    </select>
                    {employeeForm.payType === 'fixed' && (
                      <input
                        type="number"
                        value={employeeForm.fixedSalary}
                        onChange={(e) => setEmployeeForm({ ...employeeForm, fixedSalary: e.target.value })}
                        placeholder="Nominal Gaji Fix (Rp)"
                        className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                      />
                    )}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="flex items-center gap-2 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={employeeForm.hasMealAllowance}
                        onChange={(e) => setEmployeeForm({ ...employeeForm, hasMealAllowance: e.target.checked })}
                      />
                      <span>Dapat Uang Makan (Rp 15.000/hari)</span>
                    </label>
                    <button
                      type="submit"
                      style={{ backgroundColor: BRAND.primary }}
                      className="px-4 py-2 rounded-xl text-white text-xs font-bold"
                    >
                      {employeeForm.id ? 'Simpan Perubahan' : '+ Tambah Pegawai'}
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {employees.map((emp) => (
                  <div
                    key={emp.id}
                    className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
                      darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-sm truncate">{emp.name}</p>
                      <p className="text-xs text-slate-500">
                        {emp.role} • {emp.payType === 'fixed' ? `Gaji Fix (${formatIDR(emp.fixedSalary)})` : 'Share Fee 30%'}
                      </p>
                      <p className="text-[11px] text-indigo-600 dark:text-indigo-400 mt-0.5">
                        {emp.hasMealAllowance ? '✓ Dapat Uang Makan' : '✕ Tanpa Uang Makan'}
                      </p>
                    </div>
                    {canEdit('editEmployees') && (
                      <button
                        type="button"
                        onClick={() => setEmployeeForm({ ...emp, fixedSalary: String(emp.fixedSalary || '') })}
                        className="p-2 rounded-xl border border-slate-200 dark:border-slate-700"
                      >
                        <Edit3 size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================================================================
              VIEW 6: LAYANAN & MENU
             ================================================================ */}
          {activeTab === 'services' && (
            <div className="space-y-5">
              {canEdit('editServices') && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const price = validatePositiveNumber(serviceForm.price);
                    if (!serviceForm.name.trim() || price <= 0) return;
                    const item = {
                      id: serviceForm.id || `srv-${Date.now()}`,
                      name: sanitizeText(serviceForm.name, 60),
                      category: serviceForm.category,
                      price,
                      icon: serviceForm.category === 'Car Wash' ? 'car' : 'coffee',
                    };
                    const next = serviceForm.id
                      ? services.map((s) => (s.id === serviceForm.id ? item : s))
                      : [...services, item];
                    setServices(next);
                    setServiceForm({ id: '', name: '', category: 'Car Wash', price: '', icon: 'car' });
                    notify('Katalog layanan/menu diperbarui.');
                    syncSheetToBackend('Layanan_Menu', ['id', 'name', 'category', 'price', 'icon'], next);
                  }}
                  className={`p-4 rounded-2xl border grid grid-cols-1 sm:grid-cols-4 gap-3 ${
                    darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                  }`}
                >
                  <input
                    type="text"
                    required
                    value={serviceForm.name}
                    onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                    placeholder="Nama Layanan / Menu"
                    className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                  />
                  <select
                    value={serviceForm.category}
                    onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}
                    className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                  >
                    <option value="Car Wash">Car Wash</option>
                    <option value="Kedai Kopi">Kedai Kopi</option>
                  </select>
                  <input
                    type="number"
                    required
                    value={serviceForm.price}
                    onChange={(e) => setServiceForm({ ...serviceForm, price: e.target.value })}
                    placeholder="Harga (Rp)"
                    className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                  />
                  <button
                    type="submit"
                    style={{ backgroundColor: BRAND.primary }}
                    className="py-2 px-4 rounded-xl text-white text-xs font-bold"
                  >
                    {serviceForm.id ? 'Simpan' : '+ Tambah Item'}
                  </button>
                </form>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {services.map((srv) => (
                  <div
                    key={srv.id}
                    className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
                      darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-sm truncate">{srv.name}</p>
                      <p className="text-xs text-slate-500">{srv.category} • {formatIDR(srv.price)}</p>
                    </div>
                    {canEdit('editServices') && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setServiceForm({ ...srv, price: String(srv.price) })}
                          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700"
                        >
                          <Edit3 size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const next = services.filter((x) => x.id !== srv.id);
                            setServices(next);
                            syncSheetToBackend('Layanan_Menu', ['id', 'name', 'category', 'price', 'icon'], next);
                          }}
                          className="p-2 rounded-lg text-rose-500"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================================================================
              VIEW 7: USER & OTORITAS (DEFAULT CREDENTIALS + SELF PASSWORD CHANGE)
             ================================================================ */}
          {activeTab === 'users' && (
            <div className="space-y-5">
              {/* Self-service Password Change for Logged-in User */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (passwordForm.currentPass !== currentUser.password) {
                    notify('Password lama tidak sesuai.');
                    return;
                  }
                  if (passwordForm.newPass.length < 3 || passwordForm.newPass !== passwordForm.confirmPass) {
                    notify('Password baru minimal 3 karakter dan harus cocok.');
                    return;
                  }
                  const nextUsers = users.map((u) =>
                    u.id === currentUser.id ? { ...u, password: passwordForm.newPass } : u
                  );
                  setUsers(nextUsers);
                  setCurrentUser({ ...currentUser, password: passwordForm.newPass });
                  setPasswordForm({ currentPass: '', newPass: '', confirmPass: '' });
                  notify('Password akun Anda berhasil diperbarui.');
                  syncSheetToBackend(
                    'Users_Otoritas',
                    ['id', 'username', 'password', 'name', 'role', 'permissions_json'],
                    nextUsers.map((u) => ({ ...u, permissions_json: JSON.stringify(u.permissions) }))
                  );
                }}
                className={`p-4 rounded-2xl border space-y-3 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}
              >
                <h3 className="font-bold text-sm flex items-center gap-2">
                  <KeyRound size={15} style={{ color: BRAND.primary }} />
                  Ganti Password Akun Saya ({currentUser.username})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="password"
                    required
                    value={passwordForm.currentPass}
                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPass: e.target.value })}
                    placeholder="Password Lama"
                    className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                  />
                  <input
                    type="password"
                    required
                    value={passwordForm.newPass}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPass: e.target.value })}
                    placeholder="Password Baru"
                    className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                  />
                  <input
                    type="password"
                    required
                    value={passwordForm.confirmPass}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPass: e.target.value })}
                    placeholder="Konfirmasi Password Baru"
                    className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                  />
                </div>
                <button
                  type="submit"
                  style={{ backgroundColor: BRAND.primary }}
                  className="px-4 py-2 rounded-xl text-white text-xs font-bold"
                >
                  Simpan Password Baru
                </button>
              </form>

              {/* Owner/Admin User Management */}
              {isFullAccessRole && (
                <>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!userForm.name.trim()) return;
                      const creds = generateDefaultCredentials(userForm.name, users);
                      const created = {
                        id: `usr-${Date.now()}`,
                        username: creds.username,
                        password: creds.password,
                        name: sanitizeText(userForm.name, 50),
                        role: userForm.role,
                        permissions:
                          userForm.role === 'owner' || userForm.role === 'admin'
                            ? FULL_PERMISSIONS
                            : DEFAULT_PERMISSIONS_STAFF,
                      };
                      const next = [...users, created];
                      setUsers(next);
                      setUserForm({ name: '', role: 'kasir' });
                      notify(`Akun dibuat! Username: ${creds.username} | Password: ${creds.password}`);
                      syncSheetToBackend(
                        'Users_Otoritas',
                        ['id', 'username', 'password', 'name', 'role', 'permissions_json'],
                        next.map((u) => ({ ...u, permissions_json: JSON.stringify(u.permissions) }))
                      );
                    }}
                    className={`p-4 rounded-2xl border grid grid-cols-1 sm:grid-cols-3 gap-3 ${
                      darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                    }`}
                  >
                    <input
                      type="text"
                      required
                      value={userForm.name}
                      onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                      placeholder="Nama Lengkap Kasir / Admin"
                      className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                    />
                    <select
                      value={userForm.role}
                      onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                      className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                    >
                      <option value="kasir">Kasir</option>
                      <option value="admin">Admin</option>
                    </select>
                    <button
                      type="submit"
                      style={{ backgroundColor: BRAND.primary }}
                      className="py-2 px-4 rounded-xl text-white text-xs font-bold"
                    >
                      + Buat Akun (Auto Username & Password)
                    </button>
                  </form>

                  <div className="space-y-3">
                    {users.map((u) => (
                      <div
                        key={u.id}
                        className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-sm truncate">{u.name}</p>
                          <p className="text-xs text-slate-500">
                            Role: <strong className="uppercase">{u.role}</strong> • Username: <code>{u.username}</code> • Password: <code>{u.password}</code>
                          </p>
                        </div>
                        {u.id !== currentUser.id && u.role !== 'owner' && (
                          <button
                            type="button"
                            onClick={() => {
                              const next = users.filter((x) => x.id !== u.id);
                              setUsers(next);
                              syncSheetToBackend(
                                'Users_Otoritas',
                                ['id', 'username', 'password', 'name', 'role', 'permissions_json'],
                                next.map((usr) => ({ ...usr, permissions_json: JSON.stringify(usr.permissions) }))
                              );
                            }}
                            className="px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 border border-rose-200 dark:border-rose-800 self-start sm:self-center"
                          >
                            Hapus Akun
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ================================================================
              VIEW 8: PENGATURAN LAINNYA (APP IDENTITY, LOGO UPLOAD, GOOGLE SHEETS)
             ================================================================ */}
          {activeTab === 'settings' && isFullAccessRole && (
            <div className="space-y-5">
              {/* App Identity & Logo Upload */}
              <div className={`p-4 sm:p-5 rounded-2xl border space-y-4 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                <h3 className="font-bold text-sm">Identitas & Tampilan Aplikasi</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Nama Aplikasi</label>
                    <input
                      type="text"
                      value={appConfig.appName}
                      onChange={(e) => setAppConfig({ ...appConfig, appName: e.target.value })}
                      className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Subjudul Aplikasi</label>
                    <input
                      type="text"
                      value={appConfig.appSubtitle}
                      onChange={(e) => setAppConfig({ ...appConfig, appSubtitle: e.target.value })}
                      className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                    />
                  </div>
                </div>

                {/* Upload Logo Aplikasi & Logo Struk */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2.5">
                    <p className="text-xs font-bold">Logo Aplikasi (Sidebar & Login)</p>
                    <div className="flex items-center gap-3">
                      <BrandLogo logo={appConfig.appLogo} size={48} />
                      <div className="flex flex-wrap gap-2">
                        <label className="cursor-pointer px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                          Upload Gambar
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              try {
                                const dataUrl = await compressImageFile(file);
                                setAppConfig((prev) => ({ ...prev, appLogo: dataUrl }));
                                notify('Logo aplikasi berhasil diperbarui!');
                              } catch {
                                notify('Gagal memproses gambar.');
                              }
                            }}
                          />
                        </label>
                        {appConfig.appLogo && (
                          <button
                            type="button"
                            onClick={() => setAppConfig((prev) => ({ ...prev, appLogo: '' }))}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 border border-rose-200"
                          >
                            Reset Default
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2.5">
                    <p className="text-xs font-bold">Logo Header Struk</p>
                    <div className="flex items-center gap-3">
                      <BrandLogo logo={appConfig.receiptLogo || appConfig.appLogo} size={48} />
                      <div className="flex flex-wrap gap-2">
                        <label className="cursor-pointer px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                          Upload Logo Struk
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              try {
                                const dataUrl = await compressImageFile(file);
                                setAppConfig((prev) => ({ ...prev, receiptLogo: dataUrl }));
                                notify('Logo struk berhasil diperbarui!');
                              } catch {
                                notify('Gagal memproses gambar struk.');
                              }
                            }}
                          />
                        </label>
                        {appConfig.receiptLogo && (
                          <button
                            type="button"
                            onClick={() => setAppConfig((prev) => ({ ...prev, receiptLogo: '' }))}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 border border-rose-200"
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Catatan Kaki Struk</label>
                  <input
                    type="text"
                    value={appConfig.receiptFooter}
                    onChange={(e) => setAppConfig({ ...appConfig, receiptFooter: e.target.value })}
                    className={`min-w-0 w-full rounded-xl px-3 py-2 text-xs border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                  />
                </div>
              </div>

              {/* Google Sheets Database Connection */}
              <div className={`p-4 sm:p-5 rounded-2xl border space-y-3 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                <h3 className="font-bold text-sm flex items-center gap-2">
                  <Database size={16} style={{ color: BRAND.primary }} />
                  Database Utama Google Sheets
                </h3>
                <p className="text-xs text-slate-500">
                  Tempelkan URL Web App Google Apps Script (/exec) untuk menyimpan dan memuat seluruh data POS dari Google Sheets.
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="url"
                    value={appConfig.dbEndpointUrl}
                    onChange={(e) => setAppConfig({ ...appConfig, dbEndpointUrl: e.target.value.trim() })}
                    placeholder="https://script.google.com/macros/s/.../exec"
                    className={`min-w-0 flex-1 rounded-xl px-3 py-2 text-xs border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                  />
                  <button
                    type="button"
                    onClick={() => pullAllFromGoogleSheets()}
                    style={{ backgroundColor: BRAND.primary }}
                    className="px-4 py-2 rounded-xl text-white text-xs font-bold shrink-0"
                  >
                    Hubungkan & Tarik Data
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Receipt Preview Modal (Accessible to All Users) */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div
            className={`w-full max-w-sm rounded-2xl p-5 shadow-2xl border space-y-4 ${
              darkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex flex-col items-center text-center border-b border-dashed border-slate-300 dark:border-slate-700 pb-3">
              <BrandLogo logo={appConfig.receiptLogo || appConfig.appLogo} size={44} />
              <p className="mt-2 font-extrabold text-base">{appConfig.appName}</p>
              <p className="text-[11px] text-slate-500">{appConfig.appSubtitle}</p>
              <p className="text-[11px] text-slate-400 mt-1">
                {selectedReceipt.id} • {selectedReceipt.date} {selectedReceipt.time}
              </p>
            </div>

            <div className="text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500">Pelanggan:</span>
                <span className="font-semibold">{selectedReceipt.customerName}</span>
              </div>
              {selectedReceipt.plateNumber && (
                <div className="flex justify-between">
                  <span className="text-slate-500">No. Polisi:</span>
                  <span className="font-semibold">{selectedReceipt.plateNumber}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500">Metode Bayar:</span>
                <span className="font-semibold">{selectedReceipt.paymentMethod}</span>
              </div>
            </div>

            <div className="border-y border-dashed border-slate-300 dark:border-slate-700 py-2.5 space-y-2 text-xs">
              {selectedReceipt.items.map((it, idx) => (
                <div key={idx} className="flex justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{it.name} x{it.qty}</p>
                    {it.washerName && (
                      <p className="text-[10px] text-slate-500">Washer: {it.washerName}</p>
                    )}
                  </div>
                  <span className="font-semibold shrink-0">{formatIDR(it.price * it.qty)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-1 text-xs">
              <div className="flex justify-between font-extrabold text-sm">
                <span>TOTAL</span>
                <span style={{ color: BRAND.primary }}>{formatIDR(selectedReceipt.total)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Dibayar</span>
                <span>{formatIDR(selectedReceipt.cashReceived)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Kembalian</span>
                <span>{formatIDR(selectedReceipt.change)}</span>
              </div>
            </div>

            <p className="text-center text-[11px] text-slate-500 pt-1">{appConfig.receiptFooter}</p>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Printer size={14} />
                <span>Cetak</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
                style={{ backgroundColor: BRAND.primary }}
                className="flex-1 py-2.5 rounded-xl text-white text-xs font-bold"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Jump-to-Top Floating Button */}
      {showScrollTop && (
        <button
          type="button"
          onClick={scrollToTop}
          style={{ backgroundColor: BRAND.primary }}
          title="Kembali ke Atas"
          className={`fixed right-4 z-30 p-3 rounded-full text-white shadow-lg transition hover:opacity-95 ${
            activeTab === 'pos' && cart.length > 0 ? 'bottom-20 lg:bottom-6' : 'bottom-6'
          }`}
        >
          <ArrowUp size={18} />
        </button>
      )}
    </div>
  );
}
