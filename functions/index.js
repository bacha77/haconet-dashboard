const { onRequest } = require("firebase-functions/v2/https");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const twilio = require("twilio");

const TWILIO_ACCOUNT_SID = "ACec45f77379be93d70ded53e918dc1a4a";
const TWILIO_AUTH_TOKEN = "c8bca37117cf85d2a9733d46600ca71d";
const TWILIO_PHONE_NUMBER = "+16143330908";

const SUPABASE_URL = "https://kezksqkcnigiyigjkkae.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtlemtzcWtjbmlnaXlpZ2pra2FlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYxNDQ3NzMsImV4cCI6MjEwMTcyMDc3M30.cbt9MdkoV76K4pEk891s2WAdvL72F8UG6S3ehzVKQz4";

async function insertSupabaseMessage(sender_number, body, direction, media_url = null, media_type = null) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/messages`, {
    method: 'POST',
    headers: {
      'apikey': SUPABASE_KEY,
      'Authorization': `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=minimal'
    },
    body: JSON.stringify({
      sender_number,
      body,
      direction,
      created_at: new Date().toISOString(),
      media_url,
      media_type
    })
  });
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Supabase Insert Failed: ${res.status} ${errorText}`);
  }
}

// Send message function
exports.sendMessage = onCall({ cors: true }, async (request) => {
  const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
  
  const { to, body, isWhatsapp, isInternal } = request.data;
  if (!to || (!body && !isInternal)) {
    throw new HttpsError("invalid-argument", "Missing required fields");
  }

  try {
    const finalTo = isWhatsapp ? `whatsapp:${to.replace(/\D/g, '')}`.replace('whatsapp:1', 'whatsapp:+1') : to;
    const finalFrom = isWhatsapp ? `whatsapp:${TWILIO_PHONE_NUMBER}` : TWILIO_PHONE_NUMBER;

    if (!isInternal) {
      await client.messages.create({
        body: body,
        messagingServiceSid: isWhatsapp ? undefined : 'MG8df50b9537f8721213c97d8884014b56',
        from: isWhatsapp ? finalFrom : undefined,
        to: finalTo
      });
    }

    await insertSupabaseMessage(finalTo, isInternal ? `[INTERNAL NOTE] ${body}` : body, 'outbound');

    return { success: true };
  } catch (error) {
    console.error("Error sending message:", error);
    throw new HttpsError("internal", error.message);
  }
});

// Broadcast function
exports.broadcast = onCall({ cors: true }, async (request) => {
  const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
  const { message, department, sendAt } = request.data;
  
  try {
    let url = `${SUPABASE_URL}/rest/v1/contacts?select=*`;
    if (department && department !== 'All') {
      url += `&department=eq.${encodeURIComponent(department)}`;
    }
    
    const res = await fetch(url, {
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`
      }
    });
    if (!res.ok) throw new Error("Failed to fetch contacts");
    const contacts = await res.json();
    
    const promises = [];
    contacts.forEach(contact => {
      promises.push(
        client.messages.create({
          body: message,
          messagingServiceSid: 'MG8df50b9537f8721213c97d8884014b56',
          to: contact.phone_number
        }).then(() => insertSupabaseMessage(contact.phone_number, `[BROADCAST] ${message}`, 'outbound'))
      );
    });

    await Promise.all(promises);
    return { success: true, count: promises.length };
  } catch (error) {
    console.error("Broadcast error:", error);
    throw new HttpsError("internal", error.message);
  }
});

// Incoming Twilio webhook
exports.twilioWebhook = onRequest(async (req, res) => {
  const { From, To, Body, NumMedia } = req.body;
  if (!From) return res.status(200).send("OK");

  try {
    let mediaUrl = null;
    let mediaType = null;
    if (parseInt(NumMedia) > 0) {
      mediaUrl = req.body.MediaUrl0;
      mediaType = req.body.MediaContentType0;
    }

    await insertSupabaseMessage(From, Body || "", 'inbound', mediaUrl, mediaType);

    const twiml = new twilio.twiml.MessagingResponse();
    res.type('text/xml').send(twiml.toString());
  } catch (error) {
    console.error("Webhook error:", error);
    res.status(500).send("Error");
  }
});
