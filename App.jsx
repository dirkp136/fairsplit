import React, { useState, useEffect } from 'react';
import { Plus, Trash2, User, Euro, ArrowRight, Users, PieChart, History, RotateCcw, XCircle, Receipt, Moon, Sun } from 'lucide-react';

export default function App() {
  // --- State Management ---
  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem('splitapp_users');
    return saved ? JSON.parse(saved) : ['Anna', 'Ben'];
  });
  
  const [expenses, setExpenses] = useState(() => {
    const saved = localStorage.getItem('splitapp_expenses');
    return saved ? JSON.parse(saved) : [];
  });

  // Dark Mode State
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('splitapp_darkmode');
    return saved ? JSON.parse(saved) : false;
  });

  const [newUserName, setNewUserName] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [payer, setPayer] = useState('');
  const [activeTab, setActiveTab] = useState('expenses'); 
  
  const [error, setError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  // --- Effects ---
  useEffect(() => { localStorage.setItem('splitapp_users', JSON.stringify(users)); }, [users]);
  useEffect(() => { localStorage.setItem('splitapp_expenses', JSON.stringify(expenses)); }, [expenses]);
  useEffect(() => { localStorage.setItem('splitapp_darkmode', JSON.stringify(isDarkMode)); }, [isDarkMode]);

  useEffect(() => {
    if (users.length > 0 && !users.includes(payer)) setPayer(users[0]);
  }, [users, payer]);
  
  useEffect(() => {
    if (error) { const timer = setTimeout(() => setError(''), 4000); return () => clearTimeout(timer); }
  }, [error]);
  
  useEffect(() => {
    if (confirmReset) { const timer = setTimeout(() => setConfirmReset(false), 3000); return () => clearTimeout(timer); }
  }, [confirmReset]);

  // --- Actions ---
  const addUser = (e) => {
    e.preventDefault();
    const name = newUserName.trim();
    if (!name) return;
    if (users.includes(name)) { setError(`'${name}' existiert bereits.`); return; }
    setUsers([...users, name]);
    setNewUserName('');
    setError('');
  };

  const removeUser = (userToRemove) => {
    const isInvolved = expenses.some(exp => exp.payer === userToRemove);
    if (isInvolved) { setError(`'${userToRemove}' hat noch Ausgaben.`); return; }
    setUsers(users.filter(u => u !== userToRemove));
    setError('');
  };

  const addExpense = (e) => {
    e.preventDefault();
    if (!amount || !payer || !description) return;
    const newExpense = {
      id: Date.now(),
      payer,
      description,
      amount: parseFloat(amount),
      date: new Date().toLocaleDateString('de-DE', { day: '2-digit', month: 'short' })
    };
    setExpenses([newExpense, ...expenses]);
    setAmount('');
    setDescription('');
    setError('');
  };

  const removeExpense = (id) => {
    setExpenses(expenses.filter(exp => exp.id !== id));
  };

  const handleReset = () => {
    if (confirmReset) {
      setUsers(['Anna', 'Ben']);
      setExpenses([]);
      setConfirmReset(false);
      setActiveTab('expenses');
      setError('');
    } else {
      setConfirmReset(true);
    }
  };

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  const formatMoney = (val) => {
    return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(val);
  };

  // --- Calculation Logic ---
  const calculateSettlement = () => {
    if (users.length === 0) return { total: 0, average: 0, transactions: [], balances: {} };
    const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const average = total / users.length;
    const balances = {};
    users.forEach(user => balances[user] = -average);
    expenses.forEach(exp => { if (balances[exp.payer] !== undefined) balances[exp.payer] += exp.amount; });

    let debtors = [], creditors = [];
    Object.entries(balances).forEach(([user, amount]) => {
      if (amount < -0.01) debtors.push({ user, amount });
      if (amount > 0.01) creditors.push({ user, amount });
    });

    debtors.sort((a, b) => a.amount - b.amount);
    creditors.sort((a, b) => b.amount - a.amount);

    const transactions = [];
    let i = 0, j = 0;
    while (i < debtors.length && j < creditors.length) {
      const debtor = debtors[i];
      const creditor = creditors[j];
      const amount = Math.min(Math.abs(debtor.amount), creditor.amount);
      transactions.push({ from: debtor.user, to: creditor.user, amount: amount });
      debtor.amount += amount;
      creditor.amount -= amount;
      if (Math.abs(debtor.amount) < 0.01) i++;
      if (creditor.amount < 0.01) j++;
    }
    return { total, average, transactions, balances };
  };

  const settlement = calculateSettlement();

  // --- Dynamic Theme Classes ---
  // Using CSS classes tailored for Material 3 Light/Dark
  const theme = {
    bg: isDarkMode ? 'bg-[#141218]' : 'bg-[#fef7ff]',
    text: isDarkMode ? 'text-[#e6e1e5]' : 'text-gray-900',
    textSec: isDarkMode ? 'text-[#cac4d0]' : 'text-gray-500',
    cardBg: isDarkMode ? 'bg-[#2b2930]' : 'bg-white',
    cardTonePrimary: isDarkMode ? 'bg-[#4f378b]' : 'bg-violet-100', // Primary Container
    inputBg: isDarkMode ? 'bg-[#36343b]' : 'bg-gray-100',
    inputText: isDarkMode ? 'text-[#e6e1e5]' : 'text-gray-800',
    inputPlaceholder: isDarkMode ? 'placeholder-[#cac4d0]' : 'placeholder-gray-400',
    navBg: isDarkMode ? 'bg-[#1d1b20]' : 'bg-[#f0f0f5]',
    navActive: isDarkMode ? 'bg-[#4f378b] text-[#eaddff]' : 'bg-violet-200 text-violet-800',
    navInactive: isDarkMode ? 'text-[#cac4d0]' : 'text-gray-500',
    primaryBtn: isDarkMode ? 'bg-[#d0bcff] text-[#381e72] hover:bg-[#e8def8]' : 'bg-violet-600 text-white hover:bg-violet-700',
    accentText: isDarkMode ? 'text-[#d0bcff]' : 'text-violet-600', // Primary text color
  };

  // --- M3 Components ---
  
  const Card = ({ children, className = "", tone = "surface" }) => {
    const bg = tone === 'primary' ? theme.cardTonePrimary : theme.cardBg;
    return <div className={`p-5 rounded-[24px] border-none shadow-sm transition-colors duration-300 ${bg} ${className}`}>{children}</div>;
  };

  const FilledInput = ({ icon: Icon, ...props }) => (
    <div className="relative group">
      <div className={`absolute left-4 top-1/2 -translate-y-1/2 ${theme.textSec} group-focus-within:${isDarkMode ? 'text-[#d0bcff]' : 'text-violet-600'} transition-colors`}>
        <Icon size={20} />
      </div>
      <input
        {...props}
        className={`w-full h-14 pl-12 pr-4 ${theme.inputBg} rounded-2xl border-none outline-none focus:ring-2 focus:ring-violet-400/50 focus:bg-opacity-80 transition-all ${theme.inputText} ${theme.inputPlaceholder} text-lg`}
      />
    </div>
  );

  const PrimaryButton = ({ onClick, children, icon: Icon }) => (
    <button onClick={onClick} className={`w-full h-14 ${theme.primaryBtn} rounded-full font-medium text-lg shadow-md hover:shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2`}>
      <Icon size={24} />
      {children}
    </button>
  );

  return (
    <div className={`min-h-screen ${theme.bg} font-sans transition-colors duration-300 flex justify-center`}>
      <div className={`w-full max-w-md ${theme.bg} min-h-screen flex flex-col relative transition-colors duration-300`}>
        
        {/* Error Toast */}
        {error && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 w-[90%] max-w-sm bg-[#601410] text-[#f9dedc] px-4 py-3 rounded-xl shadow-lg z-50 flex items-center gap-3 animate-in slide-in-from-bottom-5">
            <XCircle className="text-[#f2b8b5]" size={20} />
            <span className="text-sm font-medium tracking-wide">{error}</span>
          </div>
        )}

        {/* Header */}
        <header className={`px-6 pt-8 pb-4 ${theme.bg} flex justify-between items-center sticky top-0 z-20 transition-colors duration-300`}>
          <div>
            <p className={`${theme.accentText} font-bold text-sm tracking-wider uppercase mb-1 transition-colors`}>Material Split</p>
            <h1 className={`text-4xl font-normal ${theme.text} tracking-tight leading-tight transition-colors`}>
              FairSplit
            </h1>
          </div>
          
          <div className="flex gap-2">
            {/* Dark Mode Toggle */}
            <button 
              onClick={toggleDarkMode}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${isDarkMode ? 'bg-[#36343b] text-[#eaddff]' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              {isDarkMode ? <Sun size={24} /> : <Moon size={24} />}
            </button>
            
            {/* Reset Button */}
            <button 
              onClick={handleReset}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${confirmReset ? 'bg-rose-200 text-rose-800' : (isDarkMode ? 'bg-[#36343b] text-[#eaddff]' : 'bg-gray-100 text-gray-600 hover:bg-gray-200')}`}
            >
              <RotateCcw size={24} className={confirmReset ? 'animate-spin-slow' : ''} />
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto px-4 pb-28 space-y-6">
          
          {/* TAB: EXPENSES */}
          {activeTab === 'expenses' && (
            <>
              <Card tone="primary" className="space-y-4">
                <div className="flex justify-between items-center mb-2">
                   <h2 className={`text-xl font-normal ${isDarkMode ? 'text-[#eaddff]' : 'text-violet-900'}`}>Neue Ausgabe</h2>
                </div>
                
                <FilledInput 
                  icon={Receipt} 
                  type="text" 
                  placeholder="Wofür? (z.B. Pizza)" 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)} 
                />
                
                <div className="flex gap-3">
                  <div className="flex-[1.5]">
                    <FilledInput 
                      icon={Euro} 
                      type="number" 
                      step="0.01" 
                      placeholder="0.00" 
                      value={amount} 
                      onChange={(e) => setAmount(e.target.value)} 
                    />
                  </div>
                  <div className="flex-1 relative">
                     <div className={`absolute left-4 top-1/2 -translate-y-1/2 ${theme.textSec} z-10 pointer-events-none`}>
                        <User size={20} />
                     </div>
                     <select
                        className={`w-full h-14 pl-12 pr-4 ${theme.inputBg} rounded-2xl border-none outline-none focus:ring-2 focus:ring-violet-400/50 appearance-none ${theme.inputText} text-lg`}
                        value={payer}
                        onChange={(e) => setPayer(e.target.value)}
                      >
                        {users.map(u => <option key={u} value={u} className="text-black">{u}</option>)}
                      </select>
                  </div>
                </div>

                <div className="pt-2">
                  <PrimaryButton onClick={addExpense} icon={Plus}>Hinzufügen</PrimaryButton>
                </div>
              </Card>

              <div className="px-2">
                <div className={`flex items-center gap-2 mb-4 opacity-60 ${theme.text}`}>
                  <History size={18} />
                  <span className="text-sm font-bold tracking-wider uppercase">Verlauf</span>
                </div>
                
                {expenses.length === 0 ? (
                  <div className={`flex flex-col items-center justify-center py-12 opacity-40 ${theme.text}`}>
                    <Receipt size={48} className="mb-4" />
                    <p>Keine Ausgaben vorhanden</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {expenses.map((exp) => (
                      <div key={exp.id} className={`group ${theme.cardBg} hover:bg-opacity-80 p-4 pr-2 rounded-[20px] transition-colors flex justify-between items-center`}>
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 ${isDarkMode ? 'bg-[#4f378b] text-[#eaddff]' : 'bg-violet-100 text-violet-700'} rounded-2xl flex items-center justify-center font-bold text-lg`}>
                             {exp.payer.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className={`font-medium text-lg ${theme.text} leading-tight`}>{exp.description}</p>
                            <p className={`text-sm ${theme.textSec}`}>{exp.date}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className={`font-semibold text-lg ${theme.text} mr-2`}>{formatMoney(exp.amount)}</span>
                          <button onClick={() => removeExpense(exp.id)} className={`p-3 ${theme.textSec} hover:text-rose-500 hover:bg-rose-500/10 rounded-full transition-all`}>
                            <Trash2 size={20} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* TAB: USERS */}
          {activeTab === 'users' && (
            <>
              <Card className="space-y-4">
                <h2 className={`text-xl font-normal ${theme.text} mb-2`}>Person hinzufügen</h2>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <FilledInput 
                      icon={User} 
                      placeholder="Name" 
                      value={newUserName} 
                      onChange={(e) => setNewUserName(e.target.value)} 
                    />
                  </div>
                  <button onClick={addUser} className={`h-14 w-14 ${isDarkMode ? 'bg-[#4a4458] text-[#e8def8]' : 'bg-violet-200 text-violet-800'} rounded-2xl flex items-center justify-center hover:opacity-80 transition`}>
                    <Plus size={28} />
                  </button>
                </div>
              </Card>

              <div className="px-2 space-y-2">
                {users.map(user => (
                  <div key={user} className={`${theme.cardBg} p-4 rounded-[24px] flex justify-between items-center shadow-sm`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 ${isDarkMode ? 'bg-[#005036] text-[#9bf6b4]' : 'bg-emerald-100 text-emerald-700'} rounded-full flex items-center justify-center font-bold`}>
                        {user.charAt(0).toUpperCase()}
                      </div>
                      <span className={`font-medium text-lg ${theme.text}`}>{user}</span>
                    </div>
                    <button 
                      onClick={() => removeUser(user)}
                      className={`w-10 h-10 flex items-center justify-center ${theme.textSec} hover:text-rose-600 hover:bg-rose-500/10 rounded-full transition`}
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* TAB: SETTLEMENT */}
          {activeTab === 'settlement' && (
            <div className="space-y-6">
              <div className="flex gap-4">
                 <div className={`flex-1 ${isDarkMode ? 'bg-[#4f378b]' : 'bg-violet-600'} text-white p-6 rounded-[28px] shadow-lg`}>
                    <p className={`${isDarkMode ? 'text-[#eaddff]' : 'text-violet-100'} text-sm font-medium mb-1`}>Gesamt</p>
                    <p className={`text-3xl font-normal ${isDarkMode ? 'text-[#eaddff]' : 'text-white'}`}>{formatMoney(settlement.total)}</p>
                 </div>
                 <div className={`flex-1 ${theme.cardBg} p-6 rounded-[28px] border ${isDarkMode ? 'border-none' : 'border-gray-100'}`}>
                    <p className={`${theme.textSec} text-sm font-medium mb-1`}>Pro Person</p>
                    <p className={`text-3xl font-normal ${theme.text}`}>{formatMoney(settlement.average || 0)}</p>
                 </div>
              </div>

              <div className="px-1">
                <h3 className={`text-xl font-normal ${theme.text} mb-4 px-2`}>Ausgleich</h3>
                {settlement.transactions.length === 0 ? (
                  <div className={`p-8 ${isDarkMode ? 'bg-[#005036] text-[#9bf6b4]' : 'bg-emerald-50 text-emerald-800'} rounded-[28px] text-center`}>
                    <span className="text-4xl block mb-2">🎉</span>
                    <p className="font-medium text-lg">Alles im Reinen!</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {settlement.transactions.map((t, idx) => (
                      <div key={idx} className={`${theme.cardBg} p-5 rounded-[24px] shadow-sm flex items-center justify-between relative overflow-hidden`}>
                        {/* Decorative bar */}
                        <div className={`absolute left-0 top-0 bottom-0 w-2 ${isDarkMode ? 'bg-[#d0bcff]' : 'bg-violet-200'}`}></div>
                        
                        <div className="flex items-center gap-3 z-10">
                           <span className={`font-medium ${theme.text}`}>{t.from}</span>
                           <div className="flex flex-col items-center px-2">
                              <span className={`text-[10px] uppercase tracking-widest ${theme.textSec} font-bold`}>gibt</span>
                              <ArrowRight size={16} className={isDarkMode ? 'text-gray-500' : 'text-gray-300'} />
                           </div>
                           <span className={`font-medium ${theme.text}`}>{t.to}</span>
                        </div>
                        
                        <div className={`${isDarkMode ? 'bg-[#4f378b] text-[#eaddff]' : 'bg-violet-50 text-violet-700'} font-bold px-4 py-2 rounded-xl text-lg`}>
                          {formatMoney(t.amount)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

               {/* Balances Chips */}
               <div className="flex flex-wrap gap-2 px-1">
                  {Object.entries(settlement.balances).map(([user, bal]) => (
                    <div key={user} className={`px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 
                      ${bal > 0.01 
                        ? (isDarkMode ? 'bg-[#005036] text-[#9bf6b4]' : 'bg-emerald-100 text-emerald-800') 
                        : bal < -0.01 
                          ? (isDarkMode ? 'bg-[#8c1d18] text-[#f9dedc]' : 'bg-rose-100 text-rose-800') 
                          : (isDarkMode ? 'bg-[#4a4458] text-[#cac4d0]' : 'bg-gray-100 text-gray-500')}`}>
                       <span>{user}</span>
                       <span>{bal > 0 ? '+' : ''}{formatMoney(bal)}</span>
                    </div>
                  ))}
               </div>
            </div>
          )}

        </main>

        {/* M3 Navigation Bar */}
        <nav className={`${theme.navBg} h-[80px] fixed bottom-0 w-full max-w-md flex justify-around items-center pb-2 rounded-t-[24px] z-30 transition-colors duration-300`}>
          {[
            { id: 'expenses', icon: Euro, label: 'Ausgaben' },
            { id: 'users', icon: Users, label: 'Personen' },
            { id: 'settlement', icon: PieChart, label: 'Abrechnung' }
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="flex flex-col items-center justify-center w-20 gap-1 group"
              >
                <div className={`w-16 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${isActive ? theme.navActive : `group-hover:bg-opacity-10 ${isDarkMode ? 'group-hover:bg-white' : 'group-hover:bg-gray-200'}`}`}>
                  <tab.icon size={20} className={`transition-colors ${isActive ? '' : theme.navInactive}`} strokeWidth={isActive ? 2.5 : 2} />
                </div>
                <span className={`text-xs font-medium transition-colors ${isActive ? (isDarkMode ? 'text-[#e6e1e5]' : 'text-gray-900') : theme.navInactive}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </nav>

      </div>
    </div>
  );
}