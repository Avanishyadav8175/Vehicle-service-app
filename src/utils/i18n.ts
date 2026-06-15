import { I18n } from 'i18n-js';

const translations = {
  en: {
    login: 'Login', logout: 'Logout', email: 'Email / Phone',
    password: 'Password', rememberMe: 'Remember Me', loading: 'Loading...',
    save: 'Save', cancel: 'Cancel', delete: 'Delete', edit: 'Edit',
    add: 'Add', search: 'Search...', noData: 'No data found',
    error: 'Something went wrong', retry: 'Retry',
    dashboard: 'Dashboard', totalClients: 'Total Clients',
    totalWork: 'Total Work', totalPaid: 'Total Paid', totalDue: 'Total Due',
    todayWork: "Today's Work", thisMonth: 'This Month', recentEntries: 'Recent Entries',
    clients: 'Clients', clientName: 'Client Name', mobile: 'Mobile',
    village: 'Village', address: 'Address', addClient: 'Add Client',
    editClient: 'Edit Client', clientDetail: 'Client Detail', balanceDue: 'Balance Due',
    workEntries: 'Work Entries', addWorkEntry: 'Add Work Entry',
    service: 'Service', quantity: 'Quantity', rate: 'Rate', total: 'Total',
    workDate: 'Work Date', notes: 'Notes',
    payments: 'Payments', addPayment: 'Add Payment', amount: 'Amount',
    paymentDate: 'Payment Date', paymentMethod: 'Payment Method',
    cash: 'Cash', online: 'Online', cheque: 'Cheque',
    services: 'Services', unit: 'Unit', ratePerUnit: 'Rate per Unit',
    drivers: 'Drivers', salary: 'Salary', vehicles: 'Vehicles',
    invoices: 'Invoices', invoiceNo: 'Invoice No', status: 'Status',
    analytics: 'Analytics', settings: 'Settings', businessName: 'Business Name',
    businessPhone: 'Business Phone', businessAddress: 'Business Address',
    gstNumber: 'GST Number', language: 'Language',
    profile: 'Profile', name: 'Name', changePassword: 'Change Password',
    currentPassword: 'Current Password', newPassword: 'New Password',
    confirmPassword: 'Confirm Password',
    ledger: 'Ledger', balance: 'Balance',
    myWork: 'My Work', totalJobs: 'Total Jobs', monthJobs: 'This Month Jobs',
    uploadPhoto: 'Upload Photo', subAdmins: 'Sub-Admins',
    admin: 'Admin',
  },
  hi: {
    login: 'लॉगिन करें', logout: 'लॉगआउट', email: 'ईमेल / मोबाइल',
    password: 'पासवर्ड', rememberMe: 'याद रखें', loading: 'लोड हो रहा है...',
    save: 'सेव करें', cancel: 'रद्द करें', delete: 'हटाएं', edit: 'संपादित करें',
    add: 'जोड़ें', search: 'खोजें...', noData: 'कोई डेटा नहीं',
    error: 'कुछ गलत हुआ', retry: 'पुनः प्रयास',
    dashboard: 'डैशबोर्ड', totalClients: 'कुल ग्राहक',
    totalWork: 'कुल काम', totalPaid: 'कुल भुगतान', totalDue: 'कुल बकाया',
    todayWork: 'आज का काम', thisMonth: 'इस महीने', recentEntries: 'हाल की एंट्री',
    clients: 'ग्राहक', clientName: 'ग्राहक का नाम', mobile: 'मोबाइल',
    village: 'गांव', address: 'पता', addClient: 'ग्राहक जोड़ें',
    editClient: 'ग्राहक संपादित करें', clientDetail: 'ग्राहक विवरण', balanceDue: 'बकाया राशि',
    workEntries: 'काम की एंट्री', addWorkEntry: 'काम जोड़ें',
    service: 'सेवा', quantity: 'मात्रा', rate: 'दर', total: 'कुल',
    workDate: 'काम की तारीख', notes: 'नोट्स',
    payments: 'भुगतान', addPayment: 'भुगतान जोड़ें', amount: 'राशि',
    paymentDate: 'भुगतान तारीख', paymentMethod: 'भुगतान विधि',
    cash: 'नकद', online: 'ऑनलाइन', cheque: 'चेक',
    services: 'सेवाएं', unit: 'इकाई', ratePerUnit: 'प्रति इकाई दर',
    drivers: 'ड्राइवर', salary: 'वेतन', vehicles: 'वाहन',
    invoices: 'इनवॉइस', invoiceNo: 'इनवॉइस नं.', status: 'स्थिति',
    analytics: 'विश्लेषण', settings: 'सेटिंग्स', businessName: 'व्यवसाय का नाम',
    businessPhone: 'व्यवसाय फोन', businessAddress: 'व्यवसाय पता',
    gstNumber: 'GST नंबर', language: 'भाषा',
    profile: 'प्रोफाइल', name: 'नाम', changePassword: 'पासवर्ड बदलें',
    currentPassword: 'वर्तमान पासवर्ड', newPassword: 'नया पासवर्ड',
    confirmPassword: 'पासवर्ड की पुष्टि करें',
    ledger: 'हिसाब', balance: 'बैलेंस',
    myWork: 'मेरा काम', totalJobs: 'कुल काम', monthJobs: 'इस महीने काम',
    uploadPhoto: 'फोटो अपलोड करें', subAdmins: 'सब-एडमिन',
    admin: 'एडमिन',
  },
};

const i18n = new I18n(translations);
i18n.locale = 'hi';
i18n.enableFallback = true;
i18n.defaultLocale = 'hi';

export default i18n;
export const t = (key: string): string => i18n.t(key);
export const setLocale = (locale: 'hi' | 'en'): void => { i18n.locale = locale; };
