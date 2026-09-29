import React, { useState, useEffect } from 'react';
import { Briefcase, Calendar as CalendarIcon, BookOpen, CalendarDays, CheckCircle, Plus, Users, Search } from 'lucide-react';

export default function ManagementTools() {
  const [activeTab, setActiveTab] = useState('tasks');

  // Dummy or LocalStorage state for the different tools
  const [tasks, setTasks] = useState(() => JSON.parse(localStorage.getItem('haconet_tasks')) || []);
  const [events, setEvents] = useState(() => JSON.parse(localStorage.getItem('haconet_events')) || []);
  const [resources, setResources] = useState(() => JSON.parse(localStorage.getItem('haconet_resources')) || []);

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
        </div>

        {/* Main Content Area */}
        <div style={{ flex: 1, background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', padding: '24px' }}>
          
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
              <div style={{ textAlign: 'center', padding: '64px 24px', opacity: 0.7 }}>
                <CalendarIcon size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
                <p>A full drag-and-drop calendar view will be implemented here for assigning weekly volunteer shifts.</p>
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
                    <a href={res.link} target="_blank" rel="noreferrer" style={{ color: '#c4b5fd', textDecoration: 'none', fontSize: '14px' }}>{res.link}</a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'appointments' && (
            <div>
              <h3 style={{ fontSize: '20px', marginBottom: '24px', color: '#f9a8d4', display: 'flex', alignItems: 'center', gap: '8px' }}><CalendarDays size={20} /> Appointment Booking</h3>
              <div style={{ textAlign: 'center', padding: '64px 24px', opacity: 0.7 }}>
                <Clock size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
                <p>Client self-serve appointment booking calendar integration will live here.</p>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
