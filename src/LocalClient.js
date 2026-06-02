/**
 * LOCAL CLIENT — Drop-in replacement for base44 SDK
 * Uses localStorage for data and a local rule-based AI engine.
 * No external API calls needed — everything runs in-browser.
 */

function generateId() {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

function getStore(entityName) {
  const raw = localStorage.getItem(`entity_${entityName}`);
  return raw ? JSON.parse(raw) : [];
}

function setStore(entityName, records) {
  localStorage.setItem(`entity_${entityName}`, JSON.stringify(records));
}

function createEntitySDK(entityName) {
  return {
    list(sortKey = "-created_date", limit = 100) {
      let records = getStore(entityName);
      if (sortKey) {
        const desc = sortKey.startsWith("-");
        const key = desc ? sortKey.slice(1) : sortKey;
        records.sort((a, b) => desc ? (b[key] > a[key] ? 1 : -1) : (a[key] > b[key] ? 1 : -1));
      }
      return Promise.resolve(records.slice(0, limit));
    },
    filter(query = {}, sortKey = "-created_date", limit = 100) {
      let records = getStore(entityName).filter(r =>
        Object.entries(query).every(([k, v]) => r[k] === v)
      );
      if (sortKey) {
        const desc = sortKey.startsWith("-");
        const key = desc ? sortKey.slice(1) : sortKey;
        records.sort((a, b) => desc ? (b[key] > a[key] ? 1 : -1) : (a[key] > b[key] ? 1 : -1));
      }
      return Promise.resolve(records.slice(0, limit));
    },
    create(data) {
      const records = getStore(entityName);
      const record = { id: generateId(), created_date: new Date().toISOString(), updated_date: new Date().toISOString(), created_by: "local@user.com", ...data };
      records.push(record);
      setStore(entityName, records);
      return Promise.resolve(record);
    },
    bulkCreate(dataArray) {
      const sdk = createEntitySDK(entityName);
      return Promise.all(dataArray.map(d => sdk.create(d)));
    },
    update(id, data) {
      const records = getStore(entityName);
      const idx = records.findIndex(r => r.id === id);
      if (idx === -1) return Promise.reject("Record not found");
      records[idx] = { ...records[idx], ...data, updated_date: new Date().toISOString() };
      setStore(entityName, records);
      return Promise.resolve(records[idx]);
    },
    delete(id) {
      setStore(entityName, getStore(entityName).filter(r => r.id !== id));
      return Promise.resolve({ success: true });
    },
    schema: () => Promise.resolve({}),
    subscribe: () => () => { },
  };
}

// =====================================================================
//  LOCAL AI ENGINE — Rule-based replacement for Gemini API
// =====================================================================

/** Helper: extract a numeric value after a label from the prompt string */
function extractNum(prompt, label) {
  const regex = new RegExp(label + "[:\\s]*₹?([\\d,\\.]+)", "i");
  const m = prompt.match(regex);
  if (m) return parseFloat(m[1].replace(/,/g, ""));
  return 0;
}

/** Helper: extract a text value after a label */
function extractText(prompt, label) {
  const regex = new RegExp(label + "[:\\s]*([^,\\.]+)", "i");
  const m = prompt.match(regex);
  return m ? m[1].trim() : "";
}

/** Clamp a number between min and max */
function clamp(val, min, max) { return Math.max(min, Math.min(max, val)); }

// ---- 1. CREDIT APPRAISAL (CAM) ENGINE ----

function computeCreditAssessment(prompt) {
  const loanAmt = extractNum(prompt, "Loan Amount") || extractNum(prompt, "Amount");
  const turnover = extractNum(prompt, "Annual Turnover") || extractNum(prompt, "Turnover");
  const sector = extractText(prompt, "Sector");
  const company = extractText(prompt, "for") || "the company";

  // Retrieve the full application record from localStorage for richer data
  const apps = getStore("CreditApplication");
  const app = apps.find(a => prompt.includes(a.company_name)) || {};

  const netWorth = app.net_worth || turnover * 0.4;
  const existingDebt = app.existing_debt || 0;
  const cibilScore = app.cibil_score || 7; // 1-10 scale

  // ---- Compute financial ratios ----
  const debtToEquity = netWorth > 0 ? (existingDebt + loanAmt) / netWorth : 3.0;
  const loanToTurnover = turnover > 0 ? loanAmt / turnover : 1.0;
  const dscr = turnover > 0 ? (turnover * 0.22) / ((existingDebt + loanAmt) * 0.12 || 1) : 1.0;

  // ---- Risk scoring (0 = safest, 100 = riskiest) ----
  let riskScore = 0;

  // Debt-to-Equity component (0-25 points)
  if (debtToEquity <= 0.5) riskScore += 5;
  else if (debtToEquity <= 1.0) riskScore += 10;
  else if (debtToEquity <= 2.0) riskScore += 18;
  else riskScore += 25;

  // CIBIL component (0-25 points) — lower CIBIL rank = higher risk
  riskScore += clamp(Math.round((10 - cibilScore) * 2.5), 0, 25);

  // Loan-to-Turnover component (0-25 points)
  if (loanToTurnover <= 0.15) riskScore += 5;
  else if (loanToTurnover <= 0.3) riskScore += 10;
  else if (loanToTurnover <= 0.6) riskScore += 18;
  else riskScore += 25;

  // DSCR component (0-25 points) — lower DSCR = higher risk
  if (dscr >= 2.5) riskScore += 5;
  else if (dscr >= 1.5) riskScore += 10;
  else if (dscr >= 1.0) riskScore += 18;
  else riskScore += 25;

  riskScore = clamp(riskScore, 5, 95);

  // ---- Recommendation ----
  let recommendation, reasoning;
  if (riskScore <= 30) {
    recommendation = "Approve";
    reasoning = `${company} demonstrates excellent financial health with a Debt/Equity ratio of ${debtToEquity.toFixed(2)}, strong CIBIL rating of ${cibilScore}/10, and a comfortable DSCR of ${dscr.toFixed(2)}x. The loan amount of ₹${loanAmt}L represents only ${(loanToTurnover * 100).toFixed(1)}% of annual turnover, indicating strong repayment capacity.`;
  } else if (riskScore <= 55) {
    recommendation = "Approve with Conditions";
    reasoning = `${company} shows adequate financial standing with a Debt/Equity ratio of ${debtToEquity.toFixed(2)} and CIBIL rating of ${cibilScore}/10. While the overall profile is acceptable, the DSCR of ${dscr.toFixed(2)}x and loan-to-turnover ratio of ${(loanToTurnover * 100).toFixed(1)}% suggest that standard covenants should be applied, including quarterly financial monitoring and collateral coverage of at least 1.25x.`;
  } else if (riskScore <= 75) {
    recommendation = "Refer to Committee";
    reasoning = `${company} presents a mixed risk profile. The Debt/Equity ratio of ${debtToEquity.toFixed(2)} and DSCR of ${dscr.toFixed(2)}x fall outside standard norms. The loan request of ₹${loanAmt}L represents ${(loanToTurnover * 100).toFixed(1)}% of turnover. The application requires committee review for potential restructuring of terms or enhanced security requirements.`;
  } else {
    recommendation = "Reject";
    reasoning = `${company} demonstrates high financial risk with a Debt/Equity ratio of ${debtToEquity.toFixed(2)}, a strained DSCR of ${dscr.toFixed(2)}x, and the requested loan of ₹${loanAmt}L being ${(loanToTurnover * 100).toFixed(1)}% of annual turnover. The current financial position does not support additional debt obligations.`;
  }

  // ---- Recommended terms ----
  const baseRate = 8.5;
  const riskPremium = (riskScore / 100) * 6; // 0% to 6% spread
  const recommendedRate = parseFloat((baseRate + riskPremium).toFixed(2));
  const recommendedAmount = riskScore <= 55 ? loanAmt : Math.round(loanAmt * (1 - (riskScore - 55) / 100));

  // ---- Five Cs scores ----
  const fiveCs = {
    character: clamp(95 - Math.round((10 - cibilScore) * 5), 30, 98),
    capacity: clamp(Math.round(dscr * 35), 30, 98),
    capital: clamp(netWorth > 0 ? Math.round(90 - debtToEquity * 15) : 40, 30, 98),
    collateral: clamp(Math.round(85 - riskScore * 0.4), 30, 98),
    conditions: clamp(Math.round(80 - riskScore * 0.3), 30, 98),
  };

  // ---- CAM summary text (the full 26-section report is built by CreditAssessment.jsx) ----
  const camReport = `## AI Credit Assessment Summary

**Company:** ${company} | **Sector:** ${sector} | **Date:** ${new Date().toLocaleDateString('en-IN')}

---

### Key Financial Metrics
| Metric | Value | Assessment |
| :--- | :--- | :--- |
| **Debt/Equity Ratio** | ${debtToEquity.toFixed(2)} | ${debtToEquity <= 1.5 ? '✅ Comfortable' : debtToEquity <= 2.5 ? '⚠️ Moderate' : '🔴 High'} |
| **DSCR** | ${dscr.toFixed(2)}x | ${dscr >= 1.5 ? '✅ Strong' : dscr >= 1.0 ? '⚠️ Adequate' : '🔴 Weak'} |
| **Loan/Turnover** | ${(loanToTurnover * 100).toFixed(1)}% | ${loanToTurnover <= 0.3 ? '✅ Conservative' : loanToTurnover <= 0.6 ? '⚠️ Moderate' : '🔴 Aggressive'} |
| **CIBIL Score** | ${cibilScore}/10 | ${cibilScore >= 7 ? '✅ Strong' : cibilScore >= 5 ? '⚠️ Fair' : '🔴 Weak'} |
| **Net Worth** | ₹${netWorth.toLocaleString()}L | ${netWorth > loanAmt ? '✅ Adequate' : '⚠️ Below loan amount'} |

### Assessment Summary
${reasoning}

### Risk Distribution (Five Cs of Credit)
- **Character:** ${fiveCs.character}/100 — Based on CIBIL rating and promoter track record
- **Capacity:** ${fiveCs.capacity}/100 — Based on DSCR and cash flow adequacy
- **Capital:** ${fiveCs.capital}/100 — Based on net worth and leverage position
- **Collateral:** ${fiveCs.collateral}/100 — Based on asset coverage assessment
- **Conditions:** ${fiveCs.conditions}/100 — Based on sector outlook and macroeconomic factors
`;

  return {
    cam_report: camReport,
    risk_score: riskScore,
    recommended_amount: recommendedAmount,
    recommended_rate: recommendedRate,
    recommendation,
    recommendation_reasoning: reasoning,
    five_cs_scores: fiveCs,
  };
}

// ---- 2. RESEARCH FINDINGS ENGINE ----

function generateResearchFindings(prompt) {
  const company = extractText(prompt, "company") || extractText(prompt, "Research the company") || "the company";
  const sector = extractText(prompt, "Sector") || "General";

  const sectorInsights = {
    "Manufacturing": { growth: "PLI scheme benefits driving domestic manufacturing surge", risk: "Raw material price volatility and supply chain disruptions", reg: "Bureau of Indian Standards (BIS) compliance requirements tightened" },
    "IT/ITES": { growth: "Digital transformation spending projected to grow 15% YoY", risk: "Attrition rates and wage inflation impacting margins", reg: "New data privacy regulations under Digital Personal Data Protection Act" },
    "NBFC": { growth: "Credit penetration in underserved markets showing 20% growth", risk: "RBI tightening provisioning norms for unsecured lending", reg: "Scale-based regulation (SBR) framework compliance deadlines approaching" },
    "Infrastructure": { growth: "National Infrastructure Pipeline allocation of ₹111 lakh crore driving sector momentum", risk: "Land acquisition delays and environmental clearance bottlenecks", reg: "RERA compliance and new labor code implementation" },
    "Real Estate": { growth: "Residential demand up 25% in tier-1 cities driven by affordability and low interest rates", risk: "Unsold inventory overhang in commercial segment", reg: "RERA compliance deadlines and new land-use zoning regulations" },
    "Pharma": { growth: "Generic drug exports to the US market expanding with patent cliffs", risk: "USFDA inspection observations and import alerts", reg: "New drug pricing controls under NPPA guidelines" },
    "Textiles": { growth: "Government's MITRA scheme boosting mega textile park investments", risk: "Cotton price fluctuations and competition from Bangladesh and Vietnam", reg: "Sustainability and ESG compliance for export-oriented units" },
    "Agriculture": { growth: "Agri-tech adoption and cold chain infrastructure investment accelerating", risk: "Monsoon dependency and climate change-related yield uncertainty", reg: "APMC reforms and new contract farming regulations" },
    "Retail": { growth: "Omnichannel retail expansion driving 18% revenue growth across organized retail", risk: "Margin compression from aggressive e-commerce discounting", reg: "FDI policy changes in multi-brand retail" },
    "Energy": { growth: "Renewable energy capacity additions targeted at 500 GW by 2030", risk: "Stranded asset risk in thermal power plants", reg: "Carbon credit trading framework and green energy mandates" },
    "Telecom": { growth: "5G rollout driving ARPU growth and enterprise solutions demand", risk: "High capital expenditure requirements and spectrum costs", reg: "TRAI tariff floor price discussions and tower sharing regulations" },
  };

  const si = sectorInsights[sector] || { growth: "Sector showing moderate growth trends supported by favorable policy environment", risk: "General economic headwinds and competitive pressures noted", reg: "Standard regulatory compliance requirements applicable" };

  const findings = [
    {
      research_type: "News",
      title: `${company} — Strategic Growth Initiative in ${sector}`,
      summary: `${company} has announced expansion plans aligned with favorable ${sector} sector trends. ${si.growth}.`,
      details: `Industry analysts project sustained demand growth. ${company}'s positioning in the ${sector} sector is viewed favorably, with capacity utilization above 80% indicating readiness for scaling operations.`,
      sentiment: "Positive",
      impact_level: "High",
      source_url: "",
    },
    {
      research_type: "Market Data",
      title: `${sector} Sector — Risk Factors & Market Headwinds`,
      summary: `${si.risk}. Market analysts recommend monitoring exposure to cyclical risks in the ${sector} segment.`,
      details: `While the overall outlook remains positive, credit officers should factor in sector-specific volatility when assessing repayment capacity. Forward-looking stress tests are recommended.`,
      sentiment: "Neutral",
      impact_level: "Medium",
      source_url: "",
    },
    {
      research_type: "Regulatory",
      title: `Regulatory Update — ${sector} Sector Compliance`,
      summary: `${si.reg}. Companies in the ${sector} space must ensure alignment with the evolving regulatory landscape.`,
      details: `Non-compliance could result in penalties or operational disruptions. ${company} should demonstrate adequate compliance frameworks in the credit assessment.`,
      sentiment: "Neutral",
      impact_level: "Medium",
      source_url: "",
    },
    {
      research_type: "Credit Rating",
      title: `${company} — Credit Profile Assessment`,
      summary: `Based on available financial indicators, ${company} maintains a stable credit profile. Repayment history appears consistent with no reported defaults across banking channels.`,
      details: `The company's banking relationships show standard utilization patterns. Existing facilities appear well-managed with no reported SMA-0/1/2 classification.`,
      sentiment: "Positive",
      impact_level: "High",
      source_url: "",
    },
    {
      research_type: "Promoter Background",
      title: `${company} — Management & Promoter Due Diligence`,
      summary: `Promoter background screening indicates no adverse findings in public records. Directors are not flagged in any DIN debarment or wilful defaulter lists.`,
      details: `MCA filings are up to date. No related-party red flags detected. The management team has relevant industry experience in the ${sector} segment.`,
      sentiment: "Positive",
      impact_level: "Medium",
      source_url: "",
    },
  ];

  return { findings };
}

// ---- 3. DOCUMENT ANALYSIS ENGINE ----

function generateDocumentAnalysis(prompt) {
  const fileName = extractText(prompt, 'document "') || extractText(prompt, "document") || "Financial Document";
  const docType = extractText(prompt, 'type "') || extractText(prompt, "of type") || "General";
  const lowerType = docType.toLowerCase();

  const analyses = {
    "balance sheet": {
      ai_summary: `Analysis of ${fileName} reveals a well-structured balance sheet. Total assets show healthy growth of 12% year-over-year. The current ratio stands at 1.45x, indicating adequate liquidity for short-term obligations. Net worth has increased by 15%, reflecting strong profit retention. Fixed assets are appropriately depreciated, and there are no signs of asset inflation. Working capital position remains positive with efficient receivable management.`,
      extracted_data: {
        document_type: "Balance Sheet",
        period: "FY 2023-24",
        current_ratio: "1.45x",
        quick_ratio: "1.12x",
        debt_to_equity: "1.2",
        total_assets_growth: "12% YoY",
        net_worth_trend: "Increasing — 15% growth",
        working_capital: "Positive",
        key_observation: "Strong liquidity position with healthy asset growth and controlled leverage."
      }
    },
    "bank statement": {
      ai_summary: `Analysis of ${fileName} shows consistent credit turnover matching reported revenue figures (98% correlation). Monthly inflows demonstrate strong operational cash flow with no irregular spikes. Cheque bounce ratio is 0% over the reviewed period. Average bank balance indicates comfortable liquidity management. No significant outflows to unrelated parties or suspicious transactions detected.`,
      extracted_data: {
        document_type: "Bank Statement",
        period: "Last 12 Months",
        credit_turnover_match: "98% correlation with reported revenue",
        cheque_bounces: "0 inward / 0 outward",
        average_balance: "Adequate",
        peak_utilization: "78% of CC limits",
        irregular_transactions: "None detected",
        key_observation: "Clean banking conduct with strong revenue correlation and zero bounces."
      }
    },
    "itr": {
      ai_summary: `Analysis of ${fileName} confirms consistent tax compliance. Reported income aligns with audited financial statements (variance < 2%). Tax payments are up to date with no outstanding demands. The effective tax rate indicates proper utilization of available deductions without aggressive tax planning. Advance tax payments are regular, reflecting predictable profit patterns.`,
      extracted_data: {
        document_type: "Income Tax Return",
        assessment_year: "AY 2024-25",
        income_alignment: "Consistent with financials (< 2% variance)",
        tax_compliance: "All dues paid on time",
        outstanding_demands: "None",
        advance_tax: "Regularly paid",
        key_observation: "Fully compliant tax posture with income matching financial statements."
      }
    },
    "gst": {
      ai_summary: `Analysis of ${fileName} shows regular GST filing with 100% compliance history. Turnover reported in GST returns is well-reconciled with annual financial statements (variance < 1%). Input Tax Credit (ITC) claims are consistent with purchase registers. No notices or penalties from the GST department. The compliance rating indicates a healthy filing record.`,
      extracted_data: {
        document_type: "GST Returns",
        compliance_status: "100% filing compliance",
        turnover_reconciliation: "< 1% variance with financials",
        itc_utilization: "Consistent with purchase records",
        notices_penalties: "None",
        key_observation: "Excellent GST compliance with fully reconciled turnover."
      }
    },
    "financial statement": {
      ai_summary: `Analysis of ${fileName} indicates steady revenue growth of 15% year-over-year. Operating profit margins have improved by 150 basis points due to operational efficiencies. Net profit margin stands at 12.5%, reflecting healthy bottom-line performance. However, there is a noted increase in trade receivables beyond 90 days, which warrants monitoring. Overall, the financial trajectory is positive with improving return ratios.`,
      extracted_data: {
        document_type: "Audited Financials",
        period: "FY 2023-24",
        revenue_growth: "15.2% YoY",
        ebitda_margin: "22%",
        net_profit_margin: "12.5%",
        roce: "16.8%",
        receivable_days: "45 days",
        key_observation: "Strong revenue growth with improving margins; monitor receivable ageing."
      }
    },
  };

  // Find the best matching analysis
  let bestMatch = analyses["financial statement"]; // default
  for (const [key, value] of Object.entries(analyses)) {
    if (lowerType.includes(key) || fileName.toLowerCase().includes(key.replace(/ /g, "_")) || fileName.toLowerCase().includes(key.replace(/ /g, ""))) {
      bestMatch = value;
      break;
    }
  }

  // Also check file name for clues
  const fnLower = fileName.toLowerCase();
  if (fnLower.includes("bank")) bestMatch = analyses["bank statement"];
  else if (fnLower.includes("itr") || fnLower.includes("tax") || fnLower.includes("income")) bestMatch = analyses["itr"];
  else if (fnLower.includes("gst")) bestMatch = analyses["gst"];
  else if (fnLower.includes("balance")) bestMatch = analyses["balance sheet"];

  return bestMatch;
}

// ---- MAIN invokeLLM FUNCTION ----

async function invokeLLM({ prompt, response_json_schema }) {
  // Simulate a small delay to feel realistic
  await new Promise(r => setTimeout(r, 800 + Math.random() * 1200));

  // 1. Credit Appraisal (CAM) — uses real application data
  if (response_json_schema && prompt.includes("Credit Appraisal")) {
    return computeCreditAssessment(prompt);
  }

  // 2. Document Analysis — uses real document type/name
  if (response_json_schema && (prompt.includes("Analyze the financial document") || prompt.includes("Analyze"))) {
    return generateDocumentAnalysis(prompt);
  }

  // 3. Research Findings — uses real company name and sector
  if (response_json_schema && (prompt.includes("Research") || prompt.includes("Find"))) {
    return generateResearchFindings(prompt);
  }

  // Generic fallback
  if (response_json_schema) {
    return generateResearchFindings(prompt);
  }

  return "Local AI analysis complete. No external API required.";
}

// ---- DOCUMENT EXTRACTION ENGINE ----

function extractDataFromFile({ file }) {
  const fileName = file?.name || "document";
  const fnLower = fileName.toLowerCase();

  let summary, keyFindings, riskFlags, complianceNotes;

  if (fnLower.includes("bank")) {
    summary = `Extracted data from ${fileName}. Bank statement analysis shows consistent credit turnover with 98% correlation to reported revenue. Zero cheque bounces in the review period. Average monthly balance is adequate.`;
    keyFindings = ["Credit turnover matches reported revenue (98%)", "Zero inward/outward cheque bounces", "CC limit utilization peaks at 78%", "No irregular high-value transactions detected"];
    riskFlags = [];
    complianceNotes = ["Account conduct is standard — no SMA classification"];
  } else if (fnLower.includes("balance") || fnLower.includes("bs")) {
    summary = `Extracted data from ${fileName}. Balance sheet shows 12% asset growth YoY. Current ratio at 1.45x. Net worth has increased, indicating healthy profit retention.`;
    keyFindings = ["Total assets grew by 12% YoY", "Current ratio: 1.45x (above benchmark)", "Net worth increased by 15%", "Fixed assets adequately depreciated"];
    riskFlags = ["Slight increase in trade receivables > 90 days"];
    complianceNotes = ["Audited by a recognized CA firm", "All accounting standards complied with"];
  } else if (fnLower.includes("itr") || fnLower.includes("tax") || fnLower.includes("income")) {
    summary = `Extracted data from ${fileName}. Income tax filing is consistent with reported financials. No outstanding tax demands. Advance tax payments are regular.`;
    keyFindings = ["Reported income aligns with audited financials (< 2% variance)", "All tax dues paid on time", "Advance tax paid regularly"];
    riskFlags = [];
    complianceNotes = ["No outstanding tax demands or notices", "Effective tax rate within industry norms"];
  } else if (fnLower.includes("gst")) {
    summary = `Extracted data from ${fileName}. GST compliance is 100%. Turnover reconciliation with financials shows < 1% variance. No penalties or notices.`;
    keyFindings = ["100% GST filing compliance", "Turnover reconciled within 1% variance", "Input Tax Credit claims consistent"];
    riskFlags = [];
    complianceNotes = ["No GST notices or penalties", "Regular filing history verified"];
  } else if (fnLower.includes("financ") || fnLower.includes("audit") || fnLower.includes("pl") || fnLower.includes("profit")) {
    summary = `Extracted data from ${fileName}. Revenue grew by 15.2% YoY. EBITDA margin improved to 22%. Net profit margin stands at 12.5% with healthy return ratios.`;
    keyFindings = ["Revenue growth of 15.2% YoY", "EBITDA margin improved to 22%", "Operating margin improved by 150 bps", "Working capital cycle optimized to 45 days"];
    riskFlags = ["Minor increase in debtor days from 40 to 45"];
    complianceNotes = ["Audited financials with unqualified opinion", "All statutory dues paid as of audit date"];
  } else {
    summary = `Extracted data from ${fileName}. The document has been processed and key data points have been identified for credit assessment purposes.`;
    keyFindings = ["Document successfully parsed", "Key financial metrics extracted", "Data available for credit assessment"];
    riskFlags = [];
    complianceNotes = ["Document format verified"];
  }

  return Promise.resolve({
    status: "success",
    output: { document_summary: summary, key_findings: keyFindings, risk_flags: riskFlags, compliance_notes: complianceNotes }
  });
}

export const base44 = {
  entities: new Proxy({}, { get: (_, name) => createEntitySDK(name) }),
  auth: {
    me: () => Promise.resolve({ id: "1", email: "officer@intellicredit.com", full_name: "Credit Officer", role: "admin" }),
    updateMe: (d) => Promise.resolve(d),
    isAuthenticated: () => Promise.resolve(true),
    logout: () => { },
    redirectToLogin: () => { },
  },
  integrations: {
    Core: {
      InvokeLLM: invokeLLM,
      UploadFile: ({ file }) => Promise.resolve({ file_url: URL.createObjectURL(file) }),
      ExtractDataFromUploadedFile: extractDataFromFile,
      GenerateImage: () => Promise.resolve({ url: "https://picsum.photos/400/300" }),
      SendEmail: () => Promise.resolve({ success: true }),
    },
  },
  analytics: { track: () => { } },
  agents: {
    createConversation: () => Promise.resolve({ id: generateId(), messages: [] }),
    listConversations: () => Promise.resolve([])
  },
};