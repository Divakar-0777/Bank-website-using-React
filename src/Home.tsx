import React, { useState, useEffect } from 'react';
import './Home.css';

interface Transaction {
  id: number;
  type: 'deposit' | 'withdrawal' | 'transfer';
  amount: number;
  description: string;
  date: string;
  recipient: string;
}

interface HomeProps {
  username: string;
  onLogout: () => void;
}

function Home({ username, onLogout }: HomeProps) {
  // Load initial data from localStorage if available
  const [balance, setBalance] = useState<number>(() => {
    const savedBalance = localStorage.getItem('apex_bank_balance');
    return savedBalance ? parseFloat(savedBalance) : 5000.00;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const savedTransactions = localStorage.getItem('apex_bank_transactions');
    return savedTransactions ? JSON.parse(savedTransactions) : [
      {
        id: 1,
        type: 'deposit',
        amount: 5000.00,
        description: 'Account Opening Deposit',
        date: new Date(Date.now() - 86400000 * 2).toLocaleString(), // 2 days ago
        recipient: '-'
      },
      {
        id: 2,
        type: 'withdrawal',
        amount: 150.00,
        description: 'Campus Bookstore Purchase',
        date: new Date(Date.now() - 86400000).toLocaleString(), // 1 day ago
        recipient: '-'
      }
    ];
  });

  // Action states
  const [activeTab, setActiveTab] = useState<'deposit' | 'withdraw' | 'transfer'>('deposit');
  const [depositAmt, setDepositAmt] = useState('');
  const [withdrawAmt, setWithdrawAmt] = useState('');
  const [transferName, setTransferName] = useState('');
  const [transferAcc, setTransferAcc] = useState('');
  const [transferAmt, setTransferAmt] = useState('');

  // UI state
  const [message, setMessage] = useState({ text: '', type: '' }); // type: success or error
  const [showCvv, setShowCvv] = useState(false);

  // Sync state with localStorage on changes
  useEffect(() => {
    localStorage.setItem('apex_bank_balance', balance.toString());
  }, [balance]);

  useEffect(() => {
    localStorage.setItem('apex_bank_transactions', JSON.stringify(transactions));
  }, [transactions]);

  // Clear messages after 4 seconds
  useEffect(() => {
    if (message.text) {
      const timer = setTimeout(() => {
        setMessage({ text: '', type: '' });
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const addTransaction = (type: 'deposit' | 'withdrawal' | 'transfer', amount: number, description: string, recipient: string = '-') => {
    const newTx: Transaction = {
      id: Date.now(),
      type,
      amount,
      description,
      date: new Date().toLocaleString(),
      recipient
    };
    setTransactions([newTx, ...transactions]);
  };

  const handleDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(depositAmt);
    if (isNaN(amt) || amt <= 0) {
      setMessage({ text: 'Please enter a valid positive deposit amount.', type: 'error' });
      return;
    }

    setBalance(prev => prev + amt);
    addTransaction('deposit', amt, 'Funds Deposited (ATM/Online)');
    setDepositAmt('');
    setMessage({ text: `Successfully deposited $${amt.toFixed(2)}`, type: 'success' });
  };

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(withdrawAmt);
    if (isNaN(amt) || amt <= 0) {
      setMessage({ text: 'Please enter a valid positive withdrawal amount.', type: 'error' });
      return;
    }

    if (amt > balance) {
      setMessage({ text: 'Insufficient funds for this withdrawal.', type: 'error' });
      return;
    }

    setBalance(prev => prev - amt);
    addTransaction('withdrawal', amt, 'ATM Cash Withdrawal');
    setWithdrawAmt('');
    setMessage({ text: `Successfully withdrew $${amt.toFixed(2)}`, type: 'success' });
  };

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(transferAmt);
    
    if (!transferName.trim() || !transferAcc.trim()) {
      setMessage({ text: 'Please enter recipient name and account number.', type: 'error' });
      return;
    }

    if (isNaN(amt) || amt <= 0) {
      setMessage({ text: 'Please enter a valid positive transfer amount.', type: 'error' });
      return;
    }

    if (amt > balance) {
      setMessage({ text: 'Insufficient funds for this transfer.', type: 'error' });
      return;
    }

    setBalance(prev => prev - amt);
    addTransaction('transfer', amt, `Transfer to ${transferName}`, transferAcc);
    setTransferName('');
    setTransferAcc('');
    setTransferAmt('');
    setMessage({ text: `Successfully transferred $${amt.toFixed(2)} to ${transferName}`, type: 'success' });
  };

  const resetProject = () => {
    if (window.confirm("Are you sure you want to reset all data back to demo defaults?")) {
      localStorage.removeItem('apex_bank_balance');
      localStorage.removeItem('apex_bank_transactions');
      setBalance(5000.00);
      setTransactions([
        {
          id: 1,
          type: 'deposit',
          amount: 5000.00,
          description: 'Account Opening Deposit',
          date: new Date(Date.now() - 86400000 * 2).toLocaleString(),
          recipient: '-'
        },
        {
          id: 2,
          type: 'withdrawal',
          amount: 150.00,
          description: 'Campus Bookstore Purchase',
          date: new Date(Date.now() - 86400000).toLocaleString(),
          recipient: '-'
        }
      ]);
      setMessage({ text: 'Data has been reset to defaults.', type: 'success' });
    }
  };

  return (
    <div className="dashboard-container animate-fade-in">
      {/* Navbar Header */}
      <header className="dashboard-header">
        <div className="header-logo">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
          <span>APEX BANK</span>
        </div>
        <div className="header-actions">
          <span className="user-greeting">Welcome, <strong>{username}</strong></span>
          <button onClick={resetProject} className="btn-reset" title="Reset Demo Data">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
            </svg>
          </button>
          <button onClick={onLogout} className="btn-logout">
            <span>Logout</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
        </div>
      </header>

      {/* Info Notification Messages */}
      {message.text && (
        <div className={`notification ${message.type === 'success' ? 'notif-success' : 'notif-error'}`}>
          {message.type === 'success' ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Main Grid Content */}
      <main className="dashboard-grid">
        {/* Left Column: Cards, Details, Actions */}
        <section className="dashboard-left">
          
          {/* Virtual Card Block */}
          <div className="card-widget">
            <h3>Your Digital Card</h3>
            <div className="credit-card">
              <div className="cc-bg-pattern"></div>
              <div className="cc-header">
                <span className="cc-type">APEX STUDENT</span>
                <span className="cc-chip"></span>
              </div>
              <div className="cc-number">•••• •••• •••• 8942</div>
              <div className="cc-footer">
                <div className="cc-holder">
                  <div className="lbl">CARD HOLDER</div>
                  <div className="val">{username.toUpperCase()}</div>
                </div>
                <div className="cc-details">
                  <div className="expiry">
                    <div className="lbl">EXPIRES</div>
                    <div className="val">08/29</div>
                  </div>
                  <div className="cvv-container" onClick={() => setShowCvv(!showCvv)}>
                    <div className="lbl">CVV</div>
                    <div className="val cvv-val">{showCvv ? '382' : '•••'}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Account Balance Banner */}
          <div className="balance-widget">
            <span className="balance-label">AVAILABLE BALANCE</span>
            <span className="balance-value">${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            <div className="balance-indicator">
              <div className="active-dot"></div>
              <span>Realtime Demo Wallet Ledger</span>
            </div>
          </div>

          {/* Forms Section */}
          <div className="actions-widget">
            <div className="tabs-header">
              <button 
                className={`tab-btn ${activeTab === 'deposit' ? 'active' : ''}`}
                onClick={() => setActiveTab('deposit')}
              >
                Deposit
              </button>
              <button 
                className={`tab-btn ${activeTab === 'withdraw' ? 'active' : ''}`}
                onClick={() => setActiveTab('withdraw')}
              >
                Withdraw
              </button>
              <button 
                className={`tab-btn ${activeTab === 'transfer' ? 'active' : ''}`}
                onClick={() => setActiveTab('transfer')}
              >
                Transfer
              </button>
            </div>

            <div className="tab-body">
              {activeTab === 'deposit' && (
                <form onSubmit={handleDeposit} className="action-form">
                  <h4>Quick Deposit Account Funds</h4>
                  <p className="form-tip">Simulate sending money into this online wallet.</p>
                  <div className="form-group">
                    <label>Amount ($)</label>
                    <input 
                      type="number" 
                      placeholder="e.g. 500" 
                      value={depositAmt}
                      onChange={(e) => setDepositAmt(e.target.value)}
                      step="0.01"
                      min="0.01"
                      required
                    />
                  </div>
                  <button type="submit" className="btn-action bg-success">
                    Confirm Deposit
                  </button>
                </form>
              )}

              {activeTab === 'withdraw' && (
                <form onSubmit={handleWithdraw} className="action-form">
                  <h4>Secure ATM Withdrawal</h4>
                  <p className="form-tip">Deduct funds immediately from your card account.</p>
                  <div className="form-group">
                    <label>Amount ($)</label>
                    <input 
                      type="number" 
                      placeholder="e.g. 100" 
                      value={withdrawAmt}
                      onChange={(e) => setWithdrawAmt(e.target.value)}
                      step="0.01"
                      min="0.01"
                      required
                    />
                  </div>
                  <button type="submit" className="btn-action bg-danger">
                    Confirm Withdrawal
                  </button>
                </form>
              )}

              {activeTab === 'transfer' && (
                <form onSubmit={handleTransfer} className="action-form">
                  <h4>Instant Peer-to-Peer Transfer</h4>
                  <p className="form-tip">Transfer funds immediately to another domestic account.</p>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label>Recipient Name</label>
                      <input 
                        type="text" 
                        placeholder="John Doe" 
                        value={transferName}
                        onChange={(e) => setTransferName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Account Number</label>
                      <input 
                        type="text" 
                        placeholder="e.g., 98765432" 
                        value={transferAcc}
                        onChange={(e) => setTransferAcc(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Amount ($)</label>
                    <input 
                      type="number" 
                      placeholder="e.g. 250" 
                      value={transferAmt}
                      onChange={(e) => setTransferAmt(e.target.value)}
                      step="0.01"
                      min="0.01"
                      required
                    />
                  </div>
                  <button type="submit" className="btn-action bg-primary">
                    Initiate Transfer
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* Right Column: Transaction History Ledger */}
        <section className="dashboard-right">
          <div className="ledger-widget">
            <div className="ledger-header">
              <h3>Transaction History</h3>
              <span className="ledger-count">{transactions.length} items</span>
            </div>
            
            <div className="ledger-list">
              {transactions.length === 0 ? (
                <div className="ledger-empty">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-muted">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                  <p>No transactions recorded yet.</p>
                </div>
              ) : (
                transactions.map((tx) => (
                  <div key={tx.id} className="ledger-item">
                    <div className="ledger-icon-col">
                      <div className={`tx-icon ${tx.type}`}>
                        {tx.type === 'deposit' && (
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <line x1="12" y1="5" x2="12" y2="19" />
                            <polyline points="19 12 12 19 5 12" />
                          </svg>
                        )}
                        {tx.type === 'withdrawal' && (
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <line x1="12" y1="19" x2="12" y2="5" />
                            <polyline points="5 12 12 5 19 12" />
                          </svg>
                        )}
                        {tx.type === 'transfer' && (
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <line x1="5" y1="12" x2="19" y2="12" />
                            <polyline points="12 5 19 12 12 19" />
                          </svg>
                        )}
                      </div>
                    </div>
                    
                    <div className="ledger-detail-col">
                      <div className="tx-description">{tx.description}</div>
                      <div className="tx-meta">
                        <span className="tx-date">{tx.date}</span>
                        {tx.recipient !== '-' && (
                          <span className="tx-recipient-badge">Acc: {tx.recipient}</span>
                        )}
                      </div>
                    </div>

                    <div className="ledger-amount-col">
                      <span className={`tx-amount ${tx.type}`}>
                        {tx.type === 'deposit' ? '+' : '-'}
                        ${tx.amount.toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Home;
