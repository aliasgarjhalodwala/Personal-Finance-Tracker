import bcrypt from 'bcryptjs';
import { getDB } from '../config/db.js';
import { UserModel } from '../models/User.js';
import { CategoryModel } from '../models/Category.js';
import { TransactionModel } from '../models/Transaction.js';
import { BudgetModel } from '../models/Budget.js';
import { NotificationModel } from '../models/Notification.js';
import { toMinorUnits } from './currency.js';

export async function seedDatabase() {
  console.log(' Initializing database baseline records...');
  const db = getDB();

  // 1. Create or Find User Ali
  let user = UserModel.findByEmail('ali@example.com');
  if (!user) {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('Password123!', salt);
    user = UserModel.create({
      name: 'Ali',
      email: 'ali@example.com',
      passwordHash,
      currency: 'INR'
    });
  }

  const userId = user.id;

  // Clear existing transactions, budgets, notifications for fresh realistic seed
  db.prepare('DELETE FROM transactions WHERE userId = ?').run(userId);
  db.prepare('DELETE FROM budgets WHERE userId = ?').run(userId);
  db.prepare('DELETE FROM notifications WHERE userId = ?').run(userId);

  // 2. Fetch categories
  const categories = CategoryModel.listForUser(userId);
  const catMap = new Map(categories.map(c => [c.name.toLowerCase(), c.id]));

  const getCatId = (name: string): string => {
    return catMap.get(name.toLowerCase()) || 'cat-expense-other';
  };

  // 3. Transactions matching the exact design mockups (Screens 1, 2, 6, 7)
  const txList = [
    // Today (27 Sep 2026 / current date)
    {
      title: 'Starbucks',
      type: 'expense' as const,
      amount: toMinorUnits(180),
      categoryId: getCatId('Food'),
      paymentMethod: 'UPI',
      date: '2026-09-27',
      time: '10:42 AM',
      notes: 'Morning coffee with team at Starbucks',
      tags: ['Coffee', 'Office']
    },
    {
      title: 'Uber',
      type: 'expense' as const,
      amount: toMinorUnits(240),
      categoryId: getCatId('Transport'),
      paymentMethod: 'UPI',
      date: '2026-09-27',
      time: '9:18 AM',
      notes: 'Ride to tech hub office',
      tags: ['Cab', 'Commute']
    },

    // Yesterday (26 Sep 2026)
    {
      title: 'Zomato',
      type: 'expense' as const,
      amount: toMinorUnits(320),
      categoryId: getCatId('Food'),
      paymentMethod: 'UPI',
      date: '2026-09-26',
      time: '8:15 PM',
      notes: 'Dinner delivery butter chicken',
      tags: ['Food', 'Dinner']
    },
    {
      title: 'Amazon',
      type: 'expense' as const,
      amount: toMinorUnits(1000),
      categoryId: getCatId('Shopping'),
      paymentMethod: 'Card',
      date: '2026-09-26',
      time: '2:40 PM',
      notes: 'Desk organizer and wireless mouse pad',
      tags: ['Workstation']
    },
    {
      title: 'Swiggy',
      type: 'expense' as const,
      amount: toMinorUnits(180),
      categoryId: getCatId('Food'),
      paymentMethod: 'UPI',
      date: '2026-09-26',
      time: '1:12 PM',
      notes: 'Lunch salad bowl',
      tags: ['Lunch']
    },

    // 25 Sep 2026
    {
      title: 'Freelance Project',
      type: 'income' as const,
      amount: toMinorUnits(8500),
      categoryId: getCatId('Freelance'),
      paymentMethod: 'Net Banking',
      date: '2026-09-25',
      time: '11:20 AM',
      notes: 'Landing page design milestone payout',
      tags: ['Freelance', 'Client']
    },

    // 24 Sep 2026
    {
      title: 'Electricity Bill',
      type: 'expense' as const,
      amount: toMinorUnits(780),
      categoryId: getCatId('Bills'),
      paymentMethod: 'UPI',
      date: '2026-09-24',
      time: '6:30 PM',
      notes: 'BESCOM electricity bill payment',
      tags: ['Utilities']
    },

    // Earlier in September (Building up realistic totals for September 2026)
    {
      title: 'Monthly Salary',
      type: 'income' as const,
      amount: toMinorUnits(45000),
      categoryId: getCatId('Salary'),
      paymentMethod: 'Net Banking',
      date: '2026-09-01',
      time: '9:00 AM',
      notes: 'September primary salary credited',
      tags: ['Salary']
    },
    {
      title: 'Consulting Retainer',
      type: 'income' as const,
      amount: toMinorUnits(11500),
      categoryId: getCatId('Business'),
      paymentMethod: 'Net Banking',
      date: '2026-09-10',
      time: '2:00 PM',
      notes: 'Monthly tech advisory retainer',
      tags: ['Consulting']
    },
    {
      title: 'Apartment Rent',
      type: 'expense' as const,
      amount: toMinorUnits(12000),
      categoryId: getCatId('Rent'),
      paymentMethod: 'Net Banking',
      date: '2026-09-02',
      time: '10:00 AM',
      notes: '2BHK Apartment monthly rent',
      tags: ['Housing']
    },
    {
      title: 'Grocery Mart Supermarket',
      type: 'expense' as const,
      amount: toMinorUnits(2170),
      categoryId: getCatId('Food'),
      paymentMethod: 'Card',
      date: '2026-09-08',
      time: '5:45 PM',
      notes: 'Weekly fresh groceries, fruits, milk',
      tags: ['Groceries']
    },
    {
      title: 'Metro Smart Card & Fuel',
      type: 'expense' as const,
      amount: toMinorUnits(1160),
      categoryId: getCatId('Transport'),
      paymentMethod: 'UPI',
      date: '2026-09-12',
      time: '8:30 AM',
      notes: 'Monthly metro pass recharge & petrol',
      tags: ['Commute']
    },
    {
      title: 'WiFi & Mobile Broadband',
      type: 'expense' as const,
      amount: toMinorUnits(2420),
      categoryId: getCatId('Bills'),
      paymentMethod: 'UPI',
      date: '2026-09-05',
      time: '11:15 AM',
      notes: 'Airtel fiber gigabit and family postpaid plan',
      tags: ['Internet', 'Bills']
    },
    {
      title: 'Concert & Cinema Night',
      type: 'expense' as const,
      amount: toMinorUnits(2100),
      categoryId: getCatId('Entertainment'),
      paymentMethod: 'Card',
      date: '2026-09-15',
      time: '9:30 PM',
      notes: 'Live acoustic music festival tickets',
      tags: ['Weekend', 'Concert']
    },
    {
      title: 'Clothing & Footwear',
      type: 'expense' as const,
      amount: toMinorUnits(800),
      categoryId: getCatId('Shopping'),
      paymentMethod: 'Card',
      date: '2026-09-18',
      time: '6:15 PM',
      notes: 'Formal shirts for conferences',
      tags: ['Wardrobe']
    },
    {
      title: 'Online Certification Course',
      type: 'expense' as const,
      amount: toMinorUnits(2500),
      categoryId: getCatId('Education'),
      paymentMethod: 'Card',
      date: '2026-09-07',
      time: '4:00 PM',
      notes: 'Advanced Cloud Architecture course',
      tags: ['Learning']
    },
    {
      title: 'Dentist & Health Checkup',
      type: 'expense' as const,
      amount: toMinorUnits(900),
      categoryId: getCatId('Health'),
      paymentMethod: 'UPI',
      date: '2026-09-14',
      time: '11:00 AM',
      notes: 'Annual dental cleaning & routine vitamins',
      tags: ['Healthcare']
    },

    // Historical transactions (April - August 2026) for beautiful 6-month trends!
    {
      title: 'August Salary',
      type: 'income' as const,
      amount: toMinorUnits(55000),
      categoryId: getCatId('Salary'),
      paymentMethod: 'Net Banking',
      date: '2026-08-01',
      time: '9:00 AM',
      notes: 'August salary',
      tags: []
    },
    {
      title: 'August Expenses Aggregated',
      type: 'expense' as const,
      amount: toMinorUnits(24180),
      categoryId: getCatId('Rent'),
      paymentMethod: 'Net Banking',
      date: '2026-08-15',
      time: '12:00 PM',
      notes: 'August rent and living expenses',
      tags: []
    },
    {
      title: 'July Salary',
      type: 'income' as const,
      amount: toMinorUnits(52000),
      categoryId: getCatId('Salary'),
      paymentMethod: 'Net Banking',
      date: '2026-07-01',
      time: '9:00 AM',
      notes: 'July salary',
      tags: []
    },
    {
      title: 'July Expenses',
      type: 'expense' as const,
      amount: toMinorUnits(28000),
      categoryId: getCatId('Shopping'),
      paymentMethod: 'Card',
      date: '2026-07-20',
      time: '12:00 PM',
      notes: 'Monsoon shopping and home upgrades',
      tags: []
    },
    {
      title: 'June Salary',
      type: 'income' as const,
      amount: toMinorUnits(45000),
      categoryId: getCatId('Salary'),
      paymentMethod: 'Net Banking',
      date: '2026-06-01',
      time: '9:00 AM',
      notes: 'June salary',
      tags: []
    },
    {
      title: 'June Expenses',
      type: 'expense' as const,
      amount: toMinorUnits(20000),
      categoryId: getCatId('Rent'),
      paymentMethod: 'Net Banking',
      date: '2026-06-15',
      time: '12:00 PM',
      notes: 'June living expenses',
      tags: []
    },
    {
      title: 'May Salary',
      type: 'income' as const,
      amount: toMinorUnits(48000),
      categoryId: getCatId('Salary'),
      paymentMethod: 'Net Banking',
      date: '2026-05-01',
      time: '9:00 AM',
      notes: 'May salary',
      tags: []
    },
    {
      title: 'May Expenses',
      type: 'expense' as const,
      amount: toMinorUnits(24000),
      categoryId: getCatId('Transport'),
      paymentMethod: 'Card',
      date: '2026-05-18',
      time: '12:00 PM',
      notes: 'Summer road trip and travel',
      tags: []
    },
    {
      title: 'April Salary',
      type: 'income' as const,
      amount: toMinorUnits(45000),
      categoryId: getCatId('Salary'),
      paymentMethod: 'Net Banking',
      date: '2026-04-01',
      time: '9:00 AM',
      notes: 'April salary',
      tags: []
    },
    {
      title: 'April Expenses',
      type: 'expense' as const,
      amount: toMinorUnits(18000),
      categoryId: getCatId('Bills'),
      paymentMethod: 'Net Banking',
      date: '2026-04-15',
      time: '12:00 PM',
      notes: 'April expenses',
      tags: []
    }
  ];

  for (const t of txList) {
    TransactionModel.create({
      userId,
      ...t
    });
  }

  // 4. Budgets matching Screen 6 (September 2026):
  // Food: ₹2,850 / ₹4,000 (71% green)
  // Transport: ₹1,400 / ₹2,000 (70% blue)
  // Entertainment: ₹2,100 / ₹2,000 (105% red Over budget)
  // Bills: ₹3,200 / ₹4,000 (80% green)
  // Shopping: ₹1,800 / ₹3,000 (60% orange)
  const budgetList = [
    { categoryId: getCatId('Food'), amount: toMinorUnits(4000), month: '2026-09', alertThreshold: 80 },
    { categoryId: getCatId('Transport'), amount: toMinorUnits(2000), month: '2026-09', alertThreshold: 75 },
    { categoryId: getCatId('Entertainment'), amount: toMinorUnits(2000), month: '2026-09', alertThreshold: 80 },
    { categoryId: getCatId('Bills'), amount: toMinorUnits(4000), month: '2026-09', alertThreshold: 80 },
    { categoryId: getCatId('Shopping'), amount: toMinorUnits(3000), month: '2026-09', alertThreshold: 75 }
  ];

  for (const b of budgetList) {
    try {
      BudgetModel.create({
        userId,
        ...b
      });
    } catch {
      // ignore duplicate if re-running
    }
  }

  // 5. Notifications
  NotificationModel.create({
    userId,
    title: 'Over budget: Entertainment',
    message: 'You have spent ₹2,100 of your ₹2,000 Entertainment budget for September 2026 (105%).',
    type: 'budget_exceeded',
    data: { category: 'Entertainment', month: '2026-09' }
  });

  NotificationModel.create({
    userId,
    title: 'Budget Alert: Bills',
    message: 'You have utilized 80% of your Bills budget for September 2026 (₹3,200 / ₹4,000).',
    type: 'budget_warning',
    data: { category: 'Bills', month: '2026-09' }
  });

  NotificationModel.create({
    userId,
    title: 'Salary Credited',
    message: 'Monthly salary of ₹45,000 was successfully recorded on 1 Sep 2026.',
    type: 'system'
  });

  console.log(' Baseline records initialized successfully for user: ali@example.com');
}
