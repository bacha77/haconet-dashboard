import { createClient } from '@supabase/supabase-js';

const supabase = createClient('https://kezksqkcnigiyigjkkae.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtlemtzcWtjbmlnaXlpZ2pra2FlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYxNDQ3NzMsImV4cCI6MjEwMTcyMDc3M30.cbt9MdkoV76K4pEk891s2WAdvL72F8UG6S3ehzVKQz4');

const TWILIO_SID = 'ACec45f77379be93d70ded53e918dc1a4a';
const TWILIO_TOKEN = 'c8bca37117cf85d2a9733d46600ca71d';
const auth = Buffer.from(TWILIO_SID + ':' + TWILIO_TOKEN).toString('base64');

async function sync() {
  console.log('Fetching calls from Twilio...');
  const url = `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_SID}/Calls.json?PageSize=100`;
  const response = await fetch(url, { headers: { Authorization: `Basic ${auth}` }});
  const data = await response.json();

  if (!data.calls) {
    console.error('No calls found or error:', data);
    return;
  }

  console.log(`Found ${data.calls.length} calls in Twilio.`);

  const { data: existingCalls } = await supabase.from('messages').select('id, body, created_at').ilike('body', 'Call log: %');
  const existingSids = new Set(
    (existingCalls || []).map(m => m.body.replace('Call log: ', ''))
  );

  let newCallsCount = 0;

  for (const call of data.calls) {
    const direction = call.direction.includes('inbound') ? 'inbound' : 'outbound';
    const sid = call.sid;
    
    if (existingSids.has(sid)) continue;

    const record = {
      sender_number: direction === 'inbound' ? call.from : call.to,
      body: `Call log: ${sid}`,
      direction: direction,
      created_at: new Date(call.start_time || call.date_created).toISOString(),
      media_url: null,
      media_type: 'audio/call'
    };

    const res = await supabase.from('messages').insert(record);
    if (res.error) {
      console.error('Error inserting call:', res.error);
    } else {
      newCallsCount++;
    }
  }

  console.log(`Successfully imported ${newCallsCount} new calls from Twilio into Supabase.`);
}

sync().catch(console.error);
