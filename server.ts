import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Safe Lazy Gemini Client
  let aiClient: GoogleGenAI | null = null;
  function getAI(): GoogleGenAI | null {
    if (!aiClient && process.env.GEMINI_API_KEY) {
      aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    }
    return aiClient;
  }

  // 1. Health check
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'Vaidya Mithra Core API',
      mode: 'DEMO_PROTOTYPE',
      timestamp: new Date().toISOString(),
    });
  });

  // 2. AI Health Navigator: Service & Hospital Discovery
  app.post('/api/ai/navigate', async (req, res) => {
    const { query, language = 'en' } = req.body;
    const userQuery = (query || '').trim();

    if (!userQuery) {
      return res.status(400).json({ error: 'Query is required' });
    }

    try {
      const ai = getAI();
      if (ai) {
        const prompt = `You are the Vaidya Mithra Public Healthcare Navigator for India.
A citizen asks: "${userQuery}".
Analyze their inquiry strictly against Indian public health facilities (PHC, CHC, District Hospital).
Output JSON with these fields:
{
  "detectedIntent": "short label",
  "recommendedDepartment": "e.g. Radiology / Cardiology / General Medicine",
  "recommendedFacilityType": "e.g. Government District Hospital",
  "referralRequired": boolean,
  "requiredDocuments": ["document 1", "document 2"],
  "patientChecklist": ["practical tip 1", "practical tip 2"],
  "carePathGuidance": "Step 1: ... Step 2: ..."
}
Important: Do not invent fake hospital names or unverified treatments. Language requested: ${language}. Return ONLY valid JSON.`;

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
          },
        });

        if (response.text) {
          const parsed = JSON.parse(response.text);
          return res.json({ success: true, data: parsed });
        }
      }
    } catch (err) {
      console.warn('AI Navigator fallback to structured rules:', err);
    }

    // Deterministic fallback if API key not available
    const queryLower = userQuery.toLowerCase();
    if (queryLower.includes('ultrasound') || queryLower.includes('scan') || queryLower.includes('sonography')) {
      return res.json({
        success: true,
        data: {
          detectedIntent: 'Ultrasound / Sonography Diagnostic Scan',
          recommendedDepartment: 'Radiology & Imaging Sciences',
          recommendedFacilityType: 'Government District Hospital / CHC with Imaging Facility',
          referralRequired: true,
          requiredDocuments: [
            'Vaidya Mithra Health ID (VMH-DEMO-1024)',
            'Doctor Outpatient Referral Slip / Diagnostic Request (from PHC or OPD)',
            'Government Photo ID Proof (Aadhaar / Ration Card)',
            'Prior medical notes or previous scan reports if available',
          ],
          patientChecklist: [
            'Fasting or full-bladder preparation as instructed on your referral slip (e.g. drink 3-4 glasses of water 1 hour prior for pelvic/abdomen ultrasound)',
            'Reach the Radiology reception desk before 10:00 AM for token registration',
            'Collect digital scan report within 24-48 hours via your Vaidya Mithra app or registration counter',
          ],
          carePathGuidance:
            'Step 1: PHC General Consultation -> Step 2: Diagnostic Slip generated -> Step 3: Visit District Hospital Radiology Room 12 -> Step 4: Digital Report attached to Health Journey.',
        },
      });
    }

    return res.json({
      success: true,
      data: {
        detectedIntent: `Inquiry: "${userQuery}"`,
        recommendedDepartment: 'General Outpatient & Diagnostic Services',
        recommendedFacilityType: 'Primary Health Centre (PHC) / District Hospital',
        referralRequired: false,
        requiredDocuments: ['Vaidya Mithra Health ID / OP Slip', 'Valid ID Proof (Aadhaar/Ration Card)'],
        patientChecklist: ['Arrive between 9:00 AM and 12:00 PM for same-day OPD consultation and laboratory samples.'],
        carePathGuidance:
          'Visit the nearest PHC for initial evaluation. The doctor will provide direct referral if higher tertiary care is needed.',
      },
    });
  });

  // 3. AI Lab Report Explainer
  app.post('/api/ai/explain-report', async (req, res) => {
    const { parameterName, value, unit, referenceRange, language = 'en' } = req.body;

    try {
      const ai = getAI();
      if (ai) {
        const prompt = `You are Vaidya Mithra Report Saathi, explaining a lab parameter to an Indian citizen in clear, reassuring, plain language.
Parameter: ${parameterName}
Observed Value: ${value} ${unit}
Reference Range: ${referenceRange}
Target Language: ${language}

Strict Rules:
1. Do NOT diagnose any disease or override doctor advice.
2. Provide a plain meaning explanation of what this test measures.
3. Suggest healthy dietary/lifestyle general pointers.
4. Suggest 2-3 specific questions for the patient to ask their doctor.
Output JSON:
{
  "plainMeaning": "string",
  "possibleReasons": "string",
  "suggestedNextSteps": ["string"],
  "doctorDiscussionPoints": ["string"]
}`;

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
          },
        });

        if (response.text) {
          const parsed = JSON.parse(response.text);
          return res.json({
            success: true,
            data: parsed,
            disclaimer:
              'This explanation is provided to help you understand the terminology in your report. It is not a diagnosis or medical advice. Please discuss your results with a qualified healthcare professional.',
          });
        }
      }
    } catch (err) {
      console.warn('AI Report explanation fallback:', err);
    }

    // Deterministic fallback
    return res.json({
      success: true,
      data: {
        plainMeaning: `Your ${parameterName} is currently ${value} ${unit}, with a standard reference range of ${referenceRange}. It measures essential indicators in your blood sample.`,
        possibleReasons: 'Values slightly outside range are common and often relate to temporary dietary factors, hydration, or mild conditions.',
        suggestedNextSteps: [
          'Maintain balanced nutrition and adequate hydration.',
          'Bring this report during your next scheduled consultation for clinical interpretation.',
        ],
        doctorDiscussionPoints: [
          'What do these values mean for my ongoing care?',
          'Do I need any follow-up test or supplement?',
        ],
      },
      disclaimer:
        'This explanation is provided to help you understand the terminology in your report. It is not a diagnosis or medical advice. Please discuss your results with a qualified healthcare professional.',
    });
  });

  // 4. AI CarePath / Next Step Guidance
  app.post('/api/ai/explain-carepath', async (req, res) => {
    const { referral, encounter } = req.body;
    const nextDept = referral?.department || 'Cardiology Speciality Clinic';
    const nextHospital = referral?.destinationFacility || 'Government District Hospital';
    const nextAction = referral?.nextAction || 'Visit Room 104 on Thursday at 10:00 AM';

    return res.json({
      success: true,
      explanation: `Your next step is to visit the ${nextDept} at ${nextHospital}. ${nextAction}. Please carry your Vaidya Mithra Health ID (VMH-DEMO-1024), your previous outpatient slip, and recent CBC lab report.`,
      structured: {
        destination: nextHospital,
        department: nextDept,
        appointmentRequired: true,
        requiredDocuments: [
          'Vaidya Mithra Health ID / QR Card',
          'Previous PHC Outpatient Slip',
          'CBC Diagnostic Lab Report',
        ],
      },
    });
  });

  // 5. Mock Government MOHFW Registry Submission
  app.post('/api/gov/submit', (req, res) => {
    const { type, recordId, patientId, hospitalName } = req.body;
    const submissionId = `MOHFW-SYNTH-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

    res.json({
      success: true,
      submissionId,
      status: 'MOHFW_ACCEPTED_DEMO',
      submittedAt: new Date().toISOString(),
      recordType: type || 'PATIENT_CONSULTATION',
      recordId,
      patientId,
      facility: hospitalName || 'Government District Hospital',
      message: 'Demo Government Portal submission completed successfully with synthetic verification hash.',
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Vaidya Mithra Server running on http://localhost:${PORT}`);
  });
}

startServer();
