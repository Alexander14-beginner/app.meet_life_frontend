import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Circle, Users, Gamepad2, Waves, Footprints, Heart, Target, Zap,
  MapPin, Calendar, Clock, Bookmark, Share2, Phone, MessageCircle,
  ChevronDown, ChevronRight, ArrowLeft, Check, Loader2,
  Home, User, Settings, LogOut, Send, Trophy, Sparkles, Lock, Eye, EyeOff, Flame,
  Plus, Edit3, Trash2, Car, Bell, Shield, HelpCircle, ListChecks, Search, X
} from 'lucide-react';

/* ============================================================================
   Примечание об архитектуре: в оригинальном ТЗ данные предлагалось хранить
   в LocalStorage. В песочнице, где рендерится этот артефакт, браузерное
   хранилище (localStorage/sessionStorage) недоступно, поэтому роль "сервера"
   играет обычный JS-объект в памяти (DB), а ApiService имитирует сетевые
   запросы к нему через setTimeout + Promise.
============================================================================ */

// Недостающий хук для прокрутки перетаскиванием
function useDragScroll() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let isDown = false;
    let startX;
    let scrollLeft;
    const onMouseDown = (e) => {
      isDown = true;
      startX = e.pageX - el.offsetLeft;
      scrollLeft = el.scrollLeft;
    };
    const onMouseLeave = () => { isDown = false; };
    const onMouseUp = () => { isDown = false; };
    const onMouseMove = (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - el.offsetLeft;
      const walk = (x - startX) * 2;
      el.scrollLeft = scrollLeft - walk;
    };
    el.addEventListener('mousedown', onMouseDown);
    el.addEventListener('mouseleave', onMouseLeave);
    el.addEventListener('mouseup', onMouseUp);
    el.addEventListener('mousemove', onMouseMove);
    return () => {
      el.removeEventListener('mousedown', onMouseDown);
      el.removeEventListener('mouseleave', onMouseLeave);
      el.removeEventListener('mouseup', onMouseUp);
      el.removeEventListener('mousemove', onMouseMove);
    };
  }, []);
  return ref;
}

/* ============================== ДАННЫЕ (MOCK) ============================== */

const CATEGORIES = [
  { id: 'volleyball', name: 'Волейбол', icon: Circle, photoUrl: 'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?q=80&w=600&auto=format&fit=crop', chip: 'bg-indigo-50 text-indigo-600', solid: 'bg-indigo-600', gradient: 'bg-gradient-to-br from-indigo-500 to-indigo-800' },
  { id: 'football', name: 'Футбол', icon: Users, photoUrl: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?q=80&w=600&auto=format&fit=crop', chip: 'bg-emerald-50 text-emerald-600', solid: 'bg-emerald-600', gradient: 'bg-gradient-to-br from-emerald-500 to-emerald-800' },
  { id: 'basketball', name: 'Баскетбол', icon: Target, photoUrl: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?q=80&w=600&auto=format&fit=crop', chip: 'bg-orange-50 text-orange-600', solid: 'bg-orange-500', gradient: 'bg-gradient-to-br from-orange-400 to-orange-700' },
  { id: 'tennis', name: 'Теннис', icon: Zap, photoUrl: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?q=80&w=600&auto=format&fit=crop', chip: 'bg-teal-50 text-teal-600', solid: 'bg-teal-500', gradient: 'bg-gradient-to-br from-teal-400 to-teal-700' },
  { id: 'sup', name: 'SUP-борд', icon: Waves, photoUrl: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?q=85&w=1200&auto=format&fit=crop', chip: 'bg-sky-50 text-sky-600', solid: 'bg-sky-500', gradient: 'bg-gradient-to-br from-sky-400 to-sky-700' },
  { id: 'badminton', name: 'Бадминтон', icon: Circle, photoUrl: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?q=80&w=600&auto=format&fit=crop', chip: 'bg-violet-50 text-violet-600', solid: 'bg-violet-500', gradient: 'bg-gradient-to-br from-violet-400 to-violet-700' },
  { id: 'running', name: 'Бег', icon: Footprints, photoUrl: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?q=80&w=600&auto=format&fit=crop', chip: 'bg-amber-50 text-amber-600', solid: 'bg-amber-500', gradient: 'bg-gradient-to-br from-amber-400 to-amber-700' },
  { id: 'yoga', name: 'Йога', icon: Heart, photoUrl: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=600&auto=format&fit=crop', chip: 'bg-lime-50 text-lime-600', solid: 'bg-lime-500', gradient: 'bg-gradient-to-br from-lime-400 to-lime-700' },
  { id: 'boardgames', name: 'Настолки', icon: Gamepad2, photoUrl: 'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?q=80&w=600&auto=format&fit=crop', chip: 'bg-fuchsia-50 text-fuchsia-600', solid: 'bg-fuchsia-500', gradient: 'bg-gradient-to-br from-fuchsia-400 to-fuchsia-700' },
];
const getCategory = (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[0];

const CITIES = ['Москва', 'Санкт-Петербург', 'Казань', 'Екатеринбург', 'Новосибирск'];

const ORGANIZERS = [
  { id: 'o1', name: 'Дмитрий Соколов', initial: 'Д', avatarBg: 'bg-indigo-500', phone: '+7 925 123-45-67' },
  { id: 'o2', name: 'Анна Волкова', initial: 'А', avatarBg: 'bg-rose-500', phone: '+7 916 234-56-78' },
  { id: 'o3', name: 'Максим Орлов', initial: 'М', avatarBg: 'bg-emerald-500', phone: '+7 903 345-67-89' },
  { id: 'o4', name: 'Екатерина Смирнова', initial: 'Е', avatarBg: 'bg-purple-500', phone: '+7 985 456-78-90' },
  { id: 'o5', name: 'Игорь Петров', initial: 'И', avatarBg: 'bg-amber-500', phone: '+7 999 567-89-01' },
];
const getOrganizer = (id) => ORGANIZERS.find((o) => o.id === id) || ORGANIZERS[0];

const AVATAR_OPTIONS = [
  { id: 1, bg: 'bg-indigo-500', icon: Zap },
  { id: 2, bg: 'bg-emerald-500', icon: Flame },
  { id: 3, bg: 'bg-amber-500', icon: Trophy },
  { id: 4, bg: 'bg-rose-500', icon: Heart },
  { id: 5, bg: 'bg-sky-500', icon: Waves },
  { id: 6, bg: 'bg-purple-500', icon: Sparkles },
  { id: 7, bg: 'bg-orange-500', icon: Target },
  { id: 8, bg: 'bg-teal-500', icon: Circle },
];
const getAvatar = (id) => AVATAR_OPTIONS.find((a) => a.id === id) || AVATAR_OPTIONS[0];

const pad2 = (n) => String(n).padStart(2, '0');
const toISODate = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const addDays = (base, n) => { const d = new Date(base); d.setDate(d.getDate() + n); return d; };
const TODAY = new Date();
const MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const WEEKDAY_SHORT = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];

function formatDateLabel(iso) {
  const d = new Date(iso + 'T00:00:00');
  const t0 = new Date(TODAY); t0.setHours(0, 0, 0, 0);
  const diff = Math.round((d - t0) / 86400000);
  if (diff === 0) return 'Сегодня';
  if (diff === 1) return 'Завтра';
  if (diff === -1) return 'Вчера';
  return `${d.getDate()} ${MONTHS_GEN[d.getMonth()]}`;
}
function nowTimeLabel() {
  return new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

const RAW_EVENTS = [
  { id: 'e1', categoryId: 'volleyball', city: 'Москва', offset: 0, time: '19:00', title: 'Пляжный волейбол в Лужниках', location: 'Лужники, пляжная площадка', price: 400, joinedCount: 14, maxCount: 16, organizerId: 'o1', featured: true, description: 'Разминка, две партии по 25 очков. Уровень — любой, главное хорошее настроение. Нужна спортивная форма и вода.' },
  { id: 'e2', categoryId: 'football', city: 'Москва', offset: 0, time: '20:30', title: 'Мини-футбол 5x5 в Сокольниках', location: 'Сокольники, поле №2', price: 300, joinedCount: 8, maxCount: 10, organizerId: 'o3', featured: false, description: 'Дружеский матч на крытом поле с искусственным покрытием. Форму разделим на месте по жилеткам.' },
  { id: 'e3', categoryId: 'boardgames', city: 'Москва', offset: 1, time: '18:00', title: 'Вечер настольных игр: Каркассон и Колонизаторы', location: 'Антикафе «Ходы конём»', price: 350, joinedCount: 6, maxCount: 12, organizerId: 'o4', featured: false, description: 'Соберём несколько столов, объясним правила новичкам. В стоимость входит чай и печеньки.' },
  { id: 'e4', categoryId: 'sup', city: 'Москва', offset: 2, time: '09:00', title: 'SUP-прогулка по Москве-реке', location: 'Парк Горького, причал', price: 800, joinedCount: 5, maxCount: 8, organizerId: 'o2', featured: true, photoUrl: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?q=85&w=1200&auto=format&fit=crop', description: 'Неспешный заплыв вдоль набережной, инструктор рядом. Доски и вёсла включены в стоимость.' },
  { id: 'e17', categoryId: 'badminton', city: 'Москва', offset: 1, time: '19:30', title: 'Бадминтон после работы', location: 'СК «Олимпийский», зал №4', price: 350, joinedCount: 6, maxCount: 10, organizerId: 'o4', featured: false, description: 'Играем парами на крытых кортах. Подойдёт любой уровень: ракетки и воланы можно взять на месте.' },
  { id: 'e5', categoryId: 'running', city: 'Москва', offset: 1, time: '07:30', title: 'Утренняя пробежка в Сокольниках', location: 'Сокольники, главный вход', price: 0, joinedCount: 22, maxCount: 30, organizerId: 'o5', featured: false, description: 'Лёгкий темп, 8 км по парковым дорожкам. Подойдёт даже тем, кто недавно начал бегать.' },
  { id: 'e6', categoryId: 'yoga', city: 'Москва', offset: 3, time: '08:00', title: 'Йога на крыше с видом на город', location: 'Лофт-пространство Artplay, крыша', price: 500, joinedCount: 9, maxCount: 15, organizerId: 'o4', featured: false, description: 'Мягкая практика для любого уровня подготовки. Коврики есть на месте, но свой брать удобнее.' },
  { id: 'e7', categoryId: 'basketball', city: 'Москва', offset: 0, time: '21:00', title: 'Стритбол 3x3 на Крылатском', location: 'Крылатское, спортплощадка', price: 0, joinedCount: 12, maxCount: 12, organizerId: 'o3', featured: false, description: 'Уличный формат, играем до 15 очков. Берите тёмную и светлую футболки для разделения команд.' },
  { id: 'e8', categoryId: 'tennis', city: 'Москва', offset: 4, time: '17:00', title: 'Большой теннис: парный матч', location: 'Теннисный клуб «Чайка»', price: 700, joinedCount: 2, maxCount: 4, organizerId: 'o1', featured: false, description: 'Ищем пару для парной игры на грунтовом корте. Ракетку можно взять в прокате клуба.' },
  { id: 'e9', categoryId: 'volleyball', city: 'Санкт-Петербург', offset: 2, time: '19:30', title: 'Волейбол в парке Победы', location: 'Парк Победы, спортзона', price: 300, joinedCount: 10, maxCount: 16, organizerId: 'o2', featured: false, description: 'Играем в своё удовольствие на свежем воздухе. Сетка и мячи будут на месте.' },
  { id: 'e10', categoryId: 'football', city: 'Санкт-Петербург', offset: 3, time: '20:00', title: 'Товарищеский матч на Крестовском', location: 'Крестовский остров, поле №3', price: 400, joinedCount: 16, maxCount: 20, organizerId: 'o5', featured: true, description: 'Большой сбор, два тайма по 35 минут. Судью и форму организатор берёт на себя.' },
  { id: 'e11', categoryId: 'boardgames', city: 'Казань', offset: 1, time: '19:00', title: 'Турнир по шахматам среди любителей', location: 'Библиотека им. Лобачевского', price: 0, joinedCount: 18, maxCount: 24, organizerId: 'o1', featured: false, description: 'Швейцарская система, 5 туров с контролем времени 15 минут. Приз — книга по дебютам.' },
  { id: 'e12', categoryId: 'sup', city: 'Екатеринбург', offset: 5, time: '10:00', title: 'SUP для новичков на Городском пруду', location: 'Городской пруд, набережная', price: 600, joinedCount: 3, maxCount: 10, organizerId: 'o3', featured: false, description: 'Короткий инструктаж перед стартом, дальше — спокойный заплыв вдоль набережной.' },
  { id: 'e13', categoryId: 'running', city: 'Новосибирск', offset: 2, time: '08:00', title: 'Беговой клуб: темповая тренировка', location: 'Набережная Оби', price: 0, joinedCount: 15, maxCount: 25, organizerId: 'o4', featured: false, description: 'Интервалы 1 км в среднем темпе с восстановлением. Тренер подскажет технику на месте.' },
  { id: 'e14', categoryId: 'yoga', city: 'Москва', offset: 6, time: '09:30', title: 'Виньяса-флоу в парке Сокольники', location: 'Сокольники, поляна у пруда', price: 450, joinedCount: 7, maxCount: 15, organizerId: 'o2', featured: false, description: 'Динамичная практика под открытым небом, подходит тем, у кого уже есть базовый опыт.' },
  { id: 'e15', categoryId: 'basketball', city: 'Москва', offset: 2, time: '18:30', title: 'Баскетбол для начинающих', location: 'Спортзал школы №1259', price: 250, joinedCount: 4, maxCount: 10, organizerId: 'o5', featured: false, description: 'Разбор базовых бросков и передач, затем — учебная игра. Кроссовки только для зала.' },
  { id: 'e16', categoryId: 'tennis', city: 'Санкт-Петербург', offset: 1, time: '16:00', title: 'Теннис для начинающих: групповая тренировка', location: 'Корты ЦПКиО', price: 550, joinedCount: 5, maxCount: 8, organizerId: 'o1', featured: false, description: 'Групповое занятие с тренером: постановка удара и игра на счёт в конце.' },
];

const PEOPLE_POOL = [
  { id: 'p1', name: 'Ольга Кузнецова', initial: 'О', avatarBg: 'bg-rose-400', city: 'Москва', bio: 'Играю в волейбол с университета, люблю пляжный формат.' },
  { id: 'p2', name: 'Никита Ершов', initial: 'Н', avatarBg: 'bg-sky-500', city: 'Москва', bio: 'Бегаю по утрам, ищу компанию на длинные дистанции.' },
  { id: 'p3', name: 'Марина Лебедева', initial: 'М', avatarBg: 'bg-violet-500', city: 'Москва', bio: 'Йога, SUP и всё, что на свежем воздухе.' },
  { id: 'p4', name: 'Артём Гусев', initial: 'А', avatarBg: 'bg-emerald-500', city: 'Санкт-Петербург', bio: 'Футбол по вторникам и четвергам. Вратарь.' },
  { id: 'p5', name: 'Юлия Фомина', initial: 'Ю', avatarBg: 'bg-amber-500', city: 'Москва', bio: 'Настолки, шахматы и хороший кофе.' },
  { id: 'p6', name: 'Кирилл Зайцев', initial: 'К', avatarBg: 'bg-teal-500', city: 'Казань', bio: 'Баскетбол 3x3, играю с школы.' },
  { id: 'p7', name: 'Дарья Белова', initial: 'Д', avatarBg: 'bg-fuchsia-500', city: 'Москва', bio: 'Теннис и бадминтон, уровень средний.' },
  { id: 'p8', name: 'Роман Титов', initial: 'Р', avatarBg: 'bg-orange-500', city: 'Новосибирск', bio: 'Люблю активные выходные и новые знакомства.' },
  { id: 'p9', name: 'Алиса Панова', initial: 'А', avatarBg: 'bg-lime-500', city: 'Екатеринбург', bio: 'SUP-борд, велосипед, походы.' },
  { id: 'p10', name: 'Глеб Морозов', initial: 'Г', avatarBg: 'bg-indigo-500', city: 'Москва', bio: 'Волейбол и пляжные турниры по выходным.' },
];
const getPerson = (id) => PEOPLE_POOL.find((p) => p.id === id) || null;

// Детерминированно раздаём участников каждому событию, чтобы стек аватаров был живым
function seedParticipants(eventId, count) {
  const start = eventId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % PEOPLE_POOL.length;
  const take = Math.min(count, 6);
  const out = [];
  for (let i = 0; i < take; i++) out.push(PEOPLE_POOL[(start + i) % PEOPLE_POOL.length]);
  return out;
}

const MOCK_EVENTS = RAW_EVENTS.map((e) => ({
  ...e,
  date: toISODate(addDays(TODAY, e.offset)),
  organizer: getOrganizer(e.organizerId),
  seedParticipants: seedParticipants(e.id, e.joinedCount),
  userJoined: false,
  bookmarked: false,
}));

const SEED_CHATS = {
  e1: [
    { id: 'c1', author: 'Дмитрий Соколов', initial: 'Д', avatarBg: 'bg-indigo-500', time: '18:02', text: 'Всем привет! Не забудьте форму для пляжной площадки 🙂', mine: false },
    { id: 'c2', author: 'Оля', initial: 'О', avatarBg: 'bg-rose-400', time: '18:10', text: 'А мяч свой брать или будет на месте?', mine: false },
    { id: 'c3', author: 'Дмитрий Соколов', initial: 'Д', avatarBg: 'bg-indigo-500', time: '18:12', text: 'Мячи будут, всё уже куплено', mine: false },
  ],
  e10: [
    { id: 'c4', author: 'Игорь Петров', initial: 'И', avatarBg: 'bg-amber-500', time: '12:00', text: 'Встречаемся у главного входа за 15 минут до начала', mine: false },
  ],
};

/* ============================== FAKE API SERVICE ============================== */

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function freshDB() {
  return {
    currentUser: {
      id: 'u1',
      name: 'Алексей Иванов',
      phone: '',
      city: 'Москва',
      avatarId: 1,
      hasCar: true,
      schedule: 'Вечера и выходные',
    },
    events: MOCK_EVENTS.map((e) => ({ ...e, ownerId: null, participants: e.seedParticipants })),
    chats: JSON.parse(JSON.stringify(SEED_CHATS)),
  };
}

const DB_KEY = 'sygraem_v1_db';
const SESSION_KEY = 'sygraem_v1_session';

function saveDB() {
  try { localStorage.setItem(DB_KEY, JSON.stringify(DB)); } catch (e) { /* quota */ }
}
function loadDB() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      const mockIds = new Set(MOCK_EVENTS.map((e) => e.id));
      const freshSeeded = MOCK_EVENTS.map((e) => ({
        ...e,
        date: toISODate(addDays(TODAY, e.offset)),
        ownerId: null,
        participants: e.seedParticipants,
      }));
      const mergedSeeded = freshSeeded.map((fresh) => {
        const sv = (saved.events || []).find((s) => s.id === fresh.id);
        if (!sv) return fresh;
        // Засеянные участники — часть демо-данных, поэтому всегда оставляем их
        // и дополняем теми, кого пользователь добавил в этой сессии.
        const seeded = fresh.participants || [];
        const extra = (sv.participants || []).filter((p) => !seeded.some((s) => s.id === p.id));
        return { ...fresh, userJoined: sv.userJoined, joinedCount: sv.joinedCount, bookmarked: sv.bookmarked, participants: [...seeded, ...extra] };
      });
      const userCreated = (saved.events || []).filter((e) => !mockIds.has(e.id));
      return {
        currentUser: saved.currentUser || freshDB().currentUser,
        events: [...userCreated, ...mergedSeeded],
        chats: saved.chats || {},
      };
    }
  } catch (e) { /* corrupted, reset */ }
  return freshDB();
}
let DB = loadDB();

const ApiService = {
  async login(phone, password) {
    await delay(1000);
    const digits = (phone || '').replace(/\D/g, '');
    if (digits.length < 10) throw new Error('Введите корректный номер телефона');
    if (!password || password.length < 4) throw new Error('Пароль должен быть не короче 4 символов');
    DB.currentUser.phone = phone;
    saveDB();
    return { token: 'demo_jwt_' + Date.now(), user: { ...DB.currentUser } };
  },
  async getCategories() { await delay(250); return CATEGORIES; },
  async getCities() { await delay(200); return CITIES; },
  async getEvents() { await delay(550); return DB.events.map((e) => ({ ...e })); },
  async toggleJoin(id) {
    await delay(700);
    const event = DB.events.find((e) => e.id === id);
    if (!event) throw new Error('Событие не найдено');
    if (event.ownerId === DB.currentUser.id) throw new Error('Организатор уже участвует в своей встрече');
    if (event.userJoined) {
      event.userJoined = false;
      event.joinedCount = Math.max(0, event.joinedCount - 1);
      event.participants = (event.participants || []).filter((p) => p.id !== DB.currentUser.id);
    } else {
      if (event.joinedCount >= event.maxCount) throw new Error('Свободных мест не осталось');
      event.userJoined = true;
      event.joinedCount += 1;
      event.participants = [...(event.participants || []), { id: DB.currentUser.id, name: DB.currentUser.name, initial: DB.currentUser.name.charAt(0), avatarBg: getAvatar(DB.currentUser.avatarId).bg }];
    }
    saveDB();
    return { ...event };
  },
  async toggleBookmark(id) {
    await delay(200);
    const event = DB.events.find((e) => e.id === id);
    if (!event) throw new Error('Событие не найдено');
    event.bookmarked = !event.bookmarked;
    saveDB();
    return { ...event };
  },
  async getChatMessages(eventId) {
    await delay(450);
    if (!DB.chats[eventId]) DB.chats[eventId] = [];
    return DB.chats[eventId].map((m) => ({ ...m }));
  },
  async sendMessage(eventId, text, author) {
    await delay(600);
    if (!DB.chats[eventId]) DB.chats[eventId] = [];
    const message = { id: 'm' + Date.now(), author: author.name, initial: author.initial, avatarBg: author.avatarBg, time: nowTimeLabel(), text, mine: true };
    DB.chats[eventId].push(message);
    saveDB();
    return { ...message };
  },
  async updateAvatar(avatarId) {
    await delay(300);
    DB.currentUser.avatarId = avatarId;
    saveDB();
    return { ...DB.currentUser };
  },
  async updateProfile(patch) {
    await delay(350);
    DB.currentUser = { ...DB.currentUser, ...patch };
    saveDB();
    return { ...DB.currentUser };
  },
  async createEvent(data) {
    await delay(550);
    const event = {
      id: 'e' + Date.now(), ...data, ownerId: DB.currentUser.id,
      organizerId: 'self', organizer: { id: 'self', name: DB.currentUser.name, initial: DB.currentUser.name.charAt(0), avatarBg: getAvatar(DB.currentUser.avatarId).bg, phone: DB.currentUser.phone || 'Не указан' },
      joinedCount: 1, userJoined: true, bookmarked: false, featured: false,
      participants: [{ id: DB.currentUser.id, name: DB.currentUser.name, initial: DB.currentUser.name.charAt(0), avatarBg: getAvatar(DB.currentUser.avatarId).bg }],
    };
    DB.events.unshift(event);
    saveDB();
    return { ...event };
  },
  async updateEvent(id, patch) {
    await delay(450);
    const event = DB.events.find((e) => e.id === id);
    if (!event || event.ownerId !== DB.currentUser.id) throw new Error('Нет прав на редактирование');
    Object.assign(event, patch);
    saveDB();
    return { ...event };
  },
  async cancelEvent(id) {
    await delay(350);
    const index = DB.events.findIndex((e) => e.id === id && e.ownerId === DB.currentUser.id);
    if (index < 0) throw new Error('Нет прав на отмену');
    DB.events.splice(index, 1);
    delete DB.chats[id];
    saveDB();
  },
  async getStats() {
    await delay(200);
    const joined = DB.events.filter((e) => e.userJoined).length;
    const bookmarksCount = DB.events.filter((e) => e.bookmarked).length;
    const messages = Object.values(DB.chats).flat().filter((m) => m.mine).length;
    return { joined, bookmarksCount, messages };
  },
  async toggleWaitlist(id) {
    await delay(400);
    const event = DB.events.find((e) => e.id === id);
    if (!event) throw new Error('Событие не найдено');
    if (!event.waitlist) event.waitlist = [];
    const idx = event.waitlist.findIndex((p) => p.id === DB.currentUser.id);
    if (idx >= 0) {
      event.waitlist.splice(idx, 1);
    } else {
      event.waitlist.push({ id: DB.currentUser.id, name: DB.currentUser.name });
    }
    saveDB();
    return { ...event };
  },
  async register(name, phone, password) {
    await delay(900);
    const digits = (phone || '').replace(/\D/g, '');
    if (!name || name.trim().length < 2) throw new Error('Введите имя (минимум 2 символа)');
    if (digits.length < 10) throw new Error('Введите корректный номер телефона');
    if (!password || password.length < 4) throw new Error('Пароль должен быть не короче 4 символов');
    DB.currentUser = { ...DB.currentUser, name: name.trim(), phone };
    saveDB();
    return { token: 'demo_jwt_' + Date.now(), user: { ...DB.currentUser } };
  },
};

/* ============================== ВСПОМОГАТЕЛЬНЫЕ КОМПОНЕНТЫ ============================== */

function AvatarCircle({ bg, Icon, size = 'w-11 h-11', iconSize = 20, online = false }) {
  return (
    <div className="relative shrink-0">
      <div className={`${bg} ${size} rounded-full flex items-center justify-center text-white`}>
        <Icon size={iconSize} strokeWidth={2.2} />
      </div>
      {online && <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full bg-emerald-500 ring-2 ring-white" />}
    </div>
  );
}

function InitialAvatar({ bg, initial, size = 'w-9 h-9', textSize = 'text-sm', online = false, ring = false }) {
  return (
    <div className={`relative shrink-0 ${ring ? 'rounded-full ring-2 ring-white' : ''}`}>
      <div className={`${bg} ${size} rounded-full flex items-center justify-center text-white font-semibold ${textSize}`}>
        {initial}
      </div>
      {online && <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white" />}
    </div>
  );
}

function AvatarStack({ participants, total, max = 5, size = 'w-8 h-8', textSize = 'text-xs', onPersonClick }) {
  const shown = participants.slice(0, max);
  const extra = Math.max(0, (total ?? participants.length) - shown.length);
  return (
    <div className="flex items-center">
      {shown.map((p, i) => (
        <button
          key={p.id}
          onClick={onPersonClick ? () => onPersonClick(p) : undefined}
          disabled={!onPersonClick}
          title={p.name}
          aria-label={p.name}
          className={`${i > 0 ? '-ml-2.5' : ''} rounded-full transition-transform ${onPersonClick ? 'hover:z-10 hover:-translate-y-0.5 active:scale-90' : 'cursor-default'}`}
        >
          <InitialAvatar bg={p.avatarBg} initial={p.initial} size={size} textSize={textSize} ring />
        </button>
      ))}
      {extra > 0 && (
        <div className={`-ml-2.5 shrink-0 rounded-full ring-2 ring-white bg-slate-100 flex items-center justify-center text-slate-500 font-bold ${size} ${textSize}`}>
          +{extra}
        </div>
      )}
    </div>
  );
}

function SegmentedControl({ options, value, onChange }) {
  return (
    <div className="flex bg-slate-100 p-1 rounded-xl">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`flex-1 py-1.5 text-sm font-semibold rounded-lg transition-all ${value === opt.value ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'}`}
        >
          {opt.label}{opt.count != null ? ` · ${opt.count}` : ''}
        </button>
      ))}
    </div>
  );
}

function PrimaryButton({ children, onClick, disabled, loading, className = '', type = 'button' }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center justify-center gap-2 rounded-2xl bg-sky-600 py-3.5 font-semibold text-white transition-transform active:scale-[0.98] disabled:opacity-60 ${className}`}
    >
      {loading ? <Loader2 size={18} className="animate-spin" /> : children}
    </button>
  );
}

function Loader({ label }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-slate-400">
      <Loader2 size={28} className="animate-spin text-sky-500" />
      {label && <p className="text-sm">{label}</p>}
    </div>
  );
}

function SkeletonEventCard() {
  return (
    <div className="flex min-h-40 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_10px_30px_rgba(15,35,58,0.07)]">
      <div className="w-[38%] shrink-0 sy-shimmer" />
      <div className="flex-1 p-3.5 flex flex-col gap-2.5">
        <div className="h-4 rounded-lg sy-shimmer w-4/5 mt-1" />
        <div className="h-3 rounded-lg sy-shimmer w-3/5" />
        <div className="h-3 rounded-lg sy-shimmer w-2/5" />
        <div className="flex items-center justify-between mt-auto pt-2">
          <div className="h-5 w-16 rounded-full sy-shimmer" />
          <div className="h-3 w-24 rounded sy-shimmer" />
        </div>
      </div>
    </div>
  );
}

function Toast({ text }) {
  return (
    <div className="absolute top-3 left-3 right-3 z-50 sy-toast-in">
      <div className="flex items-center gap-2.5 rounded-2xl bg-[#10263c] px-4 py-3 text-white shadow-[0_16px_32px_rgba(15,23,42,0.28)] ring-1 ring-white/10">
        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-sky-500/20">
          <Bell size={13} className="text-sky-300" />
        </span>
        <p className="min-w-0 flex-1 truncate text-sm font-medium">{text}</p>
      </div>
    </div>
  );
}

function ConfirmModal({ title, message, confirmLabel = 'Подтвердить', cancelLabel = 'Отмена', onConfirm, onCancel, danger = false }) {
  return (
    <div className="absolute inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-sm px-4 pb-6">
      <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl sy-slide-up">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 mx-auto ${danger ? 'bg-rose-50' : 'bg-sky-50'}`}>
          <Trash2 size={22} className={danger ? 'text-rose-500' : 'text-sky-500'} />
        </div>
        <h2 className="font-bold text-xl text-slate-800 text-center mb-2">{title}</h2>
        <p className="text-slate-500 text-sm text-center mb-6 leading-relaxed">{message}</p>
        <div className="flex flex-col gap-2.5">
          <button onClick={onConfirm} className={`w-full font-semibold py-3.5 rounded-2xl transition-transform active:scale-[0.98] ${danger ? 'bg-rose-600 text-white' : 'bg-sky-600 text-white'}`}>
            {confirmLabel}
          </button>
          <button onClick={onCancel} className="w-full text-slate-500 font-semibold py-2.5 text-sm">
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function PriceBadge({ price }) {
  if (price === 0) {
    return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-600">Бесплатно</span>;
  }
  return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-600">{price} ₽</span>;
}

function SpotsBar({ joinedCount, maxCount }) {
  const pct = Math.min(100, Math.round((joinedCount / maxCount) * 100));
  const full = joinedCount >= maxCount;
  const barColor = full ? 'bg-slate-400' : pct >= 80 ? 'bg-amber-500' : 'bg-emerald-500';
  return (
    <div className="flex items-center gap-2 w-28 shrink-0">
      <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
        <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
      </div>
      <span className={`text-xs font-medium shrink-0 ${full ? 'text-slate-400' : 'text-slate-500'}`}>
        {full ? 'мест нет' : `${joinedCount}/${maxCount}`}
      </span>
    </div>
  );
}

function EventCard({ event, onOpen, onToggleBookmark }) {
  const cat = getCategory(event.categoryId);
  const dateObj = new Date(event.date);
  const dayStr = dateObj.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' });
  const weekdayStr = dateObj.toLocaleDateString('ru-RU', { weekday: 'short' }).toUpperCase();
  const spotsLeft = Math.max(0, event.maxCount - event.joinedCount);

  return (
    <article onClick={() => onOpen(event.id)} className="group flex w-full cursor-pointer items-stretch gap-3.5 active:scale-[0.99]">
      <div className="flex w-12 shrink-0 flex-col items-center pt-2">
        <span className="text-[11px] font-bold text-slate-400">{dayStr}</span>
        <span className="mt-1 text-[17px] font-extrabold leading-none text-[#10263c]">{weekdayStr}</span>
        <span className="mt-2 rounded-md bg-slate-100 px-1.5 py-1 text-[10px] font-bold text-slate-600">{event.time}</span>
      </div>
      <div className="relative flex min-h-[150px] flex-1 overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-[0_8px_24px_rgba(15,35,58,0.07)] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-[0_14px_30px_rgba(15,35,58,0.12)]">
        <img src={event.photoUrl || cat.photoUrl} alt="" className="h-full w-[33%] min-w-[104px] object-cover" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = cat.photoUrl; }} />
        <div className="absolute inset-y-0 left-0 w-[33%] min-w-[104px] bg-gradient-to-t from-slate-950/55 via-transparent to-transparent" />
        {event.userJoined && <span className="absolute bottom-2.5 left-2.5 rounded-full bg-emerald-500 px-2 py-1 text-[9px] font-bold text-white">Вы участвуете</span>}
        <div className="flex min-w-0 flex-1 flex-col p-3.5">
          <div className="mb-2 flex items-start justify-between gap-2">
            <span className={`rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide ${cat.chip}`}>{cat.name}</span>
            <button onClick={(e) => { e.stopPropagation(); onToggleBookmark(event.id); }} className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-slate-400 transition-all hover:bg-slate-100 active:scale-90" aria-label="Добавить в закладки"><Bookmark size={16} className={event.bookmarked ? 'fill-sky-500 text-sky-500' : ''} /></button>
          </div>
          <h3 className="line-clamp-2 pr-1 text-[14px] font-bold leading-snug text-[#10263c]">{event.title}</h3>
          <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-slate-500"><MapPin size={12} className="shrink-0 text-sky-600" /><span className="truncate">{event.location}</span></div>
          <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-2.5">
            <span className={`text-[10px] font-bold ${spotsLeft === 0 ? 'text-rose-500' : spotsLeft <= 3 ? 'text-amber-600' : 'text-emerald-600'}`}>{spotsLeft === 0 ? 'Мест нет' : `Осталось ${spotsLeft}`}</span>
            <span className="text-[14px] font-bold text-[#10263c]">{event.price === 0 ? 'Бесплатно' : `${event.price} ₽`}</span>
          </div>
        </div>
      </div>
    </article>
  );
}

function EventFormScreen({ initialEvent, selectedCity, onBack, onSubmit, isSaving }) {
  const [form, setForm] = useState(initialEvent || { categoryId: 'football', title: '', city: selectedCity, date: toISODate(addDays(TODAY, 1)), time: '19:00', location: '', price: 0, maxCount: 10, description: '' });
  const [error, setError] = useState('');
  const change = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const submit = (e) => {
    e.preventDefault();
    const minDate = toISODate(TODAY);
    if (!form.title.trim() || !form.location.trim() || !form.date || !form.time || Number(form.maxCount) < 2 || Number(form.price) < 0) { setError('Заполните название, дату, время, место и корректное число мест.'); return; }
    if (form.date < minDate) { setError('Дата события не может быть в прошлом.'); return; }
    onSubmit({ ...form, title: form.title.trim(), location: form.location.trim(), description: form.description.trim(), price: Number(form.price), maxCount: Number(form.maxCount) });
  };
  const Field = ({ label, children }) => <label className="block text-xs font-semibold text-slate-500 mb-3">{label}{children}</label>;
  const input = 'mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-sky-500';
  const minDate = toISODate(TODAY);
  return (
    <div className="h-full overflow-y-auto pb-6">
      <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100 bg-white sticky top-0 z-10">
        <button onClick={onBack}><ArrowLeft size={19} /></button>
        <p className="font-bold text-slate-800">{initialEvent ? 'Редактировать встречу' : 'Создать встречу'}</p>
      </div>
      <form onSubmit={submit} className="p-5 space-y-1">
        <Field label="Активность"><select value={form.categoryId} onChange={(e) => change('categoryId', e.target.value)} className={input}>{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
        <Field label="Название"><input value={form.title} onChange={(e) => change('title', e.target.value)} placeholder="Например, футбол 5x5" className={input} maxLength={80} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Дата"><input type="date" value={form.date} min={minDate} onChange={(e) => change('date', e.target.value)} className={input} /></Field>
          <Field label="Время"><input type="time" value={form.time} onChange={(e) => change('time', e.target.value)} className={input} /></Field>
        </div>
        <Field label="Город"><select value={form.city} onChange={(e) => change('city', e.target.value)} className={input}>{CITIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <Field label="Площадка / место"><input value={form.location} onChange={(e) => change('location', e.target.value)} placeholder="Адрес или ориентир" className={input} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Участников"><input type="number" min="2" max="100" value={form.maxCount} onChange={(e) => change('maxCount', e.target.value)} className={input} /></Field>
          <Field label="Стоимость, ₽"><input type="number" min="0" value={form.price} onChange={(e) => change('price', e.target.value)} className={input} /></Field>
        </div>
        <Field label="Описание"><textarea value={form.description} onChange={(e) => change('description', e.target.value)} placeholder="Уровень, правила, что взять с собой" className={`${input} min-h-24 resize-none`} maxLength={400} /></Field>
        {error && <p className="text-xs text-rose-500">{error}</p>}
        <PrimaryButton type="submit" disabled={isSaving} loading={isSaving} className="mt-4">
          {initialEvent ? 'Сохранить изменения' : 'Опубликовать встречу'}
        </PrimaryButton>
      </form>
    </div>
  );
}

function NavTab({ tab, isActive, onClick }) {
  const Icon = tab.icon;
  return (
    <button onClick={onClick} className="flex flex-1 flex-col items-center gap-1 py-1.5 active:scale-95 transition-transform">
      <span className="relative">
        <Icon size={21} strokeWidth={isActive ? 2.3 : 1.9} className={isActive ? 'text-sky-600' : 'text-slate-400'} />
        {tab.badge > 0 && (
          <span className="absolute -top-1.5 -right-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
            {tab.badge > 99 ? '99+' : tab.badge}
          </span>
        )}
      </span>
      <span className={`text-[10.5px] ${isActive ? 'font-semibold text-sky-600' : 'font-medium text-slate-400'}`}>{tab.label}</span>
    </button>
  );
}

function BottomNav({ active, onNavigate, onCreate, activitiesCount, bookmarksCount }) {
  const leftTabs = [
    { key: 'home', label: 'Главная', icon: Home },
    { key: 'feed', label: 'Лента', icon: Search },
  ];
  const rightTabs = [
    { key: 'activities', label: 'Активности', icon: Clock, badge: activitiesCount },
    { key: 'profile', label: 'Профиль', icon: User, badge: bookmarksCount },
  ];
  return (
    <div className="absolute bottom-4 left-4 right-4 z-40">
      <div className="flex items-center justify-between rounded-[28px] border border-slate-200/70 bg-white/95 px-2 pt-2 pb-2 shadow-[0_16px_32px_rgba(15,23,42,0.10)] backdrop-blur-md">
        {leftTabs.map((t) => <NavTab key={t.key} tab={t} isActive={active === t.key} onClick={() => onNavigate(t.key)} />)}
        <button
          onClick={onCreate}
          aria-label="Создать встречу"
          className="relative -mt-9 grid h-14 w-14 shrink-0 place-items-center rounded-full bg-sky-600 text-white shadow-[0_10px_22px_rgba(2,132,199,0.38)] ring-4 ring-white transition-transform active:scale-95"
        >
          <Plus size={24} strokeWidth={2.4} />
        </button>
        {rightTabs.map((t) => <NavTab key={t.key} tab={t} isActive={active === t.key} onClick={() => onNavigate(t.key)} />)}
      </div>
    </div>
  );
}

/* ============================== ЭКРАН: ВХОД ============================== */

function LoginScreen({ onLogin, onGoRegister, isLoading, error }) {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const submit = () => { if (!isLoading) onLogin(phone, password); };

  return (
    <div className="relative h-full overflow-hidden bg-[#10263c] px-7 flex flex-col justify-center">
      <div className="absolute -top-24 -left-16 h-72 w-72 rounded-full bg-sky-400/20 blur-3xl" />
      <div className="absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-teal-400/20 blur-3xl" />

      <div className="relative z-10">
        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-500 shadow-lg shadow-sky-950/30">
          <Zap size={26} className="text-white" fill="white" />
        </div>
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-sky-300">Городские встречи</p><h1 className="mb-2 text-3xl font-black tracking-tight text-white">Сыграем</h1>
        <p className="mb-9 text-sm leading-relaxed text-slate-300">Свои люди, любимый город и планы на вечер — в одном месте.</p>

        <div className="space-y-3.5">
          <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl px-4 py-3.5 transition-all focus-within:border-sky-500 focus-within:bg-white/[0.07] focus-within:ring-4 focus-within:ring-sky-500/10">
            <Phone size={18} className="text-slate-500 shrink-0" />
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              type="tel"
              placeholder="+7 999 123-45-67"
              className="bg-transparent outline-none text-white placeholder-slate-500 text-sm w-full"
            />
          </div>
          <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl px-4 py-3.5 transition-all focus-within:border-sky-500 focus-within:bg-white/[0.07] focus-within:ring-4 focus-within:ring-sky-500/10">
            <Lock size={18} className="text-slate-500 shrink-0" />
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') submit(); }}
              type={showPassword ? 'text' : 'password'}
              placeholder="Пароль"
              className="bg-transparent outline-none text-white placeholder-slate-500 text-sm w-full"
            />
            <button onClick={() => setShowPassword((s) => !s)} className="text-slate-500 shrink-0 transition-colors hover:text-slate-300 active:scale-90">
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {error && <p className="text-rose-400 text-xs mt-3">{error}</p>}

        <button
          onClick={submit}
          disabled={isLoading}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 py-3.5 font-semibold text-white shadow-lg shadow-sky-950/30 transition-transform active:scale-[0.98] disabled:opacity-70"
        >
          {isLoading ? <Loader2 size={18} className="animate-spin" /> : 'Войти'}
        </button>

        <p className="text-center mt-5">
          <span className="text-slate-500 text-sm">Нет аккаунта? </span>
          <button onClick={onGoRegister} className="text-sky-400 text-sm font-semibold transition-colors hover:text-sky-300 active:scale-95">Зарегистрироваться</button>
        </p>
      </div>
    </div>
  );
}

function RegisterScreen({ onRegister, onGoLogin, isLoading, error }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const submit = () => { if (!isLoading) onRegister(name, phone, password); };
  return (
    <div className="relative h-full overflow-hidden bg-[#10263c] px-7 flex flex-col justify-center">
      <div className="absolute -top-24 -left-16 h-72 w-72 rounded-full bg-sky-400/20 blur-3xl" />
      <div className="absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-teal-400/20 blur-3xl" />
      <div className="relative z-10">
        <button onClick={onGoLogin} className="flex items-center gap-1.5 text-sky-300 text-sm mb-6 transition-colors hover:text-sky-200 active:scale-95">
          <ArrowLeft size={16} /> Назад
        </button>
        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-500 shadow-lg shadow-sky-950/30">
          <Sparkles size={26} className="text-white" />
        </div>
        <h1 className="mb-2 text-3xl font-black tracking-tight text-white">Регистрация</h1>
        <p className="mb-8 text-sm text-slate-300">Создайте аккаунт и находите компанию для любимых занятий.</p>
        <div className="space-y-3">
          <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl px-4 py-3.5 transition-all focus-within:border-sky-500 focus-within:bg-white/[0.07] focus-within:ring-4 focus-within:ring-sky-500/10">
            <User size={18} className="text-slate-500 shrink-0" />
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ваше имя" className="bg-transparent outline-none text-white placeholder-slate-500 text-sm w-full" />
          </div>
          <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl px-4 py-3.5 transition-all focus-within:border-sky-500 focus-within:bg-white/[0.07] focus-within:ring-4 focus-within:ring-sky-500/10">
            <Phone size={18} className="text-slate-500 shrink-0" />
            <input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" placeholder="+7 999 123-45-67" className="bg-transparent outline-none text-white placeholder-slate-500 text-sm w-full" />
          </div>
          <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl px-4 py-3.5 transition-all focus-within:border-sky-500 focus-within:bg-white/[0.07] focus-within:ring-4 focus-within:ring-sky-500/10">
            <Lock size={18} className="text-slate-500 shrink-0" />
            <input value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') submit(); }} type={showPassword ? 'text' : 'password'} placeholder="Придумайте пароль" className="bg-transparent outline-none text-white placeholder-slate-500 text-sm w-full" />
            <button onClick={() => setShowPassword((s) => !s)} className="text-slate-500 shrink-0 transition-colors hover:text-slate-300 active:scale-90">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
          </div>
        </div>
        {error && <p className="text-rose-400 text-xs mt-3">{error}</p>}
        <button onClick={submit} disabled={isLoading} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 py-3.5 font-semibold text-white shadow-lg shadow-sky-950/30 transition-transform active:scale-[0.98] disabled:opacity-70">
          {isLoading ? <Loader2 size={18} className="animate-spin" /> : 'Создать аккаунт'}
        </button>
      </div>
    </div>
  );
}

/* ============================== ЭКРАН: ГЛАВНАЯ ============================== */

function HomeScreen({ user, selectedCity, onChangeCity, events, onOpenEvent, onToggleBookmark, onOpenCategory, unreadCount, onOpenNotifications, onOpenFeed }) {
  const [cityOpen, setCityOpen] = useState(false);
  const cityRef = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (cityRef.current && !cityRef.current.contains(e.target)) setCityOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const cityEvents = useMemo(() => events.filter((e) => e.city === selectedCity), [events, selectedCity]);
  const upcoming = useMemo(
    () => [...cityEvents].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 4),
    [cityEvents]
  );

  return (
    <div className="h-full overflow-y-auto bg-[#f5f7fa] pb-28">
      <div className="sticky top-0 z-20 flex items-center justify-between bg-[#f5f7fa]/95 px-5 py-4 backdrop-blur-md">
        <div className="relative" ref={cityRef}>
          <button onClick={() => setCityOpen((o) => !o)} className="flex items-center gap-1.5 text-[16px] font-bold text-[#122033]">
            {selectedCity} <ChevronDown size={18} className={`text-slate-400 transition-transform ${cityOpen ? 'rotate-180' : ''}`} />
          </button>
          {cityOpen && (
            <div className="absolute top-full left-0 mt-2 bg-white rounded-2xl shadow-[0_10px_40px_rgba(15,35,58,0.1)] border border-slate-100 py-2 w-56 z-50">
              {CITIES.map((c) => (
                <button
                  key={c}
                  onClick={() => { onChangeCity(c); setCityOpen(false); }}
                  className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${c === selectedCity ? 'text-sky-600 font-bold bg-sky-50/50' : 'text-slate-600 hover:bg-slate-50'}`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2.5">
          <button onClick={onOpenNotifications} className="relative grid h-10 w-10 place-items-center rounded-full bg-white text-slate-600 shadow-[0_6px_18px_rgba(15,35,58,0.08)]" aria-label="Уведомления">
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
          <AvatarCircle bg={getAvatar(user.avatarId).bg} Icon={getAvatar(user.avatarId).icon} size="w-10 h-10" iconSize={18} online />
        </div>
      </div>

      <div className="px-5 pt-2">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-sky-700">Ваш город, ваш ритм</p>
        <div className="mt-1 flex items-end justify-between gap-3">
          <div><h1 className="text-2xl font-black leading-tight text-[#10263c]">Привет, {user.name.split(' ')[0]}</h1><p className="mt-1 text-sm text-slate-500">Ваши планы на движение — уже рядом.</p></div>
        </div>
      </div>

      <div className="px-5 mt-7 mb-9">
        <div className="mb-4 flex items-center justify-between"><p className="text-xl font-extrabold text-[#10263c]">Категории</p><span className="text-xs font-medium text-slate-400">{cityEvents.length} встреч</span></div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-5">
          {CATEGORIES.map((cat) => {
            const count = cityEvents.filter(e => e.categoryId === cat.id).length;
            return (
              <button key={cat.id} onClick={() => onOpenCategory(cat.id)} className="min-w-0 text-left transition-transform active:scale-[0.98]" aria-label={`Открыть события: ${cat.name}`}>
                <div className="aspect-[1.28] overflow-hidden rounded-2xl bg-slate-100 shadow-[0_8px_22px_rgba(15,35,58,0.10)]">
                  <img src={cat.photoUrl} alt={cat.name} className="h-full w-full object-cover" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?q=85&w=1200&auto=format&fit=crop'; }} />
                </div>
                <p className="mt-2 text-[14px] font-bold leading-tight text-[#10263c]">{cat.name}</p>
                <p className="mt-0.5 text-xs font-bold text-slate-400">{count} {count === 1 ? 'событие' : count > 1 && count < 5 ? 'события' : 'событий'}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-5">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-lg font-extrabold text-[#10263c]">Ближайшие события</p>
          <button onClick={onOpenFeed} className="text-[11px] font-bold uppercase tracking-wider text-sky-700">Вся лента</button>
        </div>
        {upcoming.length === 0 ? (
          <p className="text-slate-400 text-sm py-6 text-center bg-slate-50 rounded-2xl border border-slate-100 border-dashed">В городе «{selectedCity}» пока нет событий. Попробуйте другой город.</p>
        ) : (
          <div className="space-y-3.5">
            {upcoming.map((ev) => (
              <EventCard key={ev.id} event={ev} onOpen={onOpenEvent} onToggleBookmark={onToggleBookmark} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================== ЭКРАН: СОБЫТИЯ КАТЕГОРИИ ============================== */

/* ============================== ЭКРАН: ЛЕНТА ============================== */

function FeedScreen({ events, isLoading, selectedCity, onChangeCity, query, onQueryChange, selectedDate, onSelectDate, selectedCategory, onSelectCategory, onOpenEvent, onToggleBookmark, onReset }) {
  const [cityOpen, setCityOpen] = useState(false);
  const cityRef = useRef(null);
  const scrollRef1 = useDragScroll();
  const scrollRef2 = useDragScroll();
  
  useEffect(() => {
    const handler = (e) => { if (cityRef.current && !cityRef.current.contains(e.target)) setCityOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const dateOptions = useMemo(() => {
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = addDays(TODAY, i);
      days.push({ iso: toISODate(d), dayNum: d.getDate(), weekday: WEEKDAY_SHORT[d.getDay()], label: i === 0 ? 'Сегодня' : i === 1 ? 'Завтра' : null });
    }
    return days;
  }, []);

  const filtered = useMemo(() => {
    return events
      .filter((e) => e.city === selectedCity)
      .filter((e) => !selectedCategory || e.categoryId === selectedCategory)
      .filter((e) => !selectedDate || e.date === selectedDate)
      .filter((e) => !query || e.title.toLowerCase().includes(query.toLowerCase()))
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  }, [events, selectedCity, selectedCategory, selectedDate, query]);

  return (
    <div className="h-full overflow-y-auto pb-28">
      <div className="px-5 pb-3 pt-6">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-700">Афиша города</p>
        <div className="flex items-center justify-between mt-1 mb-1">
          <h1 className="text-3xl font-black tracking-tight text-[#122033]">Лента</h1>
          <div className="relative" ref={cityRef}>
            <button onClick={() => setCityOpen((o) => !o)} className="flex items-center gap-1 text-sm font-semibold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-full">
              <MapPin size={13} className="text-sky-600" /> {selectedCity} <ChevronDown size={13} className={`text-slate-400 transition-transform ${cityOpen ? 'rotate-180' : ''}`} />
            </button>
            {cityOpen && (
              <div className="absolute top-full right-0 mt-2 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 w-48 z-30">
                {CITIES.map((c) => (
                  <button key={c} onClick={() => { onChangeCity(c); setCityOpen(false); }} className={`w-full text-left px-4 py-2 text-sm ${c === selectedCity ? 'text-sky-600 font-semibold bg-sky-50' : 'text-slate-600'}`}>{c}</button>
                ))}
              </div>
            )}
          </div>
        </div>
        <p className="mb-5 text-sm text-slate-400">{selectedCity} · найдите свою компанию</p>

        <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-[0_8px_20px_rgba(15,35,58,0.06)]">
          <Search size={17} className="text-slate-400 shrink-0" />
          <input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Найти событие или площадку"
            className="outline-none text-sm w-full placeholder-slate-400"
          />
          {query && <button onClick={() => onQueryChange('')}><X size={15} className="text-slate-400" /></button>}
        </div>

        <div ref={scrollRef1} className="flex gap-2 overflow-x-auto pb-1 mb-3 hide-scrollbar cursor-grab active:cursor-grabbing">
          <button
            onClick={() => onSelectCategory(null)}
            className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition-all active:scale-95 ${!selectedCategory ? 'bg-[#10263c] text-white' : 'border border-slate-200 bg-white text-slate-500'}`}
          >
            Все
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(selectedCategory === cat.id ? null : cat.id)}
              className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition-all active:scale-95 ${selectedCategory === cat.id ? 'bg-[#10263c] text-white' : 'border border-slate-200 bg-white text-slate-500'}`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div ref={scrollRef2} className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar cursor-grab active:cursor-grabbing">
          {dateOptions.map((d) => {
            const isActive = selectedDate === d.iso;
            return (
              <button
                key={d.iso}
                onClick={() => onSelectDate(isActive ? null : d.iso)}
                className={`flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-xl transition-all active:scale-95 ${isActive ? 'bg-sky-700 text-white shadow-md shadow-sky-900/20' : 'border border-slate-200 bg-white text-slate-600'}`}
              >
                <span className="text-xs font-medium uppercase opacity-80">{d.label || d.weekday}</span>
                <span className="text-base font-bold">{d.dayNum}</span>
              </button>
            );
          })}
        </div>
      </div>

      {selectedCategory && !isLoading && (() => {
        const cat = getCategory(selectedCategory);
        return (
          <div className="px-5 pb-4">
            <div className="relative h-28 overflow-hidden rounded-2xl shadow-[0_10px_25px_rgba(15,35,58,0.10)]">
              <img src={cat.photoUrl} alt={cat.name} className="h-full w-full object-cover" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?q=85&w=1200&auto=format&fit=crop'; }} />
              <div className="absolute inset-0 bg-gradient-to-r from-slate-950/60 to-transparent" />
              <div className="absolute inset-y-0 left-4 flex flex-col justify-center text-white">
                <p className="text-xl font-black leading-none">{cat.name}</p>
                <p className="mt-1 text-xs font-bold uppercase tracking-wider text-white/80">{filtered.length} {filtered.length === 1 ? 'событие' : 'событий'}</p>
              </div>
              <button onClick={() => onSelectCategory(null)} className="absolute top-2.5 right-2.5 grid h-7 w-7 place-items-center rounded-full bg-white/25 backdrop-blur-md text-white transition-transform active:scale-90" aria-label="Сбросить категорию">
                <X size={14} />
              </button>
            </div>
          </div>
        );
      })()}

      <div className="px-5">
        {isLoading ? (
          <div className="space-y-3 pt-2">
            {[1, 2, 3, 4].map((i) => <SkeletonEventCard key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center text-center py-14">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mb-3">
              <Search size={22} className="text-slate-400" />
            </div>
            <p className="text-slate-500 text-sm mb-4">Ничего не нашлось по этим фильтрам</p>
            <button onClick={onReset} className="text-sky-600 text-sm font-semibold">Сбросить фильтры</button>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((ev) => (
              <EventCard key={ev.id} event={ev} onOpen={onOpenEvent} onToggleBookmark={onToggleBookmark} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================== ЭКРАН: ДЕТАЛИ СОБЫТИЯ ============================== */

function EventDetailScreen({ event, isJoining, isOwner, onBack, onToggleJoin, onToggleBookmark, onShare, onCall, onOpenChat, onEdit, onCancel, onToggleWaitlist, onOpenPerson }) {
  const cat = getCategory(event.categoryId);
  const full = event.joinedCount >= event.maxCount;
  const onWaitlist = (event.waitlist || []).some((p) => p.id === DB.currentUser.id);
  const canChat = isOwner || event.userJoined;

  let joinLabel = 'Записаться';
  let joinClasses = 'bg-sky-600 text-white shadow-lg shadow-sky-500/30';
  if (event.userJoined) {
    joinLabel = 'Отменить запись';
    joinClasses = 'bg-white text-rose-600 border-2 border-rose-200';
  } else if (full) {
    joinLabel = onWaitlist ? 'Вы в очереди · выйти' : 'Встать в очередь';
    joinClasses = onWaitlist ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-sky-600 text-white shadow-lg shadow-sky-500/30';
  }

  return (
    <div className="h-full overflow-y-auto pb-32">
      <div className="relative mx-3 mt-3 flex h-64 items-center justify-center overflow-hidden rounded-2xl shadow-[0_18px_42px_rgba(15,35,58,0.18)]">
        <img src={event.photoUrl || cat.photoUrl} alt={cat.name} className="absolute inset-0 h-full w-full object-cover" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = cat.photoUrl; }} />
        <div className="absolute inset-0 bg-slate-950/25" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-900/60 to-transparent" />
        <button onClick={onBack} className="absolute top-5 left-5 w-9 h-9 rounded-full bg-white/25 backdrop-blur-md flex items-center justify-center">
          <ArrowLeft size={18} className="text-white" />
        </button>
        <button onClick={() => onToggleBookmark(event.id)} className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/25 backdrop-blur-md flex items-center justify-center transition-transform active:scale-90">
          <Bookmark size={16} className={event.bookmarked ? 'fill-white text-white' : 'text-white'} />
        </button>
        <span className="absolute bottom-4 left-5 px-3 py-1 rounded-full text-xs font-semibold bg-white/90 text-slate-700">{cat.name}</span>
      </div>

      <div className="px-5 pt-5"><p className="mb-1 text-xs font-bold uppercase tracking-[0.15em] text-sky-700">Встреча</p>
        <h1 className="mb-4 text-2xl font-extrabold leading-snug text-[#122033]">{event.title}</h1>

        <div className="mb-4 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-[0_8px_20px_rgba(15,35,58,0.05)]">
          <button onClick={() => onOpenPerson(event.organizer)} className="flex min-w-0 flex-1 items-center gap-3 text-left transition-transform active:scale-[0.98]">
            <InitialAvatar bg={event.organizer.avatarBg} initial={event.organizer.initial} online />
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-medium text-slate-400">Организатор · <span className="text-emerald-600">в сети</span></span>
              <span className="flex items-center gap-1 text-sm font-semibold text-slate-800">
                <span className="truncate">{event.organizer.name}</span>
                <ChevronRight size={14} className="shrink-0 text-slate-300" />
              </span>
            </span>
          </button>
          <button onClick={() => onCall(event.organizer)} className="w-9 h-9 rounded-full bg-emerald-50 flex items-center justify-center shrink-0 transition-transform active:scale-90">
            <Phone size={16} className="text-emerald-600" />
          </button>
          <button onClick={() => onShare(event)} className="w-9 h-9 rounded-full bg-sky-50 flex items-center justify-center shrink-0 transition-transform active:scale-90">
            <Share2 size={16} className="text-sky-600" />
          </button>
        </div>

        <div className="space-y-2.5 mb-4">
          <div className="flex items-center gap-3 text-sm text-slate-600">
            <Calendar size={16} className="text-slate-400 shrink-0" />
            {formatDateLabel(event.date)} в {event.time}
          </div>
          <div className="flex items-center gap-3 text-sm text-slate-600">
            <MapPin size={16} className="text-slate-400 shrink-0" />
            {event.location}
          </div>
          <div className="flex items-center gap-3 text-sm text-slate-600">
            <Users size={16} className="text-slate-400 shrink-0" />
            {event.joinedCount} из {event.maxCount} участников
            {full && !onWaitlist && (event.waitlist || []).length > 0 && (
              <span className="text-xs text-amber-600 font-medium">· {(event.waitlist || []).length} в очереди</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 mb-5">
          <PriceBadge price={event.price} />
          <SpotsBar joinedCount={event.joinedCount} maxCount={event.maxCount} />
        </div>

        <p className="text-sm text-slate-500 leading-relaxed mb-5">{event.description}</p>

        <div className="bg-white border border-slate-100 rounded-2xl p-4 mb-3">
          <div className="flex items-center justify-between mb-3"><span className="font-semibold text-slate-700 text-sm">Участники</span><span className="text-xs text-slate-400">{event.joinedCount} записались</span></div>
          <AvatarStack participants={event.participants || []} total={event.joinedCount} max={6} size="w-8 h-8" textSize="text-xs" onPersonClick={onOpenPerson} />
          <p className="mt-2.5 text-[11px] text-slate-400">Нажмите на аватар, чтобы открыть профиль</p>
        </div>

        {isOwner && <div className="grid grid-cols-2 gap-2 mb-3"><button onClick={onEdit} className="py-3 rounded-2xl bg-sky-50 text-sky-600 text-sm font-semibold flex justify-center gap-1.5 transition-transform active:scale-[0.98]"><Edit3 size={16} /> Изменить</button><button onClick={onCancel} className="py-3 rounded-2xl bg-rose-50 text-rose-600 text-sm font-semibold flex justify-center gap-1.5 transition-transform active:scale-[0.98]"><Trash2 size={16} /> Отменить</button></div>}

        {canChat ? (
          <button onClick={() => onOpenChat(event.id)} className="w-full flex items-center justify-between bg-white border border-slate-100 rounded-2xl p-4 mb-3">
            <span className="flex items-center gap-2.5 font-semibold text-slate-700 text-sm">
              <MessageCircle size={18} className="text-sky-600" /> Чат участников
            </span>
            <ChevronRight size={17} className="text-slate-400" />
          </button>
        ) : (
          <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-4 mb-3">
            <MessageCircle size={18} className="text-slate-400 shrink-0" />
            <p className="text-sm text-slate-500">Чат доступен только участникам встречи</p>
          </div>
        )}
      </div>

      {!isOwner && <div className="absolute bottom-0 left-0 right-0 z-30 px-5 pb-5 pt-3 bg-gradient-to-t from-[#f7f9fb] via-[#f7f9fb] to-transparent">
        <button
          onClick={() => { if (full && !event.userJoined) onToggleWaitlist(event.id); else onToggleJoin(event.id); }}
          disabled={isJoining}
          className={`w-full rounded-xl py-3.5 font-semibold flex items-center justify-center gap-2 transition-transform active:scale-[0.98] ${joinClasses} disabled:opacity-90`}
        >
          {isJoining ? <Loader2 size={18} className="animate-spin" /> : event.userJoined ? <Check size={18} /> : full ? <Clock size={18} /> : null}
          {isJoining ? 'Секунду…' : joinLabel}
        </button>
      </div>}
    </div>
  );
}

/* ============================== ЭКРАН: ЧАТ УЧАСТНИКОВ ============================== */

function ChatScreen({ event, messages, isLoading, isSending, onBack, onSend }) {
  const [text, setText] = useState('');
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isLoading]);

  const submit = () => {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;
    onSend(event.id, trimmed);
    setText('');
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100 bg-white shrink-0">
        <button onClick={onBack}><ArrowLeft size={19} className="text-slate-600" /></button>
        <div className="min-w-0">
          <p className="font-bold text-slate-800 text-sm truncate">{event.title}</p>
          <p className="text-xs text-slate-400">{event.joinedCount} участников</p>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4">
        {isLoading ? (
          <Loader label="Загружаем сообщения…" />
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center text-center py-14">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mb-3">
              <MessageCircle size={22} className="text-slate-400" />
            </div>
            <p className="text-slate-400 text-sm">Будьте первым, кто напишет в чат!</p>
          </div>
        ) : (
          messages.map((m, i) => {
            const prev = messages[i - 1];
            const next = messages[i + 1];
            const isFirstInGroup = !prev || prev.author !== m.author || prev.mine !== m.mine;
            const isLastInGroup = !next || next.author !== m.author || next.mine !== m.mine;
            const tailCorner = m.mine
              ? (isLastInGroup ? 'rounded-br-md' : 'rounded-br-2xl')
              : (isLastInGroup ? 'rounded-bl-md' : 'rounded-bl-2xl');
            return (
              <div key={m.id} className={`flex items-end gap-2 ${m.mine ? 'justify-end' : 'justify-start'} ${isFirstInGroup ? 'mt-3' : 'mt-0.5'}`}>
                {!m.mine && (isFirstInGroup ? <InitialAvatar bg={m.avatarBg} initial={m.initial} size="w-7 h-7" textSize="text-xs" /> : <div className="w-7 shrink-0" />)}
                <div className={`max-w-xs ${m.mine ? 'items-end' : 'items-start'} flex flex-col`}>
                  {!m.mine && isFirstInGroup && <span className="text-xs text-slate-400 mb-0.5 px-1">{m.author}</span>}
                  <div
                    className={`px-3.5 py-2.5 text-sm leading-relaxed rounded-2xl ${tailCorner} ${m.mine
                      ? 'bg-sky-600 text-white shadow-[0_2px_8px_rgba(2,132,199,0.25)]'
                      : 'bg-white border border-slate-100 text-slate-700 shadow-[0_2px_8px_rgba(15,35,58,0.04)]'
                      }`}
                  >
                    {m.text}
                  </div>
                  {isLastInGroup && <span className="text-xs text-slate-400 mt-0.5 px-1">{m.time}</span>}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="flex items-center gap-2 px-4 py-3 border-t border-slate-100 bg-white shrink-0">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') submit(); }}
          placeholder="Сообщение…"
          className="flex-1 bg-slate-100 rounded-full px-4 py-2.5 text-sm outline-none border border-transparent transition-colors focus:bg-white focus:border-sky-200 focus:ring-4 focus:ring-sky-500/10"
        />
        <button
          onClick={submit}
          disabled={isSending || !text.trim()}
          className="w-10 h-10 rounded-full bg-sky-600 text-white flex items-center justify-center shrink-0 transition-transform active:scale-90 disabled:opacity-40 disabled:active:scale-100"
        >
          {isSending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
        </button>
      </div>
    </div>
  );
}

/* ============================== ЭКРАН: АКТИВНОСТИ ============================== */

function ActivitiesScreen({ events, onOpenEvent, onGoHome }) {
  const todayIso = toISODate(TODAY);
  const [tab, setTab] = useState('upcoming');
  const allJoined = useMemo(
    () => events.filter((e) => e.userJoined).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)),
    [events]
  );
  const upcoming = allJoined.filter((e) => e.date >= todayIso);
  const past = allJoined.filter((e) => e.date < todayIso).reverse();
  const visible = tab === 'upcoming' ? upcoming : past;

  const EventRow = ({ ev, isPast }) => {
    const cat = getCategory(ev.categoryId);
    const Icon = cat.icon;
    return (
      <div className="relative">
        <div className={`absolute -left-6 top-1 w-3.5 h-3.5 rounded-full ${isPast ? 'bg-slate-300' : cat.solid} ring-4 ring-slate-50`} />
        <button onClick={() => onOpenEvent(ev.id)} className={`w-full rounded-2xl border p-4 text-left shadow-[0_8px_20px_rgba(15,35,58,0.05)] ${isPast ? 'bg-slate-50 border-slate-200 opacity-70' : 'bg-white border-slate-200'}`}>
          <p className={`text-xs font-semibold mb-1 ${isPast ? 'text-slate-400' : 'text-sky-600'}`}>{formatDateLabel(ev.date)} · {ev.time}</p>
          <p className="font-bold text-slate-800 text-sm mb-1.5">{ev.title}</p>
          <div className="flex items-center gap-1 text-xs text-slate-400"><MapPin size={12} /> {ev.location}</div>
          <div className="flex items-center gap-1.5 mt-2">
            <Icon size={13} className="text-slate-400" />
            <span className="text-xs text-slate-400">{cat.name}</span>
            {isPast && <span className="ml-auto text-xs text-slate-400 font-medium">Прошло</span>}
          </div>
        </button>
      </div>
    );
  };

  return (
    <div className="h-full overflow-y-auto pb-28">
      <div className="px-5 pb-5 pt-6">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-700">Ваш календарь</p>
        <h1 className="mb-1 mt-1 text-3xl font-black tracking-tight text-[#122033]">Активности</h1>
        <p className="text-sm text-slate-400">События, на которые вы записаны</p>
      </div>

      {allJoined.length === 0 ? (
        <div className="flex flex-col items-center text-center px-8 py-14">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mb-3">
            <Clock size={22} className="text-slate-400" />
          </div>
          <p className="text-slate-500 text-sm mb-4">Вы пока никуда не записались</p>
          <button onClick={onGoHome} className="bg-sky-600 text-white text-sm font-semibold px-5 py-2.5 rounded-2xl transition-transform active:scale-[0.97]">На главную</button>
        </div>
      ) : (
        <div className="px-5">
          <div className="mb-5">
            <SegmentedControl
              value={tab}
              onChange={setTab}
              options={[
                { value: 'upcoming', label: 'Предстоящие', count: upcoming.length },
                { value: 'past', label: 'Прошедшие', count: past.length },
              ]}
            />
          </div>
          {visible.length === 0 ? (
            <p className="text-slate-400 text-sm py-10 text-center">
              {tab === 'upcoming' ? 'Нет предстоящих встреч' : 'Прошедших встреч ещё не было'}
            </p>
          ) : (
            <div key={tab} className="relative pl-6 sy-fade-up">
              <div className="absolute left-2 top-2 bottom-2 w-0.5 bg-slate-100" />
              <div className="space-y-5">{visible.map((ev) => <EventRow key={ev.id} ev={ev} isPast={tab === 'past'} />)}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ============================== ЭКРАН: ПРОФИЛЬ ============================== */

function ProfileScreen({ user, stats, unreadCount = 0, onOpenAvatarPicker, onEditProfile, onLogout, onGoActivities, onGoBookmarks, onOpenNotifications, onShowToast }) {
  const avatar = getAvatar(user.avatarId);
  const statItems = [
    { label: 'Встречи', value: stats.joined, onClick: onGoActivities },
    { label: 'Сохранено', value: stats.bookmarksCount, onClick: onGoBookmarks },
    { label: 'Сообщения', value: stats.messages },
  ];
  const settingsItems = [
    {
      label: 'Уведомления',
      note: unreadCount > 0 ? `${unreadCount} непрочитанных` : 'Все прочитаны',
      icon: Bell,
      badge: unreadCount,
      onClick: onOpenNotifications,
    },
    { label: 'Приватность', note: 'Настроить', icon: Shield },
    { label: 'Помощь', note: 'Ответим быстро', icon: HelpCircle },
  ];
  return (
    <div className="h-full overflow-y-auto bg-[#f5f7fa] pb-28">
      <header className="flex items-center justify-between px-5 pb-3 pt-6">
        <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-700">Личный кабинет</p><h1 className="mt-1 text-3xl font-black tracking-tight text-[#122033]">Профиль</h1></div>
        <button onClick={onEditProfile} className="grid h-10 w-10 place-items-center rounded-xl bg-white text-slate-600 shadow-[0_6px_18px_rgba(15,35,58,0.08)]" aria-label="Редактировать профиль"><Edit3 size={17} /></button>
      </header>

      <section className="mx-5 overflow-hidden rounded-3xl bg-[#10263c] px-5 pb-6 pt-7 text-center shadow-[0_18px_42px_rgba(16,38,60,0.20)]">
        <div className="relative mx-auto mb-3 h-24 w-24">
          <div className="absolute inset-0 rounded-full bg-sky-400/20 blur-xl" />
          <button onClick={onOpenAvatarPicker} className="relative mx-auto block rounded-full ring-4 ring-white/20">
            <AvatarCircle bg={avatar.bg} Icon={avatar.icon} size="h-24 w-24" iconSize={38} />
            <span className="absolute bottom-0 right-0 grid h-7 w-7 place-items-center rounded-full border-2 border-[#10263c] bg-white text-slate-700"><Settings size={13} /></span>
          </button>
        </div>
        <p className="text-xl font-black text-white">{user.name}</p>
        <p className="mt-1 flex items-center justify-center gap-1.5 text-sm text-slate-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          {user.city}{user.phone ? ` · ${user.phone}` : ''}
        </p>
        <button onClick={onEditProfile} className="mt-4 rounded-full bg-white/10 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-white/15">Редактировать профиль</button>
      </section>

      <section className="mx-5 -mt-3 grid grid-cols-3 divide-x divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_12px_30px_rgba(15,35,58,0.12)]">
        {statItems.map((s) => (
          <button key={s.label} onClick={s.onClick} disabled={!s.onClick} className={`py-4 text-center ${s.onClick ? 'active:bg-slate-50' : ''}`}>
            <span className="block text-xl font-black text-[#10263c]">{s.value}</span>
            <span className={`mt-0.5 block text-[11px] font-semibold ${s.onClick ? 'text-sky-700' : 'text-slate-400'}`}>{s.label}</span>
          </button>
        ))}
      </section>

      <div className="px-5 pt-6">
        <div className="mb-5 rounded-2xl border border-sky-100 bg-sky-50 p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-sky-700">Ваш ритм</p>
          <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-sky-950"><Car size={17} className="text-sky-700" />{user.hasCar ? 'Есть машина' : 'Без машины'} <span className="text-sky-300">•</span> {user.schedule}</div>
        </div>
        <p className="mb-2 px-1 text-xs font-bold uppercase tracking-[0.14em] text-slate-400">Настройки</p>
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
          {settingsItems.map((item) => (
            <button
              key={item.label}
              onClick={item.onClick ? item.onClick : () => onShowToast(`${item.label} — скоро появится`)}
              className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors active:bg-slate-50"
            >
              <span className={`grid h-9 w-9 place-items-center rounded-xl ${item.badge > 0 ? 'bg-sky-50 text-sky-600' : 'bg-slate-100 text-slate-600'}`}><item.icon size={17} /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-slate-700">{item.label}</span>
                <span className={`block text-xs ${item.badge > 0 ? 'font-semibold text-sky-600' : 'text-slate-400'}`}>{item.note}</span>
              </span>
              {item.badge > 0 && (
                <span className="grid h-5 min-w-[20px] shrink-0 place-items-center rounded-full bg-rose-500 px-1.5 text-[11px] font-bold text-white">
                  {item.badge > 99 ? '99+' : item.badge}
                </span>
              )}
              <ChevronRight size={17} className="text-slate-300" />
            </button>
          ))}
        </div>
        <button onClick={onLogout} className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-100 bg-white py-3.5 text-sm font-bold text-rose-500"><LogOut size={16} /> Выйти из аккаунта</button>
      </div>
    </div>
  );
}

/* ============================== ЭКРАН: ВЫБОР АВАТАРА ============================== */

function ProfileEditScreen({ user, onBack, onSave, isSaving }) {
  const [form, setForm] = useState({ name: user.name, phone: user.phone || '', city: user.city, schedule: user.schedule, hasCar: user.hasCar });
  const inp = 'mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-500';
  return (
    <div className="h-full overflow-y-auto">
      <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100 bg-white sticky top-0 z-10">
        <button onClick={onBack}><ArrowLeft size={19} /></button>
        <p className="font-bold text-slate-800">Редактировать профиль</p>
      </div>
      <div className="p-5 space-y-4">
        <label className="block text-xs font-semibold text-slate-500">Имя
          <input className={inp} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ваше имя" />
        </label>
        <label className="block text-xs font-semibold text-slate-500">Телефон
          <input type="tel" className={inp} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+7 999 123-45-67" />
        </label>
        <label className="block text-xs font-semibold text-slate-500">Город
          <select className={inp} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}>
            {CITIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="block text-xs font-semibold text-slate-500">Когда удобно
          <input className={inp} value={form.schedule} onChange={(e) => setForm({ ...form, schedule: e.target.value })} placeholder="Вечера и выходные" />
        </label>
        <label className="flex items-center gap-3 text-sm text-slate-700">
          <input type="checkbox" checked={form.hasCar} onChange={(e) => setForm({ ...form, hasCar: e.target.checked })} className="w-4 h-4 accent-sky-600" /> Есть машина
        </label>
        <PrimaryButton disabled={!form.name.trim() || isSaving} loading={isSaving} onClick={() => onSave({ ...form, name: form.name.trim() })}>
          Сохранить
        </PrimaryButton>
      </div>
    </div>
  );
}

function AvatarPickerScreen({ currentAvatarId, onSelect, onBack }) {
  return (
    <div className="h-full overflow-y-auto">
      <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100">
        <button onClick={onBack}><ArrowLeft size={19} className="text-slate-600" /></button>
        <p className="font-bold text-slate-800">Выберите аватар</p>
      </div>
      <div className="grid grid-cols-4 gap-4 p-6">
        {AVATAR_OPTIONS.map((a) => {
          const isActive = a.id === currentAvatarId;
          return (
            <button key={a.id} onClick={() => onSelect(a.id)} className="flex flex-col items-center gap-1.5">
              <div className={`relative ${isActive ? 'ring-4 ring-sky-200' : ''} rounded-full`}>
                <AvatarCircle bg={a.bg} Icon={a.icon} size="w-14 h-14" iconSize={24} />
                {isActive && (
                  <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center">
                    <Check size={11} className="text-white" />
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ============================== ЭКРАН: ЗАКЛАДКИ ============================== */

function BookmarksScreen({ events, onOpenEvent, onToggleBookmark, onGoHome }) {
  const bookmarked = useMemo(
    () => events.filter((e) => e.bookmarked).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)),
    [events]
  );
  return (
    <div className="h-full overflow-y-auto pb-28">
      <div className="px-5 pb-5 pt-6">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-700">Сохранённое</p>
        <h1 className="mb-1 mt-1 text-3xl font-black tracking-tight text-[#122033]">Закладки</h1>
        <p className="text-sm text-slate-400">События, которые вы сохранили</p>
      </div>
      {bookmarked.length === 0 ? (
        <div className="flex flex-col items-center text-center px-8 py-14">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mb-3">
            <Bookmark size={22} className="text-slate-400" />
          </div>
          <p className="text-slate-500 text-sm mb-4">Нет сохранённых событий</p>
          <button onClick={onGoHome} className="bg-sky-600 text-white text-sm font-semibold px-5 py-2.5 rounded-2xl transition-transform active:scale-[0.97]">На главную</button>
        </div>
      ) : (
        <div className="px-5 space-y-3">
          {bookmarked.map((ev) => (
            <EventCard key={ev.id} event={ev} onOpen={onOpenEvent} onToggleBookmark={onToggleBookmark} />
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================== ЭКРАН: ПРОФИЛЬ ЧЕЛОВЕКА ============================== */

function PersonProfileScreen({ person, events, onBack, onOpenEvent, onToggleBookmark, onCall, onShowToast }) {
  const todayIso = toISODate(TODAY);
  const organized = useMemo(
    () => events.filter((e) => e.organizer && e.organizer.id === person.id && e.date >= todayIso).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)),
    [events, person.id, todayIso]
  );
  const attending = useMemo(
    () => events.filter((e) => (e.participants || []).some((p) => p.id === person.id) && e.date >= todayIso).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)),
    [events, person.id, todayIso]
  );
  const isOrganizer = organized.length > 0;
  const bio = person.bio || (isOrganizer ? 'Организует встречи и следит, чтобы всем было комфортно.' : 'Участник сообщества «Сыграем».');

  return (
    <div className="h-full overflow-y-auto bg-[#f5f7fa] pb-8">
      <header className="sticky top-0 z-20 flex items-center gap-3 bg-[#f5f7fa]/95 px-5 pb-3 pt-6 backdrop-blur-md">
        <button onClick={onBack} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-slate-700 shadow-[0_6px_18px_rgba(15,35,58,0.08)] transition-transform active:scale-90" aria-label="Назад">
          <ArrowLeft size={18} />
        </button>
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-sky-700">Профиль</p>
          <h1 className="mt-0.5 truncate text-2xl font-black tracking-tight text-[#122033]">{person.name.split(' ')[0]}</h1>
        </div>
      </header>

      <section className="mx-5 overflow-hidden rounded-3xl bg-[#10263c] px-5 pb-6 pt-7 text-center shadow-[0_18px_42px_rgba(16,38,60,0.20)]">
        <div className="relative mx-auto mb-3 h-24 w-24">
          <div className="absolute inset-0 rounded-full bg-sky-400/20 blur-xl" />
          <div className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-full ring-4 ring-white/20">
            <InitialAvatar bg={person.avatarBg} initial={person.initial} size="h-24 w-24" textSize="text-3xl" online />
          </div>
        </div>
        <p className="text-xl font-black text-white">{person.name}</p>
        <div className="mt-2 flex items-center justify-center gap-2">
          <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${isOrganizer ? 'bg-sky-500/20 text-sky-300' : 'bg-white/10 text-slate-300'}`}>
            {isOrganizer ? 'Организатор' : 'Участник'}
          </span>
          {person.city && <span className="text-xs text-slate-400">{person.city}</span>}
        </div>
        <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-slate-300">{bio}</p>

        <div className="mt-5 flex gap-2">
          <button
            onClick={() => (person.phone ? onCall(person) : onShowToast('Телефон скрыт настройками приватности'))}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-white/10 py-3 text-sm font-semibold text-white transition-all hover:bg-white/15 active:scale-[0.98]"
          >
            <Phone size={16} /> Позвонить
          </button>
          <button
            onClick={() => onShowToast('Личные сообщения скоро появятся')}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-sky-500 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-950/30 transition-transform active:scale-[0.98]"
          >
            <MessageCircle size={16} /> Написать
          </button>
        </div>
      </section>

      <section className="mx-5 -mt-3 grid grid-cols-2 divide-x divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_12px_30px_rgba(15,35,58,0.12)]">
        <div className="py-4 text-center">
          <span className="block text-xl font-black text-[#10263c]">{organized.length}</span>
          <span className="mt-0.5 block text-[11px] font-semibold text-slate-400">Организует</span>
        </div>
        <div className="py-4 text-center">
          <span className="block text-xl font-black text-[#10263c]">{attending.length}</span>
          <span className="mt-0.5 block text-[11px] font-semibold text-slate-400">Участвует</span>
        </div>
      </section>

      <div className="px-5 pt-6">
        {organized.length > 0 && (
          <div className="mb-6">
            <p className="mb-3 px-1 text-xs font-bold uppercase tracking-[0.14em] text-slate-400">Организует встречи</p>
            <div className="space-y-3">
              {organized.map((ev) => <EventCard key={ev.id} event={ev} onOpen={onOpenEvent} onToggleBookmark={onToggleBookmark} />)}
            </div>
          </div>
        )}
        {attending.length > 0 && (
          <div>
            <p className="mb-3 px-1 text-xs font-bold uppercase tracking-[0.14em] text-slate-400">Ходит на встречи</p>
            <div className="space-y-3">
              {attending.map((ev) => <EventCard key={ev.id} event={ev} onOpen={onOpenEvent} onToggleBookmark={onToggleBookmark} />)}
            </div>
          </div>
        )}
        {organized.length === 0 && attending.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
            <p className="text-sm font-semibold text-slate-600">Пока без предстоящих встреч</p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">Загляните позже — здесь появятся события этого участника.</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================== JOIN SUCCESS MODAL ============================== */

function JoinSuccessModal({ event, onOpenChat, onClose }) {
  return (
    <div className="absolute inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-sm px-4 pb-4 sm:pb-0">
      <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl">
        <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center mb-4 mx-auto">
          <Sparkles size={26} className="text-emerald-500" />
        </div>
        <h2 className="font-bold text-xl text-slate-800 text-center mb-1">Вы записались!</h2>
        <p className="text-slate-500 text-sm text-center mb-5">{event.title}<br />{formatDateLabel(event.date)} в {event.time}</p>
        <div className="flex flex-col gap-2.5">
          <PrimaryButton onClick={() => onOpenChat(event.id)}>
            <MessageCircle size={16} /> Перейти к чату
          </PrimaryButton>
          <button onClick={onClose} className="w-full text-slate-500 font-semibold py-2 text-sm">Отлично, закрыть</button>
        </div>
      </div>
    </div>
  );
}

const MOCK_NOTIFICATIONS = [
  { id: 'n1', type: 'reminder', title: 'Скоро начало', text: '«Пляжный волейбол в Лужниках» начнётся сегодня в 19:00', isRead: false, date: toISODate(TODAY), time: '17:00', eventId: 'e1' },
  { id: 'n2', type: 'join', title: 'Новый участник', text: 'Ольга Кузнецова записалась на «Пляжный волейбол в Лужниках»', isRead: false, date: toISODate(TODAY), time: '10:30', eventId: 'e1', personId: 'p1' },
  { id: 'n3', type: 'chat', title: 'Новое сообщение', text: 'Дмитрий Соколов написал в чат «Пляжный волейбол в Лужниках»', isRead: false, date: toISODate(TODAY), time: '09:15', eventId: 'e1' },
  { id: 'n4', type: 'update', title: 'Изменение встречи', text: 'Организатор обновил описание «SUP-прогулка по Москве-реке»', isRead: true, date: toISODate(addDays(TODAY, -1)), time: '18:00', eventId: 'e4' },
  { id: 'n5', type: 'join', title: 'Новый участник', text: 'Никита Ершов записался на «Утренняя пробежка в Сокольниках»', isRead: true, date: toISODate(addDays(TODAY, -1)), time: '14:20', eventId: 'e5', personId: 'p2' },
  { id: 'n6', type: 'reminder', title: 'Место почти занято', text: 'В «Стритбол 3x3 на Крылатском» осталось последнее место', isRead: true, date: toISODate(addDays(TODAY, -2)), time: '11:05', eventId: 'e7' },
];

/* ============================== ГЛАВНЫЙ КОМПОНЕНТ ============================== */


const NOTIF_STYLES = {
  join: { icon: Users, tile: 'bg-emerald-50', color: 'text-emerald-600' },
  reminder: { icon: Clock, tile: 'bg-amber-50', color: 'text-amber-600' },
  update: { icon: Edit3, tile: 'bg-sky-50', color: 'text-sky-600' },
  chat: { icon: MessageCircle, tile: 'bg-violet-50', color: 'text-violet-600' },
};
const getNotifStyle = (type) => NOTIF_STYLES[type] || { icon: Bell, tile: 'bg-slate-100', color: 'text-slate-500' };

function NotificationsScreen({ onBack, notifications, setNotifications, onShowToast, onOpenEvent }) {
  const unread = notifications.filter((n) => !n.isRead).length;

  const markRead = (id) => setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    onShowToast('Все уведомления прочитаны');
  };
  const remove = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    onShowToast('Уведомление удалено');
  };
  const open = (n) => {
    markRead(n.id);
    if (n.eventId) onOpenEvent(n.eventId);
  };

  const groups = useMemo(() => {
    const map = new Map();
    notifications.forEach((n) => {
      if (!map.has(n.date)) map.set(n.date, []);
      map.get(n.date).push(n);
    });
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [notifications]);

  return (
    <div className="h-full overflow-y-auto bg-[#f5f7fa] pb-8">
      <header className="sticky top-0 z-20 bg-[#f5f7fa]/95 px-5 pb-3 pt-6 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-slate-700 shadow-[0_6px_18px_rgba(15,35,58,0.08)] transition-transform active:scale-90" aria-label="Назад">
            <ArrowLeft size={18} />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-sky-700">Центр событий</p>
            <h1 className="mt-0.5 text-2xl font-black tracking-tight text-[#122033]">Уведомления</h1>
          </div>
          {unread > 0 && (
            <span className="shrink-0 rounded-full bg-rose-500 px-2.5 py-1 text-[11px] font-bold text-white">{unread} новых</span>
          )}
        </div>
        {unread > 0 && (
          <button onClick={markAllRead} className="mt-3 flex items-center gap-1.5 text-xs font-bold text-sky-700 transition-opacity active:opacity-60">
            <Check size={14} /> Прочитать все
          </button>
        )}
      </header>

      {notifications.length === 0 ? (
        <div className="flex flex-col items-center px-8 py-16 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
            <Bell size={22} className="text-slate-400" />
          </div>
          <p className="text-sm text-slate-500">Пока нет уведомлений</p>
          <p className="mt-1 text-xs text-slate-400">Здесь появятся новости о ваших встречах</p>
        </div>
      ) : (
        <div className="px-5 pt-2">
          {groups.map(([date, items]) => (
            <div key={date} className="mb-5">
              <p className="mb-2.5 px-1 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">{formatDateLabel(date)}</p>
              <div className="space-y-2.5">
                {items.map((n) => {
                  const style = getNotifStyle(n.type);
                  const Icon = style.icon;
                  return (
                    <div
                      key={n.id}
                      onClick={() => open(n)}
                      className={`flex cursor-pointer gap-3 rounded-2xl border bg-white p-3.5 shadow-[0_8px_20px_rgba(15,35,58,0.05)] transition-transform active:scale-[0.99] ${n.isRead ? 'border-slate-200' : 'border-sky-200 ring-1 ring-sky-100'}`}
                    >
                      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${style.tile}`}>
                        <Icon size={18} className={style.color} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className={`truncate text-[13px] font-bold ${n.isRead ? 'text-slate-600' : 'text-[#10263c]'}`}>{n.title}</p>
                          {!n.isRead && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" />}
                        </div>
                        <p className="mt-0.5 text-[13px] leading-snug text-slate-500">{n.text}</p>
                        <p className="mt-1.5 text-[11px] font-medium text-slate-400">{n.time}</p>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); remove(n.id); }}
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-slate-300 transition-all hover:bg-rose-50 hover:text-rose-500 active:scale-90"
                        aria-label="Удалить уведомление"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(() => {
    try { const s = localStorage.getItem(SESSION_KEY); return s ? JSON.parse(s).user : null; } catch { return null; }
  });
  const [screen, setScreen] = useState(() => {
    try { return localStorage.getItem(SESSION_KEY) ? 'home' : 'login'; } catch { return 'login'; }
  });
  const [isLoadingLogin, setIsLoadingLogin] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [isInitializing, setIsInitializing] = useState(false);
  const [allEvents, setAllEvents] = useState([]);
  const [selectedCity, setSelectedCity] = useState(() => {
    try { const s = localStorage.getItem(SESSION_KEY); return (s ? JSON.parse(s).city : null) || 'Москва'; } catch { return 'Москва'; }
  });

  const [selectedEventId, setSelectedEventId] = useState(null);
  const [eventOrigin, setEventOrigin] = useState('home');
  const [isJoining, setIsJoining] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);


  const [chatCache, setChatCache] = useState({});
  const [isLoadingChat, setIsLoadingChat] = useState(false);
  const [isSendingMessage, setIsSendingMessage] = useState(false);

  const [stats, setStats] = useState({ joined: 0, bookmarksCount: 0, messages: 0 });
  const [toast, setToast] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmModal, setConfirmModal] = useState(null);
  const [isOnRegister, setIsOnRegister] = useState(false);
  const [registerError, setRegisterError] = useState('');

  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const unreadCount = useMemo(() => notifications.filter((n) => !n.isRead).length, [notifications]);

  const [personProfile, setPersonProfile] = useState(null);
  const [personReturn, setPersonReturn] = useState('eventDetail');
  const [notifOrigin, setNotifOrigin] = useState('home');

  const [feedQuery, setFeedQuery] = useState('');
  const [feedDate, setFeedDate] = useState(null);
  const [feedCategory, setFeedCategory] = useState(null);
  const resetFeedFilters = () => { setFeedQuery(''); setFeedDate(null); setFeedCategory(null); };

  const selectedEvent = useMemo(() => allEvents.find((e) => e.id === selectedEventId) || null, [allEvents, selectedEventId]);

  const showToast = (text) => {
    setToast({ id: Date.now(), text });
  };
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  // Persist selectedCity whenever it changes
  useEffect(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        localStorage.setItem(SESSION_KEY, JSON.stringify({ ...s, city: selectedCity }));
      }
    } catch { /* ignore */ }
  }, [selectedCity]);

  useEffect(() => {
    if (user && allEvents.length === 0) {
      setIsInitializing(true);
      ApiService.getEvents()
        .then((evts) => { setAllEvents(evts); return ApiService.getStats(); })
        .then((s) => setStats(s))
        .finally(() => setIsInitializing(false));
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const refreshStats = async () => {
    const s = await ApiService.getStats();
    setStats(s);
  };

  const handleLogin = async (phone, password) => {
    setIsLoadingLogin(true);
    setLoginError('');
    try {
      const { user: loggedUser } = await ApiService.login(phone, password);
      setUser(loggedUser);
      setIsInitializing(true);
      setScreen('home');
      const evts = await ApiService.getEvents();
      setAllEvents(evts);
      await refreshStats();
      try { localStorage.setItem(SESSION_KEY, JSON.stringify({ user: loggedUser, city: selectedCity })); } catch { /* ignore */ }
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setIsLoadingLogin(false);
      setIsInitializing(false);
    }
  };

  const handleLogout = () => {
    try { localStorage.removeItem(SESSION_KEY); localStorage.removeItem(DB_KEY); } catch { /* ignore */ }
    DB = freshDB();
    setUser(null);
    setAllEvents([]);
    setChatCache({});
    setSelectedEventId(null);
    setStats({ joined: 0, bookmarksCount: 0, messages: 0 });
    setScreen('login');
  };

  const handleToggleJoin = async (id) => {
    setIsJoining(true);
    try {
      const updated = await ApiService.toggleJoin(id);
      setAllEvents((prev) => prev.map((e) => (e.id === id ? updated : e)));
      await refreshStats();
      if (updated.userJoined) {
        setShowJoinModal(true);
      } else {
        showToast('Запись отменена');
      }
    } catch (err) {
      showToast(err.message);
    } finally {
      setIsJoining(false);
    }
  };

  const handleToggleBookmark = async (id) => {
    setAllEvents((prev) => prev.map((e) => (e.id === id ? { ...e, bookmarked: !e.bookmarked } : e)));
    try {
      const updated = await ApiService.toggleBookmark(id);
      setAllEvents((prev) => prev.map((e) => (e.id === id ? updated : e)));
      refreshStats();
    } catch (err) {
      showToast('Не удалось обновить закладку');
    }
  };

  const handleOpenCategory = (id) => {
    setFeedCategory(id);
    setFeedQuery('');
    setFeedDate(null);
    setScreen('feed');
  };

  const handleOpenEvent = (id) => {
    setEventOrigin(screen === 'eventDetail' || screen === 'chat' ? eventOrigin : screen);
    setSelectedEventId(id);
    setScreen('eventDetail');
  };

  const handleOpenNotifications = () => {
    setNotifOrigin(screen === 'notifications' ? notifOrigin : screen);
    setScreen('notifications');
  };

  const handleOpenPerson = (person) => {
    if (!person) return;
    if (person.id === user?.id) { setScreen('profile'); return; }
    const full = getPerson(person.id) || getOrganizer(person.id === 'self' ? '' : person.id);
    setPersonProfile(full && full.id === person.id ? { ...full, ...person } : person);
    setPersonReturn(screen === 'personProfile' ? personReturn : screen);
    setScreen('personProfile');
  };

  const handleOpenChat = async (id) => {
    setShowJoinModal(false);
    setSelectedEventId(id);
    setScreen('chat');
    if (!chatCache[id]) {
      setIsLoadingChat(true);
      try {
        const msgs = await ApiService.getChatMessages(id);
        setChatCache((prev) => ({ ...prev, [id]: msgs }));
      } finally {
        setIsLoadingChat(false);
      }
    }
  };

  const handleSendMessage = async (id, text) => {
    setIsSendingMessage(true);
    try {
      const author = { name: user.name, initial: user.name.charAt(0), avatarBg: getAvatar(user.avatarId).bg };
      const message = await ApiService.sendMessage(id, text, author);
      setChatCache((prev) => ({ ...prev, [id]: [...(prev[id] || []), message] }));
      refreshStats();
    } finally {
      setIsSendingMessage(false);
    }
  };

  const handleCreateEvent = async (data) => {
    setIsSaving(true);
    try {
      const created = await ApiService.createEvent(data);
      setAllEvents((prev) => [created, ...prev]); setSelectedEventId(created.id); setEventOrigin('activities'); setScreen('eventDetail'); await refreshStats(); showToast('Встреча опубликована');
    } catch (err) { showToast(err.message); } finally { setIsSaving(false); }
  };
  const handleUpdateEvent = async (data) => {
    setIsSaving(true);
    try {
      const updated = await ApiService.updateEvent(selectedEventId, data);
      setAllEvents((prev) => prev.map((e) => e.id === updated.id ? updated : e)); setScreen('eventDetail'); showToast('Изменения сохранены');
    } catch (err) { showToast(err.message); } finally { setIsSaving(false); }
  };
  const handleCancelEvent = () => {
    setConfirmModal({
      title: 'Отменить встречу?',
      message: 'Все участники потеряют запись. Это действие нельзя вернуть.',
      danger: true,
      confirmLabel: 'Да, отменить',
      onConfirm: async () => {
        setConfirmModal(null);
        try {
          await ApiService.cancelEvent(selectedEventId);
          setAllEvents((prev) => prev.filter((e) => e.id !== selectedEventId));
          setSelectedEventId(null);
          setScreen('activities');
          await refreshStats();
          showToast('Встреча отменена');
        } catch (err) { showToast(err.message); }
      },
    });
  };

  const handleToggleWaitlist = async (id) => {
    try {
      const updated = await ApiService.toggleWaitlist(id);
      setAllEvents((prev) => prev.map((e) => (e.id === id ? updated : e)));
      const isNow = (updated.waitlist || []).some((p) => p.id === DB.currentUser.id);
      showToast(isNow ? 'Вы в очереди ожидания' : 'Вы вышли из очереди');
    } catch (err) { showToast(err.message); }
  };

  const handleRegister = async (name, phone, password) => {
    setIsLoadingLogin(true);
    setRegisterError('');
    try {
      const { user: newUser } = await ApiService.register(name, phone, password);
      setUser(newUser);
      setIsInitializing(true);
      setIsOnRegister(false);
      setScreen('home');
      const evts = await ApiService.getEvents();
      setAllEvents(evts);
      await refreshStats();
      try { localStorage.setItem(SESSION_KEY, JSON.stringify({ user: newUser, city: selectedCity })); } catch { /* ignore */ }
    } catch (err) {
      setRegisterError(err.message);
    } finally {
      setIsLoadingLogin(false);
      setIsInitializing(false);
    }
  };
  const handleSaveProfile = async (patch) => {
    setIsSaving(true);
    try { const updated = await ApiService.updateProfile(patch); setUser(updated); setSelectedCity(updated.city); setScreen('profile'); showToast('Профиль обновлён'); } finally { setIsSaving(false); }
  };

  const handleSelectAvatar = async (avatarId) => {
    const updated = await ApiService.updateAvatar(avatarId);
    setUser((prev) => ({ ...prev, avatarId: updated.avatarId }));
    setScreen('profile');
    showToast('Аватар обновлён');
  };

  const handleShare = (event) => {
    const summary = `${event.title} — ${formatDateLabel(event.date)} в ${event.time}, ${event.location}`;
    try {
      if (navigator.share) {
        navigator.share({ title: event.title, text: summary }).catch(() => { });
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(summary);
        showToast('Ссылка скопирована');
      } else {
        showToast('Поделитесь: ' + event.title);
      }
    } catch (e) {
      showToast('Не удалось поделиться');
    }
  };

  const handleCall = (organizer) => {
    try { window.open(`tel:${organizer.phone.replace(/[^\d+]/g, '')}`, '_self'); } catch (e) { }
    showToast(`Звонок организатору: ${organizer.phone}`);
  };

  const navigate = (key) => setScreen(key);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;500;600;700;800;900&display=swap');
        body, .font-sans { font-family: 'Golos Text', sans-serif !important; }
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes sy-fade-up {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes sy-slide-up {
          from { opacity: 0; transform: translateY(36px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes sy-shimmer {
          0%   { background-position: -700px 0; }
          100% { background-position: 700px 0; }
        }
        @keyframes sy-toast-in {
          from { opacity: 0; transform: translateY(-14px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        .sy-fade-up  { animation: sy-fade-up  0.22s ease-out both; }
        .sy-slide-up { animation: sy-slide-up 0.28s cubic-bezier(0.22,1,0.36,1) both; }
        .sy-toast-in { animation: sy-toast-in 0.32s cubic-bezier(0.22,1,0.36,1) both; }
        .sy-shimmer {
          background: linear-gradient(90deg, #e2e8f0 25%, #f0f4f8 50%, #e2e8f0 75%);
          background-size: 1400px 100%;
          animation: sy-shimmer 1.5s ease-in-out infinite;
        }
      `}</style>

      <div className="flex min-h-screen w-full items-start justify-center bg-[#e8edf2] font-sans">
        <div className="relative flex h-screen w-full max-w-md flex-col overflow-hidden bg-[#f7f9fb] shadow-2xl">
          {screen === 'login' && (
            <div key={isOnRegister ? 'register' : 'login'} className="h-full sy-slide-up">
              {isOnRegister ? (
                <RegisterScreen onRegister={handleRegister} onGoLogin={() => { setIsOnRegister(false); setRegisterError(''); }} isLoading={isLoadingLogin} error={registerError} />
              ) : (
                <LoginScreen onLogin={handleLogin} onGoRegister={() => { setIsOnRegister(true); setLoginError(''); }} isLoading={isLoadingLogin} error={loginError} />
              )}
            </div>
          )}

          {user && screen !== 'login' && isInitializing && (
            <div className="h-full overflow-y-auto pb-28 sy-fade-up">
              <div className="mx-3 mt-3 h-36 rounded-2xl sy-shimmer" />
              <div className="flex gap-3 overflow-x-auto px-5 mt-6 mb-7">
                <div className="w-72 h-40 rounded-2xl shrink-0 sy-shimmer" />
                <div className="w-56 h-40 rounded-2xl shrink-0 sy-shimmer" />
              </div>
              <div className="px-5 mb-6">
                <div className="h-3 w-24 rounded sy-shimmer mb-3" />
                <div className="grid grid-cols-4 gap-3">
                  {[1,2,3,4,5,6,7,8].map((i) => (
                    <div key={i} className="flex flex-col items-center gap-1.5">
                      <div className="w-14 h-14 rounded-2xl sy-shimmer" />
                      <div className="h-2.5 w-10 rounded sy-shimmer" />
                    </div>
                  ))}
                </div>
              </div>
              <div className="px-5 space-y-3">
                <div className="flex justify-between items-center mb-1">
                  <div className="h-5 w-40 rounded sy-shimmer" />
                  <div className="h-3 w-16 rounded sy-shimmer" />
                </div>
                {[1, 2, 3].map((i) => <SkeletonEventCard key={i} />)}
              </div>
            </div>
          )}

          {user && screen !== 'login' && !isInitializing && (
            <>
              <div
                key={screen}
                className={`flex-1 min-h-0 relative ${
                  ['eventDetail', 'chat', 'createEvent', 'editEvent', 'profileEdit', 'avatarPicker', 'notifications', 'personProfile'].includes(screen)
                    ? 'sy-slide-up'
                    : 'sy-fade-up'
                }`}
              >
                {screen === 'home' && (
                  <HomeScreen
                    user={user}
                    selectedCity={selectedCity}
                    onChangeCity={setSelectedCity}
                    events={allEvents}
                    onOpenEvent={handleOpenEvent}
                    onToggleBookmark={handleToggleBookmark}
                    onOpenCategory={handleOpenCategory}
                    unreadCount={unreadCount}
                    onOpenNotifications={handleOpenNotifications}
                    onOpenFeed={() => setScreen('feed')}
                  />
                )}
                {screen === 'feed' && (
                  <FeedScreen
                    events={allEvents}
                    isLoading={false}
                    selectedCity={selectedCity}
                    onChangeCity={setSelectedCity}
                    query={feedQuery}
                    onQueryChange={setFeedQuery}
                    selectedDate={feedDate}
                    onSelectDate={setFeedDate}
                    selectedCategory={feedCategory}
                    onSelectCategory={setFeedCategory}
                    onOpenEvent={handleOpenEvent}
                    onToggleBookmark={handleToggleBookmark}
                    onReset={resetFeedFilters}
                  />
                )}
                {screen === 'notifications' && (
                  <NotificationsScreen
                    onBack={() => setScreen(notifOrigin)}
                    notifications={notifications}
                    setNotifications={setNotifications}
                    onShowToast={showToast}
                    onOpenEvent={handleOpenEvent}
                  />
                )}
                {screen === 'personProfile' && personProfile && (
                  <PersonProfileScreen
                    person={personProfile}
                    events={allEvents}
                    onBack={() => setScreen(personReturn)}
                    onOpenEvent={handleOpenEvent}
                    onToggleBookmark={handleToggleBookmark}
                    onCall={handleCall}
                    onShowToast={showToast}
                  />
                )}
                {screen === 'activities' && (
                  <ActivitiesScreen events={allEvents} onOpenEvent={handleOpenEvent} onGoHome={() => setScreen('home')} />
                )}
                {screen === 'bookmarks' && (
                  <BookmarksScreen events={allEvents} onOpenEvent={handleOpenEvent} onToggleBookmark={handleToggleBookmark} onGoHome={() => setScreen('home')} />
                )}
                {screen === 'profile' && (
                  <ProfileScreen
                    user={user}
                    stats={stats}
                    unreadCount={unreadCount}
                    onOpenAvatarPicker={() => setScreen('avatarPicker')}
                    onEditProfile={() => setScreen('profileEdit')}
                    onLogout={handleLogout}
                    onGoActivities={() => setScreen('activities')}
                    onGoBookmarks={() => setScreen('bookmarks')}
                    onOpenNotifications={handleOpenNotifications}
                    onShowToast={showToast}
                  />
                )}
                {screen === 'profileEdit' && <ProfileEditScreen user={user} onBack={() => setScreen('profile')} onSave={handleSaveProfile} isSaving={isSaving} />}
                {screen === 'createEvent' && <EventFormScreen selectedCity={selectedCity} onBack={() => setScreen(['activities', 'home', 'feed', 'profile', 'bookmarks'].includes(eventOrigin) ? eventOrigin : 'home')} onSubmit={handleCreateEvent} isSaving={isSaving} />}
                {screen === 'editEvent' && selectedEvent && <EventFormScreen initialEvent={selectedEvent} selectedCity={selectedCity} onBack={() => setScreen('eventDetail')} onSubmit={handleUpdateEvent} isSaving={isSaving} />}
                {screen === 'avatarPicker' && (
                  <AvatarPickerScreen currentAvatarId={user.avatarId} onSelect={handleSelectAvatar} onBack={() => setScreen('profile')} />
                )}
                {screen === 'eventDetail' && selectedEvent && (
                  <EventDetailScreen
                    event={selectedEvent}
                    isJoining={isJoining}
                    isOwner={selectedEvent.ownerId === user.id}
                    onBack={() => setScreen(eventOrigin)}
                    onToggleJoin={handleToggleJoin}
                    onToggleBookmark={handleToggleBookmark}
                    onShare={handleShare}
                    onCall={handleCall}
                    onOpenChat={handleOpenChat}
                    onEdit={() => setScreen('editEvent')}
                    onCancel={handleCancelEvent}
                    onToggleWaitlist={handleToggleWaitlist}
                    onOpenPerson={handleOpenPerson}
                  />
                )}
                {screen === 'chat' && selectedEvent && (
                  <ChatScreen
                    event={selectedEvent}
                    messages={chatCache[selectedEvent.id] || []}
                    isLoading={isLoadingChat}
                    isSending={isSendingMessage}
                    onBack={() => setScreen('eventDetail')}
                    onSend={handleSendMessage}
                  />
                )}

                {showJoinModal && selectedEvent && (
                  <JoinSuccessModal event={selectedEvent} onOpenChat={handleOpenChat} onClose={() => setShowJoinModal(false)} />
                )}
                {confirmModal && (
                  <ConfirmModal
                    title={confirmModal.title}
                    message={confirmModal.message}
                    danger={confirmModal.danger}
                    confirmLabel={confirmModal.confirmLabel}
                    onConfirm={confirmModal.onConfirm}
                    onCancel={() => setConfirmModal(null)}
                  />
                )}
              </div>

              {['home', 'feed', 'activities', 'bookmarks', 'profile'].includes(screen) && (
                <BottomNav
                  active={screen}
                  onNavigate={navigate}
                  onCreate={() => { setEventOrigin(screen); setScreen('createEvent'); }}
                  activitiesCount={stats.joined}
                  bookmarksCount={stats.bookmarksCount}
                />
              )}
            </>
          )}

          {toast && <Toast text={toast.text} />}
        </div>
      </div>
    </>
  );
}