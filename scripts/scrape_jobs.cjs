const fs = require('fs');
const path = require('path');
const https = require('https');

const APP_ID = process.env.ADZUNA_APP_ID || 'b473c985';
const APP_KEY = process.env.ADZUNA_APP_KEY || '645e554fc19d841c997bc7cf35d2f4ca';

function fetchAdzunaJobs(keyword) {
  const url = `https://api.adzuna.com/v1/api/jobs/us/search/1?app_id=${APP_ID}&app_key=${APP_KEY}&results_per_page=10&where=Columbus%2C%20OH&what=${encodeURIComponent(keyword)}&distance=20&sort_by=date`;

  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (!parsed.results) {
            resolve([]); // Return empty array if error
            return;
          }
          
          const formattedJobs = parsed.results.map(job => {
            return {
              id: job.id,
              title: job.title.replace(/<\/?[^>]+(>|$)/g, "").replace(/&amp;/g, "&"),
              company: job.company ? job.company.display_name : 'Unknown Company',
              location: job.location ? job.location.display_name : 'Columbus, OH',
              date: job.created,
              category: job.category ? job.category.label : keyword,
              link: job.redirect_url,
              description: job.description.replace(/<\/?[^>]+(>|$)/g, "").replace(/&amp;/g, "&")
            };
          });
          
          resolve(formattedJobs);
        } catch (err) {
          reject(err);
        }
      });
    }).on('error', reject);
  });
}

async function runScraper() {
  console.log('Fetching real jobs from Adzuna API for Columbus, OH...');
  const keywords = ['warehouse', 'cleaning', 'factory', 'delivery', 'cook', 'construction', 'driver', 'assembly'];
  
  try {
    let allJobs = [];
    
    // Fetch jobs for each category
    for (const keyword of keywords) {
      console.log(`Fetching jobs for: ${keyword}...`);
      const jobs = await fetchAdzunaJobs(keyword);
      allJobs = allJobs.concat(jobs);
    }
    
    // Sort by date descending
    allJobs.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    console.log(`Successfully fetched a total of ${allJobs.length} real jobs!`);
    
    const publicDir = path.join(__dirname, '..', 'public');
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir);
    }

    const outPath = path.join(publicDir, 'jobs.json');
    fs.writeFileSync(outPath, JSON.stringify(allJobs, null, 2));
    console.log(`Saved to ${outPath}`);
  } catch (error) {
    console.error("Failed to scrape jobs:", error);
    process.exit(1);
  }
}

runScraper();
