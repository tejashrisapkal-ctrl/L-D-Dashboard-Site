
// ============================================================
// L&D Dashboard – Onix | Central Data Store
// Update values here to refresh all charts/KPIs
// ============================================================
const LD_DATA = {

  // ── Global Filters ──────────────────────────────────────
  filters: {
    clusters: [
      "All", "Cluster - Sagar", "Cluster - Gaurav", "Cluster - Varun",
      "Cluster - Sachin", "Cluster - Mayur", "Cluster - Shreepad",
      "Cluster - Sandeep", "Cluster - Devayani", "Cluster - Kalpa",
      "Portfolio - Rajesh", "Portfolio - Courtney", "Portfolio - Jeff",
      "Portfolio - LP", "Portfolio - Rick", "Portfolio - Gaurav A"
    ],
    years: ["All", "2024-25", "2025-26"],
    months: ["All", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"],
    regions: ["All", "APAC", "EMEA", "AMER", "India"]
  },

  // ── Page 1 · L&D Dashboard – Org View ───────────────────
  orgView: {
    kpis: [
      { label: "Total Headcount",                     value: "1,543",  icon: "👥" },
      { label: "Unique Associates Trained (%)",        value: "77%",    icon: "🎓" },
      { label: "Industry-Certified Unique Associates (%)","value":"29%",icon: "🏅" },
      { label: "#Industry Certifications (GCP + Other)","value":"712",  icon: "📜" },
      { label: "#Onix Certifications",                 value: "685",    icon: "✅" },
      { label: "Total Udemy Courses Completed",        value: "695",    icon: "📚" },
      { label: "#Google AI-ML Skill Badges",           value: "5,759",  icon: "🤖" },
      { label: "#Google Skill Badges",                 value: "666",    icon: "🏷️" },
      { label: "#In-Person Training Attendees",        value: "282",    icon: "🏫" }
    ],
    clusterTable: [
      { cluster:"Cluster - Sagar",   industryCerts:108, onixCerts:183, learningHours:2803.57, aimlBadges:1192, skillBadges:132, inPerson:46 },
      { cluster:"Cluster - Mayur",   industryCerts:60,  onixCerts:88,  learningHours:2563.84, aimlBadges:596,  skillBadges:76,  inPerson:58 },
      { cluster:"Cluster - Gaurav",  industryCerts:101, onixCerts:134, learningHours:2431.86, aimlBadges:845,  skillBadges:95,  inPerson:42 },
      { cluster:"Cluster - Varun",   industryCerts:85,  onixCerts:97,  learningHours:2210.00, aimlBadges:712,  skillBadges:88,  inPerson:35 },
      { cluster:"Cluster - Sachin",  industryCerts:68,  onixCerts:76,  learningHours:1980.50, aimlBadges:534,  skillBadges:65,  inPerson:28 },
      { cluster:"Cluster - Kalpa",   industryCerts:57,  onixCerts:63,  learningHours:1750.20, aimlBadges:421,  skillBadges:54,  inPerson:22 },
      { cluster:"Cluster - Shreepad",industryCerts:47,  onixCerts:52,  learningHours:1620.80, aimlBadges:380,  skillBadges:48,  inPerson:19 },
      { cluster:"Cluster - Sandeep", industryCerts:33,  onixCerts:41,  learningHours:1430.60, aimlBadges:298,  skillBadges:38,  inPerson:16 },
      { cluster:"Cluster - Devayani",industryCerts:33,  onixCerts:38,  learningHours:1380.40, aimlBadges:276,  skillBadges:35,  inPerson:14 },
      { cluster:"Portfolio - Rajesh",industryCerts:27,  onixCerts:30,  learningHours:1180.20, aimlBadges:224,  skillBadges:28,  inPerson:12 },
      { cluster:"Portfolio - Jeff",  industryCerts:25,  onixCerts:28,  learningHours:1050.80, aimlBadges:198,  skillBadges:24,  inPerson:10 },
      { cluster:"Portfolio - LP",    industryCerts:24,  onixCerts:27,  learningHours:980.60,  aimlBadges:187,  skillBadges:22,  inPerson:9  },
      { cluster:"Portfolio - Courtney",industryCerts:23,onixCerts:25,  learningHours:920.40,  aimlBadges:176,  skillBadges:20,  inPerson:8  },
      { cluster:"Portfolio - Rick",  industryCerts:23,  onixCerts:24,  learningHours:890.20,  aimlBadges:165,  skillBadges:18,  inPerson:7  }
    ]
  },

  // ── Page 2 · Industrial Certifications ──────────────────
  industrialCerts: {
    kpis: [
      { label: "Unique Certified Associates", value: "404+68 = 472", display: "472" },
      { label: "Total Certifications",         value: "677+104 = 781",display: "781" }
    ],
    byType: [
      { type: "Google Certification",            unique: 404, total: 677 },
      { type: "Other Professional Certificates", unique: 68,  total: 104 }
    ],
    clusterContribution: [
      { cluster:"Cluster - Sagar",    count:108 },
      { cluster:"Cluster - Gaurav",   count:101 },
      { cluster:"Cluster - Varun",    count:85  },
      { cluster:"Cluster - Sachin",   count:68  },
      { cluster:"Cluster - Mayur",    count:60  },
      { cluster:"Cluster - Kalpa",    count:57  },
      { cluster:"Cluster - Shreepad", count:47  },
      { cluster:"Cluster - Sandeep",  count:33  },
      { cluster:"Cluster - Devayani", count:33  },
      { cluster:"Portfolio - Rajesh", count:27  },
      { cluster:"Portfolio - Jeff",   count:25  },
      { cluster:"Portfolio - LP",     count:24  },
      { cluster:"Portfolio - Courtney",count:23 },
      { cluster:"Portfolio - Rick",   count:23  }
    ],
    costCentreTable: [
      { costCentre:"CC-1001", certifications:120, associates:85 },
      { costCentre:"CC-1002", certifications:98,  associates:72 },
      { costCentre:"CC-1003", certifications:87,  associates:65 },
      { costCentre:"CC-1004", certifications:76,  associates:58 },
      { costCentre:"CC-1005", certifications:65,  associates:50 },
      { costCentre:"CC-1006", certifications:54,  associates:43 },
      { costCentre:"CC-1007", certifications:48,  associates:38 },
      { costCentre:"CC-1008", certifications:42,  associates:34 }
    ],
    roleWise: [
      { role:"Software Engineer",     count:220 },
      { role:"Cloud Architect",        count:145 },
      { role:"Data Engineer",          count:98  },
      { role:"DevOps Engineer",        count:87  },
      { role:"ML Engineer",            count:76  },
      { role:"Security Engineer",      count:54  },
      { role:"Project Manager",        count:43  },
      { role:"Business Analyst",       count:38  }
    ],
    trend: {
      months: ["Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec","Jan","Feb","Mar"],
      fy2025: [28,34,42,38,45,52,48,56,43,38,46,52],
      fy2026: [35,42,55,48,62,68,72,65,58,52,60,70]
    }
  },

  // ── Page 3 · Onix Certifications ────────────────────────
  onixCerts: {
    kpis: [
      { label: "Unique Certification Count", value: "248" },
      { label: "Total Certifications",        value: "685" }
    ],
    clusterContribution: [
      { cluster:"Cluster - Sagar",    count:183 },
      { cluster:"Cluster - Gaurav",   count:134 },
      { cluster:"Cluster - Mayur",    count:88  },
      { cluster:"Cluster - Varun",    count:97  },
      { cluster:"Cluster - Sachin",   count:76  },
      { cluster:"Cluster - Kalpa",    count:63  },
      { cluster:"Cluster - Shreepad", count:52  },
      { cluster:"Cluster - Sandeep",  count:41  },
      { cluster:"Cluster - Devayani", count:38  },
      { cluster:"Portfolio - Rajesh",  count:30  },
      { cluster:"Portfolio - Jeff",    count:28  },
      { cluster:"Portfolio - LP",      count:27  },
      { cluster:"Portfolio - Courtney",count:25 }
    ],
    costCentreTable: [
      { costCentre:"CC-1001", certifications:135, associates:92 },
      { costCentre:"CC-1002", certifications:112, associates:78 },
      { costCentre:"CC-1003", certifications:98,  associates:68 },
      { costCentre:"CC-1004", certifications:85,  associates:60 },
      { costCentre:"CC-1005", certifications:72,  associates:52 },
      { costCentre:"CC-1006", certifications:65,  associates:46 },
      { costCentre:"CC-1007", certifications:55,  associates:40 },
      { costCentre:"CC-1008", certifications:48,  associates:35 }
    ],
    trend: {
      months: ["Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec","Jan","Feb","Mar"],
      fy2025: [32,38,46,42,50,58,54,62,48,44,52,58],
      fy2026: [40,48,60,54,68,75,80,72,65,58,66,78]
    }
  },

  // ── Page 4 · Google AI-ML Skill Badges ──────────────────
  aimlBadges: {
    kpis: [
      { label: "Unique Associates: AI-ML Skill Badges", value: "523" },
      { label: "Total AI-ML Skill Badges",               value: "5,759" }
    ],
    clusterWise: [
      { cluster:"Cluster - Sagar",    count:1192 },
      { cluster:"Cluster - Gaurav",   count:845  },
      { cluster:"Cluster - Varun",    count:712  },
      { cluster:"Cluster - Sachin",   count:534  },
      { cluster:"Cluster - Mayur",    count:596  },
      { cluster:"Cluster - Kalpa",    count:421  },
      { cluster:"Cluster - Shreepad", count:380  },
      { cluster:"Cluster - Sandeep",  count:298  },
      { cluster:"Cluster - Devayani", count:276  },
      { cluster:"Portfolio - Rajesh",  count:224  },
      { cluster:"Portfolio - Jeff",    count:198  },
      { cluster:"Portfolio - LP",      count:187  },
      { cluster:"Portfolio - Courtney",count:176 },
      { cluster:"Portfolio - Rick",    count:165  }
    ],
    costCentreWise: [
      { costCentre:"CC-1001", badges:980 },
      { costCentre:"CC-1002", badges:845 },
      { costCentre:"CC-1003", badges:720 },
      { costCentre:"CC-1004", badges:650 },
      { costCentre:"CC-1005", badges:580 },
      { costCentre:"CC-1006", badges:498 },
      { costCentre:"CC-1007", badges:420 },
      { costCentre:"CC-1008", badges:380 }
    ],
    topBadges: [
      { badge:"Generative AI Fundamentals",          count:412 },
      { badge:"Introduction to Generative AI",       count:387 },
      { badge:"Responsible AI: Applying AI Principles",count:298 },
      { badge:"Prompt Design in Vertex AI",          count:276 },
      { badge:"Inspect Rich Documents with Gemini",  count:243 },
      { badge:"Develop GenAI Apps with Gemini",      count:218 },
      { badge:"Machine Learning Crash Course",       count:198 },
      { badge:"Build Real World AI Apps with Gemini",count:187 },
      { badge:"Applied ML: Building TF Models",      count:165 },
      { badge:"BigQuery ML: Predict Customer Lifetime",count:143 }
    ],
    roleWise: [
      { role:"Software Engineer",   count:185 },
      { role:"Cloud Architect",      count:132 },
      { role:"Data Engineer",        count:98  },
      { role:"ML Engineer",          count:87  },
      { role:"DevOps Engineer",      count:65  },
      { role:"Security Engineer",    count:48  },
      { role:"Project Manager",      count:38  },
      { role:"Business Analyst",     count:32  }
    ]
  },

  // ── Page 5 · Google Skill Badges ────────────────────────
  skillBadges: {
    kpis: [
      { label: "Unique Associates",   value: "312" },
      { label: "Total Skill Badges",  value: "666" }
    ],
    clusterWise: [
      { cluster:"Cluster - Sagar",    count:132 },
      { cluster:"Cluster - Gaurav",   count:95  },
      { cluster:"Cluster - Varun",    count:88  },
      { cluster:"Cluster - Sachin",   count:65  },
      { cluster:"Cluster - Mayur",    count:76  },
      { cluster:"Cluster - Kalpa",    count:54  },
      { cluster:"Cluster - Shreepad", count:48  },
      { cluster:"Cluster - Sandeep",  count:38  },
      { cluster:"Cluster - Devayani", count:35  },
      { cluster:"Portfolio - Rajesh",  count:28  },
      { cluster:"Portfolio - Jeff",    count:24  },
      { cluster:"Portfolio - LP",      count:22  },
      { cluster:"Portfolio - Courtney",count:20 },
      { cluster:"Portfolio - Rick",    count:18  }
    ],
    costCentreWise: [
      { costCentre:"CC-1001", badges:120 },
      { costCentre:"CC-1002", badges:98  },
      { costCentre:"CC-1003", badges:85  },
      { costCentre:"CC-1004", badges:74  },
      { costCentre:"CC-1005", badges:65  },
      { costCentre:"CC-1006", badges:56  },
      { costCentre:"CC-1007", badges:48  },
      { costCentre:"CC-1008", badges:42  }
    ],
    topBadges: [
      { badge:"Google Cloud Essentials",             count:68 },
      { badge:"Develop Your Google Cloud Network",   count:62 },
      { badge:"Set Up an App Dev Environment",       count:55 },
      { badge:"Implement DevOps Workflows in GKE",   count:48 },
      { badge:"Manage Kubernetes in Google Cloud",   count:44 },
      { badge:"Cloud Architecture: Design Solutions",count:40 },
      { badge:"Optimize Costs for Google Kubernetes",count:35 },
      { badge:"Deploy and Manage Cloud Environments",count:32 },
      { badge:"Build Infrastructure with Terraform", count:28 },
      { badge:"Monitor and Manage Google Cloud",     count:24 }
    ],
    roleWise: [
      { role:"Software Engineer",   count:112 },
      { role:"Cloud Architect",      count:85  },
      { role:"DevOps Engineer",      count:65  },
      { role:"Data Engineer",        count:48  },
      { role:"ML Engineer",          count:38  },
      { role:"Security Engineer",    count:28  },
      { role:"Project Manager",      count:22  },
      { role:"Business Analyst",     count:18  }
    ]
  },

  // ── Page 6 · Udemy Learning Performance ─────────────────
  udemy: {
    kpis: [
      { label: "Total Udemy Licenses",         value: "850" },
      { label: "Active Learners",              value: "618" },
      { label: "Courses Completed",            value: "695" },
      { label: "Avg Learning Hours/Associate", value: "12.4 hrs" }
    ],
    topCourses: [
      { course:"The Complete Python Bootcamp",           completions:78, hours:2340 },
      { course:"AWS Certified Solutions Architect",      completions:65, hours:1950 },
      { course:"React - The Complete Guide",             completions:58, hours:1740 },
      { course:"Docker & Kubernetes: The Practical Guide",completions:52,hours:1560 },
      { course:"Machine Learning A-Z",                   completions:48, hours:1440 },
      { course:"Terraform for DevOps",                   completions:42, hours:1260 },
      { course:"Java Programming Masterclass",           completions:38, hours:1140 },
      { course:"Angular - The Complete Guide",           completions:35, hours:1050 }
    ],
    categoryWise: [
      { category:"Cloud & DevOps",    courses:185, hours:5550 },
      { category:"Programming",        courses:165, hours:4950 },
      { category:"Data Science & ML",  courses:145, hours:4350 },
      { category:"Cybersecurity",      courses:85,  hours:2550 },
      { category:"Project Management", courses:65,  hours:1950 },
      { category:"Soft Skills",        courses:50,  hours:1500 }
    ],
    monthlyProgress: {
      months: ["Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec","Jan","Feb","Mar"],
      completions: [42,55,68,52,78,85,72,65,58,48,62,70]
    }
  },

  // ── Page 7 · In-Person Training 2025-26 ─────────────────
  inPerson: {
    kpis: [
      { label: "Total Training Sessions", value: "38" },
      { label: "Total Attendees",          value: "282" },
      { label: "Unique Trainers",          value: "24" },
      { label: "Avg Satisfaction Score",   value: "4.3/5" }
    ],
    sessions: [
      { month:"April",    sessions:4, attendees:28, topic:"Cloud Fundamentals" },
      { month:"May",      sessions:5, attendees:34, topic:"GCP Architecture" },
      { month:"June",     sessions:6, attendees:42, topic:"AI/ML Foundations" },
      { month:"July",     sessions:4, attendees:30, topic:"DevOps Best Practices" },
      { month:"August",   sessions:5, attendees:36, topic:"Data Engineering" },
      { month:"September",sessions:6, attendees:44, topic:"Security & Compliance" },
      { month:"October",  sessions:4, attendees:32, topic:"Leadership Skills" },
      { month:"November", sessions:4, attendees:36, topic:"Advanced GCP" }
    ],
    topTrainings: [
      { training:"GCP Professional Training",         attendees:65, satisfaction:4.5 },
      { training:"AI/ML Foundations Workshop",        attendees:52, satisfaction:4.4 },
      { training:"DevOps Bootcamp",                   attendees:48, satisfaction:4.3 },
      { training:"Leadership Excellence Program",     attendees:42, satisfaction:4.6 },
      { training:"Data Engineering Masterclass",      attendees:38, satisfaction:4.2 },
      { training:"Security Best Practices",           attendees:35, satisfaction:4.1 }
    ]
  },

  // ── Page 8 · AI Adoption Dashboard ──────────────────────
  aiAdoption: {
    kpis: [
      { label: "AI Tools Adoption Rate",      value: "68%"   },
      { label: "Active AI Tool Users",         value: "1,049" },
      { label: "AI Projects Initiated",        value: "142"   },
      { label: "Productivity Improvement",     value: "23%"   }
    ],
    toolsAdoption: [
      { tool:"Gemini (Google AI)",   users:682, adoptionPct:44 },
      { tool:"GitHub Copilot",       users:498, adoptionPct:32 },
      { tool:"Vertex AI Studio",     users:324, adoptionPct:21 },
      { tool:"BigQuery ML",          users:265, adoptionPct:17 },
      { tool:"Duet AI for DevOps",   users:218, adoptionPct:14 },
      { tool:"AutoML Tables",        users:165, adoptionPct:11 }
    ],
    clusterWise: [
      { cluster:"Cluster - Sagar",    adoptionPct:78, users:245 },
      { cluster:"Cluster - Gaurav",   adoptionPct:72, users:198 },
      { cluster:"Cluster - Varun",    adoptionPct:68, users:176 },
      { cluster:"Cluster - Mayur",    adoptionPct:65, users:154 },
      { cluster:"Cluster - Sachin",   adoptionPct:62, users:142 },
      { cluster:"Cluster - Kalpa",    adoptionPct:58, users:128 },
      { cluster:"Cluster - Shreepad", adoptionPct:55, users:112 },
      { cluster:"Cluster - Sandeep",  adoptionPct:52, users:98  }
    ],
    monthlyTrend: {
      months: ["Apr","May","Jun","Jul","Aug","Sep","Oct","Nov"],
      users: [420,485,540,598,654,712,768,820]
    }
  },

  // ── Page 9 · Google CPS Tracker ─────────────────────────
  cpsTracker: {
    kpis: [
      { label: "Total CPS Exams Scheduled", value: "156" },
      { label: "Passed",                     value: "112" },
      { label: "Pass Rate",                  value: "72%" },
      { label: "Avg Score",                  value: "78%" }
    ],
    examTypes: [
      { exam:"Professional Cloud Architect",          scheduled:42, passed:32, rate:"76%" },
      { exam:"Professional Data Engineer",            scheduled:38, passed:28, rate:"74%" },
      { exam:"Professional Cloud DevOps Engineer",    scheduled:28, passed:20, rate:"71%" },
      { exam:"Professional Cloud Security Engineer",  scheduled:24, passed:16, rate:"67%" },
      { exam:"Professional ML Engineer",              scheduled:18, passed:12, rate:"67%" },
      { exam:"Associate Cloud Engineer",              scheduled:6,  passed:4,  rate:"67%" }
    ],
    monthlyPassRate: {
      months: ["Apr","May","Jun","Jul","Aug","Sep","Oct"],
      rates: [65,68,72,75,70,74,78]
    }
  },

  // ── Page 10 · Top 5 Clusters – L&D Performance Summary ──
  top5Clusters: {
    clusters: [
      {
        rank:1, name:"Cluster - Sagar",
        industryCerts:108, onixCerts:183, aimlBadges:1192, skillBadges:132, learningHours:2803.57, inPerson:46,
        overallScore:92, badge:"🥇"
      },
      {
        rank:2, name:"Cluster - Gaurav",
        industryCerts:101, onixCerts:134, aimlBadges:845, skillBadges:95, learningHours:2431.86, inPerson:42,
        overallScore:85, badge:"🥈"
      },
      {
        rank:3, name:"Cluster - Varun",
        industryCerts:85, onixCerts:97, aimlBadges:712, skillBadges:88, learningHours:2210.00, inPerson:35,
        overallScore:79, badge:"🥉"
      },
      {
        rank:4, name:"Cluster - Mayur",
        industryCerts:60, onixCerts:88, aimlBadges:596, skillBadges:76, learningHours:2563.84, inPerson:58,
        overallScore:74, badge:"🏆"
      },
      {
        rank:5, name:"Cluster - Sachin",
        industryCerts:68, onixCerts:76, aimlBadges:534, skillBadges:65, learningHours:1980.50, inPerson:28,
        overallScore:68, badge:"⭐"
      }
    ]
  }
};
