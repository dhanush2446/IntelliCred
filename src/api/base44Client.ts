const mockUser = { id: '1', email: 'officer@bank.com', full_name: 'Rajesh Kumar', role: 'credit_officer' };

// localStorage-backed entity store
function getStore(name: string) {
  const raw = localStorage.getItem(`entity_${name}`);
  return raw ? JSON.parse(raw) : [];
}

function setStore(name: string, data: any[]) {
  localStorage.setItem(`entity_${name}`, JSON.stringify(data));
}

// ── Seed Data ──────────────────────────────────────────────
const SEED_KEY = 'intelli_credit_seeded_v4';

function seedIfNeeded() {
  if (localStorage.getItem(SEED_KEY)) return;

  const applications = [
    {
      id: crypto.randomUUID(),
      company_name: "Tata Steel Limited",
      cin_number: "L27100MH1907PLC000260",
      pan_number: "AAACT2727Q",
      gstin: "27AAACT2727Q1ZV",
      sector: "Manufacturing",
      loan_type: "Term Loan",
      requested_loan_amount: 25000,
      loan_purpose: "Capacity expansion of Kalinganagar steel plant from 8 MTPA to 12 MTPA",
      promoter_names: "Tata Sons, N Chandrasekaran",
      annual_turnover: 245000,
      net_worth: 68000,
      existing_debt: 45000,
      cibil_score: 8,
      status: "Assessment Ready",
      risk_score: 28,
      recommendation: "Approve",
      recommended_amount: 22000,
      recommended_rate: 9.25,
      recommendation_reasoning: "Strong promoter group, excellent fundamentals, low leverage ratio.",
      cam_report: "### Executive Summary\n\nTata Steel is one of the world's most geographically diversified steel producers. The company has a strong track record and excellent credit history.\n\n### Financial Analysis\n- Revenue: ₹2,45,000L (growing at 12% CAGR)\n- EBITDA Margin: 22%\n- Debt-to-Equity: 0.66x\n\n### Recommendation\nApprove the term loan of ₹22,000L at 9.25% for capacity expansion.",
      registered_address: "Bombay House, 24 Homi Mody Street, Fort, Mumbai 400001",
      incorporation_date: "1907-08-26",
      created_date: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      company_name: "Infosys Limited",
      cin_number: "L85110KA1981PLC013115",
      pan_number: "AAACI1195H",
      gstin: "29AAACI1195H1Z1",
      sector: "IT/ITES",
      loan_type: "Working Capital",
      requested_loan_amount: 8000,
      loan_purpose: "Working capital for large-deal execution and campus construction",
      promoter_names: "Nandan Nilekani, Salil Parekh",
      annual_turnover: 155000,
      net_worth: 82000,
      existing_debt: 5000,
      cibil_score: 9,
      status: "Under Review",
      risk_score: 18,
      recommendation: "Approve",
      recommended_amount: 8000,
      recommended_rate: 8.5,
      recommendation_reasoning: "Pristine balance sheet, zero-debt company, AAA rated.",
      registered_address: "Electronics City, Hosur Road, Bengaluru 560100",
      incorporation_date: "1981-07-02",
      created_date: new Date(Date.now() - 86400000 * 5).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      company_name: "Godrej Properties Ltd",
      cin_number: "L74120MH1985PLC035308",
      pan_number: "AAACG5995D",
      gstin: "27AAACG5995D1ZO",
      sector: "Real Estate",
      loan_type: "Project Finance",
      requested_loan_amount: 12000,
      loan_purpose: "Development of residential project 'Godrej Forest Estate' in Pune",
      promoter_names: "Adi Godrej, Pirojsha Godrej",
      annual_turnover: 8500,
      net_worth: 12000,
      existing_debt: 9500,
      cibil_score: 7,
      status: "Research In Progress",
      risk_score: 45,
      registered_address: "Godrej One, Pirojshanagar, Vikhroli East, Mumbai 400079",
      incorporation_date: "1985-04-15",
      created_date: new Date(Date.now() - 86400000 * 8).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      company_name: "Bajaj Finance Limited",
      cin_number: "L65910MH1987PLC042961",
      pan_number: "AABCB0785R",
      gstin: "27AABCB0785R1ZL",
      sector: "NBFC",
      loan_type: "Term Loan",
      requested_loan_amount: 50000,
      loan_purpose: "Balance sheet growth and retail lending expansion across Tier 2-3 cities",
      promoter_names: "Rajiv Jain, Sanjiv Bajaj",
      annual_turnover: 42000,
      net_worth: 65000,
      existing_debt: 150000,
      cibil_score: 8,
      status: "Assessment Ready",
      risk_score: 35,
      recommendation: "Approve with Conditions",
      recommended_amount: 40000,
      recommended_rate: 10.0,
      recommendation_reasoning: "Strong business model but high leverage typical of NBFC sector. Recommend with ALM monitoring conditions.",
      registered_address: "Akurdi, Pune 411035",
      incorporation_date: "1987-03-25",
      created_date: new Date(Date.now() - 86400000 * 12).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      company_name: "Sun Pharma Industries",
      cin_number: "L24230GJ1993PLC019050",
      pan_number: "AABCS8865E",
      gstin: "24AABCS8865E1ZP",
      sector: "Pharma",
      loan_type: "Working Capital",
      requested_loan_amount: 6000,
      loan_purpose: "Working capital for US FDA regulated facility upgrades",
      promoter_names: "Dilip Shanghvi",
      annual_turnover: 44000,
      net_worth: 35000,
      existing_debt: 8000,
      cibil_score: 7,
      status: "Data Collection",
      registered_address: "Sun House, Plot No. 201, Western Express Highway, Goregaon East, Mumbai",
      incorporation_date: "1993-02-18",
      created_date: new Date(Date.now() - 86400000 * 15).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      company_name: "Adani Green Energy",
      cin_number: "L40106GJ2015PLC082007",
      pan_number: "AANCA4267A",
      gstin: "24AANCA4267A1ZG",
      sector: "Energy",
      loan_type: "Project Finance",
      requested_loan_amount: 35000,
      loan_purpose: "Solar and wind hybrid project in Rajasthan — 5 GW capacity",
      promoter_names: "Gautam Adani, Vneet Jaain",
      annual_turnover: 9000,
      net_worth: 15000,
      existing_debt: 42000,
      cibil_score: 6,
      status: "Under Review",
      risk_score: 62,
      recommendation: "Refer to Committee",
      recommended_amount: 25000,
      recommended_rate: 11.5,
      recommendation_reasoning: "High debt-equity ratio and corporate governance concerns. Revenue visibility from PPAs is strong.",
      registered_address: "Adani House, Nr Mithakhali, Navrangpura, Ahmedabad 380009",
      incorporation_date: "2015-01-23",
      created_date: new Date(Date.now() - 86400000 * 20).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      company_name: "Micromax Informatics",
      cin_number: "U72200DL2000PTC108840",
      pan_number: "AAHCM8399L",
      gstin: "07AAHCM8399L1ZA",
      sector: "Manufacturing",
      loan_type: "CC/OD",
      requested_loan_amount: 500,
      loan_purpose: "Inventory financing for smartphone manufacturing",
      promoter_names: "Rahul Sharma, Rajesh Agarwal",
      annual_turnover: 800,
      net_worth: 200,
      existing_debt: 350,
      cibil_score: 4,
      status: "Assessment Ready",
      risk_score: 78,
      recommendation: "Reject",
      recommended_amount: 0,
      recommended_rate: 0,
      recommendation_reasoning: "Consistently declining market share, negative net worth trend, multiple NCLT proceedings pending.",
      registered_address: "Plot 21, Sector 18, Gurgaon, Haryana 122015",
      incorporation_date: "2000-03-15",
      created_date: new Date(Date.now() - 86400000 * 25).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      company_name: "L&T Infrastructure",
      cin_number: "L74999MH1946PLC004768",
      pan_number: "AAACL0140D",
      gstin: "27AAACL0140D1ZW",
      sector: "Infrastructure",
      loan_type: "Bank Guarantee",
      requested_loan_amount: 15000,
      loan_purpose: "Bank guarantee for Mumbai-Ahmedabad bullet train project segment",
      promoter_names: "S N Subrahmanyan",
      annual_turnover: 220000,
      net_worth: 55000,
      existing_debt: 68000,
      cibil_score: 8,
      status: "Draft",
      registered_address: "L&T House, Ballard Estate, Mumbai 400001",
      incorporation_date: "1946-02-07",
      created_date: new Date(Date.now() - 86400000).toISOString(),
    },
  ];

  const researchFindings = [
    {
      id: crypto.randomUUID(),
      application_id: applications[0].id,
      research_type: "News",
      title: "Tata Steel reports record Q3 production",
      summary: "Tata Steel's Kalinganagar plant achieved record quarterly crude steel production of 5.5 MT, indicating strong operational efficiency.",
      sentiment: "Positive",
      impact_level: "Low",
      source_url: "https://economictimes.com",
      created_date: new Date(Date.now() - 86400000 * 3).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      application_id: applications[0].id,
      research_type: "Credit Rating",
      title: "CRISIL reaffirms AAA rating for Tata Steel",
      summary: "CRISIL has reaffirmed AAA/Stable rating citing strong parentage and improving operational metrics.",
      sentiment: "Positive",
      impact_level: "Low",
      created_date: new Date(Date.now() - 86400000 * 4).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      application_id: applications[5].id,
      research_type: "Regulatory",
      title: "SEBI probe into Adani Group transactions",
      summary: "SEBI initiated investigation into certain related-party transactions of Adani Group entities.",
      sentiment: "Negative",
      impact_level: "High",
      source_url: "https://livemint.com",
      created_date: new Date(Date.now() - 86400000 * 10).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      application_id: applications[6].id,
      research_type: "Litigation",
      title: "NCLT proceedings against Micromax",
      summary: "Multiple operational creditors have filed claims under IBC proceedings. Total claims exceed ₹120 Cr.",
      sentiment: "Critical",
      impact_level: "Critical",
      created_date: new Date(Date.now() - 86400000 * 18).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      application_id: applications[2].id,
      research_type: "Sector Analysis",
      title: "Indian real estate sector showing recovery",
      summary: "Residential sales across top 7 cities grew 18% YoY with Pune showing the strongest momentum.",
      sentiment: "Positive",
      impact_level: "Medium",
      created_date: new Date(Date.now() - 86400000 * 7).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      application_id: applications[1].id,
      research_type: "News",
      title: "Infosys secures $1.5B multi-year telecom deal",
      summary: "Infosys has won a strategic multi-year contract from a leading European telecom provider to accelerate their digital transformation journey.",
      sentiment: "Positive",
      impact_level: "High",
      source_url: "https://moneycontrol.com",
      created_date: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      application_id: applications[3].id,
      research_type: "Market Intelligence",
      title: "RBI tightens norms for NBFC consumer loans",
      summary: "Reserve Bank of India has increased risk weights on unsecured consumer loans from 100% to 125%, likely impacting capital adequacy and margins for major NBFCs.",
      sentiment: "Negative",
      impact_level: "High",
      created_date: new Date(Date.now() - 86400000 * 5).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      application_id: applications[4].id,
      research_type: "Regulatory",
      title: "US FDA issues Form 483 with 5 observations for Halol facility",
      summary: "Sun Pharma's Halol manufacturing facility received a Form 483 with 5 observations following a recent US FDA inspection. The company states none are data integrity related.",
      sentiment: "Negative",
      impact_level: "Medium",
      source_url: "https://bloombergquint.com",
      created_date: new Date(Date.now() - 86400000 * 12).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      application_id: applications[7].id,
      research_type: "News",
      title: "L&T wins mega order for bullet train project",
      summary: "L&T Construction has secured a 'mega' contract (valuation >₹7,000 Cr) from NHSRCL to construct 135 km of the Mumbai-Ahmedabad High-Speed Rail corridor.",
      sentiment: "Positive",
      impact_level: "High",
      source_url: "https://timesofindia.com",
      created_date: new Date(Date.now() - 86400000 * 1).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      application_id: applications[2].id,
      research_type: "Litigation",
      title: "Environmental clearance petition dismissed by NGT",
      summary: "The National Green Tribunal has dismissed a petition challenging the environmental clearance granted to Godrej Properties for a residential project in Pune.",
      sentiment: "Positive",
      impact_level: "Medium",
      created_date: new Date(Date.now() - 86400000 * 8).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      application_id: applications[3].id,
      research_type: "Credit Rating",
      title: "ICRA upgrades outlook to 'Positive'",
      summary: "ICRA has reaffirmed Bajaj Finance's AAA rating and revised the outlook from 'Stable' to 'Positive' citing robust AUM growth and stable asset quality.",
      sentiment: "Positive",
      impact_level: "Low",
      created_date: new Date(Date.now() - 86400000 * 15).toISOString(),
    },
  ];

  const financialDocuments: any[] = [];
  
  const docCategories = [
    { type: "Annual Report", names: ["Annual_Report_FY23-24.pdf", "Audited_Financials_FY22-23.pdf"], ext: "pdf", size: 4500000 },
    { type: "Bank Statement", names: ["HDFC_Bank_Statement_Jan-Jun_2024.xlsx", "SBI_Current_Account_FY23-24.csv"], ext: "xlsx", size: 1200000 },
    { type: "Tax Return", names: ["ITR_Assessment_Year_2023-24.pdf", "GST_Returns_GSTR3B_Q3_FY24.pdf"], ext: "pdf", size: 800000 },
    { type: "Corporate Document", names: ["Board_Resolution_Borrowing.pdf", "MOA_AOA_Updated_2023.pdf", "KYC_Promoters_PAN_Aadhar.pdf"], ext: "pdf", size: 2500000 },
    { type: "Legal/Audit", names: ["Statutory_Audit_Report_FY24.pdf", "Secretarial_Audit_Report.pdf"], ext: "pdf", size: 1500000 }
  ];

  applications.forEach((app, index) => {
    // Generate about 6-8 documents per application
    let docCount = 0;
    const targetDocs = 6 + (index % 3);
    
    docCategories.forEach(category => {
      category.names.forEach(docName => {
        if (docCount < targetDocs && Math.random() > 0.1) {
          const isPdf = category.ext === 'pdf';
          financialDocuments.push({
            id: crypto.randomUUID(),
            application_id: app.id,
            file_name: `${app.company_name.replace(/\s+/g, '_')}_${docName}`,
            // Provide a dummy sample PDF URL so the "Open in browser" button works
            file_url: isPdf ? 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' : null,
            file_size: category.size + Math.floor(Math.random() * 500000),
            document_type: category.type,
            // Empty initially so "Run AI Analysis" can populate them via LLM mock
            extracted_data: {},
            ai_summary: "",
            confidence_score: 92 + Math.floor(Math.random() * 7),
            uploaded_at: new Date(Date.now() - Math.random() * 86400000 * 10).toISOString(),
            status: "processed"
          });
          docCount++;
        }
      });
    });
  });

  // Safely seed without wiping user data
  const existingApps = getStore('CreditApplication');
  const existingDocs = getStore('FinancialDocument');
  
  // Find seed apps that aren't already in the store
  const newAppsToSeed = applications.filter(newApp => 
    !existingApps.some((existing: any) => existing.id === newApp.id)
  );
  
  const newDocsToSeed = financialDocuments.filter(newDoc => 
    !existingDocs.some((existing: any) => existing.id === newDoc.id)
  );

  if (newAppsToSeed.length > 0) {
    setStore('CreditApplication', [...existingApps, ...newAppsToSeed]);
  }
  
  if (newDocsToSeed.length > 0) {
    setStore('FinancialDocument', [...existingDocs, ...newDocsToSeed]);
  }
  
  if (getStore('ResearchFinding').length === 0) {
    setStore('ResearchFinding', researchFindings);
  }
  
  localStorage.setItem(SEED_KEY, 'true');
}

seedIfNeeded();

// ── Entity Store Factory ──────────────────────────────────

function createEntityStore(name: string) {
  return {
    list: async (sortKey?: string) => {
      let records = getStore(name);
      if (sortKey) {
        const desc = sortKey.startsWith("-");
        const key = desc ? sortKey.slice(1) : sortKey;
        records.sort((a: any, b: any) => desc ? (b[key] > a[key] ? 1 : -1) : (a[key] > b[key] ? 1 : -1));
      }
      return records;
    },
    filter: async (query: any, sortKey?: string) => {
      let records = getStore(name).filter((item: any) =>
        Object.entries(query).every(([k, v]) => item[k] === v)
      );
      if (sortKey) {
        const desc = sortKey.startsWith("-");
        const key = desc ? sortKey.slice(1) : sortKey;
        records.sort((a: any, b: any) => desc ? (b[key] > a[key] ? 1 : -1) : (a[key] > b[key] ? 1 : -1));
      }
      return records;
    },
    get: async (id: string) => getStore(name).find((i: any) => i.id === id),
    create: async (data: any) => {
      const records = getStore(name);
      const record = { ...data, id: crypto.randomUUID(), created_date: new Date().toISOString() };
      records.push(record);
      setStore(name, records);
      return record;
    },
    update: async (id: string, data: any) => {
      const records = getStore(name);
      const idx = records.findIndex((i: any) => i.id === id);
      if (idx !== -1) {
        records[idx] = { ...records[idx], ...data, updated_date: new Date().toISOString() };
        setStore(name, records);
        return records[idx];
      }
      return null;
    },
    delete: async (id: string) => {
      const records = getStore(name).filter((i: any) => i.id !== id);
      setStore(name, records);
      return { success: true };
    },
    bulkCreate: async (dataArray: any[]) => {
      const records = getStore(name);
      const newRecords = dataArray.map(data => ({ ...data, id: crypto.randomUUID(), created_date: new Date().toISOString() }));
      records.push(...newRecords);
      setStore(name, records);
      return newRecords;
    }
  };
}

export const base44 = {
  auth: {
    me: async () => mockUser,
    isAuthenticated: async () => true,
    logout: () => { },
    updateMe: async (data: any) => ({ ...mockUser, ...data }),
    redirectToLogin: () => { },
  },
  entities: {
    CreditApplication: createEntityStore('CreditApplication'),
    FinancialDocument: createEntityStore('FinancialDocument'),
    ResearchFinding: createEntityStore('ResearchFinding'),
    OfficerNote: createEntityStore('OfficerNote'),
    User: {
      list: async () => [mockUser],
      get: async () => mockUser,
    },
  },
  integrations: {
    Core: {
      InvokeLLM: async ({ prompt, response_json_schema }: any) => {
        // Simulate processing delay
        await new Promise(r => setTimeout(r, 1500));
        if (response_json_schema && response_json_schema.cam_report) {
          return {
            cam_report: "### Executive Summary\n\nBased on comprehensive analysis of the company's financials, promoter background, and market position, we present the following Credit Appraisal Memorandum.\n\n### Financial Health\n- **Revenue Growth**: Consistent 12-15% CAGR over past 3 years\n- **EBITDA Margins**: Healthy at 18-22% range\n- **Debt Service Coverage**: 1.8x (Adequate)\n- **Current Ratio**: 1.4x\n\n### Risk Assessment\n- Market risk is moderate given sector dynamics\n- Promoter commitment is strong with significant personal stake\n- No major regulatory or legal concerns identified\n\n### Key Concerns\n1. Working capital cycle elongation in recent quarters\n2. Rising raw material costs impacting margins\n\n### Recommendation\nApprove with conditions — periodic monitoring of DSCR and quarterly review of WC utilization required.",
            risk_score: 42,
            recommendation: "Approve with Conditions",
            recommended_amount: 500,
            recommended_rate: 10.5
          };
        }
        if (response_json_schema && response_json_schema.findings) {
          return {
            findings: [
              { research_type: "News", title: "Strong quarterly results reported", summary: "Company showed 20% YoY growth in revenue with expanding margins.", sentiment: "Positive", impact_level: "Low" },
              { research_type: "Regulatory", title: "MCA filings up to date", summary: "All annual returns and financial statements filed on time with MCA.", sentiment: "Neutral", impact_level: "Low" },
              { research_type: "Market Intelligence", title: "Sector outlook remains stable", summary: "Industry reports suggest stable demand outlook for the next 2-3 years.", sentiment: "Positive", impact_level: "Medium" },
            ]
          };
        }
        if (response_json_schema && response_json_schema.document_analysis) {
          const analyses = [
            {
              ai_summary: "The annual report shows consistent revenue growth of 18% year-over-year with strong operational expansion across all segments. Profit margins have improved to 22%, indicating robust financial health. However, there is a pending litigation matter in the Delhi High Court regarding a patent dispute, and a potential acquisition target has been identified. The company faces some risk from volatile commodity prices and rising input costs, which could lead to a decline in margins if not managed. SEBI compliance filings are up to date with no regulatory violations observed.",
              extracted_data: {
                revenue_growth: "18% YoY increase — strong upward trajectory",
                net_profit: "₹4,200 Cr — record milestone achievement",
                debt_service_coverage: "1.9x — healthy and robust coverage",
                pending_litigation: "Patent lawsuit in Delhi HC — hearing scheduled Q2 2026",
                regulatory_status: "SEBI compliance current, no penalty or violation",
                risk_factors: "Volatile raw material costs, potential margin decline, working capital stress in Q3",
                acquisition_notes: "Strategic acquisition of competitor's manufacturing unit — merger evaluation underway",
                market_position: "Outperform sector benchmark by 340 bps — positive recovery trend",
              }
            },
            {
              ai_summary: "Financial statements reveal a concerning decline in EBITDA margins from 24% to 17% over the past two quarters, primarily driven by increased competition and loss of key contracts. The company is undergoing restructuring of its debt obligations following a downgrade by CRISIL from AA to A+. An NCLT petition has been filed by an operational creditor for ₹85 Cr in overdue payments. On the positive side, the company's new product line shows strong growth potential with a 40% surge in pre-orders, and the board has approved an expansion plan for the southern region.",
              extracted_data: {
                ebitda_trend: "Decline from 24% to 17% — deterioration over 2 quarters",
                credit_rating: "Downgrade from AA to A+ — warning signal for lenders",
                nclt_status: "Petition filed for ₹85 Cr overdue payments — tribunal hearing pending",
                debt_restructuring: "Ongoing negotiations with consortium — insolvency risk flagged",
                new_product_growth: "40% surge in pre-orders — strong recovery potential",
                expansion_plans: "Board approved ₹500 Cr expansion — positive milestone",
                npa_risk: "Delinquent payment history in Q2 — default concern raised",
                compliance: "GST filings current, no enforcement action or sanction pending",
              }
            },
            {
              ai_summary: "The balance sheet reflects a healthy improvement in net worth driven by robust profit growth of 25% and successful capital expansion. The company completed a strategic buyout of a smaller competitor, strengthening market position. However, an ongoing investigation by SEBI into related-party transactions poses a regulatory risk. The arbitration proceeding regarding the land settlement is progressing. Overall, the company shows a positive turnaround from previous year losses, though the volatile market conditions and pending verdict in the commercial fraud case require careful monitoring.",
              extracted_data: {
                net_worth_change: "32% increase — strong positive turnaround from previous loss",
                profit_growth: "25% YoY — consistent upward improvement",
                strategic_moves: "Buyout of competitor completed — merger integration ongoing",
                sebi_investigation: "Related-party transaction probe — potential penalty risk",
                arbitration: "Land settlement arbitration in progress — hearing in March 2026",
                fraud_case: "Commercial fraud allegation — verdict pending in Bombay HC",
                market_risk: "Volatile sector conditions — risk of downturn if demand slumps",
                revenue_outlook: "Strong recovery expected with 15% revenue boost projected",
              }
            },
          ];
          // Return a random analysis template
          return analyses[Math.floor(Math.random() * analyses.length)];
        }
        return { output: { document_summary: "AI-extracted document summary — key financial metrics identified.", key_findings: ["Revenue stable", "Margins healthy"], risk_flags: [], compliance_notes: ["All filings current"] } };
      },
      UploadFile: async ({ file }: any) => {
        await new Promise(r => setTimeout(r, 800));
        return { file_url: URL.createObjectURL(file) };
      },
      ExtractDataFromUploadedFile: async () => {
        await new Promise(r => setTimeout(r, 600));
        return { output: { document_summary: "AI-extracted financial data from uploaded document." } };
      }
    },
  },
};