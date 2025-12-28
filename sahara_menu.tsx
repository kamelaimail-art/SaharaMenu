// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBpIdADKpor_hqTNyaEC4NfLOnK7MVQnNo",
  authDomain: "saharamenu-7d9b9.firebaseapp.com",
  projectId: "saharamenu-7d9b9",
  storageBucket: "saharamenu-7d9b9.firebasestorage.app",
  messagingSenderId: "63224250784",
  appId: "1:63224250784:web:db2da089b6f3f6c81764c5",
  measurementId: "G-TBF6HYED2V"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  query, 
  where, 
  deleteDoc, 
  addDoc,
  serverTimestamp,
  increment,
  updateDoc
} from 'firebase/firestore';
import { 
  Utensils, 
  QrCode, 
  Settings, 
  Plus, 
  Trash2, 
  Edit, 
  ChefHat, 
  Globe, 
  LogOut, 
  BarChart3, 
  ChevronRight, 
  Search,
  Menu as MenuIcon,
  X,
  Smartphone,
  Eye,
  DollarSign
} from 'lucide-react';

// --- CONFIGURATION & UTILS ---

// Translations
const TRANSLATIONS = {
  en: {
    tagline: "The Future of Dining in Algeria",
    start: "Get Started",
    login: "Owner Login",
    dashboard: "Dashboard",
    menu: "Menu Management",
    qr: "QR Code",
    settings: "Settings",
    preview: "Preview Menu",
    addItem: "Add Item",
    addCategory: "Add Category",
    price: "Price (DZD)",
    desc: "Description",
    save: "Save Changes",
    delete: "Delete",
    active: "Active",
    inactive: "Inactive",
    views: "Total Views",
    items: "Menu Items",
    categories: "Categories",
    hero_title: "Digital Menus for Modern Restaurants",
    hero_desc: "Create, manage, and share your menu with a simple QR code. Multi-language support included.",
    demo_mode: "Demo Mode: You are logged in as a simulated owner.",
    admin_panel: "Admin Panel",
    subs_status: "Subscription Status",
    create_rest: "Create Restaurant Profile"
  },
  fr: {
    tagline: "L'avenir de la restauration en Algérie",
    start: "Commencer",
    login: "Connexion Propriétaire",
    dashboard: "Tableau de bord",
    menu: "Gestion du Menu",
    qr: "Code QR",
    settings: "Paramètres",
    preview: "Aperçu du Menu",
    addItem: "Ajouter un article",
    addCategory: "Ajouter une catégorie",
    price: "Prix (DZD)",
    desc: "Description",
    save: "Enregistrer",
    delete: "Supprimer",
    active: "Actif",
    inactive: "Inactif",
    views: "Vues totales",
    items: "Articles",
    categories: "Catégories",
    hero_title: "Menus numériques pour restaurants modernes",
    hero_desc: "Créez, gérez et partagez votre menu avec un simple code QR. Support multilingue inclus.",
    demo_mode: "Mode Démo: Connecté en tant que propriétaire simulé.",
    admin_panel: "Panneau Admin",
    subs_status: "État de l'abonnement",
    create_rest: "Créer un profil restaurant"
  },
  ar: {
    tagline: "مستقبل المطاعم في الجزائر",
    start: "ابدأ الآن",
    login: "دخول المالك",
    dashboard: "لوحة التحكم",
    menu: "إدارة القائمة",
    qr: "رمز الاستجابة السريعة",
    settings: "الإعدادات",
    preview: "معاينة القائمة",
    addItem: "إضافة عنصر",
    addCategory: "إضافة فئة",
    price: "السعر (دج)",
    desc: "الوصف",
    save: "حفظ التغييرات",
    delete: "حذف",
    active: "نشط",
    inactive: "غير نشط",
    views: "إجمالي المشاهدات",
    items: "عناصر القائمة",
    categories: "الفئات",
    hero_title: "قوائم رقمية للمطاعم الحديثة",
    hero_desc: "أنشئ وأدر وشارك قائمتك برمز QR بسيط. دعم متعدد اللغات.",
    demo_mode: "وضع تجريبي: تم تسجيل الدخول كمالك.",
    admin_panel: "لوحة الإدارة",
    subs_status: "حالة الاشتراك",
    create_rest: "إنشاء ملف المطعم"
  }
};

// --- FIREBASE SETUP ---
const firebaseConfig = JSON.parse(window.__firebase_config || '{}');
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = window.__app_id || 'sahara-menu-default';

// --- TYPES ---
type Language = 'en' | 'fr' | 'ar';
type ViewState = 'landing' | 'login' | 'dashboard' | 'admin' | 'public_menu';

interface Restaurant {
  id: string;
  ownerId: string;
  name: string;
  slug: string; // unique url identifier
  themeColor: string;
  currency: string;
  isActive: boolean;
  subscriptionPlan: 'free' | 'pro';
  views: number;
  phone: string;
  location: string;
}

interface Category {
  id: string;
  restaurantId: string;
  name_en: string;
  name_fr: string;
  name_ar: string;
  order: number;
}

interface MenuItem {
  id: string;
  restaurantId: string;
  categoryId: string;
  name_en: string;
  name_fr: string;
  name_ar: string;
  description_en: string;
  description_fr: string;
  description_ar: string;
  price: number;
  image: string;
  isAvailable: boolean;
}

// --- MAIN COMPONENT ---
export default function SaharaMenuApp() {
  const [user, setUser] = useState<any>(null);
  const [view, setView] = useState<ViewState>('landing');
  const [lang, setLang] = useState<Language>('en');
  const [loading, setLoading] = useState(false);
  
  // Data State
  const [myRestaurant, setMyRestaurant] = useState<Restaurant | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  
  // Admin/Public State
  const [publicRestId, setPublicRestId] = useState<string | null>(null);
  const [allRestaurants, setAllRestaurants] = useState<Restaurant[]>([]);

  // Translations helper
  const t = (key: string) => TRANSLATIONS[lang][key] || key;
  const isRTL = lang === 'ar';

  // --- AUTH INITIALIZATION ---
  useEffect(() => {
    const initAuth = async () => {
      if (window.__initial_auth_token) {
        await signInWithCustomToken(auth, window.__initial_auth_token);
      } else {
        await signInAnonymously(auth);
      }
    };
    initAuth();
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) fetchUserData(u.uid);
    });
  }, []);

  // --- DATA FETCHING ---
  const fetchUserData = async (uid: string) => {
    setLoading(true);
    try {
      // 1. Try to find if user owns a restaurant
      const q = query(
        collection(db, 'artifacts', appId, 'public', 'data', 'restaurants'),
        where('ownerId', '==', uid)
      );
      const snapshot = await getDocs(q);
      
      if (!snapshot.empty) {
        const restDoc = snapshot.docs[0];
        setMyRestaurant({ id: restDoc.id, ...restDoc.data() } as Restaurant);
        
        // Fetch Sub-collections manually via query since we store flat for simple querying
        await fetchMenuData(restDoc.id);
        setView('dashboard');
      } else {
        // User is logged in but has no restaurant -> Setup view
        // For MVP flow, we stay on landing or go to dashboard prompt
      }
    } catch (e) {
      console.error("Fetch error:", e);
    } finally {
      setLoading(false);
    }
  };

  const fetchMenuData = async (restId: string) => {
    // Categories
    const catQ = query(
      collection(db, 'artifacts', appId, 'public', 'data', 'categories'),
      where('restaurantId', '==', restId)
    );
    const catSnap = await getDocs(catQ);
    const cats = catSnap.docs.map(d => ({ id: d.id, ...d.data() } as Category))
      .sort((a, b) => a.order - b.order);
    setCategories(cats);

    // Items
    const itemQ = query(
      collection(db, 'artifacts', appId, 'public', 'data', 'items'),
      where('restaurantId', '==', restId)
    );
    const itemSnap = await getDocs(itemQ);
    const items = itemSnap.docs.map(d => ({ id: d.id, ...d.data() } as MenuItem));
    setMenuItems(items);
  };

  // --- ACTIONS ---

  const createRestaurant = async (name: string, phone: string) => {
    if (!user) return;
    setLoading(true);
    try {
      const newRest: Omit<Restaurant, 'id'> = {
        ownerId: user.uid,
        name,
        slug: name.toLowerCase().replace(/\s+/g, '-') + '-' + Math.floor(Math.random() * 1000),
        themeColor: '#10b981', // Emerald default
        currency: 'DZD',
        isActive: true,
        subscriptionPlan: 'free',
        views: 0,
        phone,
        location: 'Algiers, Algeria'
      };
      
      const docRef = await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'restaurants'), newRest);
      setMyRestaurant({ id: docRef.id, ...newRest });
      
      // Generate Dummy Data for convenience
      await generateDummyData(docRef.id);
      
      setView('dashboard');
    } catch (e) {
      console.error("Create error:", e);
    } finally {
      setLoading(false);
    }
  };

  const generateDummyData = async (restId: string) => {
    // 1. Categories
    const catRef = collection(db, 'artifacts', appId, 'public', 'data', 'categories');
    const c1 = await addDoc(catRef, {
      restaurantId: restId, name_en: 'Starters', name_fr: 'Entrées', name_ar: 'مقبلات', order: 1
    });
    const c2 = await addDoc(catRef, {
      restaurantId: restId, name_en: 'Main Courses', name_fr: 'Plats Principaux', name_ar: 'أطباق رئيسية', order: 2
    });

    // 2. Items
    const itemRef = collection(db, 'artifacts', appId, 'public', 'data', 'items');
    await addDoc(itemRef, {
      restaurantId: restId, categoryId: c1.id,
      name_en: 'Chorba Frik', name_fr: 'Chorba Frik', name_ar: 'شوربة فريك',
      description_en: 'Traditional Algerian soup with wheat and lamb.',
      description_fr: 'Soupe traditionnelle algérienne au blé et à l\'agneau.',
      description_ar: 'شوربة جزائرية تقليدية بالفريك واللحم.',
      price: 600, image: 'https://images.unsplash.com/photo-1547592166-23acbe3b624b?auto=format&fit=crop&w=300&q=80',
      isAvailable: true
    });
    await addDoc(itemRef, {
      restaurantId: restId, categoryId: c2.id,
      name_en: 'Couscous Royal', name_fr: 'Couscous Royal', name_ar: 'كسكس ملكي',
      description_en: 'Semolina with vegetables, lamb, and chicken.',
      description_fr: 'Semoule aux légumes, agneau et poulet.',
      description_ar: 'سميد بالخضار واللحم والدجاج.',
      price: 1800, image: 'https://images.unsplash.com/photo-1585937421612-70a008356f36?auto=format&fit=crop&w=300&q=80',
      isAvailable: true
    });
    
    // Refresh local
    await fetchMenuData(restId);
  };

  const deleteItem = async (itemId: string) => {
    if (!confirm('Are you sure?')) return;
    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'items', itemId));
    setMenuItems(prev => prev.filter(i => i.id !== itemId));
  };

  const toggleItemAvailability = async (itemId: string, current: boolean) => {
    const ref = doc(db, 'artifacts', appId, 'public', 'data', 'items', itemId);
    await updateDoc(ref, { isAvailable: !current });
    setMenuItems(prev => prev.map(i => i.id === itemId ? { ...i, isAvailable: !current } : i));
  };

  // --- ADMIN FUNCTIONS ---
  const loadAdmin = async () => {
    setLoading(true);
    const q = query(collection(db, 'artifacts', appId, 'public', 'data', 'restaurants'));
    const snap = await getDocs(q);
    setAllRestaurants(snap.docs.map(d => ({ id: d.id, ...d.data() } as Restaurant)));
    setLoading(false);
    setView('admin');
  };

  // --- VIEWS ---

  if (view === 'public_menu') {
    return (
      <PublicMenuView 
        restId={publicRestId!} 
        lang={lang} 
        setLang={setLang}
        t={t}
        goBack={() => setView('landing')}
      />
    );
  }

  return (
    <div className={`min-h-screen bg-gray-50 text-slate-800 font-sans ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Navbar */}
      <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('landing')}>
              <ChefHat className="text-emerald-600 w-8 h-8" />
              <span className="font-bold text-xl tracking-tight text-emerald-900">SaharaMenu</span>
            </div>
            <div className="flex items-center gap-4">
              {/* Language Switcher */}
              <div className="flex bg-gray-100 rounded-lg p-1">
                {(['en', 'fr', 'ar'] as Language[]).map(l => (
                  <button
                    key={l}
                    onClick={() => setLang(l)}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                      lang === l ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {l.toUpperCase()}
                  </button>
                ))}
              </div>

              {user && view === 'dashboard' && (
                <button onClick={() => { setView('landing'); setUser(null); }} className="text-gray-500 hover:text-red-500">
                  <LogOut size={20} />
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Content Switcher */}
      {view === 'landing' && (
        <LandingPage 
          t={t} 
          onLogin={() => {
            if (myRestaurant) setView('dashboard');
            else {
              // Quick mock login UX for MVP
              createRestaurant(`Restaurant ${Math.floor(Math.random()*1000)}`, "0550000000"); 
            }
          }}
          user={user}
          onAdmin={loadAdmin}
        />
      )}

      {view === 'dashboard' && myRestaurant && (
        <Dashboard 
          restaurant={myRestaurant}
          categories={categories}
          items={menuItems}
          t={t}
          lang={lang}
          onAddItem={async (itemData) => {
             await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'items'), {
               restaurantId: myRestaurant.id,
               ...itemData,
               isAvailable: true
             });
             fetchMenuData(myRestaurant.id);
          }}
          onAddCategory={async (nameObj) => {
            await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'categories'), {
              restaurantId: myRestaurant.id,
              ...nameObj,
              order: categories.length + 1
            });
            fetchMenuData(myRestaurant.id);
          }}
          onDelete={deleteItem}
          onToggle={toggleItemAvailability}
          onPreview={() => {
            setPublicRestId(myRestaurant.id);
            setView('public_menu');
          }}
        />
      )}

      {view === 'admin' && (
        <AdminDashboard 
          restaurants={allRestaurants} 
          onBack={() => setView('landing')}
          t={t}
        />
      )}
    </div>
  );
}

// --- SUB COMPONENTS ---

function LandingPage({ t, onLogin, user, onAdmin }: any) {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <div className="relative bg-emerald-900 text-white py-24 px-6 overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')]"></div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">{t('tagline')}</h1>
          <p className="text-xl md:text-2xl text-emerald-100 mb-10 max-w-2xl mx-auto">
            {t('hero_desc')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={onLogin}
              className="bg-emerald-500 hover:bg-emerald-400 text-white font-bold py-4 px-8 rounded-full shadow-lg transition-transform transform hover:-translate-y-1 flex items-center justify-center gap-2"
            >
              <Utensils size={20} />
              {user ? t('dashboard') : t('create_rest')}
            </button>
            <button 
              onClick={onAdmin}
              className="bg-transparent border-2 border-emerald-400 hover:bg-emerald-800 text-emerald-100 font-bold py-4 px-8 rounded-full transition-colors flex items-center justify-center gap-2"
            >
              <Settings size={20} />
              {t('admin_panel')}
            </button>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="max-w-7xl mx-auto py-20 px-6">
        <div className="grid md:grid-cols-3 gap-12">
          <div className="text-center p-6 bg-white rounded-2xl shadow-sm border hover:shadow-md transition-shadow">
            <div className="bg-emerald-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-600">
              <QrCode size={32} />
            </div>
            <h3 className="text-xl font-bold mb-2">QR Code Instantané</h3>
            <p className="text-gray-600">Générez un code QR unique pour chaque table. Vos clients scannent et commandent.</p>
          </div>
          <div className="text-center p-6 bg-white rounded-2xl shadow-sm border hover:shadow-md transition-shadow">
            <div className="bg-emerald-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-600">
              <Globe size={32} />
            </div>
            <h3 className="text-xl font-bold mb-2">Multi-Langue (AR/FR/EN)</h3>
            <p className="text-gray-600">Passez facilement de l'Arabe au Français ou à l'Anglais pour vos touristes.</p>
          </div>
          <div className="text-center p-6 bg-white rounded-2xl shadow-sm border hover:shadow-md transition-shadow">
            <div className="bg-emerald-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-600">
              <BarChart3 size={32} />
            </div>
            <h3 className="text-xl font-bold mb-2">Statistiques</h3>
            <p className="text-gray-600">Suivez les vues de votre menu et découvrez vos plats les plus populaires.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Dashboard({ restaurant, categories, items, t, lang, onAddItem, onAddCategory, onDelete, onToggle, onPreview }: any) {
  const [activeTab, setActiveTab] = useState('menu');
  const [showItemModal, setShowItemModal] = useState(false);
  const [showCatModal, setShowCatModal] = useState(false);

  // Stats
  const activeItems = items.filter((i: any) => i.isAvailable).length;

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{restaurant.name}</h1>
          <p className="text-gray-500">{restaurant.location} • {restaurant.phone}</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={onPreview}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-sm"
          >
            <Eye size={18} /> {t('preview')}
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-white border text-gray-700 rounded-lg hover:bg-gray-50">
            <Settings size={18} /> {t('settings')}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-6 border-b mb-8 overflow-x-auto">
        {['menu', 'qr', 'analytics'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-4 px-2 text-sm font-medium capitalize whitespace-nowrap ${
              activeTab === tab 
              ? 'border-b-2 border-emerald-500 text-emerald-600' 
              : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab === 'analytics' ? t('views') : tab === 'qr' ? t('qr') : t('menu')}
          </button>
        ))}
      </div>

      {/* MENU TAB */}
      {activeTab === 'menu' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold">{t('items')} ({items.length})</h2>
            <div className="flex gap-2">
               <button 
                onClick={() => setShowCatModal(true)}
                className="flex items-center gap-2 px-4 py-2 text-emerald-700 bg-emerald-50 rounded-lg hover:bg-emerald-100"
              >
                <Plus size={18} /> {t('addCategory')}
              </button>
              <button 
                onClick={() => setShowItemModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 shadow-sm"
              >
                <Plus size={18} /> {t('addItem')}
              </button>
            </div>
          </div>

          {categories.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-xl border-dashed border-2 border-gray-200">
              <p className="text-gray-500 mb-4">Start by adding a category (e.g., Starters, Drinks)</p>
            </div>
          ) : (
            <div className="space-y-8">
              {categories.map((cat: any) => (
                <div key={cat.id} className="bg-white rounded-xl shadow-sm border overflow-hidden">
                  <div className="bg-gray-50 px-6 py-3 border-b flex justify-between items-center">
                    <h3 className="font-bold text-lg text-gray-800">{cat[`name_${lang}`] || cat.name_en}</h3>
                    <span className="text-xs text-gray-400 bg-white px-2 py-1 rounded border">
                      Category
                    </span>
                  </div>
                  <div className="divide-y">
                    {items.filter((i: any) => i.categoryId === cat.id).map((item: any) => (
                      <div key={item.id} className="p-4 flex gap-4 items-start hover:bg-gray-50 transition-colors">
                        <img 
                          src={item.image} 
                          alt={item.name_en} 
                          className="w-20 h-20 object-cover rounded-lg bg-gray-200"
                          onError={(e) => (e.currentTarget.src = 'https://placehold.co/100?text=Menu')}
                        />
                        <div className="flex-1">
                          <div className="flex justify-between items-start">
                            <h4 className="font-semibold text-gray-900">{item[`name_${lang}`]}</h4>
                            <span className="font-bold text-emerald-600">{item.price} DZD</span>
                          </div>
                          <p className="text-sm text-gray-500 mt-1 line-clamp-2">{item[`description_${lang}`]}</p>
                          <div className="flex gap-3 mt-3">
                            <button 
                              onClick={() => onToggle(item.id, item.isAvailable)}
                              className={`text-xs px-2 py-1 rounded-full ${
                                item.isAvailable ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                              }`}
                            >
                              {item.isAvailable ? t('active') : t('inactive')}
                            </button>
                            <button onClick={() => onDelete(item.id)} className="text-gray-400 hover:text-red-500">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                    {items.filter((i: any) => i.categoryId === cat.id).length === 0 && (
                      <div className="p-4 text-center text-gray-400 italic text-sm">
                        No items in this category yet.
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* QR TAB */}
      {activeTab === 'qr' && (
        <div className="bg-white p-8 rounded-xl shadow-sm border text-center max-w-md mx-auto">
          <h2 className="text-xl font-bold mb-6">Scan to View Menu</h2>
          <div className="bg-white p-4 inline-block rounded-lg shadow-inner border mb-6">
             <img 
               src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=https://sahara-menu.app/r/${restaurant.slug}&color=10b981`} 
               alt="Restaurant QR"
               className="w-48 h-48" 
             />
          </div>
          <p className="text-gray-500 text-sm mb-6">
            Download this QR code and place it on your tables. Customers can scan it to view your menu instantly without installing any app.
          </p>
          <button className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 w-full">
            Download PDF
          </button>
        </div>
      )}

      {/* ANALYTICS TAB */}
      {activeTab === 'analytics' && (
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <div className="bg-white p-6 rounded-xl border shadow-sm">
             <div className="flex items-center gap-4">
               <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
                 <Eye size={24} />
               </div>
               <div>
                 <p className="text-gray-500 text-sm">Total Views</p>
                 <h3 className="text-2xl font-bold">{restaurant.views || 0}</h3>
               </div>
             </div>
           </div>
           <div className="bg-white p-6 rounded-xl border shadow-sm">
             <div className="flex items-center gap-4">
               <div className="p-3 bg-emerald-100 text-emerald-600 rounded-full">
                 <Utensils size={24} />
               </div>
               <div>
                 <p className="text-gray-500 text-sm">Active Items</p>
                 <h3 className="text-2xl font-bold">{activeItems}</h3>
               </div>
             </div>
           </div>
           <div className="bg-white p-6 rounded-xl border shadow-sm">
             <div className="flex items-center gap-4">
               <div className="p-3 bg-purple-100 text-purple-600 rounded-full">
                 <DollarSign size={24} />
               </div>
               <div>
                 <p className="text-gray-500 text-sm">Plan</p>
                 <h3 className="text-2xl font-bold uppercase">{restaurant.subscriptionPlan}</h3>
               </div>
             </div>
           </div>
         </div>
      )}

      {/* MODALS */}
      {showCatModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
             <h3 className="text-lg font-bold mb-4">New Category</h3>
             <form onSubmit={(e: any) => {
               e.preventDefault();
               const fd = new FormData(e.target);
               onAddCategory({
                 name_en: fd.get('name_en'),
                 name_fr: fd.get('name_fr'),
                 name_ar: fd.get('name_ar'),
               });
               setShowCatModal(false);
             }}>
               <input name="name_en" placeholder="Name (English)" required className="w-full border p-2 rounded mb-2" />
               <input name="name_fr" placeholder="Nom (Français)" required className="w-full border p-2 rounded mb-2" />
               <input name="name_ar" placeholder="الاسم (العربية)" required className="w-full border p-2 rounded mb-4 text-right" />
               <div className="flex justify-end gap-2">
                 <button type="button" onClick={() => setShowCatModal(false)} className="px-4 py-2 text-gray-600">Cancel</button>
                 <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded">Add</button>
               </div>
             </form>
          </div>
        </div>
      )}

      {showItemModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg h-[90vh] overflow-y-auto">
             <h3 className="text-lg font-bold mb-4">New Menu Item</h3>
             <form onSubmit={(e: any) => {
               e.preventDefault();
               const fd = new FormData(e.target);
               onAddItem({
                 categoryId: fd.get('categoryId'),
                 name_en: fd.get('name_en'), name_fr: fd.get('name_fr'), name_ar: fd.get('name_ar'),
                 description_en: fd.get('desc_en'), description_fr: fd.get('desc_fr'), description_ar: fd.get('desc_ar'),
                 price: Number(fd.get('price')),
                 image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80', // Mock upload
               });
               setShowItemModal(false);
             }}>
               <label className="block text-sm font-medium mb-1">Category</label>
               <select name="categoryId" className="w-full border p-2 rounded mb-4" required>
                 {categories.map((c: any) => <option key={c.id} value={c.id}>{c.name_en}</option>)}
               </select>

               <div className="grid grid-cols-1 gap-4 mb-4">
                  <input name="name_en" placeholder="Name (English)" required className="border p-2 rounded" />
                  <input name="name_fr" placeholder="Nom (Français)" required className="border p-2 rounded" />
                  <input name="name_ar" placeholder="الاسم (العربية)" required className="border p-2 rounded text-right" />
               </div>

               <div className="grid grid-cols-1 gap-4 mb-4">
                  <textarea name="desc_en" placeholder="Description (English)" className="border p-2 rounded h-20" />
                  <textarea name="desc_fr" placeholder="Description (Français)" className="border p-2 rounded h-20" />
                  <textarea name="desc_ar" placeholder="الوصف (العربية)" className="border p-2 rounded h-20 text-right" />
               </div>

               <input type="number" name="price" placeholder="Price (DZD)" required className="w-full border p-2 rounded mb-4" />
               
               <div className="flex justify-end gap-2 mt-6">
                 <button type="button" onClick={() => setShowItemModal(false)} className="px-4 py-2 text-gray-600">Cancel</button>
                 <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded">Save Item</button>
               </div>
             </form>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminDashboard({ restaurants, onBack, t }: any) {
  return (
    <div className="max-w-7xl mx-auto py-10 px-6">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full"><ChevronRight className="rotate-180"/></button>
        <h1 className="text-2xl font-bold">Admin Panel</h1>
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="p-4 font-semibold text-gray-600">Restaurant</th>
              <th className="p-4 font-semibold text-gray-600">Plan</th>
              <th className="p-4 font-semibold text-gray-600">Views</th>
              <th className="p-4 font-semibold text-gray-600">Status</th>
              <th className="p-4 font-semibold text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {restaurants.map((r: any) => (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className="p-4">
                  <div className="font-medium text-gray-900">{r.name}</div>
                  <div className="text-sm text-gray-500">{r.location}</div>
                </td>
                <td className="p-4 uppercase text-xs font-bold tracking-wider">
                  <span className={`px-2 py-1 rounded ${r.subscriptionPlan === 'pro' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'}`}>
                    {r.subscriptionPlan}
                  </span>
                </td>
                <td className="p-4 text-gray-600">{r.views}</td>
                <td className="p-4">
                  <span className={`w-2 h-2 rounded-full inline-block mr-2 ${r.isActive ? 'bg-green-500' : 'bg-red-500'}`}></span>
                  {r.isActive ? 'Active' : 'Disabled'}
                </td>
                <td className="p-4">
                  <button className="text-blue-600 hover:underline text-sm">Manage</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// --- PUBLIC CUSTOMER VIEW (MOBILE FIRST) ---
function PublicMenuView({ restId, lang, setLang, t, goBack }: any) {
  const [restaurant, setRest] = useState<Restaurant | null>(null);
  const [categories, setCats] = useState<Category[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      // Fetch Restaurant Info
      const rRef = doc(db, 'artifacts', appId, 'public', 'data', 'restaurants', restId);
      // Here we would strictly use getDoc in prod, but for this simul:
      const q = query(collection(db, 'artifacts', appId, 'public', 'data', 'restaurants'), where('__name__', '==', restId));
      const rSnap = await getDocs(q);
      
      if (!rSnap.empty) {
        const rData = { id: rSnap.docs[0].id, ...rSnap.docs[0].data() } as Restaurant;
        setRest(rData);

        // Fetch Menu
        const cQ = query(collection(db, 'artifacts', appId, 'public', 'data', 'categories'), where('restaurantId', '==', restId));
        const iQ = query(collection(db, 'artifacts', appId, 'public', 'data', 'items'), where('restaurantId', '==', restId));
        
        const [cS, iS] = await Promise.all([getDocs(cQ), getDocs(iQ)]);
        
        setCats(cS.docs.map(d => ({id: d.id, ...d.data()} as Category)).sort((a,b) => a.order - b.order));
        setItems(iS.docs.map(d => ({id: d.id, ...d.data()} as MenuItem)));

        // Increment view count (fire and forget)
        updateDoc(rSnap.docs[0].ref, { views: increment(1) });
      }
      setLoading(false);
    };
    load();
  }, [restId]);

  if (loading) return <div className="flex h-screen items-center justify-center text-emerald-600"><Smartphone className="animate-pulse" /></div>;
  if (!restaurant) return <div className="p-10 text-center">Restaurant not found</div>;

  const filteredItems = selectedCat === 'all' 
    ? items.filter(i => i.isAvailable) 
    : items.filter(i => i.categoryId === selectedCat && i.isAvailable);

  return (
    <div className={`min-h-screen bg-white pb-20 font-sans ${lang === 'ar' ? 'rtl' : 'ltr'}`} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Mobile Header */}
      <div className="bg-white shadow-sm sticky top-0 z-40 px-4 py-3 flex justify-between items-center">
        <h1 className="font-bold text-lg text-gray-800 truncate max-w-[200px]">{restaurant.name}</h1>
        <div className="flex gap-2">
          {/* Lang Toggle Mini */}
          <button onClick={() => setLang(lang === 'en' ? 'fr' : lang === 'fr' ? 'ar' : 'en')} className="bg-gray-100 text-xs font-bold px-2 py-1 rounded uppercase">
            {lang}
          </button>
           <button onClick={goBack} className="bg-gray-100 p-1 rounded">
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Hero / Banner */}
      <div className="bg-gray-900 h-40 relative flex items-end p-4">
        <div className="absolute inset-0 opacity-40 bg-[url('https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80')] bg-cover bg-center"></div>
        <div className="relative z-10 text-white w-full">
           <p className="text-emerald-300 text-xs uppercase tracking-wider font-semibold mb-1">Welcome to</p>
           <h2 className="text-2xl font-bold">{restaurant.name}</h2>
        </div>
      </div>

      {/* Categories Scroll */}
      <div className="sticky top-[52px] z-30 bg-white border-b py-3 px-4 overflow-x-auto flex gap-3 no-scrollbar">
        <button 
          onClick={() => setSelectedCat('all')}
          className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
            selectedCat === 'all' ? 'bg-emerald-600 text-white shadow-md' : 'bg-gray-100 text-gray-600'
          }`}
        >
          {t('items')}
        </button>
        {categories.map(c => (
          <button
            key={c.id}
            onClick={() => setSelectedCat(c.id)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              selectedCat === c.id ? 'bg-emerald-600 text-white shadow-md' : 'bg-gray-100 text-gray-600'
            }`}
          >
            {c[`name_${lang}`] || c.name_en}
          </button>
        ))}
      </div>

      {/* Menu List */}
      <div className="px-4 py-6 space-y-6">
        {categories.filter(c => selectedCat === 'all' || c.id === selectedCat).map(cat => {
           const catItems = items.filter(i => i.categoryId === cat.id && i.isAvailable);
           if (catItems.length === 0) return null;
           
           return (
             <div key={cat.id}>
               <h3 className="font-bold text-xl text-gray-800 mb-4 px-1">{cat[`name_${lang}`]}</h3>
               <div className="grid grid-cols-1 gap-4">
                 {catItems.map(item => (
                   <div key={item.id} className="flex gap-4 bg-white border rounded-xl p-3 shadow-sm active:scale-[0.99] transition-transform">
                     <div className="w-24 h-24 flex-shrink-0">
                       <img 
                          src={item.image} 
                          className="w-full h-full object-cover rounded-lg bg-gray-100" 
                          alt={item.name_en}
                          onError={(e) => (e.currentTarget.src = 'https://placehold.co/100?text=Food')} 
                        />
                     </div>
                     <div className="flex-1 flex flex-col justify-between">
                       <div>
                         <div className="flex justify-between items-start">
                            <h4 className="font-semibold text-gray-900 leading-tight">{item[`name_${lang}`]}</h4>
                         </div>
                         <p className="text-xs text-gray-500 mt-1 line-clamp-2">{item[`description_${lang}`]}</p>
                       </div>
                       <div className="mt-2 text-emerald-700 font-bold">
                         {item.price} <span className="text-xs font-normal text-gray-500">DZD</span>
                       </div>
                     </div>
                   </div>
                 ))}
               </div>
             </div>
           );
        })}
      </div>
      
      {/* Branding Footer */}
      <div className="text-center py-8 text-gray-400 text-xs">
        Powered by <span className="font-bold text-gray-500">SaharaMenu</span>
      </div>
    </div>
  );
}