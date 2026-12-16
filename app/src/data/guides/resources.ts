// Free, official resources only (government or IIT-run). Every link was checked on 16 Dec 2026.

export interface Resource { name: string; by: string; what: string; best: string; url: string }
export interface ResourceGroup { id: string; title: string; intro: string; items: Resource[] }

export const RESOURCES: ResourceGroup[] = [
  {
    id: 'study', title: 'Study for free', intro: 'Textbooks, lectures and full courses from the government and IITs. No coaching fee needed.',
    items: [
      { name: 'NCERT textbooks', by: 'NCERT', what: 'Every NCERT book from Class 1 to 12, chapter-wise PDFs, in English, Hindi and Urdu.', best: 'JEE, NEET and UPSC basics', url: 'https://ncert.nic.in/textbook.php' },
      { name: 'DIKSHA', by: 'Ministry of Education', what: 'Videos, practice and QR-linked lessons for school textbooks in many Indian languages.', best: 'Class 1–12, state boards', url: 'https://diksha.gov.in' },
      { name: 'SWAYAM', by: 'Ministry of Education', what: 'Free online courses by IIT, IIM and university teachers; a certificate exam is optional.', best: 'College students, UGC NET', url: 'https://swayam.gov.in' },
      { name: 'NPTEL', by: 'IITs and IISc', what: 'Thousands of engineering and science lecture series, free to watch.', best: 'GATE, engineering subjects', url: 'https://nptel.ac.in' },
      { name: 'SWAYAM Prabha', by: 'Ministry of Education', what: '24×7 free educational TV channels, including IIT-PAL channels for JEE.', best: 'Students without fast internet', url: 'https://swayamprabha.gov.in' },
      { name: 'National Digital Library', by: 'IIT Kharagpur', what: 'Crores of books, papers and past question papers in one search.', best: 'Any exam, research', url: 'https://ndl.iitkgp.ac.in' },
      { name: 'NIOS', by: 'Ministry of Education', what: 'Finish Class 10 or 12 through open schooling, at your own pace.', best: 'Students who left school', url: 'https://www.nios.ac.in' },
    ],
  },
  {
    id: 'money', title: 'Pay for your studies', intro: 'Official places to apply for scholarships and education loans.',
    items: [
      { name: 'National Scholarship Portal', by: 'Government of India', what: 'One form for central and many state scholarships.', best: 'Pre-matric, post-matric, merit', url: 'https://scholarships.gov.in' },
      { name: 'PM-Vidyalaxmi', by: 'Department of Higher Education', what: 'Collateral-free education loans with interest help, applied to many banks at once.', best: 'Students in quality colleges', url: 'https://pmvidyalaxmi.co.in' },
      { name: 'Jan Samarth', by: 'Government of India', what: 'Government-linked loans: education, farming, business and livelihood.', best: 'Loans with subsidy', url: 'https://www.jansamarth.in' },
    ],
  },
  {
    id: 'jobs', title: 'Skills and jobs', intro: 'Free training and verified job listings.',
    items: [
      { name: 'Skill India Digital', by: 'Ministry of Skill Development', what: 'Free short courses with certificates, and training centres near you.', best: 'School leavers, workers', url: 'https://www.skillindiadigital.gov.in' },
      { name: 'National Career Service', by: 'Ministry of Labour', what: 'Government job portal, job fairs and free career counselling.', best: 'Job seekers', url: 'https://www.ncs.gov.in' },
      { name: 'e-Shram', by: 'Ministry of Labour', what: 'Free card for unorganised workers that links you to welfare schemes.', best: 'Daily-wage and gig workers', url: 'https://eshram.gov.in' },
    ],
  },
  {
    id: 'papers', title: 'Your papers, online', intro: 'Keep official copies of documents on your phone, and find more schemes.',
    items: [
      { name: 'DigiLocker', by: 'MeitY', what: 'Official digital marksheets, Aadhaar, PAN and driving licence; valid as originals.', best: 'Every family', url: 'https://www.digilocker.gov.in' },
      { name: 'UMANG', by: 'MeitY', what: 'One app for EPFO, gas booking, PAN and many other services.', best: 'Every family', url: 'https://web.umang.gov.in' },
      { name: 'myScheme', by: 'Government of India', what: 'The government\'s own scheme finder, a good second check.', best: 'Cross-checking schemes', url: 'https://www.myscheme.gov.in' },
      { name: 'CSC locator', by: 'CSC e-Governance', what: 'Find the nearest Common Service Centre for help with any online form.', best: 'Help in person', url: 'https://locator.csccloud.in' },
    ],
  },
];
