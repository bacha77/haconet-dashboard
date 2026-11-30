import { useState, useEffect, useRef } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Send, User, Gift, CheckCircle, Clock, Volume2, Megaphone, Info, Users, Download, ArrowLeft, Paperclip, BarChart, LogOut, Lock, MessageSquarePlus, Briefcase, BarChart2, Wrench, FileText, BellRing } from 'lucide-react';
import './App.css';
import ManagementTools from './ManagementTools';
import ToyGiveawayRegistrations from './ToyGiveawayRegistrations';
import { httpsCallable } from "firebase/functions";
import { functions } from "./firebase";
import { BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

function App() {
  const [session, setSession] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [userStaffName, setUserStaffName] = useState(null);
  const [userDepartment, setUserDepartment] = useState('All');
  const [authLoading, setAuthLoading] = useState(true);
  const [loginError, setLoginError] = useState(false);

  const [currentView, setCurrentView] = useState('analytics');
  const [messages, setMessages] = useState([]);
  const [contacts, setContacts] = useState({});
  const [staffList, setStaffList] = useState([]);
  const [selectedNumber, setSelectedNumber] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [editingIntake, setEditingIntake] = useState(null);
  const [intakeSearch, setIntakeSearch] = useState('');
  const [analyticsTimeframe, setAnalyticsTimeframe] = useState('all');
  const [analyticsCustomStart, setAnalyticsCustomStart] = useState('');
  const [analyticsCustomEnd, setAnalyticsCustomEnd] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [departmentFilter, setDepartmentFilter] = useState('All');

  const getDept = (deptName) => {
    if (!deptName) return 'General';
    if (deptName === 'ESL') return 'Educational Programs';
    return deptName;
  };
  const [staffFilter, setStaffFilter] = useState('All');
  
  const [showBroadcast, setShowBroadcast] = useState(false);
  const [broadcastText, setBroadcastText] = useState('');
  const [broadcastDept, setBroadcastDept] = useState('All');
  const [broadcastTime, setBroadcastTime] = useState('');
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [filter, setFilter] = useState('unread');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);

  // Staff Management State
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffRole, setNewStaffRole] = useState('staff');
  const [newStaffDepartment, setNewStaffDepartment] = useState(['All']);
  const [editingStaffId, setEditingStaffId] = useState(null);
  const [isAddingStaff, setIsAddingStaff] = useState(false);
  
  // CRM Profile State
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [profileForm, setProfileForm] = useState({ first_name: '', last_name: '', email: '', notes: '', address: '', tags: '', priority: 'Normal' });
  
  // Translation State
  const [translations, setTranslations] = useState({});
  const [translatingId, setTranslatingId] = useState(null);
  const [isTranslatingDraft, setIsTranslatingDraft] = useState(false);

  // New Message State
  const [showNewMessageModal, setShowNewMessageModal] = useState(false);
  const [newMsgPhone, setNewMsgPhone] = useState('');
  const [newMsgText, setNewMsgText] = useState('');
  const [newMsgType, setNewMsgType] = useState('sms');
  const [isSendingNewMsg, setIsSendingNewMsg] = useState(false);

  const audioRef = useRef(new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3'));
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Auth Listener
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (!session) setAuthLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (!session) setAuthLoading(false);
    });

    if (Notification.permission !== "granted") {
      Notification.requestPermission();
    }
    
    // Fetch initial data
    const fetchData = async () => {
      const { data: msgs } = await supabase.from('messages').select('*').order('created_at', { ascending: false }).limit(2000);
      const { data: cnts } = await supabase.from('contacts').select('*');
      const { data: stff } = await supabase.from('staff').select('*').order('name', { ascending: true });
      
      if (msgs) setMessages(msgs.reverse());
      if (cnts) {
        const cntsMap = {};
        cnts.forEach(c => cntsMap[c.phone_number] = c);
        setContacts(cntsMap);
      }
      if (stff) setStaffList(stff);
    };
    fetchData();

    // Listen for new messages
    const msgSub = supabase
      .channel('public:messages')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, payload => {
        setMessages(current => [...current, payload.new]);
        
        // Notification Logic
        if (payload.new.direction === 'inbound') {
          audioRef.current?.play().catch(e => console.log('Audio play failed:', e));
          if (Notification.permission === "granted") {
            new Notification("New Message from " + payload.new.sender_number, {
              body: payload.new.body || "Media message received",
              icon: "/vite.svg"
            });
          }

          // Auto-Triage Logic
          const msgBody = (payload.new.body || '').toLowerCase();
          let newDept = null;
          if (msgBody.includes('visa') || msgBody.includes('asylum') || msgBody.includes('passport') || msgBody.includes('immigration')) {
             newDept = 'Immigration';
          } else if (msgBody.includes('health') || msgBody.includes('doctor') || msgBody.includes('medical') || msgBody.includes('hospital')) {
             newDept = 'Health';
          } else if (msgBody.includes('school') || msgBody.includes('education') || msgBody.includes('class') || msgBody.includes('learn')) {
             newDept = 'Educational Programs';
          } else if (msgBody.includes('rent') || msgBody.includes('food') || msgBody.includes('assistance') || msgBody.includes('social') || msgBody.includes('money')) {
             newDept = 'Social Services';
          }
          
          if (newDept) {
            supabase.from('contacts').select('department').eq('phone_number', payload.new.sender_number).single()
              .then(({ data }) => {
                 if (!data || !data.department || data.department === 'General' || data.department === 'Unassigned') {
                   supabase.from('contacts').update({ department: newDept }).eq('phone_number', payload.new.sender_number).then(() => console.log('Auto-triaged to ' + newDept));
                 }
              });
          }
        }
      })
      .subscribe();

    const contactSub = supabase
      .channel('public:contacts')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'contacts' }, payload => {
        setContacts(current => ({ ...current, [payload.new.phone_number]: payload.new }));
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
      supabase.removeChannel(msgSub);
      supabase.removeChannel(contactSub);
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, selectedNumber]);
  

  // Fetch Role when session changes
  useEffect(() => {
    const fetchRole = async () => {
      if (!session?.user?.email) return;
      try {
        const { data: staffList, error } = await supabase.from('staff').select('*').eq('email', session.user.email);
        
        if (error) {
          console.error("Error fetching staff role:", error);
          setAuthLoading(false);
          return;
        }

        if (staffList && staffList.length > 0) {
          const staffData = staffList[0];
          
          const isBacha = session.user.email?.toLowerCase().includes('bacha7');
          if (isBacha && staffData.role !== 'admin') {
            // Non-blocking update to prevent hanging if RLS fails
            supabase.from('staff').update({ role: 'admin' }).eq('email', session.user.email).then(() => {});
            staffData.role = 'admin';
          }

          setUserRole(staffData.role || 'pending');
          setUserStaffName(staffData.name);
          const depts = staffData.department || 'All';
          setUserDepartment(depts);
          if (staffData.role !== 'admin') {
            setStaffFilter('My Tickets & Unassigned');
            if (depts !== 'All') {
              setDepartmentFilter(depts.split(',').map(d => d.trim())[0] || 'All');
            }
          }
        } else {
          // If staff doesn't exist, insert them as pending (or admin if bacha7@gmail.com)
          const newName = session.user.user_metadata?.full_name || session.user.email.split('@')[0];
          const isBacha = session.user.email?.toLowerCase().includes('bacha7');
          const initialRole = isBacha ? 'admin' : 'pending';
          const { data: newStaff, error: insertError } = await supabase.from('staff').insert([{
            name: newName,
            email: session.user.email,
            role: initialRole,
            department: 'All'
          }]).select().single();
          
          setUserRole(initialRole);
          setUserStaffName(newStaff ? newStaff.name : newName); 
          setUserDepartment('All');
          setStaffFilter('My Tickets & Unassigned');
        }
      } catch (err) {
        console.error("Error in role fetch process:", err);
      } finally {
        setAuthLoading(false);
      }
    };
    if (session) {
      fetchRole();
    }
  }, [session]);

  // Load profile when selected number changes
  useEffect(() => {
    if (selectedNumber && contacts[selectedNumber]) {
      const c = contacts[selectedNumber];
      setProfileForm({
        first_name: c.first_name || '',
        last_name: c.last_name || '',
        email: c.email || '',
        notes: c.notes || '',
        address: c.address || '',
        tags: c.tags || '',
        priority: c.priority || 'Normal'
      });
    }
  }, [selectedNumber, contacts]);

  // Update browser tab with unread count
  useEffect(() => {
    const unreadCount = Object.values(contacts).filter(c => c.status === 'unread').length;
    document.title = unreadCount > 0 ? `(${unreadCount}) Haconet Inbox` : 'Haconet Inbox';
  }, [contacts]);

  const uniqueNumbers = [...new Set(messages.map(m => m.sender_number))];

  const filteredNumbers = uniqueNumbers.filter(num => {
    const status = contacts[num]?.status || 'unread';
    const dept = contacts[num]?.department || 'General';
    
    // Status filter
    const statusMatch = filter === 'all' ? true : status === filter;
    
    const userDepts = userDepartment === 'All' ? ['All'] : userDepartment.split(',').map(d => d.trim());

    // Department filter
    const deptMatch = departmentFilter === 'All' 
        ? (userRole === 'admin' || userDepts.includes('All') || userDepts.includes(dept)) 
        : dept === departmentFilter;

    // Staff filter
    const assignedTo = contacts[num]?.assigned_to || null;
    let staffMatch = true;

    if (userRole === 'admin') {
      staffMatch = staffFilter === 'All' ? true : (staffFilter === 'Unassigned' ? !assignedTo : assignedTo === staffFilter);
    } else {
      const isMyTicket = assignedTo === userStaffName;
      const isUnassignedForMyDept = !assignedTo && (userDepts.includes('All') || userDepts.includes(dept));
      
      if (staffFilter === 'My Tickets & Unassigned') {
         staffMatch = isMyTicket || isUnassignedForMyDept;
      } else if (staffFilter === 'Unassigned') {
         staffMatch = isUnassignedForMyDept;
      } else if (staffFilter === userStaffName) {
         staffMatch = isMyTicket;
      } else {
         staffMatch = isMyTicket || isUnassignedForMyDept; 
      }
    }
    
    // Search filter
    const searchMatch = num.includes(searchTerm) || 
      (contacts[num]?.first_name && contacts[num].first_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (contacts[num]?.last_name && contacts[num].last_name.toLowerCase().includes(searchTerm.toLowerCase()));
    
    return statusMatch && deptMatch && staffMatch && searchMatch;
  });

  const handleSend = async (e) => {
    e.preventDefault();
    if ((!replyText.trim() && !selectedFile) || !selectedNumber) return;
    setIsSending(true);
    try {
      const isWhatsapp = selectedNumber.includes('whatsapp:');
      const sendMsg = httpsCallable(functions, 'sendMessage');
      await sendMsg({
        to: selectedNumber,
        body: replyText.trim(),
        isWhatsapp: isWhatsapp,
        isInternal: isInternalNote
      });
      setReplyText('');
      setSelectedFile(null);
      setIsInternalNote(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (error) {
      console.error('Send error:', error);
    } finally {
      setIsSending(false);
    }
  };

  const handleBroadcast = async (e) => {
    e.preventDefault();
    if (!broadcastText.trim()) return;
    setIsBroadcasting(true);
    try {
      const bcast = httpsCallable(functions, 'broadcast');
      const res = await bcast({ message: broadcastText, department: broadcastDept, sendAt: broadcastTime });
      const data = res.data;
      setBroadcastText('');
      setBroadcastTime('');
      setShowBroadcast(false);
      alert(data.scheduled ? `Broadcast scheduled for ${new Date(data.time).toLocaleString()}!` : 'Broadcast sent successfully!');
    } catch (error) {
      console.error('Broadcast error:', error);
      alert('Failed to send broadcast');
    } finally {
      setIsBroadcasting(false);
    }
  };

  const handleNewMessage = async (e) => {
    e.preventDefault();
    if (!newMsgPhone.trim() || !newMsgText.trim()) return;
    setIsSendingNewMsg(true);
    
    try {
      let formattedPhone = newMsgPhone.replace(/\D/g, ''); // strip non-digits
      if (formattedPhone.length === 10) {
        formattedPhone = '1' + formattedPhone;
      }
      if (!formattedPhone.startsWith('+')) {
        formattedPhone = '+' + formattedPhone;
      }

      const formData = new FormData();
      const finalTo = newMsgType === 'whatsapp' ? `whatsapp:${formattedPhone}` : formattedPhone;
      
      const sendMsg = httpsCallable(functions, 'sendMessage');
      await sendMsg({
        to: finalTo,
        body: newMsgText.trim(),
        isWhatsapp: newMsgType === 'whatsapp'
      });
      
      setNewMsgPhone('');
      setNewMsgText('');
      setNewMsgType('sms');
      setShowNewMessageModal(false);
      
      setSelectedNumber(finalTo);
      setCurrentView('inbox');
    } catch (error) {
      console.error('Error sending new message:', error);
      alert('Failed to send message: ' + error.message);
    } finally {
      setIsSendingNewMsg(false);
    }
  };

  const handleResolve = async (number) => {
    try {
      await fetch('http://localhost:3000/api/resolve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone_number: number })
      });
    } catch (error) {
      console.error('Resolve error:', error);
    }
  };

  const handleAssign = async (number, staffName) => {
    if (!staffName) return;
    
    try {
      await fetch('https://haconet-twilio-phone.onrender.com/api/assign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone_number: number, assigned_to: staffName })
      });
      
      // Update local state optimistically
      setContacts(curr => ({
        ...curr,
        [number]: { ...curr[number], assigned_to: staffName }
      }));
    } catch (error) {
      console.error('Assign error:', error);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!selectedNumber) return;
    setIsSavingProfile(true);
    try {
      await fetch('http://localhost:3000/api/update-contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone_number: selectedNumber, ...profileForm })
      });
      // Optimistic update
      setContacts(curr => ({
        ...curr,
        [selectedNumber]: { ...curr[selectedNumber], ...profileForm }
      }));
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    } catch (error) {
      console.error('Save profile error:', error);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();
    if (!newStaffName.trim() || !newStaffEmail.trim()) return;
    setIsAddingStaff(true);
    try {
      if (editingStaffId) {
        const { data, error } = await supabase.from('staff').update({
          name: newStaffName.trim(),
          email: newStaffEmail.trim(),
          role: newStaffRole,
          department: newStaffDepartment.length ? newStaffDepartment.join(', ') : 'All'
        }).eq('id', editingStaffId).select();
        
        if (error) throw error;
        if (data && data.length > 0) {
          setStaffList(curr => curr.map(s => s.id === editingStaffId ? data[0] : s).sort((a,b) => a.name.localeCompare(b.name)));
        }
      } else {
        const { data, error } = await supabase.from('staff').insert([{ 
          name: newStaffName.trim(),
          email: newStaffEmail.trim(),
          role: newStaffRole,
          department: newStaffDepartment.length ? newStaffDepartment.join(', ') : 'All'
        }]).select();
        
        if (error) throw error;
        if (data && data.length > 0) {
          setStaffList(curr => [...curr, data[0]].sort((a,b) => a.name.localeCompare(b.name)));
        }
      }
      
      setNewStaffName('');
      setNewStaffEmail('');
      setNewStaffRole('staff');
      setNewStaffDepartment(['All']);
      setEditingStaffId(null);
    } catch (error) {
      console.error('Add/Update staff error:', error);
      alert('Failed to save staff member.');
    } finally {
      setIsAddingStaff(false);
    }
  };

  const startEditingStaff = (staff) => {
    setEditingStaffId(staff.id);
    setNewStaffName(staff.name || '');
    setNewStaffEmail(staff.email || '');
    setNewStaffRole(staff.role || 'staff');
    setNewStaffDepartment(staff.department ? staff.department.split(',').map(d => d.trim()) : ['All']);
  };

  const handleDeleteStaff = async (id) => {
    if (!confirm('Are you sure you want to delete this staff member?')) return;
    try {
      const { error } = await supabase.from('staff').delete().eq('id', id);
      if (error) throw error;
      setStaffList(curr => curr.filter(s => s.id !== id));
    } catch (error) {
      console.error('Delete staff error:', error);
      alert('Failed to delete staff member.');
    }
  };

  const handleSaveIntake = async (e) => {
    e.preventDefault();
    if (!editingIntake) return;
    try {
      const finalNotes = editingIntake.staff_member 
        ? `[Staff: ${editingIntake.staff_member}]\n\n${editingIntake.notes || ''}`.trim()
        : editingIntake.notes;

      const { error } = await supabase.from('contacts').upsert({
        phone_number: editingIntake.phone_number,
        first_name: editingIntake.first_name,
        last_name: editingIntake.last_name,
        department: editingIntake.department,
        status: editingIntake.status,
        notes: finalNotes
      });
      if (error) throw error;
      setContacts(prev => ({ ...prev, [editingIntake.phone_number]: editingIntake }));
      setEditingIntake(null);
    } catch (err) {
      console.error('Error saving intake:', err);
      alert('Failed to save intake.');
    }
  };

  const handleTranslate = async (msgId, text, toLang) => {
    if (!text) return;
    setTranslatingId(msgId);
    try {
      const res = await fetch('http://localhost:3000/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
      const data = await res.json();
      setTranslations(prev => ({ ...prev, [msgId]: data.translation }));
    } catch (error) {
      console.error('Translate error:', error);
    } finally {
      setTranslatingId(null);
    }
  };

  const handleTranslateDraft = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    setIsTranslatingDraft(true);
    try {
      const res = await fetch('http://localhost:3000/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: replyText, target: 'creole' })
      });
      const data = await res.json();
      setReplyText(data.translation);
    } catch (error) {
      console.error('Translate Draft Error:', error);
    } finally {
      setIsTranslatingDraft(false);
    }
  };

  const chatMessages = messages.filter(m => m.sender_number === selectedNumber);

  const departments = ['All', 'Immigration', 'Educational Programs', 'Health', 'Cultural', 'Social Services', 'General'];
  
  const quickReplies = [
    "Biwo nou louvri lendi rive vandredi, soti 9Ã¨ nan maten pou rive 5Ã¨ nan aswÃ¨. (Office hours)",
    "AdrÃ¨s nou se 2020 Brice Rd, Suite 185, Reynoldsburg, OH 43068. (Address)",
    "Ãˆske ou ka ban nou non konplÃ¨ w ak dat nesans ou tanpri? (Ask for Name/DOB)",
    "Tanpri, Ã¨ske w ka voye yon mesaj vwa pou eksplike ka w la pi byen? (Ask for Voice Note)",
    "Youn nan ajan imigrasyon nou yo ap kontakte w byento. (Immigration Follow-up)",
    "KilÃ¨ ou ta renmen pran yon randevou pou Pwogram Edikatif la? (Educational Programs Appointment)",
    "Pou kesyon sante a, Ã¨ske ou gen asirans medikal? (Health Insurance Ask)",
    "MÃ¨si paske w kontakte Haconet! Kijan nou ka ede w jodi a? (Greeting)"
  ];

  const exportToCSV = () => {
    const headers = ['Phone Number', 'First Name', 'Last Name', 'Email', 'Address', 'Department', 'Notes'];
    const rows = Object.values(contacts).map(c => [
      c.phone_number || '',
      c.first_name || '',
      c.last_name || '',
      c.email || '',
      c.address || '',
      c.department || '',
      (c.notes || '').replace(/\n/g, ' ')
    ]);
    
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += headers.join(',') + '\r\n';
    rows.forEach(row => {
      const escapedRow = row.map(cell => `"${cell.replace(/"/g, '""')}"`);
      csvContent += escapedRow.join(',') + '\r\n';
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `haconet_contacts_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToPDF = () => {
    const printWindow = window.open('', '', 'height=800,width=1000');
    printWindow.document.write('<html><head><title>Haconet Intakes Export</title>');
    printWindow.document.write('<style>table { width: 100%; border-collapse: collapse; font-family: sans-serif; font-size: 12px; } th, td { border: 1px solid #ddd; padding: 8px; text-align: left; } th { background-color: #f2f2f2; color: #333; } h2 { font-family: sans-serif; color: #333; }</style>');
    printWindow.document.write('</head><body>');
    printWindow.document.write('<h2>Haconet Client Intakes</h2>');
    printWindow.document.write('<table><thead><tr><th>Name</th><th>Phone</th><th>Email</th><th>Address</th><th>Department</th><th>Notes</th></tr></thead><tbody>');
    
    Object.values(contacts).forEach(c => {
      const name = `${c.first_name || ''} ${c.last_name || ''}`.trim() || '-';
      const phone = c.phone_number || '';
      const email = c.email || '';
      const address = c.address || '';
      const dept = c.department || '';
      const notes = c.notes || '';
      printWindow.document.write(`<tr><td>${name}</td><td>${phone}</td><td>${email}</td><td>${address}</td><td>${dept}</td><td>${notes}</td></tr>`);
    });
    
    printWindow.document.write('</tbody></table>');
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (authLoading) {
    return <div style={{display: 'flex', height: '100vh', justifyContent: 'center', alignItems: 'center', background: '#0f172a', color: 'white'}}>Loading...</div>;
  }

  if (!session) {
    return (
      <div className="login-container">
        <div className="login-box">
          <img src={`${import.meta.env.BASE_URL}logo.jpg.jpg`} alt="Haconet Logo" className="login-logo" />
          <h2>Staff Login</h2>
          <p>Sign in with your Google account to access your queue.</p>
          <button 
            className="login-btn" 
            style={{marginTop: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10}}
            onClick={async () => {
              const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } });
              if (error) setLoginError(true);
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24"><path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            Sign in with Google
          </button>
          {loginError && <p className="login-error" style={{marginTop: 10}}>Error signing in. Please try again.</p>}
        </div>
      </div>
    );
  }

  // If session exists but role not fetched yet
  if (!userRole) {
    return <div style={{display: 'flex', height: '100vh', justifyContent: 'center', alignItems: 'center', background: '#0f172a', color: 'white'}}>Loading Profile...</div>;
  }

  // Pending Approval Screen
  if (userRole === 'pending') {
    return (
      <div className="login-container">
        <div className="login-box" style={{textAlign: 'center', padding: '40px'}}>
          <img src={`${import.meta.env.BASE_URL}logo.jpg.jpg`} alt="Haconet Logo" className="login-logo" style={{margin: '0 auto 20px'}} />
          <h2>Pending Approval</h2>
          <p style={{marginTop: '20px', color: '#94a3b8'}}>Your account has been created but is pending administrator approval.</p>
          <p style={{marginTop: '10px', color: '#94a3b8'}}>Please contact an admin to grant you access to the dashboard.</p>
          <button 
            className="btn-secondary" 
            style={{marginTop: 30, color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.3)'}}
            onClick={handleLogout}
          >
            <LogOut size={16} style={{marginRight: '6px'}}/> Logout
          </button>
        </div>
      </div>
    );
  }



  return (
    <div className="dashboard-layout">
      
      {/* TOP HORIZONTAL NAV */}
      <header className="top-nav">
        <div 
          className="nav-brand" 
          onClick={() => window.location.href = 'https://haconet.org'}
          style={{ cursor: 'pointer' }}
          title="Return to Homepage"
        >
          <img src={`${import.meta.env.BASE_URL}logo.jpg.jpg`} alt="Haconet Logo" className="brand-logo" />
          <span>Haconet Inbox</span>
        </div>
        
        <div className="nav-tabs">
          {departments.map(dept => {
            const userDepts = userDepartment === 'All' ? ['All'] : userDepartment.split(',').map(d => d.trim());
            if (userRole !== 'admin' && !userDepts.includes('All') && !userDepts.includes(dept) && dept !== 'All') return null;
            return (
              <button 
                key={dept} 
                className={`tab-btn ${departmentFilter === dept ? 'active' : ''}`}
                onClick={() => {
                  setDepartmentFilter(dept);
                  setSelectedNumber(null); // Clear selection on dept switch
                }}
              >
                {dept}
              </button>
            );
          })}
        </div>
        
        <div className="nav-actions">
          {currentView === 'inbox' ? (
            <>
              {userRole === 'admin' && (
                <button className="btn-secondary" onClick={() => setShowStaffModal(true)} style={{marginRight: 8}}>
                  <User size={16} /> Manage Staff
                </button>
              )}
              <button className="btn-secondary" onClick={() => setCurrentView('tools')} style={{marginRight: 8}}>
                <Briefcase size={16} /> Tools
              </button>
              <button className="btn-secondary" onClick={() => setCurrentView('analytics')} style={{marginRight: 8}}>
                <BarChart size={16} /> Analytics
              </button>
              <button className="btn-secondary" onClick={() => setCurrentView('toy-giveaway')} style={{marginRight: 8, background: 'rgba(239, 68, 68, 0.15)', borderColor: 'rgba(239, 68, 68, 0.4)', color: '#fca5a5'}}>
                <Gift size={16} /> Toys Giveaway
              </button>
              <button className="btn-secondary" onClick={() => setCurrentView('directory')}>
                <Users size={16} /> Client Intakes
              </button>
            </>
          ) : (
            <button className="btn-secondary" onClick={() => setCurrentView('inbox')}>
              <ArrowLeft size={16} /> Back to Inbox
            </button>
          )}
          <button className="btn-send-glass" onClick={() => setShowNewMessageModal(true)} style={{marginRight: 8, padding: '6px 12px', fontSize: 13, height: 'auto', display: 'flex', alignItems: 'center'}}>
            <MessageSquarePlus size={16} style={{marginRight: 6}} /> New Message
          </button>
          {userRole !== 'volunteer' && (
            <button className="btn-broadcast-header" onClick={() => setShowBroadcast(true)} style={{marginRight: 8}}>
              <Megaphone size={16} /> Broadcast
            </button>
          )}
          <button className="btn-secondary" onClick={() => {
            if (Notification.permission !== "granted") {
              Notification.requestPermission().then(perm => {
                if(perm === "granted") new Notification("Notifications Enabled!", { body: "You will now receive alerts for new messages." });
              });
            } else {
              new Notification("Test Notification", { body: "Push notifications are working perfectly!" });
              audioRef.current?.play().catch(() => {});
            }
          }} style={{marginRight: 8, color: '#fbbf24'}}>
            <BellRing size={16} /> Test Alert
          </button>
          <button className="btn-secondary" onClick={handleLogout} style={{color: '#ef4444'}}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </header>

      {/* MAIN CONTENT SPLIT */}
      <div className="main-content">
        
        {/* INNER SIDEBAR (CONTACTS) */}
        <div className={`inbox-sidebar ${selectedNumber ? 'mobile-hidden' : ''}`}>
          <div className="inbox-header">
            <input 
              type="text" 
              className="search-input-glass" 
              placeholder="Search name or phone..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
            <div className="pill-tabs" style={{ marginTop: '12px' }}>
              <button className={filter === 'unread' ? 'active' : ''} onClick={() => setFilter('unread')}>Unread</button>
              <button className={filter === 'resolved' ? 'active' : ''} onClick={() => setFilter('resolved')}>Resolved</button>
              <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All Status</button>
            </div>
            
            <div style={{ marginTop: '12px', padding: '0 10px' }}>
              <select 
                className="glass-input" 
                style={{ width: '100%', padding: '6px', fontSize: 13, background: 'rgba(255,255,255,0.05)', color: 'white' }}
                value={staffFilter}
                onChange={(e) => setStaffFilter(e.target.value)}
              >
                {userRole === 'admin' ? (
                  <option value="All" style={{color: '#000'}}>All Staff</option>
                ) : null}
                
                {userRole !== 'admin' ? (
                  <option value="My Tickets & Unassigned" style={{color: '#000'}}>My Tickets & Unassigned</option>
                ) : null}
                
                <option value="Unassigned" style={{color: '#000'}}>Unassigned (My Dept)</option>
                
                {userRole !== 'admin' ? (
                  <option value={userStaffName} style={{color: '#000'}}>My Tickets Only</option>
                ) : (
                  staffList.map(staff => (
                    <option key={staff.id} value={staff.name} style={{color: '#000'}}>{staff.name}</option>
                  ))
                )}
              </select>
            </div>
          </div>

          <div className="contact-list">
            {filteredNumbers.map(number => (
              <div 
                key={number} 
                className={`contact-item ${selectedNumber === number ? 'active' : ''}`}
                onClick={() => setSelectedNumber(number)}
              >
                <div className="avatar-glass">
                  <User size={20} />
                </div>
                <div className="contact-info">
                  <div className="contact-number">
                    {contacts[number]?.first_name ? `${contacts[number].first_name} ${contacts[number].last_name || ''}` : number}
                    {departmentFilter === 'All' && contacts[number] && contacts[number].department && (
                      <span className="mini-badge">{contacts[number].department}</span>
                    )}
                    {contacts[number] && contacts[number].priority === 'Urgent' && (
                      <span className="mini-badge" style={{backgroundColor: 'rgba(239,68,68,0.2)', color: '#ef4444'}}>Urgent</span>
                    )}
                    {contacts[number] && contacts[number].tags && (
                      <span className="mini-badge" style={{backgroundColor: 'rgba(59,130,246,0.2)', color: '#3b82f6'}}>{contacts[number].tags}</span>
                    )}
                    {contacts[number] && !contacts[number].bot_active && (
                      <span className="paused-dot" title="Bot Paused"></span>
                    )}
                  </div>
                  <div className="contact-preview">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                      {contacts[number]?.first_name && <span style={{fontSize: '11px', opacity: 0.5}}>{number}</span>}
                      {contacts[number]?.last_message_at && (
                        <span style={{fontSize: '11px', opacity: 0.5}}>
                          {new Date(contacts[number].last_message_at).toLocaleString([], {month: 'short', day: 'numeric'})}
                        </span>
                      )}
                    </div>
                    <div style={{overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '100%', fontSize: '13px'}}>
                      {messages.filter(m => m.sender_number === number).slice(-1)[0]?.body || 'Media attached'}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {filteredNumbers.length === 0 && (
              <div className="empty-state-small">
                <Info size={24} style={{marginBottom: 8, opacity: 0.5}} />
                <p>No conversations found.</p>
              </div>
            )}
          </div>
        </div>

        {/* CHAT AREA */}
        <div className={`chat-area ${!selectedNumber ? 'mobile-hidden' : ''}`}>
          {selectedNumber ? (
            <>
              <div className="chat-header">
                <div className="chat-header-info">
                  <button className="btn-mobile-back" onClick={() => setSelectedNumber(null)}>
                    <ArrowLeft size={20} />
                  </button>
                  <div className="avatar-glass"><User size={24} /></div>
                  <h3>
                    {contacts[selectedNumber]?.first_name 
                      ? `${contacts[selectedNumber].first_name} ${contacts[selectedNumber].last_name || ''}` 
                      : selectedNumber}
                  </h3>
                  {contacts[selectedNumber] && contacts[selectedNumber].department && (
                    <span className="dept-badge-glass">{contacts[selectedNumber].department}</span>
                  )}
                  {contacts[selectedNumber] && !contacts[selectedNumber].bot_active && (
                    <span className="dept-badge-glass warning">ðŸ¤– Bot Paused</span>
                  )}
                </div>
                <div className="chat-header-actions">
                  <select 
                    className="glass-input" 
                    style={{marginRight: 8, padding: '4px 8px', fontSize: 12, height: 32, cursor: 'pointer', background: contacts[selectedNumber]?.assigned_to ? 'rgba(52,211,153,0.1)' : 'rgba(255,255,255,0.05)', color: contacts[selectedNumber]?.assigned_to ? '#34d399' : 'white', border: contacts[selectedNumber]?.assigned_to ? '1px solid rgba(52,211,153,0.3)' : '1px solid rgba(255,255,255,0.1)'}}
                    value={contacts[selectedNumber]?.assigned_to || ''}
                    onChange={(e) => handleAssign(selectedNumber, e.target.value)}
                  >
                    <option value="" disabled>ðŸ‘¤ Assign Ticket</option>
                    {staffList.map(staff => (
                      <option key={staff.id} value={staff.name} style={{color: '#000'}}>{staff.name}</option>
                    ))}
                  </select>
                  <button 
                    onClick={() => {
                      const contact = contacts[selectedNumber] || { phone_number: selectedNumber, first_name: '', last_name: '', department: 'General', status: 'unread', notes: '' };
                      const initialNotes = contact.notes || '';
                      let parsedStaff = '';
                      let actualNotes = initialNotes;
                      if (initialNotes.startsWith('[Staff: ')) {
                        const endBracket = initialNotes.indexOf(']');
                        if (endBracket !== -1) {
                          parsedStaff = initialNotes.substring(8, endBracket);
                          actualNotes = initialNotes.substring(endBracket + 1).trim();
                        }
                      }
                      setEditingIntake({ ...contact, staff_member: parsedStaff, notes: actualNotes });
                    }}
                    style={{ padding: '6px 12px', background: 'linear-gradient(90deg, #3b82f6, #6366f1)', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold', marginRight: '8px' }}>
                    📝 Update Intake
                  </button>
                  <button className="btn-resolve-glass" onClick={() => handleResolve(selectedNumber)}>
                    <CheckCircle size={16} /> Mark Resolved
                  </button>
                </div>
              </div>
              
              <div className="messages-container">
                {chatMessages.map(msg => (
                  <div key={msg.id} className={`message-wrapper ${msg.direction === 'internal_note' ? 'outbound internal_note' : msg.direction}`}>
                    <div className={`message-bubble ${msg.direction === 'internal_note' ? 'outbound internal_note' : msg.direction}`}>
                      {msg.body && (
                        <p>
                          {msg.direction === 'internal_note' && <Lock size={12} style={{marginRight: 6, opacity: 0.6}}/>}
                          {msg.body}
                        </p>
                      )}
                      {msg.media_url && msg.media_type && msg.media_type.startsWith('audio/') && (
                        <audio controls src={`https://haconet-twilio-phone.onrender.com/api/media?url=${encodeURIComponent(msg.media_url)}`} className="audio-player" />
                      )}
                      {msg.media_url && msg.media_type && msg.media_type.startsWith('image/') && (
                        <img src={`https://haconet-twilio-phone.onrender.com/api/media?url=${encodeURIComponent(msg.media_url)}`} alt="attachment" className="image-attachment" />
                      )}
                      {msg.media_url && msg.media_type && !msg.media_type.startsWith('audio/') && !msg.media_type.startsWith('image/') && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px', background: 'rgba(255,255,255,0.1)', borderRadius: '8px', marginTop: '8px' }}>
                          <Paperclip size={20} />
                          <span>Document Attached</span>
                        </div>
                      )}
                      {msg.media_url && !msg.media_type && (
                        <img src={msg.media_url} alt="outbound attachment" className="image-attachment" style={{ maxWidth: '100%', borderRadius: '8px', marginTop: '8px' }} />
                      )}

                      {msg.media_url && (
                        <div style={{ marginTop: '4px' }}>
                          <a 
                            href={msg.direction === 'inbound' ? `https://haconet-twilio-phone.onrender.com/api/media?url=${encodeURIComponent(msg.media_url)}` : msg.media_url}
                            target="_blank" 
                            rel="noopener noreferrer" 
                            download 
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: 'var(--primary)', textDecoration: 'none' }}
                          >
                            <Download size={14} /> Download File
                          </a>
                        </div>
                      )}
                      
                      {translations[msg.id] && (
                        <div className="translation-box">
                          <strong>English:</strong> {translations[msg.id]}
                        </div>
                      )}
                      
                      <div className="message-footer">
                        {msg.direction === 'inbound' && msg.body && (
                          <button 
                            className="btn-translate-glass" 
                            onClick={() => handleTranslate(msg.id, msg.body)}
                            disabled={translatingId === msg.id || translations[msg.id]}
                          >
                            {translatingId === msg.id ? 'Translating...' : 'A/æ–‡ Translate'}
                          </button>
                        )}
                        <span className="timestamp">
                          <Clock size={10} style={{ marginRight: '4px' }}/>
                          {new Date(msg.created_at).toLocaleString([], {month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit'})}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
              
              <div className="chat-input-container">
                <div className="quick-replies">
                  {(() => {
                    const dept = (contacts[selectedNumber]?.department || 'General').toLowerCase();
                    let replies = [];
                    if (dept.includes('immigration')) {
                      replies = [
                        "Our address is 2020 Brice Rd, Suite 185, Reynoldsburg, OH 43068.",
                        "What is your Alien Registration Number (A-Number)?",
                        "Are you inquiring about TPS, Asylum, or a Work Permit?",
                        "Please bring your passport and any immigration documents to your appointment.",
                        "Do you have an upcoming immigration court date?",
                        "We provide assistance with filling out the I-589 asylum application.",
                        "What country did you immigrate from?",
                        "We have lawyers available for consultation next week."
                      ];
                    } else if (dept.includes('educational')) {
                      replies = [
                        "Our address is 2020 Brice Rd, Suite 185, Reynoldsburg, OH 43068.",
                        "What is your current English speaking level (Beginner/Intermediate/Advanced)?",
                        "Our Educational Programs classes are held on Tuesday and Thursday evenings.",
                        "Would you like to register for the next Educational Programs session?",
                        "Do you need childcare during Educational Programs classes?",
                        "Have you taken an Educational Programs assessment test with us before?",
                        "Our Educational Programs is entirely free of charge."
                      ];
                    } else if (dept.includes('health')) {
                      replies = [
                        "Our address is 2020 Brice Rd, Suite 185, Reynoldsburg, OH 43068.",
                        "Do you have any current medical insurance (Medicaid/Medicare)?",
                        "We can help you schedule an appointment with a local clinic.",
                        "Is this a medical emergency? If yes, please call 911.",
                        "Are you experiencing any specific symptoms right now?",
                        "We can assist with Medicaid and food stamp applications.",
                        "Do you need a list of free medical clinics in the Columbus area?"
                      ];
                    } else if (dept.includes('cultural')) {
                      replies = [
                        "Our address is 2020 Brice Rd, Suite 185, Reynoldsburg, OH 43068.",
                        "Are you interested in our upcoming community events?",
                        "We offer cultural orientation sessions every month.",
                        "Would you like to volunteer with Haconet?",
                        "Would you like to join our community WhatsApp group?",
                        "We offer job placement and resume building workshops."
                      ];
                    } else if (dept.includes('social services')) {
                      replies = [
                        "Our address is 2020 Brice Rd, Suite 185, Reynoldsburg, OH 43068.",
                        "How can our social services team assist you?",
                        "We can help with applying for benefits and local assistance programs.",
                        "Would you like to schedule an appointment with a social worker?",
                        "Do you need help with housing or food assistance?"
                      ];
                    } else {
                      // General / Other
                      replies = [
                        "Our address is 2020 Brice Rd, Suite 185, Reynoldsburg, OH 43068.",
                        "How can Haconet assist you today?",
                        "Our office hours are Monday to Friday, 9am to 5pm.",
                        "Could you please provide your full name?",
                        "Could you please provide your email address?",
                        "A staff member is reviewing your message and will be with you shortly."
                      ];
                    }
                    return replies.map((text, idx) => (
                      <button key={idx} className="quick-reply-btn" onClick={() => setReplyText(text)}>
                        {text}
                      </button>
                    ));
                  })()}
                </div>
                <form className="chat-input-glass" onSubmit={handleSend} style={{ backgroundColor: isInternalNote ? 'rgba(234, 179, 8, 0.15)' : undefined, border: isInternalNote ? '1px solid rgba(234, 179, 8, 0.4)' : undefined, position: 'relative' }}>
                  <input 
                    type="file" 
                    style={{ display: 'none' }} 
                    ref={fileInputRef} 
                    onChange={(e) => setSelectedFile(e.target.files[0])}
                  />
                  <button 
                    type="button" 
                    className="btn-translate-outbound" 
                    onClick={() => setIsInternalNote(!isInternalNote)}
                    title="Toggle Internal Note"
                    style={{ padding: '8px', background: isInternalNote ? 'rgba(234, 179, 8, 0.2)' : undefined, color: isInternalNote ? '#eab308' : undefined }}
                  >
                    <Lock size={18} />
                  </button>
                  <button 
                    type="button" 
                    className="btn-translate-outbound" 
                    onClick={() => fileInputRef.current?.click()}
                    title="Attach File"
                    style={{ padding: '8px' }}
                  >
                    <Paperclip size={18} />
                  </button>
                  <button 
                    type="button" 
                    className="btn-translate-outbound" 
                    onClick={handleTranslateDraft}
                    disabled={isTranslatingDraft || !replyText.trim()}
                    title="Translate to Haitian Creole"
                  >
                    {isTranslatingDraft ? '...' : 'æ–‡ Creole'}
                  </button>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: '12px' }}>
                    {isInternalNote && (
                      <div style={{ fontSize: '0.7rem', color: '#eab308', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 'bold', marginBottom: 2 }}>Internal Note (Hidden from client)</div>
                    )}
                    {selectedFile && (
                      <div style={{ fontSize: '0.8rem', color: 'var(--primary)', marginBottom: '4px' }}>
                        ðŸ“Ž {selectedFile.name} 
                        <span style={{ cursor: 'pointer', marginLeft: '8px', opacity: 0.7 }} onClick={() => { setSelectedFile(null); if(fileInputRef.current) fileInputRef.current.value = ''; }}>âœ–</span>
                      </div>
                    )}
                    <input 
                      type="text" 
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Type a message (or type in English and translate)..." 
                      disabled={isSending}
                      style={{ width: '100%', border: 'none', outline: 'none', background: 'transparent' }}
                    />
                  </div>
                  <button type="submit" disabled={isSending || (!replyText.trim() && !selectedFile)} className="send-btn-glass">
                    <Send size={18} />
                  </button>
                </form>
              </div>
            </>
          ) : (
          <div className="empty-state-glass" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '30px' }}>
              <div style={{ textAlign: 'center' }}>
                <h2 style={{ fontSize: '32px', marginBottom: '10px', background: 'linear-gradient(to right, #60a5fa, #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  {departmentFilter === 'All' ? 'Haconet Command Center' : `${departmentFilter} Hub`}
                </h2>
                <p style={{ color: '#94a3b8', fontSize: '16px' }}>
                  {departmentFilter === 'All' && 'Select a conversation from the sidebar, or jump into your daily tasks.'}
                  {departmentFilter === 'Immigration' && 'Access Appointment Booking and Document Generators in Management Tools.'}
                  {departmentFilter === 'Educational Programs' && 'Access Events & Workshops and Resource Library in Management Tools.'}
                  {departmentFilter === 'Health' && 'Access Client Intakes and Partner Directory in Management Tools.'}
                  {departmentFilter === 'Cultural' && 'Access Events & Workshops and Volunteer Timesheets in Management Tools.'}
                  {departmentFilter === 'Social Services' && 'Access Financial Assistance and Inventory Manager in Management Tools.'}
                  {departmentFilter === 'General' && 'Access Staff Scheduler and Tasks & Follow-ups in Management Tools.'}
                </p>
              </div>

              <div style={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
                <button 
                  onClick={() => setCurrentView('analytics')}
                  style={{ padding: '20px 30px', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.3)', borderRadius: '12px', color: 'white', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', transition: 'all 0.2s' }}
                  onMouseOver={(e) => e.currentTarget.style.background = 'rgba(59, 130, 246, 0.2)'}
                  onMouseOut={(e) => e.currentTarget.style.background = 'rgba(59, 130, 246, 0.1)'}
                >
                  <BarChart2 size={32} color="#60a5fa" />
                  <span style={{ fontSize: '16px', fontWeight: 'bold' }}>View Analytics</span>
                </button>

                <button 
                  onClick={() => setCurrentView('tools')}
                  style={{ padding: '20px 30px', background: 'rgba(168, 85, 247, 0.1)', border: '1px solid rgba(168, 85, 247, 0.3)', borderRadius: '12px', color: 'white', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', transition: 'all 0.2s' }}
                  onMouseOver={(e) => e.currentTarget.style.background = 'rgba(168, 85, 247, 0.2)'}
                  onMouseOut={(e) => e.currentTarget.style.background = 'rgba(168, 85, 247, 0.1)'}
                >
                  <Wrench size={32} color="#c084fc" />
                  <span style={{ fontSize: '16px', fontWeight: 'bold' }}>Management Tools</span>
                </button>

                <button 
                  onClick={() => setCurrentView('directory')}
                  style={{ padding: '20px 30px', background: 'rgba(34, 197, 94, 0.1)', border: '1px solid rgba(34, 197, 94, 0.3)', borderRadius: '12px', color: 'white', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', transition: 'all 0.2s' }}
                  onMouseOver={(e) => e.currentTarget.style.background = 'rgba(34, 197, 94, 0.2)'}
                  onMouseOut={(e) => e.currentTarget.style.background = 'rgba(34, 197, 94, 0.1)'}
                >
                  <FileText size={32} color="#4ade80" />
                  <span style={{ fontSize: '16px', fontWeight: 'bold' }}>Client Intakes</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* CRM SIDEBAR */}
        {selectedNumber && currentView === 'inbox' && (
          <div className="crm-sidebar mobile-hidden">
            <div className="crm-header">
              <h3>Contact Info</h3>
            </div>
            <form className="crm-form" onSubmit={handleSaveProfile}>
              <div className="form-group">
                <label>First Name</label>
                <input 
                  type="text" 
                  value={profileForm.first_name} 
                  onChange={e => setProfileForm({...profileForm, first_name: e.target.value})}
                  placeholder="First Name"
                />
              </div>
              <div className="form-group">
                <label>Last Name</label>
                <input 
                  type="text" 
                  value={profileForm.last_name} 
                  onChange={e => setProfileForm({...profileForm, last_name: e.target.value})}
                  placeholder="Last Name"
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input 
                  type="email" 
                  value={profileForm.email} 
                  onChange={e => setProfileForm({...profileForm, email: e.target.value})}
                  placeholder="Email Address"
                />
              </div>
              <div className="form-group">
                <label>Address</label>
                <input 
                  type="text" 
                  value={profileForm.address} 
                  onChange={e => setProfileForm({...profileForm, address: e.target.value})}
                  placeholder="Home or Mailing Address"
                />
              </div>
              <div className="form-group">
                <label>Priority</label>
                <select 
                  value={profileForm.priority} 
                  onChange={e => setProfileForm({...profileForm, priority: e.target.value})}
                  style={{ background: 'rgba(0, 0, 0, 0.2)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '10px 12px', color: 'var(--text-main)', fontSize: '13px', outline: 'none' }}
                >
                  <option value="Normal">Normal</option>
                  <option value="Urgent">Urgent</option>
                  <option value="Low">Low</option>
                </select>
              </div>
              <div className="form-group">
                <label>Tags (Comma separated)</label>
                <input 
                  type="text" 
                  value={profileForm.tags} 
                  onChange={e => setProfileForm({...profileForm, tags: e.target.value})}
                  placeholder="e.g. Donor, Needs Follow-up"
                />
              </div>
              <div className="form-group">
                <label>Notes</label>
                <textarea 
                  value={profileForm.notes} 
                  onChange={e => setProfileForm({...profileForm, notes: e.target.value})}
                  placeholder="Additional context..."
                  rows="5"
                />
              </div>
              <button 
                type="submit" 
                className="btn-save-crm" 
                disabled={isSavingProfile}
                style={{ backgroundColor: saveSuccess ? '#10b981' : '' }}
              >
                {isSavingProfile ? 'Saving...' : saveSuccess ? 'âœ“ Saved!' : 'Save Profile'}
              </button>
            </form>
          </div>
        )}
      </div>

      {/* CONTACTS DIRECTORY OVERLAY */}
      {currentView === 'directory' && (
        <div className="directory-overlay" style={{ background: 'var(--bg-dark)', padding: '32px', overflowY: 'auto' }}>
          <div className="directory-header" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '16px', marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '8px', color: '#f8fafc' }}>
                Client Intakes & Case Management
              </h2>
              <p style={{ opacity: 0.7, fontSize: '15px', color: '#cbd5e1' }}>
                Track and manage people assisted by your department.
              </p>
            </div>
            {userRole !== 'volunteer' && (
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <input 
                  type="text" 
                  placeholder="Search Name or Phone..." 
                  value={intakeSearch}
                  onChange={e => setIntakeSearch(e.target.value)}
                  style={{ padding: '10px 16px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.2)', color: 'white', width: '220px' }}
                />
                <button onClick={() => setEditingIntake({ isNew: true, phone_number: '', first_name: '', last_name: '', department: userDepartment === 'All' ? 'General' : userDepartment.split(',')[0].trim(), status: 'unread', notes: '', staff_member: '' })} style={{ padding: '10px 20px', background: 'linear-gradient(90deg, #10b981, #059669)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold' }}>
                  <Users size={18} /> + New Walk-in
                </button>
                <button onClick={exportToCSV} style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Download size={18} /> Export List
                </button>
                <button onClick={exportToPDF} style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FileText size={18} /> Export PDF
                </button>
              </div>
            )}
          </div>

          <div style={{ background: 'linear-gradient(145deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.01) 100%)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', overflowY: 'auto', flex: 1 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', color: 'white' }}>
              <thead style={{ position: 'sticky', top: 0, zIndex: 10 }}>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', background: 'rgba(15, 23, 42, 0.95)', backdropFilter: 'blur(10px)', textAlign: 'left' }}>
                  <th style={{ padding: '16px 24px', fontWeight: '600', color: '#94a3b8' }}>Client Name</th>
                  <th style={{ padding: '16px 24px', fontWeight: '600', color: '#94a3b8' }}>Phone / ID</th>
                  <th style={{ padding: '16px 24px', fontWeight: '600', color: '#94a3b8' }}>Department</th>
                  <th style={{ padding: '16px 24px', fontWeight: '600', color: '#94a3b8' }}>Status</th>
                  <th style={{ padding: '16px 24px', fontWeight: '600', color: '#94a3b8' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {Object.values(contacts)
                  .filter(c => {
                    const userDepts = userDepartment === 'All' ? ['All'] : userDepartment.split(',').map(d => d.trim());
                    if (userRole !== 'admin' && !userDepts.includes('All') && !userDepts.includes(c.department)) return false;
                    
                    if (intakeSearch.trim() !== '') {
                      const searchLower = intakeSearch.toLowerCase();
                      const fullName = `${c.first_name || ''} ${c.last_name || ''}`.toLowerCase();
                      if (!fullName.includes(searchLower) && !(c.phone_number || '').toLowerCase().includes(searchLower)) {
                        return false;
                      }
                    }
                    return true;
                  })
                  .map(contact => {
                    let statusBadge = { bg: 'rgba(239,68,68,0.2)', color: '#ef4444', text: 'Needs Help' };
                    if (contact.status === 'read' || contact.status === 'in-progress') statusBadge = { bg: 'rgba(234,179,8,0.2)', color: '#eab308', text: 'In Progress' };
                    if (contact.status === 'resolved' || contact.status === 'helped') statusBadge = { bg: 'rgba(34,197,94,0.2)', color: '#22c55e', text: 'Helped' };

                    return (
                      <tr key={contact.phone_number} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                        <td style={{ padding: '16px 24px' }}>
                          <div style={{ fontWeight: '500' }}>{contact.first_name || contact.last_name ? `${contact.first_name || ''} ${contact.last_name || ''}` : '-'}</div>
                        </td>
                        <td style={{ padding: '16px 24px', color: '#cbd5e1' }}>{contact.phone_number}</td>
                        <td style={{ padding: '16px 24px' }}>
                          <span style={{ padding: '4px 10px', borderRadius: '999px', background: 'rgba(59,130,246,0.2)', color: '#60a5fa', fontSize: '13px' }}>
                            {contact.department || 'Unassigned'}
                          </span>
                        </td>
                        <td style={{ padding: '16px 24px' }}>
                          <span style={{ padding: '4px 10px', borderRadius: '999px', background: statusBadge.bg, color: statusBadge.color, fontSize: '13px', fontWeight: '500' }}>
                            {statusBadge.text}
                          </span>
                        </td>
                        <td style={{ padding: '16px 24px' }}>
                          <button 
                            onClick={() => {
                              const initialNotes = contact.notes || '';
                              let parsedStaff = '';
                              let actualNotes = initialNotes;
                              if (initialNotes.startsWith('[Staff: ')) {
                                const endBracket = initialNotes.indexOf(']');
                                if (endBracket !== -1) {
                                  parsedStaff = initialNotes.substring(8, endBracket);
                                  actualNotes = initialNotes.substring(endBracket + 1).trim();
                                }
                              }
                              setEditingIntake({ ...contact, staff_member: parsedStaff, notes: actualNotes });
                            }}
                            style={{ padding: '6px 16px', background: 'transparent', border: '1px solid rgba(255,255,255,0.3)', color: 'white', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' }}>
                            Update Intake
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                {Object.values(contacts).length === 0 && (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '48px', color: '#64748b' }}>
                      No clients found for your department.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Intake Edit Modal */}
          {editingIntake && (
            <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}>
              <div style={{ background: '#1e293b', width: '500px', borderRadius: '16px', padding: '32px', boxShadow: '0 20px 40px rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.1)' }}>
                <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: 'white', marginBottom: '24px' }}>{editingIntake.isNew ? 'New Manual Intake' : 'Update Client Intake'}</h3>
                <form onSubmit={handleSaveIntake}>
                  {editingIntake.isNew && (
                    <div style={{ marginBottom: '16px' }}>
                      <label style={{ display: 'block', color: '#94a3b8', fontSize: '13px', marginBottom: '6px' }}>Phone Number or ID</label>
                      <input 
                        type="text" 
                        required
                        placeholder="e.g. 614-555-0192 or WalkIn-John"
                        value={editingIntake.phone_number || ''} 
                        onChange={e => setEditingIntake({...editingIntake, phone_number: e.target.value})}
                        style={{ width: '100%', padding: '10px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px' }}
                      />
                    </div>
                  )}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                    <div>
                      <label style={{ display: 'block', color: '#94a3b8', fontSize: '13px', marginBottom: '6px' }}>First Name</label>
                      <input 
                        type="text" 
                        value={editingIntake.first_name || ''} 
                        onChange={e => setEditingIntake({...editingIntake, first_name: e.target.value})}
                        style={{ width: '100%', padding: '10px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', color: '#94a3b8', fontSize: '13px', marginBottom: '6px' }}>Last Name</label>
                      <input 
                        type="text" 
                        value={editingIntake.last_name || ''} 
                        onChange={e => setEditingIntake({...editingIntake, last_name: e.target.value})}
                        style={{ width: '100%', padding: '10px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                    <div>
                      <label style={{ display: 'block', color: '#94a3b8', fontSize: '13px', marginBottom: '6px' }}>Department</label>
                      <select 
                        value={editingIntake.department || 'General'}
                        onChange={e => setEditingIntake({...editingIntake, department: e.target.value})}
                        style={{ width: '100%', padding: '10px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px' }}
                      >
                        {departments.filter(d => d !== 'All').map(d => (
                          <option key={d} value={d} style={{color: 'black'}}>{d}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', color: '#94a3b8', fontSize: '13px', marginBottom: '6px' }}>Assigned Staff Member</label>
                      <select 
                        value={editingIntake.staff_member || ''}
                        onChange={e => setEditingIntake({...editingIntake, staff_member: e.target.value})}
                        style={{ width: '100%', padding: '10px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px' }}
                      >
                        <option value="" style={{color: 'black'}}>-- Select Staff --</option>
                        {staffList.map(s => (
                          <option key={s.id} value={s.name || s.email} style={{color: 'black'}}>{s.name || s.email}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', color: '#94a3b8', fontSize: '13px', marginBottom: '6px' }}>Case Status</label>
                    <select 
                      value={['resolved', 'helped'].includes(editingIntake.status) ? 'resolved' : (['read', 'in-progress'].includes(editingIntake.status) ? 'read' : 'unread')}
                      onChange={e => setEditingIntake({...editingIntake, status: e.target.value})}
                      style={{ width: '100%', padding: '10px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px' }}
                    >
                      <option value="unread" style={{color: 'black'}}>Needs Help</option>
                      <option value="read" style={{color: 'black'}}>In Progress</option>
                      <option value="resolved" style={{color: 'black'}}>Helped / Resolved</option>
                    </select>
                  </div>

                  <div style={{ marginBottom: '24px' }}>
                    <label style={{ display: 'block', color: '#94a3b8', fontSize: '13px', marginBottom: '6px' }}>Service Provided (Notes)</label>
                    <textarea 
                      value={editingIntake.notes || ''} 
                      onChange={e => setEditingIntake({...editingIntake, notes: e.target.value})}
                      rows="4"
                      placeholder="What help was provided to this person?"
                      style={{ width: '100%', padding: '10px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px', resize: 'vertical' }}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                    <button type="button" onClick={() => setEditingIntake(null)} style={{ padding: '10px 20px', background: 'transparent', color: '#cbd5e1', border: 'none', cursor: 'pointer' }}>Cancel</button>
                    <button type="submit" style={{ padding: '10px 24px', background: 'linear-gradient(90deg, #3b82f6, #8b5cf6)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>Save Intake</button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MANAGEMENT TOOLS VIEW */}
      {currentView === 'toy-giveaway' && (
        <ToyGiveawayRegistrations />
      )}

      {currentView === 'tools' && (
        <ManagementTools departmentFilter={departmentFilter} />
      )}

      {/* ANALYTICS VIEW */}
      {currentView === 'analytics' && (
        <div className="directory-overlay" style={{ background: 'var(--bg-dark)', padding: '32px', overflowY: 'auto' }}>
          <div className="directory-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '16px', marginBottom: '32px' }}>
            <div>
              <h2 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '8px', color: '#f8fafc' }}>
                Community Impact & Analytics
              </h2>
              <p style={{ opacity: 0.7, fontSize: '15px', color: '#cbd5e1' }}>
                Tracking our reach and engagement across Haconet's non-profit services.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <select 
                value={analyticsTimeframe}
                onChange={e => setAnalyticsTimeframe(e.target.value)}
                style={{ padding: '10px 16px', background: 'rgba(0,0,0,0.2)', color: 'white', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', outline: 'none' }}>
                <option value="all" style={{color: 'black'}}>All Time</option>
                <option value="this_week" style={{color: 'black'}}>This Week (Last 7 Days)</option>
                <option value="last_week" style={{color: 'black'}}>Last Week (7-14 Days Ago)</option>
                <option value="last_30" style={{color: 'black'}}>Last 30 Days</option>
                <option value="custom" style={{color: 'black'}}>Custom Range</option>
              </select>
              {analyticsTimeframe === 'custom' && (
                <>
                  <input type="date" value={analyticsCustomStart} onChange={e => setAnalyticsCustomStart(e.target.value)} style={{ padding: '8px 12px', background: 'rgba(0,0,0,0.2)', color: 'white', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', outline: 'none', colorScheme: 'dark' }} />
                  <input type="date" value={analyticsCustomEnd} onChange={e => setAnalyticsCustomEnd(e.target.value)} style={{ padding: '8px 12px', background: 'rgba(0,0,0,0.2)', color: 'white', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', outline: 'none', colorScheme: 'dark' }} />
                </>
              )}
              <button 
                onClick={() => {
                  const dataRows = messages.filter(m => m.direction === 'inbound').map(m => {
                    let contact = contacts[m.sender_number];
                    const isImportedCall = m.body?.startsWith('Call log: ');
                    if (isImportedCall) {
                      const sid = m.body.replace('Call log: ', '');
                      const matchingContactKey = Object.keys(contacts).find(k => k.includes(sid));
                      if (matchingContactKey) {
                        contact = contacts[matchingContactKey];
                      }
                    }
                    const dept = contact?.department || 'General';
                    const name = contact?.first_name ? `${contact.first_name} ${contact.last_name || ''}` : (m.sender_number.includes('_') ? m.sender_number.split('_')[0] : m.sender_number);
                    const isCall = m.body?.toLowerCase().includes('voicemail') || m.media_type?.startsWith('audio') || m.body?.toLowerCase().includes('call');
                    
                    const type = isCall ? 'CALL' : 'TEXT';
                    const date = new Date(m.created_at).toLocaleString();
                    const text = (isCall && (!m.body || m.body.trim() === '' || isImportedCall)) ? 'Phone Call' : m.body;

                    return `"${date}","${type}","${name}","${dept}","${(text||'').replace(/"/g, '""')}"`;
                  });

                  const csvContent = ["Date,Type,Sender,Department,Message", ...dataRows].join('\n');
                  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                  const url = URL.createObjectURL(blob);
                  const link = document.createElement("a");
                  link.setAttribute("href", url);
                  link.setAttribute("download", "haconet_analytics.csv");
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                }}
                style={{ padding: '10px 20px', background: 'linear-gradient(90deg, #3b82f6, #8b5cf6)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
                Export to CSV
              </button>
            </div>
          </div>
          
          {(() => {
            const isWithinTimeframe = (dateStr) => {
              if (analyticsTimeframe === 'all') return true;
              if (!dateStr) return false;
              const dateObj = new Date(dateStr);
              if (analyticsTimeframe === 'custom') {
                const start = analyticsCustomStart ? new Date(analyticsCustomStart) : new Date(0);
                const end = analyticsCustomEnd ? new Date(analyticsCustomEnd) : new Date();
                end.setHours(23,59,59,999);
                return dateObj >= start && dateObj <= end;
              }
              const diffDays = (new Date() - dateObj) / (1000 * 60 * 60 * 24);
              if (analyticsTimeframe === 'this_week') return diffDays <= 7;
              if (analyticsTimeframe === 'last_week') return diffDays > 7 && diffDays <= 14;
              if (analyticsTimeframe === 'last_30') return diffDays <= 30;
              return true;
            };

            const filedIntakes = Object.values(contacts).filter(c => {
              const normalizedDept = getDept(c.department);
              if (departmentFilter !== 'All' && normalizedDept !== departmentFilter) return false;
              if (!isWithinTimeframe(c.last_updated)) return false;
              // A contact is considered a "filed intake" if a staff member has saved it 
              // with a name or notes, distinguishing it from an untouched inbound text.
              return !!(c.first_name || c.last_name || c.notes);
            });
            const filteredMessages = messages.filter(m => {
              if (!isWithinTimeframe(m.created_at)) return false;
              if (departmentFilter !== 'All') {
                const c = contacts[m.sender_number];
                if (!c || getDept(c.department) !== departmentFilter) return false;
              }
              return true;
            });

            const answeredCallsCount = filteredMessages.filter(m => m.direction === 'inbound' && m.body?.startsWith('Call log: ')).length;
            const missedCallsCount = filteredMessages.filter(m => m.direction === 'inbound' && m.body?.toLowerCase().includes('voicemail')).length;
            const textsCount = filteredMessages.filter(m => m.direction === 'inbound' && !(m.body?.toLowerCase().includes('voicemail') || m.body?.startsWith('Call log: '))).length;

            const last7Days = Array.from({length: 7}, (_, i) => {
              const d = new Date();
              d.setDate(d.getDate() - i);
              return {
                dateObj: d,
                name: d.toLocaleDateString([], { month: 'short', day: 'numeric' }),
                Calls: 0,
                Texts: 0
              };
            }).reverse();

            filteredMessages.filter(m => m.direction === 'inbound').forEach(m => {
              const msgDate = new Date(m.created_at);
              const dayData = last7Days.find(d => 
                d.dateObj.getDate() === msgDate.getDate() && 
                d.dateObj.getMonth() === msgDate.getMonth() && 
                d.dateObj.getFullYear() === msgDate.getFullYear()
              );
              if (dayData) {
                const isCall = m.body?.toLowerCase().includes('voicemail') || m.media_type?.startsWith('audio') || m.body?.toLowerCase().includes('call') || m.body?.startsWith('Call log: ');
                if (isCall) dayData.Calls++;
                else dayData.Texts++;
              }
            });

            const callStatusData = [
              { name: 'Answered', value: answeredCallsCount },
              { name: 'Missed', value: missedCallsCount }
            ];
            const COLORS = ['#10b981', '#ef4444'];

            return (
              <>
                {/* Key Metrics Row */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '24px', marginBottom: '32px' }}>
                  <div className="analytics-card glass-card" style={{ padding: '24px', textAlign: 'center', background: 'linear-gradient(145deg, rgba(59,130,246,0.15) 0%, rgba(37,99,235,0.05) 100%)', border: '1px solid rgba(59,130,246,0.3)', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.2)' }}>
                    <h3 style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px', color: '#93c5fd', marginBottom: '12px', fontWeight: 600 }}>Intakes Filed</h3>
                    <div style={{ fontSize: '42px', fontWeight: '800', color: '#bfdbfe' }}>{filedIntakes.length}</div>
                  </div>

                  <div className="analytics-card glass-card" style={{ padding: '24px', textAlign: 'center', background: 'linear-gradient(145deg, rgba(16,185,129,0.15) 0%, rgba(5,150,105,0.05) 100%)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.2)' }}>
                    <h3 style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px', color: '#6ee7b7', marginBottom: '12px', fontWeight: 600 }}>Total Inbound Texts</h3>
                    <div style={{ fontSize: '42px', fontWeight: '800', color: '#a7f3d0' }}>
                      {textsCount}
                    </div>
                  </div>

                  <div className="analytics-card glass-card" style={{ padding: '24px', textAlign: 'center', background: 'linear-gradient(145deg, rgba(34,197,94,0.15) 0%, rgba(21,128,61,0.05) 100%)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.2)' }}>
                    <h3 style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px', color: '#86efac', marginBottom: '12px', fontWeight: 600 }}>Answered Calls</h3>
                    <div style={{ fontSize: '42px', fontWeight: '800', color: '#bbf7d0' }}>
                      {answeredCallsCount}
                    </div>
                  </div>

                  <div className="analytics-card glass-card" style={{ padding: '24px', textAlign: 'center', background: 'linear-gradient(145deg, rgba(239,68,68,0.15) 0%, rgba(185,28,28,0.05) 100%)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.2)' }}>
                    <h3 style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px', color: '#fca5a5', marginBottom: '12px', fontWeight: 600 }}>Missed Calls (Voicemails)</h3>
                    <div style={{ fontSize: '42px', fontWeight: '800', color: '#fecaca' }}>
                      {missedCallsCount}
                    </div>
                  </div>
            
            <div className="analytics-card glass-card" style={{ padding: '24px', textAlign: 'center', background: 'linear-gradient(145deg, rgba(139,92,246,0.15) 0%, rgba(109,40,217,0.05) 100%)', border: '1px solid rgba(139,92,246,0.3)', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.2)' }}>
              <h3 style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px', color: '#c4b5fd', marginBottom: '12px', fontWeight: 600 }}>Busiest Day</h3>
              <div style={{ fontSize: '32px', fontWeight: '800', color: '#ddd6fe', marginTop: '4px' }}>
                {(() => {
                  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                  const counts = [0,0,0,0,0,0,0];
                  filteredMessages.filter(m => m.direction === 'inbound').forEach(m => {
                    counts[new Date(m.created_at).getDay()]++;
                  });
                  const maxDay = counts.indexOf(Math.max(...counts));
                  return Math.max(...counts) > 0 ? days[maxDay] : 'N/A';
                })()}
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '32px', marginBottom: '32px' }}>
            <div className="analytics-card glass-card" style={{ padding: '24px', borderRadius: '16px', background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(255,255,255,0.05)', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '24px', color: '#f8fafc' }}>Inbound Volume (Last 7 Days)</h3>
              <div style={{ width: '100%', height: '300px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsBarChart data={last7Days} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                    <XAxis dataKey="name" stroke="#94a3b8" tick={{fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                    <YAxis stroke="#94a3b8" tick={{fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                    <RechartsTooltip contentStyle={{background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f8fafc'}} itemStyle={{color: '#e2e8f0'}} />
                    <Legend wrapperStyle={{paddingTop: '20px'}} />
                    <Bar dataKey="Calls" fill="#8b5cf6" radius={[4, 4, 0, 0]} maxBarSize={50} />
                    <Bar dataKey="Texts" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={50} />
                  </RechartsBarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="analytics-card glass-card" style={{ padding: '24px', borderRadius: '16px', background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(255,255,255,0.05)', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '24px', color: '#f8fafc' }}>Call Answer Rate</h3>
              <div style={{ width: '100%', height: '260px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={callStatusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {callStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip contentStyle={{background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f8fafc'}} itemStyle={{color: '#e2e8f0'}} />
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div style={{ textAlign: 'center', marginTop: '8px', color: '#cbd5e1', fontSize: '14px' }}>
                {answeredCallsCount + missedCallsCount > 0 ? 
                  `${Math.round((answeredCallsCount / (answeredCallsCount + missedCallsCount)) * 100)}% Answer Rate` : 
                  'No calls recorded'}
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '32px' }}>
            {/* Left Column: Recent Logs */}
            <div className="analytics-card glass-card" style={{ padding: '24px', borderRadius: '16px', background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(255,255,255,0.05)', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '6px', color: '#f8fafc' }}>Recent Community Inquiries</h3>
              <p style={{fontSize: 13, color: '#94a3b8', marginBottom: 20}}>A chronological log of all recent texts and calls from the community.</p>
              
              <div style={{maxHeight: '500px', overflowY: 'auto', background: 'rgba(0,0,0,0.3)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.05)'}}>
                <table style={{width: '100%', borderCollapse: 'collapse', fontSize: 13}}>
                  <thead style={{ position: 'sticky', top: 0, background: '#1e293b', zIndex: 1, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
                    <tr style={{ textAlign: 'left' }}>
                      <th style={{padding: '14px 16px', color: '#94a3b8', fontWeight: 600, letterSpacing: '0.5px', textTransform: 'uppercase', fontSize: '11px'}}>Date</th>
                      <th style={{padding: '14px 16px', color: '#94a3b8', fontWeight: 600, letterSpacing: '0.5px', textTransform: 'uppercase', fontSize: '11px'}}>Type</th>
                      <th style={{padding: '14px 16px', color: '#94a3b8', fontWeight: 600, letterSpacing: '0.5px', textTransform: 'uppercase', fontSize: '11px'}}>Contact</th>
                      <th style={{padding: '14px 16px', color: '#94a3b8', fontWeight: 600, letterSpacing: '0.5px', textTransform: 'uppercase', fontSize: '11px'}}>Department</th>
                      <th style={{padding: '14px 16px', color: '#94a3b8', fontWeight: 600, letterSpacing: '0.5px', textTransform: 'uppercase', fontSize: '11px'}}>Preview</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMessages.filter(m => m.direction === 'inbound').sort((a,b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 100).map(m => {
                      let contact = contacts[m.sender_number];
                      const isImportedCall = m.body?.startsWith('Call log: ');
                      
                      if (isImportedCall) {
                        const sid = m.body.replace('Call log: ', '');
                        const matchingContactKey = Object.keys(contacts).find(k => k.includes(sid));
                        if (matchingContactKey) {
                          contact = contacts[matchingContactKey];
                        }
                      }

                      const name = contact?.first_name ? `${contact.first_name} ${contact.last_name || ''}` : (m.sender_number.includes('_') ? m.sender_number.split('_')[0] : m.sender_number);
                      const isCall = m.body?.toLowerCase().includes('voicemail') || m.media_type?.startsWith('audio') || m.body?.toLowerCase().includes('call');
                      
                      return (
                        <tr key={m.id} style={{borderBottom: '1px solid rgba(255,255,255,0.02)'}} className="table-row-hover">
                          <td style={{padding: '14px 16px', whiteSpace: 'nowrap', color: '#cbd5e1'}}>{new Date(m.created_at).toLocaleString([], {month:'short', day:'numeric', hour:'2-digit', minute:'2-digit'})}</td>
                          <td style={{padding: '14px 16px'}}>
                            {isCall ? (
                              <span style={{ background: 'rgba(245,158,11,0.15)', color: '#fbbf24', padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', border: '1px solid rgba(245,158,11,0.3)' }}>CALL</span>
                            ) : (
                              <span style={{ background: 'rgba(59,130,246,0.15)', color: '#60a5fa', padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', border: '1px solid rgba(59,130,246,0.3)' }}>TEXT</span>
                            )}
                          </td>
                          <td style={{padding: '14px 16px', fontWeight: '600', color: '#f8fafc'}}>{name}</td>
                          <td style={{padding: '14px 16px'}}>
                            <span style={{ background: 'rgba(255,255,255,0.05)', color: '#cbd5e1', padding: '4px 10px', borderRadius: '6px', fontSize: '11px' }}>{getDept(contact?.department)}</span>
                          </td>
                          <td style={{padding: '14px 16px', color: '#94a3b8', maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>
                            {isCall && (!m.body || m.body.trim() === '' || isImportedCall) ? 'Phone Call' : m.body}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right Column: Departments */}
            <div className="analytics-card glass-card" style={{ padding: '24px', borderRadius: '16px', background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(255,255,255,0.05)', height: 'fit-content', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '24px', color: '#f8fafc' }}>Needs by Department</h3>
              <div className="dept-bars">
                {(() => {
                  // Calculate department counts based on actual inbound messages and calls
                  const deptCounts = {
                    'Immigration': 0,
                    'Educational Programs': 0,
                    'Health': 0,
                    'Cultural': 0,
                    'Social Services': 0,
                    'General': 0
                  };
                  let totalInteractions = 0;
                  
                  messages.filter(m => m.direction === 'inbound').forEach(m => {
                    let contact = contacts[m.sender_number];
                    const isImportedCall = m.body?.startsWith('Call log: ');
                    
                    if (isImportedCall) {
                      const sid = m.body.replace('Call log: ', '');
                      const matchingContactKey = Object.keys(contacts).find(k => k.includes(sid));
                      if (matchingContactKey) {
                        contact = contacts[matchingContactKey];
                      }
                    }
                    
                    const dept = getDept(contact?.department);
                    // Only increment if it's a recognized department
                    if (deptCounts[dept] !== undefined) {
                      deptCounts[dept]++;
                      totalInteractions++;
                    } else {
                      deptCounts['General']++;
                      totalInteractions++;
                    }
                  });

                  return Object.entries(deptCounts).sort((a, b) => b[1] - a[1]).map(([dept, count]) => (
                    <div key={dept} style={{marginBottom: 20}}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span style={{ fontSize: 14, fontWeight: 500, color: '#e2e8f0' }}>{dept}</span>
                        <span style={{ fontSize: 14, fontWeight: 'bold', color: '#94a3b8' }}>{count}</span>
                      </div>
                      <div style={{ backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 8, height: 10, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.05)' }}>
                        <div style={{
                          width: `${(count / Math.max(1, totalInteractions)) * 100}%`,
                          background: 'linear-gradient(90deg, #3b82f6, #8b5cf6)',
                          height: '100%',
                          borderRadius: 8
                        }}></div>
                      </div>
                    </div>
                  ));
                })()}
              </div>
            </div>

          </div>
          </>
          );
        })()}
        </div>
      )}

      {/* BROADCAST MODAL (GLASS) */}
      {showBroadcast && (
        <div className="modal-overlay">
          <div className="modal-content-glass">
            <h2><Megaphone size={20} /> Broadcast Message</h2>
            <p>Send a message to contacts in your database.</p>
            <form onSubmit={handleBroadcast}>
              <div style={{display: 'flex', gap: 12, marginBottom: 16}}>
                <div style={{flex: 1}}>
                  <label style={{display: 'block', fontSize: 12, marginBottom: 4, opacity: 0.7}}>Department (Filter)</label>
                  <select value={broadcastDept} onChange={e => setBroadcastDept(e.target.value)} className="glass-input">
                    {departments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                  </select>
                </div>
                <div style={{flex: 1}}>
                  <label style={{display: 'block', fontSize: 12, marginBottom: 4, opacity: 0.7}}>Schedule Time (Optional)</label>
                  <input 
                    type="datetime-local" 
                    value={broadcastTime} 
                    onChange={e => setBroadcastTime(e.target.value)}
                    className="glass-input"
                  />
                </div>
              </div>
              <textarea 
                value={broadcastText}
                onChange={(e) => setBroadcastText(e.target.value)}
                placeholder="Type your announcement here..."
                rows="4"
              />
              <div className="modal-actions">
                <button type="button" className="btn-cancel-glass" onClick={() => setShowBroadcast(false)}>Cancel</button>
                <button type="submit" className="btn-send-glass" disabled={isBroadcasting || !broadcastText.trim()}>
                  {isBroadcasting ? 'Scheduling...' : (broadcastTime ? 'Schedule Broadcast' : 'Send Now')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STAFF MANAGEMENT MODAL */}
      {showStaffModal && (
        <div className="modal-overlay">
          <div className="modal-content-glass" style={{maxWidth: 400}}>
            <h2><User size={20} /> Manage Staff</h2>
            
            <div style={{marginBottom: 16, borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: 16}}>
              <h3 style={{fontSize: 14, marginBottom: 12}}>{editingStaffId ? 'Edit Staff Member' : 'Add New Staff Member'}</h3>
              <form onSubmit={handleAddStaff} style={{display: 'flex', flexDirection: 'column', gap: 8}}>
                <input 
                  type="text" 
                  value={newStaffName}
                  onChange={e => setNewStaffName(e.target.value)}
                  placeholder="Enter staff name..."
                  className="glass-input"
                  required
                />
                <input 
                  type="email" 
                  value={newStaffEmail}
                  onChange={e => setNewStaffEmail(e.target.value)}
                  placeholder="Google Email (e.g. user@gmail.com)"
                  className="glass-input"
                  required
                />
                <div style={{display: 'flex', flexDirection: 'column', gap: 8}}>
                  <select 
                    value={newStaffRole}
                    onChange={e => setNewStaffRole(e.target.value)}
                    className="glass-input"
                  >
                    <option value="pending">Pending Approval</option>
                    <option value="volunteer">Volunteer (View/Reply Only)</option>
                    <option value="staff">Haconet Staff (Restricted)</option>
                    <option value="admin">Admin (Full Access)</option>
                  </select>
                  
                  <div className="glass-input" style={{padding: '8px', display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center'}}>
                    <span style={{fontSize: 12, opacity: 0.7, width: '100%'}}>Departments:</span>
                    {['All', 'Immigration', 'Educational Programs', 'Cultural', 'Social Services', 'General'].map(dept => (
                      <label key={dept} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={newStaffDepartment.includes(dept)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              if (dept === 'All') setNewStaffDepartment(['All']);
                              else setNewStaffDepartment(newStaffDepartment.filter(d => d !== 'All').concat(dept));
                            } else {
                              if (newStaffDepartment.length === 1) setNewStaffDepartment(['All']); // prevent empty
                              else setNewStaffDepartment(newStaffDepartment.filter(d => d !== dept));
                            }
                          }}
                        />
                        {dept}
                      </label>
                    ))}
                  </div>
                  
                  <div style={{display: 'flex', gap: 8}}>
                    <button type="submit" className="btn-send-glass" disabled={isAddingStaff || !newStaffName.trim() || !newStaffEmail.trim()} style={{flex: 1, padding: '10px 16px'}}>
                      {isAddingStaff ? 'Saving...' : (editingStaffId ? 'Update' : 'Add Staff')}
                    </button>
                    {editingStaffId && (
                      <button type="button" onClick={() => {
                        setEditingStaffId(null);
                        setNewStaffName('');
                        setNewStaffEmail('');
                        setNewStaffRole('staff');
                        setNewStaffDepartment(['All']);
                      }} className="btn-send-glass" style={{flex: 1, padding: '10px 16px', background: 'rgba(255,255,255,0.1)'}}>
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </form>
            </div>

            <div style={{maxHeight: 300, overflowY: 'auto', background: 'rgba(0,0,0,0.2)', borderRadius: 8, padding: 8}}>
              {staffList.length === 0 ? (
                <div style={{padding: 16, textAlign: 'center', opacity: 0.5}}>No staff members found.</div>
              ) : (
                staffList.map(staff => (
                  <div key={staff.id} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', borderBottom: '1px solid rgba(255,255,255,0.05)'}}>
                    <div>
                      <div style={{fontWeight: 'bold'}}>{staff.name} 
                        <span style={{fontSize: 10, padding: '2px 6px', background: staff.role === 'admin' ? 'rgba(239,68,68,0.2)' : (staff.role === 'pending' ? 'rgba(234,179,8,0.2)' : 'rgba(59,130,246,0.2)'), color: staff.role === 'pending' ? '#eab308' : 'white', borderRadius: 10, marginLeft: 6}}>{staff.role}</span>
                        <span style={{fontSize: 10, padding: '2px 6px', background: 'rgba(16,185,129,0.2)', color: '#10b981', borderRadius: 10, marginLeft: 6}}>{staff.department || 'All'}</span>
                      </div>
                      <div style={{fontSize: 12, opacity: 0.6}}>{staff.email || 'No email assigned'}</div>
                    </div>
                    <div style={{display: 'flex', gap: 6}}>
                      <button 
                        onClick={() => startEditingStaff(staff)}
                        style={{background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none', borderRadius: 4, padding: '4px 8px', cursor: 'pointer', fontSize: 12}}
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDeleteStaff(staff.id)}
                        style={{background: 'rgba(239,68,68,0.2)', color: '#ef4444', border: 'none', borderRadius: 4, padding: '4px 8px', cursor: 'pointer', fontSize: 12}}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="modal-actions" style={{marginTop: 20}}>
              <button type="button" className="btn-cancel-glass" onClick={() => setShowStaffModal(false)} style={{width: '100%'}}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* NEW MESSAGE MODAL */}
      {showNewMessageModal && (
        <div className="modal-overlay">
          <div className="modal-content-glass">
            <h2><MessageSquarePlus size={20} /> New Conversation</h2>
            <p>Start an SMS or WhatsApp conversation with a new number.</p>
            <form onSubmit={handleNewMessage}>
              <div style={{display: 'flex', gap: 12, marginBottom: 16}}>
                <div style={{flex: 1}}>
                  <label style={{display: 'block', fontSize: 12, marginBottom: 4, opacity: 0.7}}>Phone Number (US +1 is auto-added)</label>
                  <input 
                    type="text" 
                    value={newMsgPhone}
                    onChange={(e) => setNewMsgPhone(e.target.value)}
                    placeholder="e.g. 555-123-4567"
                    className="glass-input"
                    required
                  />
                </div>
                <div style={{width: '140px'}}>
                  <label style={{display: 'block', fontSize: 12, marginBottom: 4, opacity: 0.7}}>Method</label>
                  <select 
                    value={newMsgType}
                    onChange={(e) => setNewMsgType(e.target.value)}
                    className="glass-input"
                  >
                    <option value="sms">SMS Text</option>
                    <option value="whatsapp">WhatsApp</option>
                  </select>
                </div>
              </div>
              <textarea 
                value={newMsgText}
                onChange={(e) => setNewMsgText(e.target.value)}
                placeholder="Type your first message here..."
                rows="4"
                required
              />
              <div className="modal-actions">
                <button type="button" className="btn-cancel-glass" onClick={() => setShowNewMessageModal(false)}>Cancel</button>
                <button type="submit" className="btn-send-glass" disabled={isSendingNewMsg || !newMsgPhone.trim() || !newMsgText.trim()}>
                  {isSendingNewMsg ? 'Sending...' : 'Send Message'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;
