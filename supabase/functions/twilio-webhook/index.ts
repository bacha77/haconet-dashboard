import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1";

serve(async (req) => {
  try {
    // We expect Twilio to send url-encoded form data
    const formData = await req.formData();
    const CallSid = formData.get('CallSid');
    const From = formData.get('From');
    const To = formData.get('To');
    const CallStatus = formData.get('CallStatus');
    const Direction = formData.get('Direction');
    
    console.log(`Received Twilio Webhook: CallSid=${CallSid}, Status=${CallStatus}`);

    // If it's just a test request or doesn't have call info, ignore
    if (!CallSid) {
      return new Response("OK", { status: 200 });
    }

    // Initialize Supabase Client
    // We use the service role key to bypass RLS policies when inserting from backend
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    
    if (!supabaseUrl || !supabaseServiceKey) {
      console.error("Missing Supabase environment variables.");
      return new Response("Server configuration error", { status: 500 });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Format the direction to match our existing DB logic ('inbound' or 'outbound')
    let parsedDirection = 'inbound';
    if (Direction && (Direction.includes('outbound') || Direction === 'outbound-api')) {
      parsedDirection = 'outbound';
    }

    const senderNumber = parsedDirection === 'inbound' ? From : To;

    let bodyMessage = `Call log: ${CallSid}`;
    if (CallStatus === 'no-answer' || CallStatus === 'busy' || CallStatus === 'failed' || CallStatus === 'canceled' || CallStatus === 'no-answer') {
      bodyMessage = `Missed Call (voicemail): ${CallSid}`;
    }

    // Prepare the record to insert into the `messages` table
    const record = {
      sender_number: senderNumber,
      body: bodyMessage,
      direction: parsedDirection,
      media_url: null,
      media_type: 'audio/call'
    };

    // Insert the call record
    const { data, error } = await supabase.from('messages').insert(record);

    if (error) {
      console.error("Error inserting call to Supabase:", error);
      return new Response("Error saving to database", { status: 500 });
    }

    console.log("Successfully saved Twilio call to Supabase.");

    // Return TwiML response (empty response tells Twilio everything is okay and we have no further instructions)
    const twiml = `<?xml version="1.0" encoding="UTF-8"?><Response></Response>`;
    return new Response(twiml, {
      headers: { "Content-Type": "text/xml" },
      status: 200,
    });

  } catch (err) {
    console.error("Webhook processing error:", err);
    return new Response("Internal Server Error", { status: 500 });
  }
});
