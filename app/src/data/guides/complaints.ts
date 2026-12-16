// Where to complain, straight to the department that must act. Every link and number checked 16 Dec 2026.

export interface Complaint {
  id: string;
  problem: string;          // what went wrong, in the family's words
  where: string;            // the official body
  url: string;              // the page where the complaint is filed
  call?: string;            // official helpline (only numbers confirmed on an official or PIB source)
  time?: string;            // how long the department has to reply, where a rule says so
  keep: string;             // what to have ready
  steps: string[];
  escalate?: string;        // where to go if nothing happens
  group: 'scheme' | 'money' | 'fraud' | 'safety' | 'service';
}

export const COMPLAINT_GROUPS: { id: Complaint['group']; title: string; blurb: string }[] = [
  { id: 'scheme', title: 'A scheme or government office let you down', blurb: 'Money not credited, application stuck, office not answering.' },
  { id: 'money', title: 'Bank, insurance, PF and tax', blurb: 'Regulators that can order a company to fix it.' },
  { id: 'fraud', title: 'Fraud, scams and cyber crime', blurb: 'Act fast: the first hours decide whether money can be frozen.' },
  { id: 'safety', title: 'Women, children and rights', blurb: 'Commissions with power to summon and order action.' },
  { id: 'service', title: 'Shops, trains, roads and phones', blurb: 'Consumer and service complaints.' },
];

export const COMPLAINTS: Complaint[] = [
  {
    id: 'cpgrams', group: 'scheme', problem: 'Any central government department or scheme is not responding',
    where: 'CPGRAMS (Centralised Public Grievance Redress, DARPG)', url: 'https://pgportal.gov.in',
    time: 'Departments are required to resolve within 21 days',
    keep: 'Application number, dates, copies of letters, mobile number for OTP',
    steps: ['Register on pgportal.gov.in with your mobile number.', 'Pick the ministry or department and describe the problem in plain words; attach proof.', 'Note the registration number. If the reply is poor, rate it and file an appeal from the same page.'],
    escalate: 'An appeal goes to a senior officer of the same department.',
  },
  {
    id: 'pension-grievance', group: 'scheme', problem: 'Central government pension delayed or wrong',
    where: 'CPENGRAMS (Department of Pension & Pensioners\' Welfare)', url: 'https://pgportal.gov.in/Pension', call: '1800-11-1960',
    keep: 'PPO number, bank account, last pension slip',
    steps: ['Open the pension grievance page and register.', 'Enter your PPO number and the issue.', 'Track it with the registration number.'],
  },
  {
    id: 'pm-kisan', group: 'scheme', problem: 'PM-KISAN instalment not received',
    where: 'PM-KISAN helpdesk (Ministry of Agriculture)', url: 'https://pmkisan.gov.in', call: '155261',
    keep: 'Aadhaar or registration number, bank account',
    steps: ['On pmkisan.gov.in open "Know Your Status" to see why it stopped (e-KYC, land seeding, bank).', 'Use "Help Desk" on the same site to raise a query.', 'Or call the helpline and give your registration number.'],
  },
  {
    id: 'ration', group: 'scheme', problem: 'Ration shop refused grain or gave less',
    where: 'State food department (National Food Security Act)', url: 'https://nfsa.gov.in', call: '1967',
    keep: 'Ration card number, shop name, date',
    steps: ['Call 1967, the food helpline used by most states, or the state number shown on nfsa.gov.in.', 'Give the card number, shop and what happened.', 'Every district has a grievance officer under the Act; ask for their name if it is not fixed.'],
  },
  {
    id: 'rti', group: 'scheme', problem: 'You need to know why your file is stuck',
    where: 'RTI Online (central ministries)', url: 'https://rtionline.gov.in',
    time: 'Reply due within 30 days',
    keep: '₹10 fee (paid online); BPL card holders pay nothing',
    steps: ['File the RTI on rtionline.gov.in for central bodies; states have their own RTI portals.', 'Ask specific questions: "status of application no. X and the officer it is pending with".', 'No reply in 30 days? File the first appeal on the same site.'],
    escalate: 'Second appeal: Central Information Commission.',
  },
  {
    id: 'cvc', group: 'scheme', problem: 'An official is asking for a bribe',
    where: 'Central Vigilance Commission', url: 'https://portal.cvc.gov.in',
    keep: 'Name, office, date, any proof',
    steps: ['File on the CVC portal for central government staff and public sector banks.', 'For state officials, use your state\'s anti-corruption bureau.', 'Never pay: applying for a scheme is free.'],
  },
  {
    id: 'rbi', group: 'money', problem: 'Bank, UPI, wallet or loan company did not fix your complaint',
    where: 'RBI Ombudsman (Complaint Management System)', url: 'https://cms.rbi.org.in', call: '14448',
    time: 'Complain to the bank first; go to RBI if no reply in 30 days or the reply is unsatisfactory',
    keep: 'Bank\'s complaint number and reply, account details, transaction ID',
    steps: ['Complain to the bank or app first and keep the reference number.', 'On cms.rbi.org.in file the complaint free; attach the bank\'s reply.', 'Track it with the CMS number.'],
  },
  {
    id: 'irdai', group: 'money', problem: 'Insurance claim rejected or delayed',
    where: 'IRDAI Bima Bharosa', url: 'https://bimabharosa.irdai.gov.in', call: '155255',
    keep: 'Policy number, claim number, insurer\'s reply',
    steps: ['Complain to the insurer\'s grievance officer first.', 'If not fixed in 14 days, register on Bima Bharosa.', 'The Insurance Ombudsman is free if you are still unhappy.'],
  },
  {
    id: 'epfo', group: 'money', problem: 'PF withdrawal, transfer or pension (EPS) stuck',
    where: 'EPFO grievance system (EPFiGMS)', url: 'https://epfigms.gov.in', call: '14470',
    keep: 'UAN, PPO or claim ID',
    steps: ['Register the grievance on epfigms.gov.in with your UAN.', 'It goes straight to the EPFO office handling your account.', 'Track it with the registration number.'],
  },
  {
    id: 'sebi', group: 'money', problem: 'Broker, mutual fund or listed company problem',
    where: 'SEBI SCORES', url: 'https://scores.sebi.gov.in',
    keep: 'PAN, client ID, the company\'s reply',
    steps: ['Raise it with the broker or company first.', 'File on SCORES with your PAN.', 'Unresolved complaints can go to free online dispute resolution (ODR).'],
  },
  {
    id: 'samadhan', group: 'money', problem: 'Employer has not paid wages or dues',
    where: 'SAMADHAN (Ministry of Labour)', url: 'https://samadhan.labour.gov.in',
    keep: 'Employer name, dates, wage slips or messages',
    steps: ['Register the dispute on SAMADHAN.', 'It reaches the labour conciliation officer.', 'You can track hearings online.'],
  },
  {
    id: 'cyber', group: 'fraud', problem: 'Money lost to an online or UPI scam',
    where: 'National Cyber Crime Reporting Portal (MHA)', url: 'https://cybercrime.gov.in', call: '1930',
    time: 'Call 1930 at once: banks can freeze the money only in the first hours',
    keep: 'Transaction ID, UPI ID or account the money went to, screenshots',
    steps: ['Call 1930 immediately.', 'File the full complaint on cybercrime.gov.in within 24 hours.', 'Inform your bank and keep the acknowledgement number.'],
  },
  {
    id: 'chakshu', group: 'fraud', problem: 'Fraud call, SMS or WhatsApp pretending to be a bank or officer',
    where: 'Sanchar Saathi: Chakshu (Department of Telecommunications)', url: 'https://sancharsaathi.gov.in',
    keep: 'The number, time and a screenshot',
    steps: ['Open Sanchar Saathi → "Chakshu".', 'Report the number and the type of fraud.', 'If you lost money, also call 1930.'],
  },
  {
    id: 'ncw', group: 'safety', problem: 'Harassment, violence or injustice against a woman',
    where: 'National Commission for Women', url: 'https://ncwapps.nic.in', call: '7827170170',
    keep: 'What happened, when, and any police complaint number',
    steps: ['In danger now? Call 112.', 'Register the complaint online on the NCW site or call the 24x7 helpline.', 'You get a complaint number to track it.'],
  },
  {
    id: 'child', group: 'safety', problem: 'A child is in danger, working or being abused',
    where: 'Child Helpline / NCPCR', url: 'https://ncpcr.gov.in', call: '1098',
    keep: 'Where the child is',
    steps: ['Call 1098, free, any time.', 'NCPCR takes written complaints about child rights violations.', 'In immediate danger, call 112.'],
  },
  {
    id: 'nhrc', group: 'safety', problem: 'Police or officials violated someone\'s rights',
    where: 'National Human Rights Commission', url: 'https://hrcnet.nic.in',
    keep: 'Names, dates, documents',
    steps: ['File on the NHRC complaint portal.', 'Complaints can be in Hindi, English or any Eighth Schedule language.', 'Track by the diary number.'],
  },
  {
    id: 'consumer', group: 'service', problem: 'Shop, company or online seller cheated you',
    where: 'National Consumer Helpline (Department of Consumer Affairs)', url: 'https://consumerhelpline.gov.in', call: '1915',
    keep: 'Bill or order number, messages with the seller',
    steps: ['Register on consumerhelpline.gov.in, or call 1915.', 'The company is asked to settle with you.', 'Still unsolved? File in the consumer commission online.'],
  },
  {
    id: 'rail', group: 'service', problem: 'Problem on a train or at a station',
    where: 'Rail Madad (Indian Railways)', url: 'https://railmadad.indianrailways.gov.in', call: '139',
    keep: 'PNR, coach and seat',
    steps: ['Call 139 or use Rail Madad.', 'Give the PNR; staff on the train get the message.', 'Track it with the reference number.'],
  },
  {
    id: 'nhai', group: 'service', problem: 'Highway accident, breakdown, potholes or toll problem',
    where: 'NHAI highway helpline', url: 'https://www.nhai.gov.in', call: '1033',
    keep: 'Highway number and nearest km stone or toll plaza',
    steps: ['Call 1033 on national highways.', 'Give the location from the km stone.', 'For FASTag overcharges, also complain to your FASTag bank.'],
  },
  {
    id: 'aadhaar', group: 'service', problem: 'Aadhaar update rejected or wrong details',
    where: 'UIDAI', url: 'https://myaadhaar.uidai.gov.in', call: '1947',
    keep: 'Aadhaar number, SRN or URN of the update',
    steps: ['Call 1947 with the SRN.', 'Check the rejection reason on myAadhaar.', 'Re-apply with the right document.'],
  },
];
