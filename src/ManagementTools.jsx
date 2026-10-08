import React, { useState, useEffect } from 'react';
import { Briefcase, Send, Calendar as CalendarIcon, BookOpen, CalendarDays, CheckCircle, Plus, Users, Search, Clock, Package, Network, FileText, Printer, Scale, GraduationCap, Stethoscope, DollarSign, Home, FileBadge, Languages, Archive, Trash2, Edit2 } from 'lucide-react';

export default function ManagementTools({ departmentFilter }) {
  const isVisible = (tabId) => {
    if (tabId === 'resources' || tabId === 'jobboard') return true;
    if (tabId === 'joblog') return ['Social Services', 'General', 'All'].includes(departmentFilter);
    if (!departmentFilter || departmentFilter === 'All') return true;
    switch (departmentFilter) {
      case 'Immigration': return ['legal', 'uscis', 'foia', 'translations', 'appointments', 'documents'].includes(tabId);
      case 'Educational Programs': return ['students', 'events', 'resources'].includes(tabId);
      case 'Health': return ['screenings', 'partners'].includes(tabId);
      case 'Social Services': return ['financial', 'housing', 'inventory', 'documents', 'resources'].includes(tabId);
      case 'Cultural': return ['events', 'timesheets'].includes(tabId);
      case 'General': return ['tasks', 'schedule'].includes(tabId);
      default: return true;
    }
  };

  const [activeTab, setActiveTab] = useState('tasks');

  // Dummy or LocalStorage state for the different tools
  const [tasks, setTasks] = useState(() => JSON.parse(localStorage.getItem('haconet_tasks')) || []);
  const [events, setEvents] = useState(() => JSON.parse(localStorage.getItem('haconet_events')) || []);
  const defaultResources = [
    { id: 1, title: 'CRIS Ohio - Refugee & Immigrant Services', link: 'https://www.crisohio.org/', category: 'Immigration' },
    { id: 2, title: 'Lakou Tanama Healing Spaces', link: 'https://rimhco.org', category: 'Health' },
    { id: 3, title: 'Catholic Diocese - African & Haitian Ministry', link: 'https://columbuscatholic.org', category: 'Cultural' },
    { id: 4, title: 'FAMILIA Columbus Detainee Hotline', link: 'tel:6145838739', category: 'Social Services' },
    { id: 5, title: 'Legal Aid of Southeast and Central Ohio (LASCO)', link: 'https://www.columbus.gov', category: 'Legal' },
    { id: 6, title: 'Haitian Community Network Programs', link: 'https://haconet.org', category: 'Education' },
    { id: 7, title: 'Columbus Free Clinic (Free Primary Care)', link: 'https://columbusfreeclinic.com', category: 'Health' },
    { id: 8, title: 'Noor Community Clinic', link: 'https://noorcommunityclinic.weebly.com', category: 'Health' },
    { id: 9, title: 'Heart of Ohio Family Health (Immigration Physicals)', link: 'https://heartofohiofamilyhealth.org', category: 'Health' },
    { id: 10, title: 'Ohio Aspire Program (Free ESOL Classes)', link: 'https://highered.ohio.gov/educators/workforce-adult-ed/aspire', category: 'Education' },
    { id: 11, title: 'Columbus State Community College Language Institute', link: 'https://www.cscc.edu', category: 'Education' },
    { id: 12, title: 'City of Columbus Housing Assistance', link: 'https://www.columbus.gov/housing', category: 'Housing' },
    { id: 13, title: 'United Way 211 Columbus', link: 'https://lssnetworkofhope.org/211centralohio/', category: 'Social Services' },
    { id: 14, title: 'Faith Community Church (Haitian Evangelical)', link: 'https://haitiancommunity.org', category: 'Cultural' },
    { id: 15, title: 'Our Helpers (Immigrant Job Training & Food Pantry)', link: 'https://www.ourhelpers.org/', category: 'Social Services' },
    { id: 16, title: 'Jewish Family Services (Refugee Career Pathways)', link: 'https://jfscolumbus.org/', category: 'Social Services' },
    { id: 17, title: 'Mid-Ohio Food Collective (FreshTrak Pantries)', link: 'https://freshtrak.com/', category: 'Social Services' },
    { id: 18, title: 'ETSS (Refugee/Immigrant Job Placement)', link: 'https://ethiopiantewahedo.org/', category: 'Social Services' },
    { id: 19, title: 'LSS CHOICES (Domestic Violence 24/7 Hotline)', link: 'tel:6142244663', category: 'Legal' },
    { id: 20, title: 'OhioMeansJobs Columbus Center', link: 'https://omjcfc.org/', category: 'Education' }
  ];
  
  const [scrapedJobs, setScrapedJobs] = useState([]);
  const [jobSearch, setJobSearch] = useState('');
  const [jobCategory, setJobCategory] = useState('All');
  const [jobPlacements, setJobPlacements] = useState(() => JSON.parse(localStorage.getItem('haconet_jobplacements')) || []);
  const [jobsLoading, setJobsLoading] = useState(false);
  
  useEffect(() => {
    if (activeTab === 'jobboard') {
      setJobsLoading(true);
      fetch('https://raw.githubusercontent.com/bacha77/haconet-dashboard/main/public/jobs.json?nocache=' + new Date().getTime())
        .then(res => res.json())
        .then(data => {
          setScrapedJobs(data);
          setJobsLoading(false);
        })
        .catch(err => {
          console.error(err);
          setJobsLoading(false);
        });
    }
  }, [activeTab]);

  const [resources, setResources] = useState(() => {
    const local = JSON.parse(localStorage.getItem('haconet_resources'));
    if (!local) return defaultResources;
    const existingTitles = new Set(local.map(r => r.title));
    const newDefaults = defaultResources.filter(r => !existingTitles.has(r.title));
    return [...local, ...newDefaults];
  });
  const [shifts, setShifts] = useState(() => JSON.parse(localStorage.getItem('haconet_shifts')) || []);
  const [appointments, setAppointments] = useState(() => JSON.parse(localStorage.getItem('haconet_appointments')) || []);
  
  // New States
  const [timesheets, setTimesheets] = useState(() => JSON.parse(localStorage.getItem('haconet_timesheets')) || []);
  const [inventory, setInventory] = useState(() => JSON.parse(localStorage.getItem('haconet_inventory')) || []);
  const [partners, setPartners] = useState(() => JSON.parse(localStorage.getItem('haconet_partners')) || []);
  
  // Department specific states
  const [legalCases, setLegalCases] = useState(() => JSON.parse(localStorage.getItem('haconet_legal')) || []);
  const [studentEnrollment, setStudentEnrollment] = useState(() => JSON.parse(localStorage.getItem('haconet_students')) || []);
  const [healthScreenings, setHealthScreenings] = useState(() => JSON.parse(localStorage.getItem('haconet_screenings')) || []);
  const [financialAssistance, setFinancialAssistance] = useState(() => JSON.parse(localStorage.getItem('haconet_financial')) || []);
  const [housingPlacements, setHousingPlacements] = useState(() => JSON.parse(localStorage.getItem('haconet_housing')) || []);
  const [uscisReceipts, setUscisReceipts] = useState(() => JSON.parse(localStorage.getItem('haconet_uscis')) || []);
  const [translations, setTranslations] = useState(() => JSON.parse(localStorage.getItem('haconet_translations')) || []);
  const [foiaRequests, setFoiaRequests] = useState(() => JSON.parse(localStorage.getItem('haconet_foia')) || []);
  const [editingItem, setEditingItem] = useState(null);
  
  const handleDelete = (table, id) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return;
    if (table === 'legal') setLegalCases(legalCases.filter(i => i.id !== id));
    if (table === 'students') setStudentEnrollment(studentEnrollment.filter(i => i.id !== id));
    if (table === 'health') setHealthScreenings(healthScreenings.filter(i => i.id !== id));
    if (table === 'financial') setFinancialAssistance(financialAssistance.filter(i => i.id !== id));
    if (table === 'housing') setHousingPlacements(housingPlacements.filter(i => i.id !== id));
    if (table === 'uscis') setUscisReceipts(uscisReceipts.filter(i => i.id !== id));
    if (table === 'translations') setTranslations(translations.filter(i => i.id !== id));
    if (table === 'foia') setFoiaRequests(foiaRequests.filter(i => i.id !== id));
    if (table === 'resources') setResources(resources.filter(i => i.id !== id));
  };


  useEffect(() => {
    if (!isVisible(activeTab)) {
      if (departmentFilter === 'Immigration') setActiveTab('legal');
      else if (departmentFilter === 'Educational Programs') setActiveTab('students');
      else if (departmentFilter === 'Health') setActiveTab('screenings');
      else if (departmentFilter === 'Social Services') setActiveTab('financial');
      else if (departmentFilter === 'Cultural') setActiveTab('events');
      else setActiveTab('tasks');
    }
  }, [departmentFilter]);

  useEffect(() => {
    localStorage.setItem('haconet_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('haconet_events', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem('haconet_resources', JSON.stringify(resources));
  }, [resources]);

  const addTask = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newTask = {
      id: Date.now(),
      title: formData.get('title'),
      assignee: formData.get('assignee'),
      dueDate: formData.get('dueDate'),
      completed: false
    };
    setTasks([...tasks, newTask]);
    e.target.reset();
  };

  const addEvent = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newEvent = {
      id: Date.now(),
      name: formData.get('name'),
      date: formData.get('date'),
      attendees: 0
    };
    setEvents([...events, newEvent]);
    e.target.reset();
  };

  const addResource = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newResource = {
      id: Date.now(),
      title: formData.get('title'),
      link: formData.get('link'),
      category: formData.get('category')
    };
    setResources([...resources, newResource]);
    e.target.reset();
  };

  useEffect(() => {
    localStorage.setItem('haconet_shifts', JSON.stringify(shifts));
  }, [shifts]);

  useEffect(() => {
    localStorage.setItem('haconet_appointments', JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem('haconet_timesheets', JSON.stringify(timesheets));
  }, [timesheets]);

  useEffect(() => {
    localStorage.setItem('haconet_inventory', JSON.stringify(inventory));
  }, [inventory]);

  useEffect(() => {
    localStorage.setItem('haconet_partners', JSON.stringify(partners));
  }, [partners]);

  useEffect(() => { localStorage.setItem('haconet_legal', JSON.stringify(legalCases)); }, [legalCases]);
  useEffect(() => { localStorage.setItem('haconet_students', JSON.stringify(studentEnrollment)); }, [studentEnrollment]);
  useEffect(() => { localStorage.setItem('haconet_screenings', JSON.stringify(healthScreenings)); }, [healthScreenings]);
  useEffect(() => { localStorage.setItem('haconet_financial', JSON.stringify(financialAssistance)); }, [financialAssistance]);
  useEffect(() => { localStorage.setItem('haconet_housing', JSON.stringify(housingPlacements)); }, [housingPlacements]);
  useEffect(() => { localStorage.setItem('haconet_uscis', JSON.stringify(uscisReceipts)); }, [uscisReceipts]);
  useEffect(() => { localStorage.setItem('haconet_translations', JSON.stringify(translations)); }, [translations]);
  useEffect(() => { localStorage.setItem('haconet_foia', JSON.stringify(foiaRequests)); }, [foiaRequests]);

  const addLegalCase = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    setLegalCases([...legalCases, { id: Date.now(), clientName: formData.get('clientName'), caseType: formData.get('caseType'), nextCourtDate: formData.get('nextCourtDate'), status: 'Active' }]);
    e.target.reset();
  };

  const addUscisReceipt = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    setUscisReceipts([...uscisReceipts, { id: Date.now(), clientName: formData.get('clientName'), formType: formData.get('formType'), receiptNumber: formData.get('receiptNumber'), dateFiled: formData.get('dateFiled'), status: 'Pending' }]);
    e.target.reset();
  };

  const addTranslation = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    setTranslations([...translations, { id: Date.now(), clientName: formData.get('clientName'), serviceType: formData.get('serviceType'), targetDate: formData.get('targetDate'), status: 'Assigned' }]);
    e.target.reset();
  };

  const addFoiaRequest = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    setFoiaRequests([...foiaRequests, { id: Date.now(), clientName: formData.get('clientName'), agency: formData.get('agency'), trackingNumber: formData.get('trackingNumber'), dateSent: formData.get('dateSent'), status: 'Submitted' }]);
    e.target.reset();
  };

  const addStudent = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    setStudentEnrollment([...studentEnrollment, { id: Date.now(), studentName: formData.get('studentName'), program: formData.get('program'), term: formData.get('term'), status: 'Enrolled' }]);
    e.target.reset();
  };

  const addScreening = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    setHealthScreenings([...healthScreenings, { id: Date.now(), patientName: formData.get('patientName'), screeningType: formData.get('screeningType'), date: formData.get('date'), result: 'Pending' }]);
    e.target.reset();
  };

  const addFinancialAssistance = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    setFinancialAssistance([...financialAssistance, { id: Date.now(), applicantName: formData.get('applicantName'), assistanceType: formData.get('assistanceType'), amount: formData.get('amount'), status: 'Under Review' }]);
    e.target.reset();
  };

  const addHousing = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    setHousingPlacements([...housingPlacements, { id: Date.now(), clientName: formData.get('clientName'), housingType: formData.get('housingType'), moveInDate: formData.get('moveInDate'), status: 'Searching' }]);
    e.target.reset();
  };

  const addShift = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newShift = {
      id: Date.now(),
      staffName: formData.get('staffName'),
      day: formData.get('day'),
      timeBlock: formData.get('timeBlock'),
      role: formData.get('role')
    };
    setShifts([...shifts, newShift]);
    e.target.reset();
  };

  const addAppointment = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newAppointment = {
      id: Date.now(),
      clientName: formData.get('clientName'),
      staffName: formData.get('staffName'),
      date: formData.get('date'),
      reason: formData.get('reason'),
      status: 'Scheduled'
    };
    setAppointments([...appointments, newAppointment]);
    e.target.reset();
  };

  const addTimesheet = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newTimesheet = {
      id: Date.now(),
      volunteerName: formData.get('volunteerName'),
      date: formData.get('date'),
      hours: parseFloat(formData.get('hours')),
      notes: formData.get('notes')
    };
    setTimesheets([...timesheets, newTimesheet]);
    e.target.reset();
  };

  const addInventory = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newItem = {
      id: Date.now(),
      itemName: formData.get('itemName'),
      quantity: parseInt(formData.get('quantity')),
      category: formData.get('category')
    };
    setInventory([...inventory, newItem]);
    e.target.reset();
  };

  const addPartner = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newPartner = {
      id: Date.now(),
      agencyName: formData.get('agencyName'),
      contactName: formData.get('contactName'),
      phone: formData.get('phone'),
      email: formData.get('email')
    };
    setPartners([...partners, newPartner]);
    e.target.reset();
  };

  const handlePrintDocument = (docType) => {
    const clientName = prompt("Enter the Client's Name for the Document:");
    if (!clientName) return;
    
    const staffName = prompt("Enter the Staff Member's Name assisting the client:");
    if (!staffName) return;
    
    let content = "";
    const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    
    const baseUrl = window.location.origin + window.location.pathname;
    const logoUrl = baseUrl.endsWith('/') ? baseUrl + 'logo.jpg.jpg' : baseUrl + '/logo.jpg.jpg';
    
    const headerHtml = `
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #1e3a8a; padding-bottom: 20px; margin-bottom: 40px;">
        <div style="display: flex; align-items: center; gap: 20px;">
          <img src="${logoUrl}" alt="Logo" style="width: 80px; height: 80px; border-radius: 50%; object-fit: cover;" />
          <div>
            <h1 style="color: #1e3a8a; margin: 0; font-size: 28px; font-weight: bold; letter-spacing: 1px;">HAITIAN COMMUNITY NETWORK</h1>
            <p style="margin: 5px 0 0 0; color: #64748b; font-size: 14px; text-transform: uppercase; letter-spacing: 2px;">Empowering Our Community</p>
          </div>
        </div>
        <div style="text-align: right; color: #334155; font-size: 13px; line-height: 1.5;">
          <strong>Haconet Inc.</strong><br/>
          2020 Brice Rd<br/>
          Columbus, OH 43068<br/>
          contact@haitiancommunitynetwork.org
        </div>
      </div>
    `;

    const footerHtml = `
      <div style="margin-top: 60px; padding-top: 20px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #94a3b8; text-align: center;">
        This document is an official record generated by the Haitian Community Network (Haconet Inc.). If you have any questions regarding its authenticity, please contact our main office.
      </div>
    `;

    if (docType === 'proof_of_service') {
      content = `
        <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 40px; color: #1e293b; background: white; min-height: 100vh; box-sizing: border-box;">
          ${headerHtml}
          
          <div style="text-align: right; margin-bottom: 40px; font-size: 14px;">
            <strong>Date:</strong> ${dateStr}
          </div>
          
          <h2 style="text-align: center; font-size: 20px; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 40px; color: #0f172a;">Proof of Service Verification</h2>
          
          <div style="font-size: 15px; line-height: 1.8; margin-bottom: 50px;">
            <p style="margin-bottom: 20px;"><strong>To Whom It May Concern,</strong></p>
            
            <p style="margin-bottom: 20px; text-align: justify;">
              This letter serves as official verification that <strong>${clientName}</strong> is an active client receiving support services from the <strong>Haitian Community Network (Haconet Inc.)</strong>.
            </p>
            
            <p style="margin-bottom: 20px; text-align: justify;">
              Our organization provides comprehensive community assistance, including but not limited to immigration support, educational programs, social services, and health resource navigation. The above-named individual is currently utilizing these services to support their successful integration and well-being within the community.
            </p>
            
            <p style="margin-bottom: 20px;">
              Please accept this letter as confirmation of their involvement with our agency. Should you require any further information or verbal verification, do not hesitate to contact our office directly.
            </p>
          </div>
          
          <div style="margin-top: 60px;">
            <p style="margin-bottom: 40px;">Sincerely,</p>
            <div style="width: 250px; border-bottom: 1px solid #000; margin-bottom: 10px;"></div>
            <p style="margin: 0; font-weight: bold; font-size: 16px;">${staffName}</p>
            <p style="margin: 5px 0 0 0; color: #64748b; font-size: 14px;">Case Manager / Staff</p>
            <p style="margin: 2px 0 0 0; color: #64748b; font-size: 14px;">Haitian Community Network</p>
          </div>
          
          ${footerHtml}
        </div>
      `;
    } else if (docType === 'referral') {
      content = `
        <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 40px; color: #1e293b; background: white; min-height: 100vh; box-sizing: border-box;">
          ${headerHtml}
          
          <div style="text-align: right; margin-bottom: 40px; font-size: 14px;">
            <strong>Date:</strong> ${dateStr}
          </div>
          
          <h2 style="text-align: center; font-size: 20px; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 40px; color: #0f172a;">Official Agency Referral</h2>
          
          <div style="background: #f8fafc; padding: 20px; border-left: 4px solid #1e3a8a; margin-bottom: 40px;">
            <p style="margin: 0 0 10px 0;"><strong>Referred Client:</strong> <span style="font-size: 16px;">${clientName}</span></p>
            <p style="margin: 0;"><strong>Referring Agent:</strong> ${staffName}</p>
          </div>
          
          <div style="font-size: 15px; line-height: 1.8; margin-bottom: 50px;">
            <p style="margin-bottom: 20px;"><strong>Dear Partner Agency,</strong></p>
            
            <p style="margin-bottom: 20px; text-align: justify;">
              We are formally referring <strong>${clientName}</strong> to your organization for specialized assistance. 
            </p>
            
            <p style="margin-bottom: 20px; text-align: justify;">
              This individual has been vetted through the intake process at the <strong>Haitian Community Network</strong>. We have determined that they would greatly benefit from the specific services and expertise that your agency provides, which currently fall outside our direct scope of resources.
            </p>
            
            <p style="margin-bottom: 20px; text-align: justify;">
              We kindly request that you extend your support to them. Our staff remains available to coordinate care, provide necessary documentation (with client consent), and assist with translation or cultural mediation if required.
            </p>
            
            <p style="margin-bottom: 20px;">
              Thank you for your continued partnership and shared commitment to empowering our community.
            </p>
          </div>
          
          <div style="margin-top: 60px;">
            <p style="margin-bottom: 40px;">Sincerely,</p>
            <div style="width: 250px; border-bottom: 1px solid #000; margin-bottom: 10px;"></div>
            <p style="margin: 0; font-weight: bold; font-size: 16px;">${staffName}</p>
            <p style="margin: 5px 0 0 0; color: #64748b; font-size: 14px;">Case Manager / Staff</p>
            <p style="margin: 2px 0 0 0; color: #64748b; font-size: 14px;">Haitian Community Network</p>
          </div>
          
          ${footerHtml}
        </div>
      `;
    } else if (docType === 'donation_receipt') {
      const donorName = prompt("Enter the Donor's Name:");
      const donationDescription = prompt("Enter a description of the donated items (e.g., 5 Winter Coats):");
      
      content = `
        <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 40px; color: #1e293b; background: white; min-height: 100vh; box-sizing: border-box;">
          ${headerHtml}
          
          <div style="text-align: right; margin-bottom: 40px; font-size: 14px;">
            <strong>Date:</strong> ${dateStr}
          </div>
          
          <h2 style="text-align: center; font-size: 20px; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 40px; color: #0f172a;">In-Kind Donation Receipt</h2>
          
          <div style="font-size: 15px; line-height: 1.8; margin-bottom: 40px;">
            <p style="margin-bottom: 20px;"><strong>Donor Name:</strong> ${donorName || '_________________________________'}</p>
            
            <p style="margin-bottom: 20px; text-align: justify;">
              Thank you for your generous contribution to the <strong>Haitian Community Network (Haconet Inc.)</strong>. Your support helps us continue our mission of providing essential services and resources to our community.
            </p>
            
            <div style="background: #f8fafc; padding: 20px; border: 1px solid #e2e8f0; margin-bottom: 20px;">
              <p style="margin: 0 0 10px 0;"><strong>Description of Donated Items:</strong></p>
              <p style="margin: 0; font-size: 16px;">${donationDescription || '_________________________________________________________________'}</p>
            </div>
            
            <p style="margin-bottom: 20px; text-align: justify; font-size: 13px; color: #475569;">
              <em>Haconet Inc. is a registered non-profit organization. We did not provide any goods or services in whole or partial consideration for this donation. Please keep this receipt for your tax records. The IRS requires that the donor estimate the fair market value of the items donated.</em>
            </p>
          </div>
          
          <div style="margin-top: 60px;">
            <p style="margin-bottom: 40px;">Authorized By,</p>
            <div style="width: 250px; border-bottom: 1px solid #000; margin-bottom: 10px;"></div>
            <p style="margin: 0; font-weight: bold; font-size: 16px;">${staffName}</p>
            <p style="margin: 5px 0 0 0; color: #64748b; font-size: 14px;">Haitian Community Network Representative</p>
          </div>
          
          ${footerHtml}
        </div>
      `;
    } else if (docType === 'financial_assistance') {
      content = `
        <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 40px; color: #1e293b; background: white; min-height: 100vh; box-sizing: border-box;">
          ${headerHtml}
          
          <h2 style="text-align: center; font-size: 20px; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 30px; color: #0f172a;">Financial Assistance Application</h2>
          
          <div style="font-size: 14px; line-height: 1.6; margin-bottom: 30px;">
            <p style="margin-bottom: 20px;">Please complete this form accurately. Providing false information may result in denial of assistance.</p>
            
            <h3 style="font-size: 16px; border-bottom: 1px solid #cbd5e1; padding-bottom: 5px; margin-bottom: 15px;">Part 1: Applicant Information</h3>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px;">
              <div><strong>Applicant Name:</strong> ${clientName || '___________________________'}</div>
              <div><strong>Date:</strong> ${dateStr}</div>
              <div><strong>Phone Number:</strong> ___________________________</div>
              <div><strong>Email:</strong> ___________________________</div>
              <div style="grid-column: 1 / -1;"><strong>Address:</strong> ______________________________________________________________</div>
            </div>
            
            <h3 style="font-size: 16px; border-bottom: 1px solid #cbd5e1; padding-bottom: 5px; margin-bottom: 15px;">Part 2: Household & Income</h3>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px;">
              <div><strong>Number of Adults in Household:</strong> _______</div>
              <div><strong>Number of Children:</strong> _______</div>
              <div><strong>Current Employment Status:</strong> ___________________</div>
              <div><strong>Total Monthly Household Income: $</strong> ___________</div>
            </div>
            
            <h3 style="font-size: 16px; border-bottom: 1px solid #cbd5e1; padding-bottom: 5px; margin-bottom: 15px;">Part 3: Request for Assistance</h3>
            <p style="margin-bottom: 10px;"><strong>Type of Assistance Requested:</strong></p>
            <p style="margin-bottom: 15px;">[ ] Rent/Mortgage &nbsp;&nbsp; [ ] Utilities &nbsp;&nbsp; [ ] Medical &nbsp;&nbsp; [ ] Food/Groceries &nbsp;&nbsp; [ ] Other: _____________</p>
            <p style="margin-bottom: 10px;"><strong>Briefly describe the hardship or reason for this request:</strong></p>
            <div style="border: 1px solid #94a3b8; height: 100px; margin-bottom: 20px;"></div>
            
            <h3 style="font-size: 16px; border-bottom: 1px solid #cbd5e1; padding-bottom: 5px; margin-bottom: 15px;">Part 4: Declaration</h3>
            <p style="text-align: justify; margin-bottom: 30px;">
              I declare that the information provided above is true and correct to the best of my knowledge. I understand that Haconet Inc. may verify this information and that assistance is subject to available funding and eligibility criteria.
            </p>
            
            <div style="display: flex; justify-content: space-between; margin-top: 40px;">
              <div style="width: 45%;">
                <div style="border-bottom: 1px solid #000; height: 30px; margin-bottom: 10px;"></div>
                <p style="margin: 0; font-weight: bold;">Applicant Signature</p>
              </div>
              <div style="width: 45%;">
                <div style="border-bottom: 1px solid #000; height: 30px; margin-bottom: 10px;"></div>
                <p style="margin: 0; font-weight: bold;">Staff Reviewer (${staffName || '___________'})</p>
              </div>
            </div>
          </div>
          
          ${footerHtml}
        </div>
      `;
    }

    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Generated Document - Haconet</title>
          <style>
            @media print {
              body { margin: 0; padding: 0; }
              @page { size: letter; margin: 0.5in; }
            }
            body { margin: 0; padding: 0; background: #e2e8f0; }
          </style>
        </head>
        <body>
          ${content}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.setTimeout(() => {
      printWindow.print();
    }, 500);
  };

  return (
    <div className="directory-overlay" style={{ background: 'var(--bg-dark)', padding: '32px', overflowY: 'auto' }}>
      <div className="directory-header" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '16px', marginBottom: '32px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '8px', color: '#f8fafc' }}>
          Management Tools
        </h2>
        <p style={{ opacity: 0.7, fontSize: '15px', color: '#cbd5e1' }}>
          Additional tools to help organize staff, events, and resources.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '24px' }}>
        {/* Sidebar Nav */}
        <div style={{ width: '250px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {isVisible('uscis') && (
            <button 
              onClick={() => setActiveTab('uscis')}
              style={{ padding: '12px 16px', textAlign: 'left', background: activeTab === 'uscis' ? 'rgba(56,189,248,0.2)' : 'transparent', border: activeTab === 'uscis' ? '1px solid rgba(56,189,248,0.5)' : '1px solid transparent', color: activeTab === 'uscis' ? '#38bdf8' : '#cbd5e1', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
              <FileBadge size={18} /> USCIS Receipt Tracker
            </button>
          )}

          {isVisible('foia') && (
            <button 
              onClick={() => setActiveTab('foia')}
              style={{ padding: '12px 16px', textAlign: 'left', background: activeTab === 'foia' ? 'rgba(244,114,182,0.2)' : 'transparent', border: activeTab === 'foia' ? '1px solid rgba(244,114,182,0.5)' : '1px solid transparent', color: activeTab === 'foia' ? '#f472b6' : '#cbd5e1', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
              <Archive size={18} /> FOIA Request Tracker
            </button>
          )}

          {isVisible('translations') && (
            <button 
              onClick={() => setActiveTab('translations')}
              style={{ padding: '12px 16px', textAlign: 'left', background: activeTab === 'translations' ? 'rgba(168,85,247,0.2)' : 'transparent', border: activeTab === 'translations' ? '1px solid rgba(168,85,247,0.5)' : '1px solid transparent', color: activeTab === 'translations' ? '#c084fc' : '#cbd5e1', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
              <Languages size={18} /> Translation Services
            </button>
          )}
          {isVisible('legal') && (
            <button 
              onClick={() => setActiveTab('legal')}
              style={{ padding: '12px 16px', textAlign: 'left', background: activeTab === 'legal' ? 'rgba(99,102,241,0.2)' : 'transparent', border: activeTab === 'legal' ? '1px solid rgba(99,102,241,0.5)' : '1px solid transparent', color: activeTab === 'legal' ? '#818cf8' : '#cbd5e1', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
              <Scale size={18} /> Legal Case Tracker
            </button>
          )}

          {isVisible('students') && (
            <button 
              onClick={() => setActiveTab('students')}
              style={{ padding: '12px 16px', textAlign: 'left', background: activeTab === 'students' ? 'rgba(234,179,8,0.2)' : 'transparent', border: activeTab === 'students' ? '1px solid rgba(234,179,8,0.5)' : '1px solid transparent', color: activeTab === 'students' ? '#facc15' : '#cbd5e1', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
              <GraduationCap size={18} /> Student Enrollment
            </button>
          )}

          {isVisible('screenings') && (
            <button 
              onClick={() => setActiveTab('screenings')}
              style={{ padding: '12px 16px', textAlign: 'left', background: activeTab === 'screenings' ? 'rgba(239,68,68,0.2)' : 'transparent', border: activeTab === 'screenings' ? '1px solid rgba(239,68,68,0.5)' : '1px solid transparent', color: activeTab === 'screenings' ? '#f87171' : '#cbd5e1', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
              <Stethoscope size={18} /> Health Screenings
            </button>
          )}

          {isVisible('financial') && (
            <button 
              onClick={() => setActiveTab('financial')}
              style={{ padding: '12px 16px', textAlign: 'left', background: activeTab === 'financial' ? 'rgba(34,197,94,0.2)' : 'transparent', border: activeTab === 'financial' ? '1px solid rgba(34,197,94,0.5)' : '1px solid transparent', color: activeTab === 'financial' ? '#4ade80' : '#cbd5e1', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
              <DollarSign size={18} /> Financial Assistance
            </button>
          )}

          {isVisible('housing') && (
            <button 
              onClick={() => setActiveTab('housing')}
              style={{ padding: '12px 16px', textAlign: 'left', background: activeTab === 'housing' ? 'rgba(20,184,166,0.2)' : 'transparent', border: activeTab === 'housing' ? '1px solid rgba(20,184,166,0.5)' : '1px solid transparent', color: activeTab === 'housing' ? '#2dd4bf' : '#cbd5e1', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
              <Home size={18} /> Housing Placements
            </button>
          )}

          {isVisible('tasks') && (
            <button 
              onClick={() => setActiveTab('tasks')}
              style={{ 
                padding: '12px 16px', 
                textAlign: 'left', 
                background: activeTab === 'tasks' ? 'rgba(59,130,246,0.2)' : 'transparent',
                border: activeTab === 'tasks' ? '1px solid rgba(59,130,246,0.5)' : '1px solid transparent',
                color: activeTab === 'tasks' ? '#93c5fd' : '#cbd5e1',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer'
              }}>
              <CheckCircle size={18} /> Tasks & Follow-ups
            </button>
          )}
          
          {isVisible('events') && (
            <button 
              onClick={() => setActiveTab('events')}
              style={{ 
                padding: '12px 16px', 
                textAlign: 'left', 
                background: activeTab === 'events' ? 'rgba(16,185,129,0.2)' : 'transparent',
                border: activeTab === 'events' ? '1px solid rgba(16,185,129,0.5)' : '1px solid transparent',
                color: activeTab === 'events' ? '#6ee7b7' : '#cbd5e1',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer'
              }}>
              <CalendarIcon size={18} /> Events & Workshops
            </button>
          )}

          {isVisible('schedule') && (
            <button 
              onClick={() => setActiveTab('schedule')}
              style={{ 
                padding: '12px 16px', 
                textAlign: 'left', 
                background: activeTab === 'schedule' ? 'rgba(245,158,11,0.2)' : 'transparent',
                border: activeTab === 'schedule' ? '1px solid rgba(245,158,11,0.5)' : '1px solid transparent',
                color: activeTab === 'schedule' ? '#fcd34d' : '#cbd5e1',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer'
              }}>
              <Users size={18} /> Staff Scheduler
            </button>
          )}

          {isVisible('resources') && (
            <button 
              onClick={() => setActiveTab('resources')}
              style={{ 
                padding: '12px 16px', 
                textAlign: 'left', 
                background: activeTab === 'resources' ? 'rgba(139,92,246,0.2)' : 'transparent',
                border: activeTab === 'resources' ? '1px solid rgba(139,92,246,0.5)' : '1px solid transparent',
                color: activeTab === 'resources' ? '#c4b5fd' : '#cbd5e1',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer'
              }}>
              <BookOpen size={18} /> Resource Library
            </button>
          )}

          {isVisible('jobboard') && (
            <button 
              onClick={() => setActiveTab('jobboard')}
              style={{ 
                padding: '12px 16px', 
                textAlign: 'left', 
                background: activeTab === 'jobboard' ? 'rgba(34,197,94,0.2)' : 'transparent',
                border: activeTab === 'jobboard' ? '1px solid rgba(34,197,94,0.5)' : '1px solid transparent',
                color: activeTab === 'jobboard' ? '#86efac' : '#cbd5e1',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer'
              }}>
              <Briefcase size={18} /> Live Job Board
            </button>
          )}

          {isVisible('joblog') && (
            <button 
              onClick={() => setActiveTab('joblog')}
              style={{ 
                padding: '12px 16px', 
                textAlign: 'left', 
                background: activeTab === 'joblog' ? 'rgba(56,189,248,0.2)' : 'transparent',
                border: activeTab === 'joblog' ? '1px solid rgba(56,189,248,0.5)' : '1px solid transparent',
                color: activeTab === 'joblog' ? '#38bdf8' : '#cbd5e1',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer'
              }}>
              <CheckCircle size={18} /> Client Job Placements
            </button>
          )}

          

          {activeTab === 'joblog' && (
            <div>
              <h3 style={{ fontSize: '20px', marginBottom: '24px', color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircle size={20} /> Client Job Placements & Assistance Log</h3>
              
              <form onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.target);
                const newPlacement = {
                  id: Date.now(),
                  clientName: fd.get('clientName'),
                  jobTitle: fd.get('jobTitle'),
                  company: fd.get('company'),
                  status: fd.get('status'),
                  date: new Date().toISOString()
                };
                setJobPlacements([...jobPlacements, newPlacement]);
                e.target.reset();
              }} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr auto', gap: '12px', marginBottom: '32px' }}>
                <input name="clientName" placeholder="Client Name" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <input name="jobTitle" placeholder="Job Title" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <input name="company" placeholder="Company/Employer" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <select name="status" style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }}>
                  <option value="Application Submitted">Application Submitted</option>
                  <option value="Interview Scheduled">Interview Scheduled</option>
                  <option value="Hired">Hired</option>
                  <option value="Rejected">Rejected</option>
                </select>
                <button type="submit" style={{ padding: '10px 20px', background: '#38bdf8', color: 'black', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>Log</button>
              </form>

              <table style={{ width: '100%', borderCollapse: 'collapse', color: 'white', fontSize: '14px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left', color: '#94a3b8' }}>
                    <th style={{ padding: '12px' }}>Date</th>
                    <th style={{ padding: '12px' }}>Client</th>
                    <th style={{ padding: '12px' }}>Job / Company</th>
                    <th style={{ padding: '12px' }}>Status</th>
                    <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {jobPlacements.length === 0 ? (
                    <tr><td colSpan="5" style={{ padding: '16px', textAlign: 'center', opacity: 0.5 }}>No job placements logged yet.</td></tr>
                  ) : jobPlacements.map(placement => (
                    <tr key={placement.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '12px' }}>{new Date(placement.date).toLocaleDateString()}</td>
                      <td style={{ padding: '12px', fontWeight: 'bold' }}>{placement.clientName}</td>
                      <td style={{ padding: '12px' }}>{placement.jobTitle} <br/><span style={{opacity: 0.7, fontSize: '12px'}}>{placement.company}</span></td>
                      <td style={{ padding: '12px' }}>
                        <span style={{ padding: '4px 8px', borderRadius: '12px', fontSize: '11px', background: placement.status === 'Hired' ? 'rgba(34,197,94,0.2)' : 'rgba(255,255,255,0.1)', color: placement.status === 'Hired' ? '#86efac' : 'white' }}>
                          {placement.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px', textAlign: 'right' }}>
                        <button onClick={() => setEditingItem({ table: 'joblog', item: placement })} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px 8px' }}><Edit2 size={16} /></button>
                        <button onClick={() => setJobPlacements(jobPlacements.filter(p => p.id !== placement.id))} style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', padding: '4px 8px' }}><Trash2 size={16} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {isVisible('appointments') && (
            <button 
              onClick={() => setActiveTab('appointments')}
              style={{ 
                padding: '12px 16px', 
                textAlign: 'left', 
                background: activeTab === 'appointments' ? 'rgba(236,72,153,0.2)' : 'transparent',
                border: activeTab === 'appointments' ? '1px solid rgba(236,72,153,0.5)' : '1px solid transparent',
                color: activeTab === 'appointments' ? '#f9a8d4' : '#cbd5e1',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer'
              }}>
              <CalendarDays size={18} /> Appointments
            </button>
          )}

          {isVisible('timesheets') && (
            <button 
              onClick={() => setActiveTab('timesheets')}
              style={{ 
                padding: '12px 16px', 
                textAlign: 'left', 
                background: activeTab === 'timesheets' ? 'rgba(56,189,248,0.2)' : 'transparent',
                border: activeTab === 'timesheets' ? '1px solid rgba(56,189,248,0.5)' : '1px solid transparent',
                color: activeTab === 'timesheets' ? '#7dd3fc' : '#cbd5e1',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer'
              }}>
              <Clock size={18} /> Vol. Timesheets
            </button>
          )}

          {isVisible('inventory') && (
            <button 
              onClick={() => setActiveTab('inventory')}
              style={{ 
                padding: '12px 16px', 
                textAlign: 'left', 
                background: activeTab === 'inventory' ? 'rgba(251,146,60,0.2)' : 'transparent',
                border: activeTab === 'inventory' ? '1px solid rgba(251,146,60,0.5)' : '1px solid transparent',
                color: activeTab === 'inventory' ? '#fdba74' : '#cbd5e1',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer'
              }}>
              <Package size={18} /> Inventory Manager
            </button>
          )}

          {isVisible('partners') && (
            <button 
              onClick={() => setActiveTab('partners')}
              style={{ 
                padding: '12px 16px', 
                textAlign: 'left', 
                background: activeTab === 'partners' ? 'rgba(163,230,53,0.2)' : 'transparent',
                border: activeTab === 'partners' ? '1px solid rgba(163,230,53,0.5)' : '1px solid transparent',
                color: activeTab === 'partners' ? '#bef264' : '#cbd5e1',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer'
              }}>
              <Network size={18} /> Partner Directory
            </button>
          )}

          {isVisible('documents') && (
            <button 
              onClick={() => setActiveTab('documents')}
              style={{ 
                padding: '12px 16px', 
                textAlign: 'left', 
                background: activeTab === 'documents' ? 'rgba(244,114,182,0.2)' : 'transparent',
                border: activeTab === 'documents' ? '1px solid rgba(244,114,182,0.5)' : '1px solid transparent',
                color: activeTab === 'documents' ? '#fbcfe8' : '#cbd5e1',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer'
              }}>
              <FileText size={18} /> Document Generator
            </button>
          )}
        </div>

        {/* Main Content Area */}
        <div style={{ flex: 1, background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', padding: '24px' }}>
          
          {activeTab === 'uscis' && (
            <div>
              <h3 style={{ fontSize: '20px', marginBottom: '24px', color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '8px' }}><FileBadge size={20} /> USCIS Receipt Tracker</h3>
              <form onSubmit={addUscisReceipt} style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1.5fr 1fr auto', gap: '12px', marginBottom: '32px' }}>
                <input name="clientName" placeholder="Client Name" required className="glass-input" />
                <select name="formType" required className="glass-input">
                  <option value="" disabled selected>Form Type...</option>
                  <option value="I-765 Work Permit">I-765 Work Permit</option>
                  <option value="I-589 Asylum">I-589 Asylum</option>
                  <option value="I-130 Petition">I-130 Petition</option>
                  <option value="I-485 Adjustment">I-485 Adjustment</option>
                  <option value="N-400 Naturalization">N-400 Naturalization</option>
                </select>
                <input name="receiptNumber" placeholder="Receipt Number (e.g. IOE...)" required className="glass-input" />
                <input name="dateFiled" type="date" required className="glass-input" title="Date Filed" />
                <button type="submit" className="action-btn" style={{ background: 'rgba(56,189,248,0.2)', color: '#38bdf8', border: '1px solid rgba(56,189,248,0.5)' }}>Add Receipt</button>
              </form>
              <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '12px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', color: '#e2e8f0' }}>
                  <thead style={{ background: 'rgba(56,189,248,0.1)' }}>
                    <tr style={{ textAlign: 'left' }}>
                      <th style={{ padding: '12px 16px', color: '#38bdf8', fontWeight: 600 }}>Client Name</th>
                      <th style={{ padding: '12px 16px', color: '#38bdf8', fontWeight: 600 }}>Form Type</th>
                      <th style={{ padding: '12px 16px', color: '#38bdf8', fontWeight: 600 }}>Receipt #</th>
                      <th style={{ padding: '12px 16px', color: '#38bdf8', fontWeight: 600 }}>Date Filed</th>
                      <th style={{ padding: '12px 16px', color: '#38bdf8', fontWeight: 600 }}>Status</th>
                      <th style={{ padding: '12px 16px', color: '#38bdf8', fontWeight: 600 }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {uscisReceipts.length === 0 ? <tr><td colSpan="6" style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>No receipts tracked yet.</td></tr> :
                      uscisReceipts.map(u => (
                        <tr key={u.id} style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                          <td style={{ padding: '12px 16px' }}>{u.clientName}</td>
                          <td style={{ padding: '12px 16px' }}>{u.formType}</td>
                          <td style={{ padding: '12px 16px', fontFamily: 'monospace' }}>{u.receiptNumber}</td>
                          <td style={{ padding: '12px 16px' }}>{new Date(u.dateFiled).toLocaleDateString()}</td>
                          <td style={{ padding: '12px 16px' }}><span className="mini-badge" style={{background: 'rgba(56,189,248,0.2)', color: '#38bdf8'}}>{u.status}</span></td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'foia' && (
            <div>
              <h3 style={{ fontSize: '20px', marginBottom: '24px', color: '#f472b6', display: 'flex', alignItems: 'center', gap: '8px' }}><Archive size={20} /> FOIA Request Tracker</h3>
              <form onSubmit={addFoiaRequest} style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1.5fr 1fr auto', gap: '12px', marginBottom: '32px' }}>
                <input name="clientName" placeholder="Client Name" required className="glass-input" />
                <select name="agency" required className="glass-input">
                  <option value="" disabled selected>Agency...</option>
                  <option value="USCIS">USCIS</option>
                  <option value="ICE">ICE</option>
                  <option value="CBP">CBP</option>
                  <option value="EOIR">Immigration Court (EOIR)</option>
                  <option value="OBIM">OBIM (Biometrics)</option>
                </select>
                <input name="trackingNumber" placeholder="Tracking Number (Optional)" className="glass-input" />
                <input name="dateSent" type="date" required className="glass-input" title="Date Sent" />
                <button type="submit" className="action-btn" style={{ background: 'rgba(244,114,182,0.2)', color: '#f472b6', border: '1px solid rgba(244,114,182,0.5)' }}>Add Request</button>
              </form>
              <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '12px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', color: '#e2e8f0' }}>
                  <thead style={{ background: 'rgba(244,114,182,0.1)' }}>
                    <tr style={{ textAlign: 'left' }}>
                      <th style={{ padding: '12px 16px', color: '#f472b6', fontWeight: 600 }}>Client Name</th>
                      <th style={{ padding: '12px 16px', color: '#f472b6', fontWeight: 600 }}>Agency</th>
                      <th style={{ padding: '12px 16px', color: '#f472b6', fontWeight: 600 }}>Tracking #</th>
                      <th style={{ padding: '12px 16px', color: '#f472b6', fontWeight: 600 }}>Date Sent</th>
                      <th style={{ padding: '12px 16px', color: '#f472b6', fontWeight: 600 }}>Status</th>
                      <th style={{ padding: '12px 16px', color: '#f472b6', fontWeight: 600 }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {foiaRequests.length === 0 ? <tr><td colSpan="6" style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>No FOIA requests tracked yet.</td></tr> :
                      foiaRequests.map(f => (
                        <tr key={f.id} style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                          <td style={{ padding: '12px 16px' }}>{f.clientName}</td>
                          <td style={{ padding: '12px 16px' }}>{f.agency}</td>
                          <td style={{ padding: '12px 16px', fontFamily: 'monospace' }}>{f.trackingNumber || 'N/A'}</td>
                          <td style={{ padding: '12px 16px' }}>{new Date(f.dateSent).toLocaleDateString()}</td>
                          <td style={{ padding: '12px 16px' }}><span className="mini-badge" style={{background: 'rgba(244,114,182,0.2)', color: '#f472b6'}}>{f.status}</span></td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'translations' && (
            <div>
              <h3 style={{ fontSize: '20px', marginBottom: '24px', color: '#c084fc', display: 'flex', alignItems: 'center', gap: '8px' }}><Languages size={20} /> Translation & Interpreter Log</h3>
              <form onSubmit={addTranslation} style={{ display: 'grid', gridTemplateColumns: '1.5fr 1.5fr 1fr auto', gap: '12px', marginBottom: '32px' }}>
                <input name="clientName" placeholder="Client Name" required className="glass-input" />
                <select name="serviceType" required className="glass-input">
                  <option value="" disabled selected>Service Requested...</option>
                  <option value="Birth Certificate Translation">Birth Certificate Translation</option>
                  <option value="ID/Passport Translation">ID/Passport Translation</option>
                  <option value="Court Interpreter (Creole)">Court Interpreter (Creole)</option>
                  <option value="Court Interpreter (French)">Court Interpreter (French)</option>
                  <option value="Medical Interpreter">Medical Interpreter</option>
                </select>
                <input name="targetDate" type="date" required className="glass-input" title="Target Date / Appointment Date" />
                <button type="submit" className="action-btn" style={{ background: 'rgba(168,85,247,0.2)', color: '#c084fc', border: '1px solid rgba(168,85,247,0.5)' }}>Add Request</button>
              </form>
              <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '12px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', color: '#e2e8f0' }}>
                  <thead style={{ background: 'rgba(168,85,247,0.1)' }}>
                    <tr style={{ textAlign: 'left' }}>
                      <th style={{ padding: '12px 16px', color: '#c084fc', fontWeight: 600 }}>Client Name</th>
                      <th style={{ padding: '12px 16px', color: '#c084fc', fontWeight: 600 }}>Service Requested</th>
                      <th style={{ padding: '12px 16px', color: '#c084fc', fontWeight: 600 }}>Target Date</th>
                      <th style={{ padding: '12px 16px', color: '#c084fc', fontWeight: 600 }}>Status</th>
                      <th style={{ padding: '12px 16px', color: '#c084fc', fontWeight: 600 }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {translations.length === 0 ? <tr><td colSpan="6" style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>No translations or interpreters requested.</td></tr> :
                      translations.map(t => (
                        <tr key={t.id} style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                          <td style={{ padding: '12px 16px' }}>{t.clientName}</td>
                          <td style={{ padding: '12px 16px' }}>{t.serviceType}</td>
                          <td style={{ padding: '12px 16px' }}>{new Date(t.targetDate).toLocaleDateString()}</td>
                          <td style={{ padding: '12px 16px' }}><span className="mini-badge" style={{background: 'rgba(168,85,247,0.2)', color: '#c084fc'}}>{t.status}</span></td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'legal' && (
            <div>
              <h3 style={{ fontSize: '20px', marginBottom: '24px', color: '#818cf8', display: 'flex', alignItems: 'center', gap: '8px' }}><Scale size={20} /> Legal Case Tracker</h3>
              <form onSubmit={addLegalCase} style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 1fr auto', gap: '12px', marginBottom: '32px' }}>
                <input name="clientName" placeholder="Client Name" required className="glass-input" />
                <select name="caseType" required className="glass-input">
                  <option value="" disabled selected>Select Case Type...</option>
                  <option value="TPS">TPS Application</option>
                  <option value="Asylum">Asylum Filing</option>
                  <option value="Work Permit">Work Permit</option>
                  <option value="Green Card">Green Card / LPR</option>
                  <option value="Citizenship">Citizenship</option>
                  <option value="Other">Other</option>
                </select>
                <input name="nextCourtDate" type="date" required className="glass-input" />
                <button type="submit" className="action-btn" style={{ background: 'rgba(99,102,241,0.2)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.5)' }}>Add Case</button>
              </form>
              <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '12px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', color: '#e2e8f0' }}>
                  <thead style={{ background: 'rgba(99,102,241,0.1)' }}>
                    <tr style={{ textAlign: 'left' }}>
                      <th style={{ padding: '12px 16px', color: '#818cf8', fontWeight: 600 }}>Client Name</th>
                      <th style={{ padding: '12px 16px', color: '#818cf8', fontWeight: 600 }}>Case Type</th>
                      <th style={{ padding: '12px 16px', color: '#818cf8', fontWeight: 600 }}>Next Court Date</th>
                      <th style={{ padding: '12px 16px', color: '#818cf8', fontWeight: 600 }}>Status</th>
                      <th style={{ padding: '12px 16px', color: '#818cf8', fontWeight: 600 }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {legalCases.length === 0 ? <tr><td colSpan="6" style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>No active cases.</td></tr> :
                      legalCases.map(c => (
                        <tr key={c.id} style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                          <td style={{ padding: '12px 16px' }}>{c.clientName}</td>
                          <td style={{ padding: '12px 16px' }}>{c.caseType}</td>
                          <td style={{ padding: '12px 16px' }}>{new Date(c.nextCourtDate).toLocaleDateString()}</td>
                          <td style={{ padding: '12px 16px' }}><span className="mini-badge" style={{background: 'rgba(99,102,241,0.2)', color: '#818cf8'}}>{c.status}</span></td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'students' && (
            <div>
              <h3 style={{ fontSize: '20px', marginBottom: '24px', color: '#facc15', display: 'flex', alignItems: 'center', gap: '8px' }}><GraduationCap size={20} /> Student Enrollment</h3>
              <form onSubmit={addStudent} style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 1fr auto', gap: '12px', marginBottom: '32px' }}>
                <input name="studentName" placeholder="Student Name" required className="glass-input" />
                <select name="program" required className="glass-input">
                  <option value="" disabled selected>Select Program...</option>
                  <option value="ESL Beginners">ESL Beginners</option>
                  <option value="ESL Intermediate">ESL Intermediate</option>
                  <option value="After School Tutoring">After School Tutoring</option>
                  <option value="Citizenship Test Prep">Citizenship Test Prep</option>
                </select>
                <select name="term" required className="glass-input">
                  <option value="Fall 2026">Fall 2026</option>
                  <option value="Winter 2026">Winter 2026</option>
                </select>
                <button type="submit" className="action-btn" style={{ background: 'rgba(234,179,8,0.2)', color: '#facc15', border: '1px solid rgba(234,179,8,0.5)' }}>Enroll</button>
              </form>
              <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '12px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', color: '#e2e8f0' }}>
                  <thead style={{ background: 'rgba(234,179,8,0.1)' }}>
                    <tr style={{ textAlign: 'left' }}>
                      <th style={{ padding: '12px 16px', color: '#facc15', fontWeight: 600 }}>Student Name</th>
                      <th style={{ padding: '12px 16px', color: '#facc15', fontWeight: 600 }}>Program</th>
                      <th style={{ padding: '12px 16px', color: '#facc15', fontWeight: 600 }}>Term</th>
                      <th style={{ padding: '12px 16px', color: '#facc15', fontWeight: 600 }}>Status</th>
                      <th style={{ padding: '12px 16px', color: '#facc15', fontWeight: 600 }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentEnrollment.length === 0 ? <tr><td colSpan="6" style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>No students enrolled.</td></tr> :
                      studentEnrollment.map(s => (
                        <tr key={s.id} style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                          <td style={{ padding: '12px 16px' }}>{s.studentName}</td>
                          <td style={{ padding: '12px 16px' }}>{s.program}</td>
                          <td style={{ padding: '12px 16px' }}>{s.term}</td>
                          <td style={{ padding: '12px 16px' }}><span className="mini-badge" style={{background: 'rgba(234,179,8,0.2)', color: '#facc15'}}>{s.status}</span></td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'screenings' && (
            <div>
              <h3 style={{ fontSize: '20px', marginBottom: '24px', color: '#f87171', display: 'flex', alignItems: 'center', gap: '8px' }}><Stethoscope size={20} /> Health Screenings</h3>
              <form onSubmit={addScreening} style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 1fr auto', gap: '12px', marginBottom: '32px' }}>
                <input name="patientName" placeholder="Patient Name" required className="glass-input" />
                <select name="screeningType" required className="glass-input">
                  <option value="" disabled selected>Select Screening...</option>
                  <option value="Blood Pressure">Blood Pressure</option>
                  <option value="Blood Sugar / Diabetes">Blood Sugar / Diabetes</option>
                  <option value="Vision Test">Vision Test</option>
                  <option value="General Health Intake">General Health Intake</option>
                </select>
                <input name="date" type="date" required className="glass-input" />
                <button type="submit" className="action-btn" style={{ background: 'rgba(239,68,68,0.2)', color: '#f87171', border: '1px solid rgba(239,68,68,0.5)' }}>Add Patient</button>
              </form>
              <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '12px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', color: '#e2e8f0' }}>
                  <thead style={{ background: 'rgba(239,68,68,0.1)' }}>
                    <tr style={{ textAlign: 'left' }}>
                      <th style={{ padding: '12px 16px', color: '#f87171', fontWeight: 600 }}>Patient Name</th>
                      <th style={{ padding: '12px 16px', color: '#f87171', fontWeight: 600 }}>Screening Type</th>
                      <th style={{ padding: '12px 16px', color: '#f87171', fontWeight: 600 }}>Date</th>
                      <th style={{ padding: '12px 16px', color: '#f87171', fontWeight: 600 }}>Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {healthScreenings.length === 0 ? <tr><td colSpan="6" style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>No screenings logged.</td></tr> :
                      healthScreenings.map(s => (
                        <tr key={s.id} style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                          <td style={{ padding: '12px 16px' }}>{s.patientName}</td>
                          <td style={{ padding: '12px 16px' }}>{s.screeningType}</td>
                          <td style={{ padding: '12px 16px' }}>{new Date(s.date).toLocaleDateString()}</td>
                          <td style={{ padding: '12px 16px' }}><span className="mini-badge" style={{background: 'rgba(239,68,68,0.2)', color: '#f87171'}}>{s.result}</span></td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'financial' && (
            <div>
              <h3 style={{ fontSize: '20px', marginBottom: '24px', color: '#4ade80', display: 'flex', alignItems: 'center', gap: '8px' }}><DollarSign size={20} /> Financial Assistance</h3>
              <form onSubmit={addFinancialAssistance} style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 1fr auto', gap: '12px', marginBottom: '32px' }}>
                <input name="applicantName" placeholder="Applicant Name" required className="glass-input" />
                <select name="assistanceType" required className="glass-input">
                  <option value="" disabled selected>Assistance Type...</option>
                  <option value="Rent / Housing">Rent / Housing</option>
                  <option value="Utilities">Utilities</option>
                  <option value="Groceries / Food">Groceries / Food</option>
                  <option value="Medical Expenses">Medical Expenses</option>
                </select>
                <input name="amount" type="number" placeholder="Amount ($)" required className="glass-input" />
                <button type="submit" className="action-btn" style={{ background: 'rgba(34,197,94,0.2)', color: '#4ade80', border: '1px solid rgba(34,197,94,0.5)' }}>Submit Request</button>
              </form>
              <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '12px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', color: '#e2e8f0' }}>
                  <thead style={{ background: 'rgba(34,197,94,0.1)' }}>
                    <tr style={{ textAlign: 'left' }}>
                      <th style={{ padding: '12px 16px', color: '#4ade80', fontWeight: 600 }}>Applicant Name</th>
                      <th style={{ padding: '12px 16px', color: '#4ade80', fontWeight: 600 }}>Assistance Type</th>
                      <th style={{ padding: '12px 16px', color: '#4ade80', fontWeight: 600 }}>Amount</th>
                      <th style={{ padding: '12px 16px', color: '#4ade80', fontWeight: 600 }}>Status</th>
                      <th style={{ padding: '12px 16px', color: '#4ade80', fontWeight: 600 }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {financialAssistance.length === 0 ? <tr><td colSpan="6" style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>No assistance requests.</td></tr> :
                      financialAssistance.map(f => (
                        <tr key={f.id} style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                          <td style={{ padding: '12px 16px' }}>{f.applicantName}</td>
                          <td style={{ padding: '12px 16px' }}>{f.assistanceType}</td>
                          <td style={{ padding: '12px 16px' }}>${f.amount}</td>
                          <td style={{ padding: '12px 16px' }}><span className="mini-badge" style={{background: 'rgba(34,197,94,0.2)', color: '#4ade80'}}>{f.status}</span></td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'housing' && (
            <div>
              <h3 style={{ fontSize: '20px', marginBottom: '24px', color: '#2dd4bf', display: 'flex', alignItems: 'center', gap: '8px' }}><Home size={20} /> Housing Placements</h3>
              <form onSubmit={addHousing} style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 1fr auto', gap: '12px', marginBottom: '32px' }}>
                <input name="clientName" placeholder="Client Name" required className="glass-input" />
                <select name="housingType" required className="glass-input">
                  <option value="" disabled selected>Housing Needs...</option>
                  <option value="Emergency Shelter">Emergency Shelter</option>
                  <option value="Temporary Housing">Temporary Housing</option>
                  <option value="Long-term Apartment">Long-term Apartment</option>
                </select>
                <input name="moveInDate" type="date" required className="glass-input" />
                <button type="submit" className="action-btn" style={{ background: 'rgba(20,184,166,0.2)', color: '#2dd4bf', border: '1px solid rgba(20,184,166,0.5)' }}>Add Record</button>
              </form>
              <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '12px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', color: '#e2e8f0' }}>
                  <thead style={{ background: 'rgba(20,184,166,0.1)' }}>
                    <tr style={{ textAlign: 'left' }}>
                      <th style={{ padding: '12px 16px', color: '#2dd4bf', fontWeight: 600 }}>Client Name</th>
                      <th style={{ padding: '12px 16px', color: '#2dd4bf', fontWeight: 600 }}>Housing Type</th>
                      <th style={{ padding: '12px 16px', color: '#2dd4bf', fontWeight: 600 }}>Target Date</th>
                      <th style={{ padding: '12px 16px', color: '#2dd4bf', fontWeight: 600 }}>Status</th>
                      <th style={{ padding: '12px 16px', color: '#2dd4bf', fontWeight: 600 }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {housingPlacements.length === 0 ? <tr><td colSpan="6" style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>No housing records.</td></tr> :
                      housingPlacements.map(h => (
                        <tr key={h.id} style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                          <td style={{ padding: '12px 16px' }}>{h.clientName}</td>
                          <td style={{ padding: '12px 16px' }}>{h.housingType}</td>
                          <td style={{ padding: '12px 16px' }}>{new Date(h.moveInDate).toLocaleDateString()}</td>
                          <td style={{ padding: '12px 16px' }}><span className="mini-badge" style={{background: 'rgba(20,184,166,0.2)', color: '#2dd4bf'}}>{h.status}</span></td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'tasks' && (
            <div>
              <h3 style={{ fontSize: '20px', marginBottom: '24px', color: '#93c5fd', display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircle size={20} /> Tasks & Follow-ups</h3>
              
              <form onSubmit={addTask} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: '12px', marginBottom: '32px' }}>
                <input name="title" placeholder="Task description..." required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <input name="assignee" placeholder="Assignee" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <input name="dueDate" type="date" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <button type="submit" style={{ padding: '10px 20px', background: '#3b82f6', color: 'white', borderRadius: '8px', border: 'none', cursor: 'pointer' }}><Plus size={16} /></button>
              </form>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {tasks.length === 0 ? <p style={{ opacity: 0.5 }}>No tasks pending.</p> : tasks.map(task => (
                  <div key={task.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '16px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <div>
                      <div style={{ fontWeight: 'bold', marginBottom: '4px', textDecoration: task.completed ? 'line-through' : 'none' }}>{task.title}</div>
                      <div style={{ fontSize: '13px', opacity: 0.7 }}>Assigned to: {task.assignee}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '13px', color: '#93c5fd', marginBottom: '8px' }}>Due: {task.dueDate}</div>
                      <button 
                        onClick={() => setTasks(tasks.map(t => t.id === task.id ? {...t, completed: !t.completed} : t))}
                        style={{ padding: '4px 12px', fontSize: '12px', background: task.completed ? '#10b981' : 'transparent', border: '1px solid #10b981', color: task.completed ? 'white' : '#10b981', borderRadius: '16px', cursor: 'pointer' }}>
                        {task.completed ? 'Completed' : 'Mark Done'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'events' && (
            <div>
              <h3 style={{ fontSize: '20px', marginBottom: '24px', color: '#6ee7b7', display: 'flex', alignItems: 'center', gap: '8px' }}><CalendarIcon size={20} /> Events & Workshops</h3>
              
              <form onSubmit={addEvent} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr auto', gap: '12px', marginBottom: '32px' }}>
                <input name="name" placeholder="Event Name (e.g. ESL Class)" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <input name="date" type="datetime-local" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <button type="submit" style={{ padding: '10px 20px', background: '#10b981', color: 'white', borderRadius: '8px', border: 'none', cursor: 'pointer' }}><Plus size={16} /></button>
              </form>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {events.length === 0 ? <p style={{ opacity: 0.5 }}>No upcoming events.</p> : events.map(evt => (
                  <div key={evt.id} style={{ padding: '20px', background: 'rgba(16,185,129,0.1)', borderRadius: '12px', border: '1px solid rgba(16,185,129,0.3)' }}>
                    <h4 style={{ fontSize: '18px', color: 'white', marginBottom: '8px' }}>{evt.name}</h4>
                    <p style={{ color: '#a7f3d0', fontSize: '14px', marginBottom: '16px' }}>{new Date(evt.date).toLocaleString()}</p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '13px', opacity: 0.8 }}>{evt.attendees} RSVPs</span>
                      <button style={{ padding: '6px 12px', background: 'rgba(0,0,0,0.3)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}>Broadcast Invite</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'schedule' && (
            <div>
              <h3 style={{ fontSize: '20px', marginBottom: '24px', color: '#fcd34d', display: 'flex', alignItems: 'center', gap: '8px' }}><Users size={20} /> Staff Scheduler</h3>
              
              <form onSubmit={addShift} style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1fr auto', gap: '12px', marginBottom: '32px' }}>
                <input name="staffName" placeholder="Staff/Volunteer Name" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <select name="day" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }}>
                  <option value="" disabled selected>Select Day</option>
                  <option value="Monday">Monday</option>
                  <option value="Tuesday">Tuesday</option>
                  <option value="Wednesday">Wednesday</option>
                  <option value="Thursday">Thursday</option>
                  <option value="Friday">Friday</option>
                  <option value="Saturday">Saturday</option>
                  <option value="Sunday">Sunday</option>
                </select>
                <select name="timeBlock" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }}>
                  <option value="" disabled selected>Select Shift</option>
                  <option value="Morning (9AM - 1PM)">Morning (9AM - 1PM)</option>
                  <option value="Afternoon (1PM - 5PM)">Afternoon (1PM - 5PM)</option>
                  <option value="Full Day (9AM - 5PM)">Full Day (9AM - 5PM)</option>
                </select>
                <input name="role" placeholder="Role/Department" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <button type="submit" style={{ padding: '10px 20px', background: '#f59e0b', color: 'white', borderRadius: '8px', border: 'none', cursor: 'pointer' }}><Plus size={16} /></button>
              </form>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '16px' }}>
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                  <div key={day} style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '16px', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <h4 style={{ color: '#fcd34d', borderBottom: '1px solid rgba(245,158,11,0.3)', paddingBottom: '8px', marginBottom: '12px', textAlign: 'center' }}>{day}</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {shifts.filter(s => s.day === day).length === 0 ? (
                        <div style={{ fontSize: '12px', opacity: 0.5, textAlign: 'center', padding: '8px 0' }}>No shifts assigned.</div>
                      ) : (
                        shifts.filter(s => s.day === day).map(shift => (
                          <div key={shift.id} style={{ background: 'rgba(245,158,11,0.1)', padding: '10px', borderRadius: '8px', fontSize: '13px', borderLeft: '3px solid #f59e0b' }}>
                            <div style={{ fontWeight: 'bold', color: 'white', marginBottom: '4px' }}>{shift.staffName}</div>
                            <div style={{ color: '#fcd34d', marginBottom: '4px' }}>{shift.timeBlock}</div>
                            <div style={{ opacity: 0.8, fontSize: '11px', textTransform: 'uppercase' }}>{shift.role}</div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'resources' && (
            <div>
              <h3 style={{ fontSize: '20px', marginBottom: '24px', color: '#c4b5fd', display: 'flex', alignItems: 'center', gap: '8px' }}><BookOpen size={20} /> Resource Library</h3>
              
              <form onSubmit={addResource} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr auto', gap: '12px', marginBottom: '32px' }}>
                <select name="category" style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }}>
                  <option value="Legal">Legal</option>
                  <option value="Housing">Housing</option>
                  <option value="Education">Education</option>
                  <option value="Health">Health</option>
                </select>
                <input name="title" placeholder="Resource Title" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <input name="link" placeholder="URL Link" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <button type="submit" style={{ padding: '10px 20px', background: '#8b5cf6', color: 'white', borderRadius: '8px', border: 'none', cursor: 'pointer' }}><Plus size={16} /></button>
              </form>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {resources.length === 0 ? <p style={{ opacity: 0.5 }}>No resources added yet.</p> : resources.map(res => (
                  <div key={res.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: 'rgba(139,92,246,0.1)', borderRadius: '8px', border: '1px solid rgba(139,92,246,0.3)' }}>
                    <div>
                      <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', color: '#ddd6fe', background: 'rgba(139,92,246,0.3)', padding: '2px 8px', borderRadius: '12px', marginRight: '12px' }}>{res.category}</span>
                      <strong style={{ color: 'white' }}>{res.title}</strong>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <a href={res.link} target="_blank" rel="noreferrer" style={{ padding: '8px 16px', background: 'rgba(139,92,246,0.2)', color: '#c4b5fd', borderRadius: '6px', textDecoration: 'none', fontSize: '13px', fontWeight: 'bold' }}>Open Link</a>
                      <button onClick={() => setEditingItem({ table: 'resources', item: res })} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '8px' }}><Edit2 size={16} /></button>
                      <button onClick={() => handleDelete('resources', res.id)} style={{ background: 'transparent', border: 'none', color: '#f87171', cursor: 'pointer', padding: '8px' }}><Trash2 size={16} /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'jobboard' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '20px', color: '#86efac', display: 'flex', alignItems: 'center', gap: '8px' }}><Briefcase size={20} /> Live Job Board</h3>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <span style={{ fontSize: '12px', color: '#94a3b8', background: 'rgba(255,255,255,0.1)', padding: '8px 12px', borderRadius: '12px', display: 'flex', alignItems: 'center' }}>
                    Auto-updated via GitHub Actions
                  </span>
                  <button onClick={() => window.print()} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', background: 'white', color: 'black', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
                    <FileText size={16} /> Print Jobs
                  </button>
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
                <input 
                  type="text" 
                  placeholder="Search jobs..." 
                  value={jobSearch}
                  onChange={(e) => setJobSearch(e.target.value)}
                  style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid rgba(34,197,94,0.3)', background: 'rgba(0,0,0,0.2)', color: 'white' }}
                />
                <select 
                  value={jobCategory}
                  onChange={(e) => setJobCategory(e.target.value)}
                  style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(34,197,94,0.3)', background: 'rgba(0,0,0,0.2)', color: 'white', minWidth: '150px' }}
                >
                  <option value="All">All Categories</option>
                  <option value="Warehouse">Warehouse</option>
                  <option value="Cleaning">Cleaning</option>
                  <option value="Kitchen">Kitchen</option>
                  <option value="Office">Office / Support</option>
                  <option value="Factory">Factory</option>
                  <option value="Delivery">Delivery</option>
                </select>
              </div>

              {jobsLoading ? (
                <p style={{ color: '#94a3b8' }}>Fetching latest jobs...</p>
              ) : scrapedJobs.length === 0 ? (
                <p style={{ opacity: 0.5 }}>No fresh jobs found in the last 10 days.</p>
              ) : (
                <div className="printable-job-list" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {scrapedJobs
                    .filter(j => jobCategory === 'All' || j.category === jobCategory)
                    .filter(j => j.title.toLowerCase().includes(jobSearch.toLowerCase()) || j.company.toLowerCase().includes(jobSearch.toLowerCase()))
                    .map((job, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
                          <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', color: '#86efac', background: 'rgba(34,197,94,0.2)', padding: '2px 8px', borderRadius: '12px' }}>{job.category}</span>
                          <span style={{ fontSize: '12px', color: '#94a3b8' }}>Posted: {new Date(job.date).toLocaleDateString()}</span>
                        </div>
                        <strong style={{ color: 'white', fontSize: '16px', display: 'block', marginBottom: '4px' }}>{job.title}</strong>
                        <div style={{ fontSize: '14px', color: '#cbd5e1' }}>{job.company} • {job.location}</div>
                        <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '8px', fontStyle: 'italic' }}>"{job.description}"</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button 
                          onClick={() => {
                            const text = `Check out this job: ${job.title} at ${job.company}. Apply here: ${job.link}`;
                            navigator.clipboard.writeText(text);
                            alert('Job text copied to clipboard! Ready to paste into SMS or Email.');
                          }}
                          style={{ padding: '8px 12px', background: 'rgba(255,255,255,0.1)', color: 'white', borderRadius: '6px', border: 'none', cursor: 'pointer', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Send size={14}/> Share
                        </button>
                        <a href={job.link} target="_blank" rel="noreferrer" style={{ padding: '8px 16px', background: 'rgba(34,197,94,0.2)', color: '#86efac', borderRadius: '6px', textDecoration: 'none', fontSize: '13px', fontWeight: 'bold', whiteSpace: 'nowrap' }}>Apply Now</a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'appointments' && (
            <div>
              <h3 style={{ fontSize: '20px', marginBottom: '24px', color: '#f9a8d4', display: 'flex', alignItems: 'center', gap: '8px' }}><CalendarDays size={20} /> Appointment Booking</h3>
              
              <form onSubmit={addAppointment} style={{ display: 'grid', gridTemplateColumns: '1.5fr 1.5fr 1fr 2fr auto', gap: '12px', marginBottom: '32px' }}>
                <input name="clientName" placeholder="Client Name" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <input name="staffName" placeholder="Staff Member" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <input name="date" type="datetime-local" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <input name="reason" placeholder="Reason for Appointment (e.g. Legal Consultation)" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <button type="submit" style={{ padding: '10px 20px', background: '#ec4899', color: 'white', borderRadius: '8px', border: 'none', cursor: 'pointer' }}><Plus size={16} /></button>
              </form>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {appointments.length === 0 ? <p style={{ opacity: 0.5 }}>No appointments scheduled.</p> : appointments.map(appt => (
                  <div key={appt.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '16px', background: 'rgba(236,72,153,0.1)', borderRadius: '8px', border: '1px solid rgba(236,72,153,0.3)' }}>
                    <div>
                      <div style={{ fontWeight: 'bold', color: 'white', marginBottom: '4px', fontSize: '16px' }}>{appt.clientName}</div>
                      <div style={{ fontSize: '13px', opacity: 0.8 }}>with {appt.staffName} • {appt.reason}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '14px', color: '#f9a8d4', marginBottom: '8px' }}>{new Date(appt.date).toLocaleString()}</div>
                      <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', color: '#fdf2f8', background: appt.status === 'Scheduled' ? 'rgba(236,72,153,0.4)' : 'rgba(255,255,255,0.2)', padding: '2px 8px', borderRadius: '12px' }}>
                        {appt.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'timesheets' && (
            <div>
              <h3 style={{ fontSize: '20px', marginBottom: '24px', color: '#7dd3fc', display: 'flex', alignItems: 'center', gap: '8px' }}><Clock size={20} /> Volunteer Timesheets</h3>
              
              <form onSubmit={addTimesheet} style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 0.5fr 2fr auto', gap: '12px', marginBottom: '32px' }}>
                <input name="volunteerName" placeholder="Volunteer Name" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <input name="date" type="date" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <input name="hours" type="number" step="0.5" placeholder="Hours" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <input name="notes" placeholder="Work Description" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <button type="submit" style={{ padding: '10px 20px', background: '#0284c7', color: 'white', borderRadius: '8px', border: 'none', cursor: 'pointer' }}><Plus size={16} /></button>
              </form>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {timesheets.length === 0 ? <p style={{ opacity: 0.5 }}>No timesheets logged.</p> : timesheets.map(ts => (
                  <div key={ts.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '16px', background: 'rgba(56,189,248,0.1)', borderRadius: '8px', border: '1px solid rgba(56,189,248,0.3)' }}>
                    <div>
                      <div style={{ fontWeight: 'bold', color: 'white', marginBottom: '4px' }}>{ts.volunteerName}</div>
                      <div style={{ fontSize: '13px', opacity: 0.8 }}>{ts.notes}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '16px', color: '#7dd3fc', fontWeight: 'bold' }}>{ts.hours} hrs</div>
                      <div style={{ fontSize: '12px', opacity: 0.7 }}>{ts.date}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'inventory' && (
            <div>
              <h3 style={{ fontSize: '20px', marginBottom: '24px', color: '#fdba74', display: 'flex', alignItems: 'center', gap: '8px' }}><Package size={20} /> Inventory Manager</h3>
              
              <form onSubmit={addInventory} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: '12px', marginBottom: '32px' }}>
                <input name="itemName" placeholder="Item Name (e.g. Winter Coats)" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <input name="quantity" type="number" placeholder="Quantity" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <select name="category" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }}>
                  <option value="" disabled selected>Category</option>
                  <option value="Clothing">Clothing</option>
                  <option value="Food">Food</option>
                  <option value="School Supplies">School Supplies</option>
                  <option value="Other">Other</option>
                </select>
                <button type="submit" style={{ padding: '10px 20px', background: '#ea580c', color: 'white', borderRadius: '8px', border: 'none', cursor: 'pointer' }}><Plus size={16} /></button>
              </form>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
                {inventory.length === 0 ? <p style={{ opacity: 0.5, gridColumn: '1 / -1' }}>No inventory items.</p> : inventory.map(item => (
                  <div key={item.id} style={{ padding: '16px', background: 'rgba(251,146,60,0.1)', borderRadius: '8px', border: '1px solid rgba(251,146,60,0.3)', textAlign: 'center' }}>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#fdba74', marginBottom: '8px' }}>{item.quantity}</div>
                    <div style={{ fontWeight: 'bold', color: 'white', marginBottom: '4px' }}>{item.itemName}</div>
                    <div style={{ fontSize: '12px', opacity: 0.7, textTransform: 'uppercase' }}>{item.category}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'partners' && (
            <div>
              <h3 style={{ fontSize: '20px', marginBottom: '24px', color: '#bef264', display: 'flex', alignItems: 'center', gap: '8px' }}><Network size={20} /> Partner Directory</h3>
              
              <form onSubmit={addPartner} style={{ display: 'grid', gridTemplateColumns: '1.5fr 1.5fr 1fr 1.5fr auto', gap: '12px', marginBottom: '32px' }}>
                <input name="agencyName" placeholder="Agency / Partner Name" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <input name="contactName" placeholder="Contact Person" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <input name="phone" placeholder="Phone" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <input name="email" type="email" placeholder="Email" required style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                <button type="submit" style={{ padding: '10px 20px', background: '#65a30d', color: 'white', borderRadius: '8px', border: 'none', cursor: 'pointer' }}><Plus size={16} /></button>
              </form>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {partners.length === 0 ? <p style={{ opacity: 0.5 }}>No partners added.</p> : partners.map(partner => (
                  <div key={partner.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '16px', background: 'rgba(163,230,53,0.1)', borderRadius: '8px', border: '1px solid rgba(163,230,53,0.3)' }}>
                    <div>
                      <div style={{ fontWeight: 'bold', color: 'white', marginBottom: '4px', fontSize: '16px' }}>{partner.agencyName}</div>
                      <div style={{ fontSize: '14px', color: '#bef264' }}>{partner.contactName}</div>
                    </div>
                    <div style={{ textAlign: 'right', fontSize: '13px', opacity: 0.9 }}>
                      <div>{partner.phone}</div>
                      <div>{partner.email}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'documents' && (
            <div>
              <h3 style={{ fontSize: '20px', marginBottom: '24px', color: '#fbcfe8', display: 'flex', alignItems: 'center', gap: '8px' }}><FileText size={20} /> Document Generator</h3>
              
              <p style={{ opacity: 0.8, marginBottom: '24px' }}>Generate official, printable PDF letters for clients.</p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                <div style={{ padding: '24px', background: 'rgba(244,114,182,0.1)', borderRadius: '12px', border: '1px solid rgba(244,114,182,0.3)', textAlign: 'center' }}>
                  <FileText size={32} color="#fbcfe8" style={{ marginBottom: '16px' }} />
                  <h4 style={{ color: 'white', marginBottom: '8px', fontSize: '18px' }}>Proof of Service Letter</h4>
                  <p style={{ fontSize: '13px', opacity: 0.7, marginBottom: '24px' }}>An official letter verifying that the client is receiving support services from Haconet.</p>
                  <button onClick={() => handlePrintDocument('proof_of_service')} style={{ width: '100%', padding: '12px', background: '#db2777', color: 'white', borderRadius: '8px', border: 'none', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                    <Printer size={16} /> Generate Letter
                  </button>
                </div>

                <div style={{ padding: '24px', background: 'rgba(244,114,182,0.1)', borderRadius: '12px', border: '1px solid rgba(244,114,182,0.3)', textAlign: 'center' }}>
                  <FileText size={32} color="#fbcfe8" style={{ marginBottom: '16px' }} />
                  <h4 style={{ color: 'white', marginBottom: '8px', fontSize: '18px' }}>Agency Referral Letter</h4>
                  <p style={{ fontSize: '13px', opacity: 0.7, marginBottom: '24px' }}>An official referral letter to send a vetted client to a partner organization.</p>
                  <button onClick={() => handlePrintDocument('referral')} style={{ width: '100%', padding: '12px', background: '#db2777', color: 'white', borderRadius: '8px', border: 'none', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                    <Printer size={16} /> Generate Letter
                  </button>
                </div>
                <div style={{ padding: '24px', background: 'rgba(244,114,182,0.1)', borderRadius: '12px', border: '1px solid rgba(244,114,182,0.3)', textAlign: 'center' }}>
                  <FileText size={32} color="#fbcfe8" style={{ marginBottom: '16px' }} />
                  <h4 style={{ color: 'white', marginBottom: '8px', fontSize: '18px' }}>In-Kind Donation Receipt</h4>
                  <p style={{ fontSize: '13px', opacity: 0.7, marginBottom: '24px' }}>A generated tax-deductible receipt for donors who drop off physical goods.</p>
                  <button onClick={() => handlePrintDocument('donation_receipt')} style={{ width: '100%', padding: '12px', background: '#db2777', color: 'white', borderRadius: '8px', border: 'none', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                    <Printer size={16} /> Generate Receipt
                  </button>
                </div>

                <div style={{ padding: '24px', background: 'rgba(244,114,182,0.1)', borderRadius: '12px', border: '1px solid rgba(244,114,182,0.3)', textAlign: 'center' }}>
                  <FileText size={32} color="#fbcfe8" style={{ marginBottom: '16px' }} />
                  <h4 style={{ color: 'white', marginBottom: '8px', fontSize: '18px' }}>Financial Assistance</h4>
                  <p style={{ fontSize: '13px', opacity: 0.7, marginBottom: '24px' }}>A blank printable form for clients to fill out when requesting financial aid.</p>
                  <button onClick={() => handlePrintDocument('financial_assistance')} style={{ width: '100%', padding: '12px', background: '#db2777', color: 'white', borderRadius: '8px', border: 'none', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                    <Printer size={16} /> Print Form
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {editingItem && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="glass-card" style={{ background: '#0f172a', padding: '32px', borderRadius: '16px', width: '400px', border: '1px solid rgba(255,255,255,0.1)' }}>
            <h3 style={{ marginBottom: '24px', fontSize: '18px', color: '#f8fafc' }}>Edit Record</h3>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              const updatedObj = { ...editingItem.item };
              for (let key of formData.keys()) {
                updatedObj[key] = formData.get(key);
              }
              if (editingItem.table === 'uscis') setUscisReceipts(uscisReceipts.map(i => i.id === updatedObj.id ? updatedObj : i));
              if (editingItem.table === 'legal') setLegalCases(legalCases.map(i => i.id === updatedObj.id ? updatedObj : i));
              if (editingItem.table === 'foia') setFoiaRequests(foiaRequests.map(i => i.id === updatedObj.id ? updatedObj : i));
              if (editingItem.table === 'translations') setTranslations(translations.map(i => i.id === updatedObj.id ? updatedObj : i));
              if (editingItem.table === 'students') setStudentEnrollment(studentEnrollment.map(i => i.id === updatedObj.id ? updatedObj : i));
              if (editingItem.table === 'health') setHealthScreenings(healthScreenings.map(i => i.id === updatedObj.id ? updatedObj : i));
              if (editingItem.table === 'financial') setFinancialAssistance(financialAssistance.map(i => i.id === updatedObj.id ? updatedObj : i));
              if (editingItem.table === 'housing') setHousingPlacements(housingPlacements.map(i => i.id === updatedObj.id ? updatedObj : i));
              if (editingItem.table === 'resources') setResources(resources.map(i => i.id === updatedObj.id ? updatedObj : i));
              if (editingItem.table === 'joblog') setJobPlacements(jobPlacements.map(i => i.id === updatedObj.id ? updatedObj : i));
              setEditingItem(null);
            }}>
              {Object.entries(editingItem.item).filter(([k]) => k !== 'id').map(([key, val]) => (
                <div key={key} style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', color: '#94a3b8', textTransform: 'capitalize' }}>{key.replace(/([A-Z])/g, ' $1')}</label>
                  <input name={key} defaultValue={val} className="glass-input" />
                </div>
              ))}
              <div style={{ display: 'flex', gap: '12px', marginTop: '32px' }}>
                <button type="submit" className="action-btn" style={{ flex: 1, background: 'rgba(56,189,248,0.2)', color: '#38bdf8' }}>Save</button>
                <button type="button" onClick={() => setEditingItem(null)} className="action-btn" style={{ flex: 1, background: 'rgba(255,255,255,0.1)' }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
