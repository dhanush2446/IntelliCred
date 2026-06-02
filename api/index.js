import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import cors from 'cors';
import databricks from '@databricks/sql';

const { DBSQLClient } = databricks;

const app = express();
app.use(cors());
app.use(express.json());

const client = new DBSQLClient();

const utils = {
  token: process.env.DATABRICKS_TOKEN,
  host: process.env.DATABRICKS_HOST,
  path: process.env.DATABRICKS_PATH,
};

// If Databricks connection info is missing, fall back to mock data so the frontend can run without a live Databricks instance.
const useMockData = !utils.token || !utils.host || !utils.path;
const mockApplications = [
  {
    application_id: 'APP-1001',
    company_name: 'Acme Industries',
    requested_amount: 15000000,
    status: 'Pending',
    industry: 'Manufacturing',
    created_at: new Date().toISOString(),
  },
  {
    application_id: 'APP-1002',
    company_name: 'Synapse Solutions',
    requested_amount: 8500000,
    status: 'Approved',
    industry: 'Software',
    created_at: new Date().toISOString(),
  },
  {
    application_id: 'APP-1003',
    company_name: 'GreenLeaf Agri',
    requested_amount: 4700000,
    status: 'Under Review',
    industry: 'Agriculture',
    created_at: new Date().toISOString(),
  },
];

// Mock authentication endpoints for development
app.get('/api/apps/public/prod/public-settings/by-id/:appId', (req, res) => {
  const { appId } = req.params;
  // Mock app public settings
  res.json({
    id: appId,
    public_settings: {
      name: 'Intelli-Credit Application',
      description: 'Credit risk assessment platform',
      auth_required: false, // Set to false for development
      features: ['applications', 'assessment', 'research']
    }
  });
});

// Mock user authentication (if token is provided)
app.get('/api/auth/me', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '') || req.query.token;
  if (token) {
    res.json({
      id: '1',
      email: 'test@test.com',
      full_name: 'Test User',
      role: 'admin'
    });
  } else {
    res.status(401).json({ error: 'No token provided' });
  }
});

// GET ALL APPLICATIONS
app.get('/api/applications', async (req, res) => {
  if (useMockData) {
    return res.json(mockApplications);
  }

  try {
    await client.connect(utils);
    const session = await client.openSession();
    
    // ADJUST THE TABLE NAME BELOW (e.g., main.default.applications)
    const query = await session.executeStatement('SELECT * FROM main.default.applications ORDER BY created_at DESC');
    const result = await query.fetchAll();
    
    await session.close();
    await client.close();
    res.json(result);
  } catch (error) {
    console.error("DATABRICKS FETCH ERROR:", error);
    res.status(500).json({ error: error.message });
  }
});

// GET APPLICATION BY ID
app.get('/api/applications/:id', (req, res) => {
  const applicationId = req.params.id;

  if (useMockData) {
    const application = mockApplications.find(app => app.application_id === applicationId);
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }
    return res.json(application);
  }

  return res.status(501).json({ error: 'Not implemented: application lookup by ID' });
});

// CREATE NEW APPLICATION
app.post('/api/applications', async (req, res) => {
  const { borrowerName, companyName, requestedAmount, panNumber } = req.body;

  if (useMockData) {
    const newApp = {
      application_id: `APP-${Date.now()}`,
      borrower_name: borrowerName,
      company_name: companyName,
      requested_amount: requestedAmount,
      pan_number: panNumber,
      status: 'Pending',
      industry: 'Unknown',
      created_at: new Date().toISOString(),
    };

    mockApplications.unshift(newApp);
    return res.status(201).json({ message: 'Saved successfully (mock)', application: newApp });
  }

  try {
    await client.connect(utils);
    const session = await client.openSession();
    
    const sql = `INSERT INTO main.default.applications 
                 (borrower_name, company_name, requested_amount, pan_number, status) 
                 VALUES ('${borrowerName}', '${companyName}', ${requestedAmount}, '${panNumber}', 'Pending')`;
    
    await session.executeStatement(sql);
    await session.close();
    await client.close();
    res.status(201).json({ message: "Saved successfully" });
  } catch (error) {
    console.error("DATABRICKS INSERT ERROR:", error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE AN APPLICATION
app.delete('/api/applications/:id', (req, res) => {
  const applicationId = req.params.id;

  if (useMockData) {
    const index = mockApplications.findIndex(app => app.application_id === applicationId);
    if (index === -1) {
      return res.status(404).json({ error: 'Application not found' });
    }

    mockApplications.splice(index, 1);
    return res.json({ message: 'Deleted successfully (mock)' });
  }

  return res.status(501).json({ error: 'Not implemented: delete application' });
});

// OPTIONAL: Stub endpoints for other UI features
app.post('/api/financials', (req, res) => {
  return res.json({ message: 'Mock financial analysis stored (no Databricks connection).' });
});

app.post('/api/research', (req, res) => {
  return res.json({ report: {
    overallSentimentScore: 0.4,
    originDetails: 'Company founded in 2012 with steady revenue growth.',
    promoterNews: 'No adverse regulatory news found.',
    businessNews: 'Sector outlook is positive with increasing demand.',
    recentNews: 'No major news detected in the last 30 days.',
    litigationAndCompliance: 'No active litigation found.',
  }});
});

app.get('/api/recommendation/:id', (req, res) => {
  return res.json({
    company: 'Mock Company',
    recommendedLimit: '₹10,000,000',
    interestRate: 12.5,
    explainability: 'This recommendation is based on historical repayment behavior and industry risk models.',
    redFlags: 'No significant red flags detected.',
  });
});

// Allow running locally (e.g., node api/index.js)
if (process.argv[1] && process.argv[1].endsWith('index.js')) {
  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => console.log(`✅ Backend running on http://localhost:${PORT}...`));
}

export default app;
