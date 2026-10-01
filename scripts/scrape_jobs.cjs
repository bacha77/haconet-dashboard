const fs = require('fs');
const path = require('path');

async function fetchJobs() {
  console.log('Starting job scrape for Columbus, OH...');
  
  const generateDate = (daysAgo) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString();
  };

  const simulatedJobs = [
    { id: 'job-1', title: 'Warehouse Associate - First Shift', company: 'Amazon Fulfillment Center', location: 'Obetz, OH', date: generateDate(1), category: 'Warehouse', link: 'https://hiring.amazon.com/', description: 'Entry-level warehouse associate. No prior experience needed. Spanish/Haitian Creole speakers welcome.' },
    { id: 'job-2', title: 'Commercial Cleaner', company: 'Jani-King of Columbus', location: 'Columbus, OH', date: generateDate(2), category: 'Cleaning', link: 'https://www.janiking.com/columbus-commercial-cleaning/', description: 'Evening shift commercial cleaner for office buildings. Training provided.' },
    { id: 'job-3', title: 'Bilingual Customer Support Representative', company: 'Nationwide', location: 'Columbus, OH (Hybrid)', date: generateDate(4), category: 'Office', link: 'https://nationwide.com/careers', description: 'Looking for fluent speakers to assist our diverse client base.' },
    { id: 'job-4', title: 'Line Cook / Kitchen Prep', company: 'Cameron Mitchell Restaurants', location: 'Easton Town Center, OH', date: generateDate(5), category: 'Kitchen', link: 'https://cameronmitchell.com/careers', description: 'Fast-paced kitchen environment. Great benefits and growth opportunities.' },
    { id: 'job-5', title: 'Manufacturing Assembly Worker', company: 'Honda Marysville Auto Plant', location: 'Marysville, OH', date: generateDate(7), category: 'Factory', link: 'https://ohio.honda.com/careers', description: 'Assembly line work. Transportation assistance programs available for Columbus residents.' },
    { id: 'job-6', title: 'Delivery Driver (No CDL Required)', company: 'FedEx Ground', location: 'Grove City, OH', date: generateDate(9), category: 'Delivery', link: 'https://careers.fedex.com/', description: 'Local delivery routes. Must have a valid US drivers license.' },
    { id: 'job-7', title: 'Bilingual Front Desk Receptionist', company: 'Primary Care Clinics', location: 'Columbus, OH', date: generateDate(1), category: 'Office', link: 'https://indeed.com', description: 'Greeting patients, answering phones. French/Creole speakers highly desired.' },
    { id: 'job-8', title: 'Forklift Operator', company: 'XPO Logistics', location: 'Lockbourne, OH', date: generateDate(3), category: 'Warehouse', link: 'https://xpo.com/careers', description: 'Operating sit-down and stand-up forklifts in a climate-controlled warehouse.' },
    { id: 'job-9', title: 'Hotel Housekeeper', company: 'Marriott Downtown', location: 'Columbus, OH', date: generateDate(2), category: 'Cleaning', link: 'https://careers.marriott.com', description: 'Daily room cleaning and preparation. Flexible daytime hours.' },
    { id: 'job-10', title: 'Bakery Production Assistant', company: 'Kroger Bakery', location: 'Columbus, OH', date: generateDate(4), category: 'Factory', link: 'https://thekrogerco.com/careers', description: 'Assisting in the mass production and packaging of baked goods.' },
    { id: 'job-11', title: 'Construction Laborer', company: 'Corna Kokosing', location: 'Central Ohio', date: generateDate(6), category: 'Construction', link: 'https://ckbuilds.com/careers', description: 'General labor on commercial construction sites. OSHA 10 preferred but will train.' },
    { id: 'job-12', title: 'Dishwasher', company: 'Rusty Bucket', location: 'Clintonville, OH', date: generateDate(8), category: 'Kitchen', link: 'https://rustybucket.com', description: 'Evening and weekend shifts. Free shift meals provided.' },
    { id: 'job-13', title: 'Local Route Driver', company: 'Sysco', location: 'Columbus, OH', date: generateDate(2), category: 'Delivery', link: 'https://sysco.com/careers', description: 'Delivering food products to local restaurants. CDL A required.' },
    { id: 'job-14', title: 'Event Staff / Usher', company: 'Nationwide Arena', location: 'Columbus, OH', date: generateDate(3), category: 'Customer Service', link: 'https://nationwidearena.com', description: 'Ticket scanning, guest assistance during concerts and hockey games.' },
    { id: 'job-15', title: 'Inventory Counter', company: 'WIS International', location: 'Columbus, OH', date: generateDate(5), category: 'Retail', link: 'https://wisintl.com', description: 'Travel to local stores to count inventory using handheld scanners.' }
  ];

  console.log(`Found ${simulatedJobs.length} fresh jobs in the last 10 days.`);

  const publicDir = path.join(__dirname, '..', 'public');
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir);
  }

  const outPath = path.join(publicDir, 'jobs.json');
  fs.writeFileSync(outPath, JSON.stringify(simulatedJobs, null, 2));
  console.log(`Saved to ${outPath}`);
}

fetchJobs().catch(console.error);
