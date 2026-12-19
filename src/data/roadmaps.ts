import type { DayKind, ResourceLink, RoadmapModuleDef, RoadmapTrack } from '../types';

export function ytSearch(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

// Helper to build rich, realistic multi-day tracks for every language with real YouTube & HackerRank links
function buildLanguageModules(
  lang: string,
  hrUrl: string,
  hrLabel: string,
  docUrl: string,
  docLabel: string,
  specifics: {
    setup: string;
    core: string;
    collections: string;
    oopOrPatterns: string;
    advanced: string;
    project: string;
  }
): RoadmapModuleDef[] {
  return [
    {
      subject: `${lang} Basics`,
      topic: `Environment Setup, Syntax & Data Types`,
      kind: 'learn',
      tasks: [
        specifics.setup,
        `Write 5 small scripts covering variables, input/output, and type conversion in ${lang}`,
        'Solve the first 3 introductory challenges on HackerRank',
      ],
      ytQuery: `${lang} programming full course for beginners`,
      hrUrl,
      hrLabel,
      docUrl,
      docLabel,
    },
    {
      subject: 'Control Flow',
      topic: 'Conditionals, Loops & Problem Logic',
      kind: 'learn',
      tasks: [
        specifics.core,
        'Build a simple CLI menu app (calculator, unit converter, or guessing game)',
        'Trace edge cases: empty input, negatives, and loop bounds',
      ],
      ytQuery: `${lang} conditionals loops tutorial with examples`,
      hrUrl,
      hrLabel,
      docUrl,
      docLabel,
    },
    {
      subject: 'Practice',
      topic: `${lang} Warmup Problem Drill`,
      kind: 'practice',
      tasks: [
        'Solve 5–8 easy HackerRank challenges without looking at hints',
        'Refactor solutions for readability and fewer nested branches',
        'Log tricky syntax or edge cases in Day Notes',
      ],
      ytQuery: `${lang} coding exercises for beginners`,
      hrUrl,
      hrLabel,
      docUrl,
      docLabel,
    },
    {
      subject: 'Data Structures',
      topic: 'Collections, Strings & Core Structures',
      kind: 'learn',
      tasks: [
        specifics.collections,
        'Practice slicing, sorting, searching, and frequency counting patterns',
        'Compare time & space tradeoffs of common built-in collections',
      ],
      ytQuery: `${lang} arrays strings hash maps tutorial`,
      hrUrl: 'https://www.hackerrank.com/domains/data-structures',
      hrLabel: 'HackerRank Data Structures',
      docUrl,
      docLabel,
    },
    {
      subject: 'Functions & Modules',
      topic: 'Reusable Functions, Recursion & Packages',
      kind: 'learn',
      tasks: [
        'Write pure functions, handle default/optional arguments, and organize files into modules',
        'Implement 3 recursive problems (factorial, fibonacci, binary search)',
        'Add clean doc comments and basic assertions',
      ],
      ytQuery: `${lang} functions modules packages tutorial`,
      hrUrl,
      hrLabel,
      docUrl,
      docLabel,
    },
    {
      subject: 'Revision',
      topic: 'Spaced Revision — Core Language Foundations',
      kind: 'revision',
      tasks: [
        'Write a 1-page cheat sheet of syntax, collections, and idioms from memory',
        'Re-solve 3 earlier problems faster without docs',
        'Identify 2 weak topics to reinforce before intermediate modules',
      ],
      ytQuery: `${lang} cheat sheet review`,
      hrUrl,
      hrLabel,
      docUrl,
      docLabel,
    },
    {
      subject: 'Architecture',
      topic: 'OOP / Type Systems & Idiomatic Patterns',
      kind: 'learn',
      tasks: [
        specifics.oopOrPatterns,
        'Handle errors, exceptions, or Result types cleanly',
        'Refactor an earlier script into clean, idiomatic modules',
      ],
      ytQuery: `${lang} object oriented programming design patterns`,
      hrUrl,
      hrLabel,
      docUrl,
      docLabel,
    },
    {
      subject: 'Algorithms',
      topic: 'Sorting, Searching & Complexity Analysis',
      kind: 'practice',
      tasks: [
        'Implement two-pointer, sliding window, and binary search templates',
        'Solve 5 medium HackerRank Algorithm problems timed',
        'Note Big-O time and memory complexity for every solution',
      ],
      ytQuery: `algorithms data structures in ${lang}`,
      hrUrl: 'https://www.hackerrank.com/domains/algorithms',
      hrLabel: 'HackerRank Algorithms',
      docUrl,
      docLabel,
    },
    {
      subject: 'Real-World',
      topic: 'File I/O, JSON/APIs, Async & Testing',
      kind: 'learn',
      tasks: [
        specifics.advanced,
        'Write unit tests covering normal and failure cases',
        'Fetch live JSON from a public REST API and handle timeouts gracefully',
      ],
      ytQuery: `${lang} rest api file io unit testing tutorial`,
      hrUrl,
      hrLabel,
      docUrl,
      docLabel,
    },
    {
      subject: 'Capstone',
      topic: `Build & Ship a Portfolio ${lang} Project`,
      kind: 'mock',
      tasks: [
        specifics.project,
        'Push clean code to GitHub with a clear README & setup instructions',
        'Test from scratch and record 3 lessons learned in Day Notes',
      ],
      ytQuery: `${lang} beginner to intermediate project tutorial`,
      hrUrl: 'https://www.hackerrank.com/domains/algorithms',
      hrLabel: 'HackerRank Challenge',
      docUrl,
      docLabel,
    },
  ];
}

export const ROADMAP_TRACKS: RoadmapTrack[] = [
  // ============== FEATURED CAREER TRACKS ==============
  {
    id: 'ai-engineer',
    title: 'AI Engineer',
    shortDesc: 'Python, LLMs, RAG, agents, evaluation, vector DBs, APIs & production AI deployment.',
    category: 'careers',
    aliases: ['ai', 'ai engineer', 'ai engninee', 'artificial intelligence', 'llm engineer', 'applied ai', 'ai developer', 'genai'],
    level: 'intermediate',
    defaultHours: 3.5,
    accent: '#38bdf8',
    badge: 'Career · 16 Days',
    youtubeChannel: { label: 'YouTube: AI Engineer Roadmap', url: ytSearch('AI engineer complete roadmap 2025 2026') },
    hackerrankUrl: 'https://www.hackerrank.com/domains/ai',
    hackerrankLabel: 'HackerRank AI Domain',
    docsUrl: 'https://roadmap.sh/ai-engineer',
    docsLabel: 'roadmap.sh/ai-engineer',
    modules: [
      {
        subject: 'Foundations',
        topic: 'Python for AI, Virtual Envs & Async APIs',
        kind: 'learn',
        tasks: [
          'Master Python typing, dataclasses, Pydantic, venv/uv, and async HTTP calls',
          'Build a clean CLI script calling an LLM API with retry & timeout handling',
          'Track token usage, latency, and cost per request',
        ],
        ytQuery: 'Python for AI engineers pydantic async fastapi',
        hrUrl: 'https://www.hackerrank.com/domains/python',
        hrLabel: 'HackerRank Python',
        docUrl: 'https://docs.python.org/3/',
        docLabel: 'Python Docs',
      },
      {
        subject: 'Math & ML',
        topic: 'Vectors, Cosine Similarity & Core ML Intuition',
        kind: 'learn',
        tasks: [
          'Revise dot products, matrices, embeddings, probability & train/val/test splits',
          'Implement cosine similarity search in pure NumPy',
          'Understand overfitting, precision/recall, and baseline comparisons',
        ],
        ytQuery: '3Blue1Brown linear algebra neural networks embeddings',
        hrUrl: 'https://www.hackerrank.com/domains/ai',
        hrLabel: 'HackerRank AI',
        docUrl: 'https://scikit-learn.org/stable/user_guide.html',
        docLabel: 'Scikit-learn Guide',
      },
      {
        subject: 'Deep Learning',
        topic: 'Neural Networks, Attention & Transformers',
        kind: 'learn',
        tasks: [
          'Study backpropagation, tokenization, self-attention & positional encoding',
          'Run a tiny PyTorch training loop and visualize loss curves',
          'Explore pretrained Hugging Face models and inference pipelines',
        ],
        ytQuery: 'Andrej Karpathy let us build GPT from scratch transformers',
        hrUrl: 'https://www.hackerrank.com/domains/ai',
        hrLabel: 'HackerRank AI',
        docUrl: 'https://huggingface.co/learn',
        docLabel: 'Hugging Face Learn',
      },
      {
        subject: 'LLM Prompting',
        topic: 'Prompt Engineering & Structured JSON Outputs',
        kind: 'practice',
        tasks: [
          'Practice system prompts, few-shot examples, and strict JSON schema outputs',
          'Build an extractor turning raw resumes or invoices into validated JSON',
          'Test prompt robustness against tricky, ambiguous, and adversarial inputs',
        ],
        ytQuery: 'LLM structured output prompt engineering tutorial',
        hrUrl: 'https://www.hackerrank.com/domains/python',
        hrLabel: 'HackerRank Python',
        docUrl: 'https://ai.google.dev/gemini-api/docs',
        docLabel: 'Gemini API Docs',
      },
      {
        subject: 'Embeddings',
        topic: 'Embeddings, Chunking & Vector Databases',
        kind: 'learn',
        tasks: [
          'Compare fixed-size, semantic, and recursive chunking strategies',
          'Embed documents and index them in Chroma, Qdrant, or pgvector',
          'Benchmark recall@k across chunk sizes and overlap settings',
        ],
        ytQuery: 'embeddings vector database pgvector qdrant tutorial',
        hrUrl: 'https://www.hackerrank.com/domains/ai',
        hrLabel: 'HackerRank AI',
        docUrl: 'https://www.deeplearning.ai/short-courses/',
        docLabel: 'DeepLearning.AI Courses',
      },
      {
        subject: 'RAG Systems',
        topic: 'Build a Grounded RAG Q&A Engine',
        kind: 'practice',
        tasks: [
          'Combine hybrid search (BM25 + dense vectors) with reranking',
          'Attach inline source citations and refuse unsupported answers gracefully',
          'Test against 20 realistic user questions and log failure modes',
        ],
        ytQuery: 'build production RAG pipeline hybrid search reranking',
        hrUrl: 'https://www.hackerrank.com/domains/python',
        hrLabel: 'HackerRank Python',
        docUrl: 'https://roadmap.sh/ai-engineer',
        docLabel: 'roadmap.sh/ai-engineer',
      },
      {
        subject: 'Revision',
        topic: 'Checkpoint — LLM Fundamentals & RAG Review',
        kind: 'revision',
        tasks: [
          'Draw the complete RAG architecture diagram from memory',
          'Summarize 5 causes of hallucination and their mitigations',
          'Refactor earlier scripts into clean, reusable modules',
        ],
        ytQuery: 'RAG architecture explained interview questions',
        hrUrl: 'https://www.hackerrank.com/domains/ai',
        hrLabel: 'HackerRank AI',
        docUrl: 'https://roadmap.sh/ai-engineer',
        docLabel: 'AI Roadmap Guide',
      },
      {
        subject: 'Tool Calling',
        topic: 'Function Calling & Model Context Protocol (MCP)',
        kind: 'learn',
        tasks: [
          'Expose typed Python tools (search, calculator, DB query) to an LLM',
          'Validate arguments before execution and handle tool errors safely',
          'Explore MCP servers for standardized external tool connections',
        ],
        ytQuery: 'AI function calling tool use MCP tutorial',
        hrUrl: 'https://www.hackerrank.com/domains/python',
        hrLabel: 'HackerRank Python',
        docUrl: 'https://modelcontextprotocol.io/',
        docLabel: 'MCP Docs',
      },
      {
        subject: 'AI Agents',
        topic: 'Agent Loops, Memory, Planning & Guardrails',
        kind: 'practice',
        tasks: [
          'Build a multi-step agent loop with explicit stop conditions & max steps',
          'Add short-term state memory and human-in-the-loop approval for risky actions',
          'Log every thought, tool call, and output trace for debugging',
        ],
        ytQuery: 'build AI agents from scratch python tutorial',
        hrUrl: 'https://www.hackerrank.com/domains/ai',
        hrLabel: 'HackerRank AI',
        docUrl: 'https://huggingface.co/learn/agents-course',
        docLabel: 'HF Agents Course',
      },
      {
        subject: 'Evaluation',
        topic: 'Evals, Golden Datasets & Latency Benchmarking',
        kind: 'learn',
        tasks: [
          'Create a 30-case golden evaluation dataset covering edge cases',
          'Measure faithfulness, answer relevance, p95 latency, and cost per call',
          'Compare two prompt/model versions objectively before shipping',
        ],
        ytQuery: 'LLM evaluation evals golden dataset tutorial',
        hrUrl: 'https://www.hackerrank.com/domains/ai',
        hrLabel: 'HackerRank AI',
        docUrl: 'https://roadmap.sh/ai-engineer',
        docLabel: 'AI Engineer Guide',
      },
      {
        subject: 'Backend APIs',
        topic: 'Streaming FastAPI Backend for AI Apps',
        kind: 'practice',
        tasks: [
          'Build a FastAPI service with Server-Sent Events (SSE) token streaming',
          'Add rate limiting, input validation, API key protection & CORS rules',
          'Containerize cleanly with a slim Dockerfile',
        ],
        ytQuery: 'FastAPI streaming SSE LLM backend docker tutorial',
        hrUrl: 'https://www.hackerrank.com/domains/python',
        hrLabel: 'HackerRank Python',
        docUrl: 'https://fastapi.tiangolo.com/',
        docLabel: 'FastAPI Docs',
      },
      {
        subject: 'Safety & Security',
        topic: 'Prompt Injection Defense & Reliability',
        kind: 'learn',
        tasks: [
          'Learn prompt injection, indirect document injection, and data leakage risks',
          'Add output schema checks, fallback models, and circuit breakers',
          'Never execute arbitrary model-generated SQL or shell commands unsandboxed',
        ],
        ytQuery: 'LLM security prompt injection defenses OWASP',
        hrUrl: 'https://www.hackerrank.com/domains/ai',
        hrLabel: 'HackerRank AI',
        docUrl: 'https://genai.owasp.org/',
        docLabel: 'OWASP GenAI',
      },
      {
        subject: 'Observability',
        topic: 'Tracing, Feedback Loops & Cost Optimization',
        kind: 'learn',
        tasks: [
          'Instrument structured logs, trace IDs, and thumbs-up/down user feedback',
          'Implement semantic/exact caching and smart model routing (small vs frontier)',
          'Review where token usage spikes and trim redundant context',
        ],
        ytQuery: 'LLM observability tracing caching cost optimization',
        hrUrl: 'https://www.hackerrank.com/domains/sql',
        hrLabel: 'HackerRank SQL',
        docUrl: 'https://roadmap.sh/ai-engineer',
        docLabel: 'AI Engineer Guide',
      },
      {
        subject: 'Revision',
        topic: 'System Design & AI Interview Prep',
        kind: 'revision',
        tasks: [
          'Practice designing a scalable enterprise RAG assistant end-to-end',
          'Revisit tradeoffs: fine-tuning vs RAG vs long-context prompting',
          'Tighten your GitHub README & architecture diagrams',
        ],
        ytQuery: 'AI engineer system design interview walkthrough',
        hrUrl: 'https://www.hackerrank.com/domains/algorithms',
        hrLabel: 'HackerRank Algorithms',
        docUrl: 'https://roadmap.sh/ai-engineer',
        docLabel: 'roadmap.sh/ai-engineer',
      },
      {
        subject: 'Capstone',
        topic: 'Ship Your Deployed AI Agent / RAG App',
        kind: 'mock',
        tasks: [
          'Deploy frontend + streaming AI backend live (Vercel / Cloud Run / Render)',
          'Run your golden eval suite against the live production URL',
          'Publish a crisp demo walkthrough & metrics summary on GitHub',
        ],
        ytQuery: 'deploy production AI agent app docker cloud run vercel',
        hrUrl: 'https://www.hackerrank.com/domains/ai',
        hrLabel: 'HackerRank AI',
        docUrl: 'https://huggingface.co/learn',
        docLabel: 'Hugging Face Learn',
      },
      {
        subject: 'Portfolio',
        topic: 'Mock Interview & Final Polish',
        kind: 'mock',
        tasks: [
          'Do a timed 45-minute mock technical + AI design interview',
          'Polish your resume bullets with real eval & latency numbers',
          'Identify your next specialization (Fine-tuning, Speech, Vision, or Agents)',
        ],
        ytQuery: 'AI engineer mock interview questions answers',
        hrUrl: 'https://www.hackerrank.com/domains/ai',
        hrLabel: 'HackerRank AI',
        docUrl: 'https://roadmap.sh/ai-engineer',
        docLabel: 'AI Engineer Roadmap',
      },
    ],
  },
  {
    id: 'ml-engineer',
    title: 'Machine Learning Engineer',
    shortDesc: 'NumPy, Pandas, Scikit-learn, feature engineering, XGBoost/LightGBM, PyTorch & MLOps.',
    category: 'careers',
    aliases: ['ml', 'ml engineer', 'machine learning', 'mlops', 'deep learning'],
    level: 'intermediate',
    defaultHours: 3.5,
    accent: '#2dd4bf',
    badge: 'Career · 12 Days',
    youtubeChannel: { label: 'YouTube: ML Engineer Course', url: ytSearch('machine learning engineer full roadmap course') },
    hackerrankUrl: 'https://www.hackerrank.com/domains/ai',
    hackerrankLabel: 'HackerRank AI & ML',
    docsUrl: 'https://scikit-learn.org/stable/',
    docsLabel: 'Scikit-learn Docs',
    modules: [
      { subject: 'Python Data', topic: 'NumPy Vectorization & Pandas Wrangling', kind: 'learn', tasks: ['Vectorize loops with NumPy broadcasting', 'Clean missing values, duplicates, and types in Pandas', 'Run quick EDA plots and correlation checks'], ytQuery: 'numpy pandas data analysis full tutorial', hrUrl: 'https://www.hackerrank.com/domains/python', hrLabel: 'HackerRank Python', docUrl: 'https://pandas.pydata.org/docs/', docLabel: 'Pandas Docs' },
      { subject: 'Math', topic: 'Probability, Statistics & Gradient Descent', kind: 'learn', tasks: ['Review distributions, hypothesis tests, and variance', 'Code 1D gradient descent from scratch in Python', 'Understand bias-variance tradeoff deeply'], ytQuery: 'StatQuest statistics machine learning intuition', hrUrl: 'https://www.hackerrank.com/domains/ai', hrLabel: 'HackerRank AI', docUrl: 'https://roadmap.sh/mlops', docLabel: 'MLOps Roadmap' },
      { subject: 'Supervised ML', topic: 'Regression, Trees & Ensemble Methods', kind: 'learn', tasks: ['Train Linear/Logistic Regression, Random Forest, LightGBM & XGBoost', 'Build leak-free Scikit-learn Pipelines + ColumnTransformer', 'Compare cross-validation scores properly'], ytQuery: 'scikit-learn xgboost lightgbm pipeline tutorial', hrUrl: 'https://www.hackerrank.com/domains/ai', hrLabel: 'HackerRank AI', docUrl: 'https://scikit-learn.org/stable/user_guide.html', docLabel: 'Scikit-learn Guide' },
      { subject: 'Evaluation', topic: 'Metrics, Class Imbalance & Threshold Tuning', kind: 'practice', tasks: ['Plot ROC-AUC, Precision-Recall curves, and confusion matrices', 'Optimize F1 / F0.5 thresholds for real business goals', 'Practice k-fold and stratified splits'], ytQuery: 'precision recall ROC AUC threshold tuning StatQuest', hrUrl: 'https://www.hackerrank.com/domains/ai', hrLabel: 'HackerRank AI', docUrl: 'https://www.kaggle.com/learn', docLabel: 'Kaggle Learn' },
      { subject: 'Unsupervised', topic: 'Clustering, PCA & Anomaly Detection', kind: 'learn', tasks: ['Apply K-Means, DBSCAN, and PCA visualization', 'Detect outliers with Isolation Forest', 'Interpret cluster characteristics for stakeholders'], ytQuery: 'unsupervised learning k-means PCA anomaly detection', hrUrl: 'https://www.hackerrank.com/domains/ai', hrLabel: 'HackerRank AI', docUrl: 'https://scikit-learn.org/stable/unsupervised_learning.html', docLabel: 'Sklearn Unsupervised' },
      { subject: 'Revision', topic: 'Spaced Review — Classical ML Mastery', kind: 'revision', tasks: ['Summarize when to pick trees vs linear vs neural models', 'Re-run an end-to-end Kaggle tabular baseline cleanly', 'Note data leakage traps to avoid in production'], ytQuery: 'machine learning interview questions review', hrUrl: 'https://www.hackerrank.com/domains/ai', hrLabel: 'HackerRank AI', docUrl: 'https://www.kaggle.com/learn', docLabel: 'Kaggle Learn' },
      { subject: 'Deep Learning', topic: 'PyTorch Tensors, CNNs & Training Loops', kind: 'learn', tasks: ['Write a custom PyTorch Dataset, DataLoader & train/val loop', 'Add early stopping, LR scheduling, and dropout', 'Save & reload model checkpoints cleanly'], ytQuery: 'PyTorch full course beginner to advanced', hrUrl: 'https://www.hackerrank.com/domains/ai', hrLabel: 'HackerRank AI', docUrl: 'https://pytorch.org/tutorials/', docLabel: 'PyTorch Tutorials' },
      { subject: 'Explainability', topic: 'SHAP, Feature Importance & Error Analysis', kind: 'practice', tasks: ['Inspect top SHAP features and partial dependence plots', 'Manually inspect the 15 worst prediction errors', 'Engineer 3 stronger domain features and re-measure'], ytQuery: 'SHAP feature importance explainable AI python', hrUrl: 'https://www.hackerrank.com/domains/python', hrLabel: 'HackerRank Python', docUrl: 'https://www.kaggle.com/learn', docLabel: 'Kaggle Learn' },
      { subject: 'MLOps', topic: 'Experiment Tracking, Model Serving & Drift', kind: 'learn', tasks: ['Track runs/params/metrics with MLflow or W&B', 'Serve predictions via FastAPI + Pydantic validation', 'Monitor feature drift and prediction latency'], ytQuery: 'MLOps FastAPI MLflow docker deploy model tutorial', hrUrl: 'https://www.hackerrank.com/domains/python', hrLabel: 'HackerRank Python', docUrl: 'https://roadmap.sh/mlops', docLabel: 'roadmap.sh/mlops' },
      { subject: 'Capstone', topic: 'End-to-End Deployed ML Product', kind: 'mock', tasks: ['Train, validate, containerize, and deploy a full ML app', 'Document baseline vs final metrics clearly in README', 'Run automated schema & inference tests'], ytQuery: 'end to end machine learning project deployment github', hrUrl: 'https://www.hackerrank.com/domains/ai', hrLabel: 'HackerRank AI', docUrl: 'https://fastapi.tiangolo.com/', docLabel: 'FastAPI Docs' },
      { subject: 'DSA Review', topic: 'Coding & SQL Drills for ML Interviews', kind: 'practice', tasks: ['Solve 4 Python algorithm problems and 4 SQL window-function queries', 'Explain time/space complexity clearly out loud', 'Practice whiteboard ML debugging scenarios'], ytQuery: 'ML engineer coding SQL interview prep', hrUrl: 'https://www.hackerrank.com/domains/sql', hrLabel: 'HackerRank SQL', docUrl: 'https://roadmap.sh/machine-learning', docLabel: 'ML Roadmap' },
      { subject: 'Mock Exam', topic: 'Full ML System Design & Final Review', kind: 'mock', tasks: ['Design a recommendation or fraud detection system end-to-end', 'Review offline vs online metrics & A/B testing', 'Finalize portfolio case study'], ytQuery: 'ML system design interview recommendation system', hrUrl: 'https://www.hackerrank.com/domains/ai', hrLabel: 'HackerRank AI', docUrl: 'https://roadmap.sh/machine-learning', docLabel: 'ML Roadmap' },
    ],
  },
  {
    id: 'fullstack-dev',
    title: 'Full-Stack Developer',
    shortDesc: 'HTML/CSS, TypeScript, React/Next.js, Node/FastAPI, PostgreSQL, auth, testing & deploy.',
    category: 'careers',
    aliases: ['full stack', 'fullstack', 'full-stack', 'web developer', 'web dev', 'mern', 'software engineer'],
    level: 'beginner',
    defaultHours: 3.5,
    accent: '#818cf8',
    badge: 'Career · 12 Days',
    youtubeChannel: { label: 'YouTube: Full-Stack Course', url: ytSearch('full stack web development roadmap course 2026') },
    hackerrankUrl: 'https://www.hackerrank.com/domains/tutorials/10-days-of-javascript',
    hackerrankLabel: 'HackerRank 10 Days JS',
    docsUrl: 'https://roadmap.sh/full-stack',
    docsLabel: 'roadmap.sh/full-stack',
    modules: [
      { subject: 'Web Basics', topic: 'Semantic HTML, Modern CSS & Responsive Layouts', kind: 'learn', tasks: ['Build responsive Flexbox & CSS Grid layouts without horizontal scroll', 'Practice semantic tags, forms, and accessible focus states', 'Replicate a clean SaaS landing page cleanly'], ytQuery: 'HTML CSS flexbox grid responsive full course', hrUrl: 'https://www.hackerrank.com/domains/tutorials/10-days-of-javascript', hrLabel: 'HackerRank JS', docUrl: 'https://developer.mozilla.org/en-US/docs/Learn', docLabel: 'MDN Web Docs' },
      { subject: 'JavaScript', topic: 'ES2022+, Async/Await, Fetch & DOM', kind: 'learn', tasks: ['Master map/filter/reduce, closures, promises & error handling', 'Fetch data from a public REST API with loading/error UI', 'Solve 5 easy JS challenges'], ytQuery: 'modern javascript async await promises full tutorial', hrUrl: 'https://www.hackerrank.com/domains/tutorials/10-days-of-javascript', hrLabel: 'HackerRank 10 Days JS', docUrl: 'https://javascript.info/', docLabel: 'JavaScript.info' },
      { subject: 'TypeScript', topic: 'Interfaces, Generics & Strict Mode', kind: 'learn', tasks: ['Convert a JS utility into strict TypeScript with zero `any`', 'Practice union types, narrowing, and Zod runtime validation', 'Configure tsconfig cleanly'], ytQuery: 'TypeScript full course for beginners', hrUrl: 'https://www.hackerrank.com/domains/algorithms', hrLabel: 'HackerRank Algorithms', docUrl: 'https://www.typescriptlang.org/docs/', docLabel: 'TS Handbook' },
      { subject: 'React', topic: 'Components, Hooks, State & Forms', kind: 'learn', tasks: ['Build reusable components with clean props and state management', 'Handle controlled forms, optimistic UI & debounced search', 'Avoid unnecessary re-renders & prop drilling'], ytQuery: 'React 19 full course hooks state management', hrUrl: 'https://www.hackerrank.com/domains/algorithms', hrLabel: 'HackerRank Algorithms', docUrl: 'https://react.dev/learn', docLabel: 'react.dev' },
      { subject: 'Backend APIs', topic: 'REST APIs with Node/Express or FastAPI', kind: 'learn', tasks: ['Build CRUD endpoints with proper status codes & validation', 'Structure routes, controllers, services & centralized error handling', 'Document API endpoints cleanly'], ytQuery: 'Node.js Express REST API best practices tutorial', hrUrl: 'https://www.hackerrank.com/domains/sql', hrLabel: 'HackerRank SQL', docUrl: 'https://expressjs.com/', docLabel: 'Express Docs' },
      { subject: 'Revision', topic: 'Checkpoint — Frontend + API Integration', kind: 'revision', tasks: ['Connect React UI end-to-end with your backend API', 'Trace full request lifecycle in DevTools Network tab', 'Clean up error/empty states across every screen'], ytQuery: 'frontend backend integration CORS REST explained', hrUrl: 'https://www.hackerrank.com/domains/tutorials/10-days-of-javascript', hrLabel: 'HackerRank JS', docUrl: 'https://roadmap.sh/full-stack', docLabel: 'Full-Stack Guide' },
      { subject: 'Databases', topic: 'PostgreSQL Schema Design, Joins & Indexing', kind: 'learn', tasks: ['Design normalized tables with foreign keys & indexes', 'Write joins, aggregations, transactions & pagination queries', 'Run migrations safely using Drizzle or Prisma'], ytQuery: 'PostgreSQL database design indexing tutorial', hrUrl: 'https://www.hackerrank.com/domains/sql', hrLabel: 'HackerRank SQL', docUrl: 'https://www.postgresql.org/docs/', docLabel: 'PostgreSQL Docs' },
      { subject: 'Auth & Security', topic: 'Authentication, Sessions, RBAC & OWASP Basics', kind: 'learn', tasks: ['Implement secure login (OAuth/JWT/HTTP-only cookies) & logout', 'Protect routes with authorization checks (never trust client IDs)', 'Prevent SQL injection, XSS, and secret leaks'], ytQuery: 'web authentication cookies JWT OAuth security tutorial', hrUrl: 'https://www.hackerrank.com/domains/sql', hrLabel: 'HackerRank SQL', docUrl: 'https://owasp.org/www-project-top-ten/', docLabel: 'OWASP Top 10' },
      { subject: 'Next.js', topic: 'SSR, App Router, Caching & SEO', kind: 'learn', tasks: ['Understand Server vs Client Components and data fetching', 'Add dynamic metadata, sitemap, and loading skeletons', 'Measure Core Web Vitals with Lighthouse'], ytQuery: 'Next.js app router full course', hrUrl: 'https://www.hackerrank.com/domains/algorithms', hrLabel: 'HackerRank Algorithms', docUrl: 'https://nextjs.org/docs', docLabel: 'Next.js Docs' },
      { subject: 'Testing & CI', topic: 'Vitest, Playwright & GitHub Actions', kind: 'practice', tasks: ['Write unit & API integration tests for core flows', 'Add a GitHub Actions workflow running typecheck, lint & build', 'Fix every failing edge case caught by tests'], ytQuery: 'vitest playwright github actions CI CD tutorial', hrUrl: 'https://www.hackerrank.com/domains/algorithms', hrLabel: 'HackerRank Algorithms', docUrl: 'https://vitest.dev/', docLabel: 'Vitest Docs' },
      { subject: 'Deployment', topic: 'Production Deploy, Env Vars & Monitoring', kind: 'practice', tasks: ['Deploy cleanly to Vercel / Railway / Render with env secrets', 'Configure custom error boundaries & health checks', 'Verify mobile responsiveness on real phone viewport'], ytQuery: 'deploy full stack app vercel postgres production', hrUrl: 'https://www.hackerrank.com/domains/sql', hrLabel: 'HackerRank SQL', docUrl: 'https://vercel.com/docs', docLabel: 'Vercel Docs' },
      { subject: 'Capstone', topic: 'Full-Stack Portfolio Launch & Review', kind: 'mock', tasks: ['Ship a live CRUD + Auth + DB app with clean README & screenshots', 'Run a Lighthouse audit targeting 90+ performance & accessibility', 'Practice explaining architectural tradeoffs in 5 minutes'], ytQuery: 'full stack system design interview prep', hrUrl: 'https://www.hackerrank.com/domains/algorithms', hrLabel: 'HackerRank Algorithms', docUrl: 'https://roadmap.sh/full-stack', docLabel: 'roadmap.sh/full-stack' },
    ],
  },
  {
    id: 'backend-dev',
    title: 'Backend Developer',
    shortDesc: 'APIs, PostgreSQL, Redis caching, queues, auth, Docker, scaling & observability.',
    category: 'careers',
    aliases: ['backend', 'backend developer', 'backend engineer', 'api engineer', 'server side'],
    level: 'intermediate',
    defaultHours: 3.5,
    accent: '#60a5fa',
    badge: 'Career · 10 Days',
    youtubeChannel: { label: 'YouTube: Backend Engineering', url: ytSearch('backend engineering full roadmap course') },
    hackerrankUrl: 'https://www.hackerrank.com/domains/sql',
    hackerrankLabel: 'HackerRank SQL',
    docsUrl: 'https://roadmap.sh/backend',
    docsLabel: 'roadmap.sh/backend',
    modules: [
      { subject: 'Networking', topic: 'HTTP/HTTPS, DNS, TLS & REST Semantics', kind: 'learn', tasks: ['Trace HTTP methods, headers, status codes & idempotency', 'Compare REST, GraphQL & gRPC tradeoffs', 'Build a typed REST API service'], ytQuery: 'HTTP DNS TLS REST API networking backend explained', hrUrl: 'https://www.hackerrank.com/domains/linux-shell', hrLabel: 'HackerRank Shell', docUrl: 'https://roadmap.sh/backend', docLabel: 'Backend Roadmap' },
      { subject: 'Databases', topic: 'PostgreSQL Internals, Indexes & ACID', kind: 'learn', tasks: ['Practice B-tree indexes, EXPLAIN ANALYZE & N+1 fixes', 'Write safe transactions & handle race conditions', 'Solve 5 SQL join/window problems'], ytQuery: 'database indexing ACID transactions postgres explain analyze', hrUrl: 'https://www.hackerrank.com/domains/sql', hrLabel: 'HackerRank SQL', docUrl: 'https://www.postgresql.org/docs/', docLabel: 'PostgreSQL Docs' },
      { subject: 'Caching', topic: 'Redis, Rate Limiting & Session Stores', kind: 'learn', tasks: ['Implement cache-aside pattern with sensible TTLs', 'Add sliding-window or token-bucket rate limiting', 'Understand cache invalidation failure modes'], ytQuery: 'Redis caching rate limiting backend tutorial', hrUrl: 'https://www.hackerrank.com/domains/data-structures', hrLabel: 'HackerRank DS', docUrl: 'https://redis.io/docs/', docLabel: 'Redis Docs' },
      { subject: 'Auth', topic: 'OAuth2, JWT, RBAC & Audit Logs', kind: 'learn', tasks: ['Hash passwords properly with Argon2/bcrypt', 'Implement role-based access control middleware', 'Create immutable audit trails for sensitive actions'], ytQuery: 'backend authentication RBAC argon2 OAuth2 tutorial', hrUrl: 'https://www.hackerrank.com/domains/algorithms', hrLabel: 'HackerRank Algorithms', docUrl: 'https://owasp.org/www-project-api-security/', docLabel: 'OWASP API Security' },
      { subject: 'Async Work', topic: 'Message Queues, Retries & Idempotency', kind: 'learn', tasks: ['Design background job processing with dead-letter queues', 'Use exponential backoff and idempotency keys', 'Decouple slow email/PDF/ML work from request paths'], ytQuery: 'message queues kafka rabbitmq idempotency explained', hrUrl: 'https://www.hackerrank.com/domains/algorithms', hrLabel: 'HackerRank Algorithms', docUrl: 'https://roadmap.sh/backend', docLabel: 'Backend Roadmap' },
      { subject: 'Containers', topic: 'Docker, CI/CD & Cloud Deployment', kind: 'practice', tasks: ['Write multi-stage Dockerfile & docker-compose stack', 'Automate tests and builds in GitHub Actions', 'Deploy with zero-downtime health checks'], ytQuery: 'Docker full course for backend developers', hrUrl: 'https://www.hackerrank.com/domains/linux-shell', hrLabel: 'HackerRank Shell', docUrl: 'https://docs.docker.com/', docLabel: 'Docker Docs' },
      { subject: 'Observability', topic: 'Structured Logs, Metrics & Tracing', kind: 'learn', tasks: ['Add request IDs, p95 latency histograms & error tracking', 'Write clear alerting rules based on user-facing SLOs', 'Debug a simulated bottleneck using logs & traces'], ytQuery: 'observability prometheus grafana opentelemetry tutorial', hrUrl: 'https://www.hackerrank.com/domains/sql', hrLabel: 'HackerRank SQL', docUrl: 'https://opentelemetry.io/docs/', docLabel: 'OpenTelemetry' },
      { subject: 'Revision', topic: 'Revision — Scaling & Failure Scenarios', kind: 'revision', tasks: ['Review replication, sharding, load balancers & CDNs', 'Walk through handling a 10× traffic spike', 'Tighten error handling and input limits'], ytQuery: 'system design backend scaling basics', hrUrl: 'https://www.hackerrank.com/domains/sql', hrLabel: 'HackerRank SQL', docUrl: 'https://roadmap.sh/system-design', docLabel: 'System Design' },
      { subject: 'Testing', topic: 'Integration, Load & Contract Testing', kind: 'practice', tasks: ['Write API integration tests against a real test database', 'Run a basic k6 load test to find breaking throughput', 'Fix slowest endpoint query'], ytQuery: 'backend integration testing k6 load testing tutorial', hrUrl: 'https://www.hackerrank.com/domains/algorithms', hrLabel: 'HackerRank Algorithms', docUrl: 'https://roadmap.sh/backend', docLabel: 'Backend Roadmap' },
      { subject: 'Mock Design', topic: 'Design a URL Shortener or Rate Limiter', kind: 'mock', tasks: ['Estimate traffic, storage & bandwidth on paper', 'Sketch clean schema, API contract & caching tier', 'Ship your final documented backend repo'], ytQuery: 'system design URL shortener rate limiter interview', hrUrl: 'https://www.hackerrank.com/domains/algorithms', hrLabel: 'HackerRank Algorithms', docUrl: 'https://roadmap.sh/backend', docLabel: 'roadmap.sh/backend' },
    ],
  },
  {
    id: 'frontend-dev',
    title: 'Frontend Developer',
    shortDesc: 'HTML/CSS, Accessibility, JS/TS, React, performance, motion & testing.',
    category: 'careers',
    aliases: ['frontend', 'front end', 'frontend developer', 'ui developer', 'react developer'],
    level: 'beginner',
    defaultHours: 3,
    accent: '#a78bfa',
    badge: 'Career · 10 Days',
    youtubeChannel: { label: 'YouTube: Frontend Roadmap', url: ytSearch('frontend developer full roadmap course 2026') },
    hackerrankUrl: 'https://www.hackerrank.com/domains/tutorials/10-days-of-javascript',
    hackerrankLabel: 'HackerRank 10 Days JS',
    docsUrl: 'https://roadmap.sh/frontend',
    docsLabel: 'roadmap.sh/frontend',
    modules: buildLanguageModules(
      'Frontend Web',
      'https://www.hackerrank.com/domains/tutorials/10-days-of-javascript',
      'HackerRank 10 Days JS',
      'https://developer.mozilla.org/en-US/docs/Web',
      'MDN Web Docs',
      {
        setup: 'Set up Vite + React + TypeScript + Tailwind CSS and inspect browser DevTools',
        core: 'Master CSS Flexbox, Grid, container queries, clamp(), and responsive spacing',
        collections: 'Master JS DOM events, delegation, Fetch API, AbortController & localStorage',
        oopOrPatterns: 'Learn React composition, custom hooks, accessible dialogs & keyboard traps',
        advanced: 'Optimize Core Web Vitals (LCP, INP, CLS), code splitting & image loading',
        project: 'Ship a polished responsive web app with dark/light mode, search & smooth transitions',
      }
    ),
  },
  {
    id: 'data-scientist',
    title: 'Data Scientist',
    shortDesc: 'Python, SQL, statistics, EDA, visualization, experimentation & predictive modeling.',
    category: 'careers',
    aliases: ['data scientist', 'data science', 'ds', 'analytics'],
    level: 'intermediate',
    defaultHours: 3,
    accent: '#34d399',
    badge: 'Career · 10 Days',
    youtubeChannel: { label: 'YouTube: Data Science Course', url: ytSearch('data science full course python sql statistics') },
    hackerrankUrl: 'https://www.hackerrank.com/domains/sql',
    hackerrankLabel: 'HackerRank SQL',
    docsUrl: 'https://roadmap.sh/data-scientist',
    docsLabel: 'roadmap.sh/data-scientist',
    modules: buildLanguageModules(
      'Data Science',
      'https://www.hackerrank.com/domains/sql',
      'HackerRank SQL',
      'https://www.kaggle.com/learn',
      'Kaggle Learn',
      {
        setup: 'Configure Jupyter, Python, NumPy, Pandas, Matplotlib & Seaborn',
        core: 'Practice data cleaning, joins, pivots, groupbys & missing-value strategies',
        collections: 'Master descriptive statistics, distributions, correlation & hypothesis testing',
        oopOrPatterns: 'Design clear storytelling charts and A/B test evaluation frameworks',
        advanced: 'Train Scikit-learn & LightGBM baselines with cross-validation & SHAP explanations',
        project: 'Publish a full exploratory + predictive case study notebook with crisp visual insights',
      }
    ),
  },
  {
    id: 'devops-cloud',
    title: 'DevOps & Cloud Engineer',
    shortDesc: 'Linux, Bash, Docker, Kubernetes, CI/CD, Terraform, cloud networking & monitoring.',
    category: 'careers',
    aliases: ['devops', 'cloud', 'cloud engineer', 'sre', 'kubernetes', 'aws', 'azure'],
    level: 'intermediate',
    defaultHours: 3,
    accent: '#fbbf24',
    badge: 'Career · 10 Days',
    youtubeChannel: { label: 'YouTube: DevOps Bootcamp', url: ytSearch('devops cloud engineer full course docker kubernetes') },
    hackerrankUrl: 'https://www.hackerrank.com/domains/linux-shell',
    hackerrankLabel: 'HackerRank Linux Shell',
    docsUrl: 'https://roadmap.sh/devops',
    docsLabel: 'roadmap.sh/devops',
    modules: buildLanguageModules(
      'DevOps & Cloud',
      'https://www.hackerrank.com/domains/linux-shell',
      'HackerRank Linux Shell',
      'https://roadmap.sh/devops',
      'roadmap.sh/devops',
      {
        setup: 'Learn Linux filesystem, permissions, SSH, processes, systemd & Bash scripting',
        core: 'Practice TCP/IP, ports, DNS, firewalls, reverse proxies (Nginx) & TLS certs',
        collections: 'Master Dockerfiles, multi-stage builds, volumes, networks & docker-compose',
        oopOrPatterns: 'Build GitHub Actions CI/CD pipelines with automated tests, scans & deploys',
        advanced: 'Explore Infrastructure as Code (Terraform), Kubernetes pods/services & Prometheus/Grafana',
        project: 'Containerize and deploy a full app with CI/CD, health checks & live monitoring dashboards',
      }
    ),
  },
  {
    id: 'cybersecurity',
    title: 'Cybersecurity Analyst',
    shortDesc: 'Networking, Linux, OWASP Top 10, threat modeling, SIEM, forensics & AppSec.',
    category: 'careers',
    aliases: ['cybersecurity', 'security', 'infosec', 'ethical hacking', 'pentest', 'appsec'],
    level: 'beginner',
    defaultHours: 3,
    accent: '#fb7185',
    badge: 'Career · 10 Days',
    youtubeChannel: { label: 'YouTube: Cybersecurity Course', url: ytSearch('cybersecurity full roadmap course beginners') },
    hackerrankUrl: 'https://www.hackerrank.com/domains/linux-shell',
    hackerrankLabel: 'HackerRank Linux Shell',
    docsUrl: 'https://roadmap.sh/cyber-security',
    docsLabel: 'roadmap.sh/cyber-security',
    modules: buildLanguageModules(
      'Cybersecurity',
      'https://www.hackerrank.com/domains/linux-shell',
      'HackerRank Linux Shell',
      'https://owasp.org/www-project-top-ten/',
      'OWASP Top 10',
      {
        setup: 'Master Linux fundamentals, permissions, log files & network inspection commands',
        core: 'Study OSI model, HTTP, TLS, DNS, ARP & Wireshark packet analysis',
        collections: 'Explore OWASP Top 10 web risks: Injection, Broken Auth, XSS, SSRF, Misconfig',
        oopOrPatterns: 'Learn threat modeling (STRIDE), secure secret handling & least privilege',
        advanced: 'Practice defensive log analysis, SIEM alerting & incident response playbooks',
        project: 'Audit one of your own web repos and write a clean security hardening report',
      }
    ),
  },
  {
    id: 'dsa-system-design',
    title: 'DSA & Coding Interviews',
    shortDesc: 'Arrays, trees, graphs, DP, greedy, bit manipulation & timed interview mastery.',
    category: 'careers',
    aliases: ['dsa', 'algorithms', 'data structures', 'leetcode', 'interview prep', 'coding interview', 'cp'],
    level: 'intermediate',
    defaultHours: 3,
    accent: '#f472b6',
    badge: 'Career · 10 Days',
    youtubeChannel: { label: 'YouTube: DSA Full Course', url: ytSearch('data structures and algorithms full course interview patterns') },
    hackerrankUrl: 'https://www.hackerrank.com/domains/algorithms',
    hackerrankLabel: 'HackerRank Algorithms',
    docsUrl: 'https://www.hackerrank.com/interview/interview-preparation-kit',
    docsLabel: 'HackerRank Interview Kit',
    modules: [
      { subject: 'Arrays & Strings', topic: 'Two Pointers, Sliding Window & Prefix Sums', kind: 'practice', tasks: ['Implement fixed & variable sliding windows', 'Solve 5 array/string problems on HackerRank/LeetCode', 'Record patterns and invariants'], ytQuery: 'sliding window two pointers prefix sum tutorial', hrUrl: 'https://www.hackerrank.com/domains/algorithms', hrLabel: 'HackerRank Algorithms', docUrl: 'https://www.hackerrank.com/interview/interview-preparation-kit', docLabel: 'Interview Prep Kit' },
      { subject: 'Hashing & Sorting', topic: 'Hash Maps, Frequency Tables & Custom Sort', kind: 'learn', tasks: ['Master O(1) lookup tradeoffs & collision basics', 'Code Merge Sort & Quick Sort cleanly', 'Solve 4 grouping/anagram problems'], ytQuery: 'hash maps merge sort quick sort explained', hrUrl: 'https://www.hackerrank.com/domains/data-structures', hrLabel: 'HackerRank DS', docUrl: 'https://roadmap.sh/datastructures-and-algorithms', docLabel: 'DSA Roadmap' },
      { subject: 'Stacks & Queues', topic: 'Monotonic Stack, Deque & Linked Lists', kind: 'practice', tasks: ['Reverse a linked list & detect cycles (Floyd)', 'Solve Next Greater Element with monotonic stack', 'Implement LRU Cache design sketch'], ytQuery: 'monotonic stack linked list cycle detection tutorial', hrUrl: 'https://www.hackerrank.com/domains/data-structures', hrLabel: 'HackerRank DS', docUrl: 'https://roadmap.sh/datastructures-and-algorithms', docLabel: 'DSA Roadmap' },
      { subject: 'Trees & BST', topic: 'DFS, BFS, Traversals & Recursion', kind: 'learn', tasks: ['Write Preorder/Inorder/Postorder & Level-Order', 'Solve Lowest Common Ancestor & Height/Diameter', 'Trace recursion stack depth cleanly'], ytQuery: 'binary tree BFS DFS recursion interview problems', hrUrl: 'https://www.hackerrank.com/domains/data-structures', hrLabel: 'HackerRank DS', docUrl: 'https://roadmap.sh/datastructures-and-algorithms', docLabel: 'DSA Roadmap' },
      { subject: 'Heaps & Greedy', topic: 'Priority Queues, Top-K & Interval Scheduling', kind: 'practice', tasks: ['Solve Merge K Lists / Top-K Frequent using heap', 'Practice merge intervals & activity selection', 'Prove greedy choice intuition'], ytQuery: 'heap priority queue greedy algorithms intervals', hrUrl: 'https://www.hackerrank.com/domains/algorithms', hrLabel: 'HackerRank Algorithms', docUrl: 'https://www.hackerrank.com/interview/interview-preparation-kit', docLabel: 'Interview Prep Kit' },
      { subject: 'Revision', topic: 'Spaced Review — Linear & Tree Patterns', kind: 'revision', tasks: ['Re-solve 4 previously failed problems timed', 'Summarize trigger clues for each pattern', 'Check boundary conditions checklist'], ytQuery: 'coding interview patterns cheat sheet review', hrUrl: 'https://www.hackerrank.com/domains/algorithms', hrLabel: 'HackerRank Algorithms', docUrl: 'https://roadmap.sh/datastructures-and-algorithms', docLabel: 'DSA Roadmap' },
      { subject: 'Graphs', topic: 'BFS/DFS, Topological Sort & Shortest Path', kind: 'learn', tasks: ['Code Dijkstra & Kahn’s Topological Sort', 'Master Union-Find (DSU) with path compression', 'Solve Number of Islands & Course Schedule'], ytQuery: 'graph algorithms BFS DFS Dijkstra union find tutorial', hrUrl: 'https://www.hackerrank.com/domains/algorithms', hrLabel: 'HackerRank Algorithms', docUrl: 'https://roadmap.sh/datastructures-and-algorithms', docLabel: 'DSA Roadmap' },
      { subject: 'Dynamic Programming', topic: 'Memoization, Tabulation & 1D/2D DP', kind: 'learn', tasks: ['Convert recursion → memoization → bottom-up table', 'Solve Climbing Stairs, Coin Change, LCS & Knapsack', 'Practice identifying state transitions clearly'], ytQuery: 'dynamic programming patterns Striver NeetCode tutorial', hrUrl: 'https://www.hackerrank.com/domains/algorithms', hrLabel: 'HackerRank Algorithms', docUrl: 'https://roadmap.sh/datastructures-and-algorithms', docLabel: 'DSA Roadmap' },
      { subject: 'Binary Search', topic: 'Search on Answer & Edge Cases', kind: 'practice', tasks: ['Master exact boundary binary search without infinite loops', 'Solve Koko Eating Bananas / Allocate Books pattern', 'Practice explaining invariants verbally'], ytQuery: 'binary search on answer interview pattern', hrUrl: 'https://www.hackerrank.com/domains/algorithms', hrLabel: 'HackerRank Algorithms', docUrl: 'https://www.hackerrank.com/interview/interview-preparation-kit', docLabel: 'Interview Prep Kit' },
      { subject: 'Mock Interview', topic: 'Timed 2-Problem Interview Simulation', kind: 'mock', tasks: ['Solve 2 unseen medium problems in 45 minutes', 'Narrate brute force → optimal → complexity aloud', 'Review bugs and polish weak topic list'], ytQuery: 'coding mock interview software engineer walkthrough', hrUrl: 'https://www.hackerrank.com/interview/interview-preparation-kit', hrLabel: 'HackerRank Mock Kit', docUrl: 'https://roadmap.sh/datastructures-and-algorithms', docLabel: 'DSA Roadmap' },
    ],
  },
  {
    id: 'mobile-dev',
    title: 'Mobile App Developer',
    shortDesc: 'React Native / Flutter, navigation, offline storage, APIs, permissions & store release.',
    category: 'careers',
    aliases: ['mobile', 'mobile developer', 'android', 'ios', 'app developer', 'react native', 'flutter'],
    level: 'beginner',
    defaultHours: 3,
    accent: '#38bdf8',
    badge: 'Career · 10 Days',
    youtubeChannel: { label: 'YouTube: Mobile Dev Course', url: ytSearch('react native expo flutter mobile app roadmap course') },
    hackerrankUrl: 'https://www.hackerrank.com/domains/algorithms',
    hackerrankLabel: 'HackerRank Practice',
    docsUrl: 'https://roadmap.sh/react-native',
    docsLabel: 'roadmap.sh/react-native',
    modules: buildLanguageModules(
      'Mobile Dev',
      'https://www.hackerrank.com/domains/algorithms',
      'HackerRank Algorithms',
      'https://docs.expo.dev/',
      'Expo Docs',
      {
        setup: 'Initialize an Expo (React Native) or Flutter workspace and run on emulator/device',
        core: 'Build responsive mobile layouts, safe areas, scrollable lists & touch feedback',
        collections: 'Implement stack/tab navigation, deep links & clean state management',
        oopOrPatterns: 'Persist local state offline, handle auth tokens securely & request permissions gracefully',
        advanced: 'Integrate GPS/camera APIs, push notifications & smooth 60fps gestures',
        project: 'Package a beta Android build (APK/AAB) with clear onboarding & error handling',
      }
    ),
  },
  {
    id: 'data-analyst',
    title: 'Data Analyst',
    shortDesc: 'SQL, Excel, Power BI / Tableau, Python analytics & executive dashboards.',
    category: 'careers',
    aliases: ['data analyst', 'bi analyst', 'power bi', 'tableau', 'excel'],
    level: 'beginner',
    defaultHours: 2.5,
    accent: '#2dd4bf',
    badge: 'Career · 10 Days',
    youtubeChannel: { label: 'YouTube: Data Analyst Course', url: ytSearch('data analyst full roadmap SQL Excel Power BI python') },
    hackerrankUrl: 'https://www.hackerrank.com/domains/sql',
    hackerrankLabel: 'HackerRank SQL',
    docsUrl: 'https://roadmap.sh/data-analyst',
    docsLabel: 'roadmap.sh/data-analyst',
    modules: buildLanguageModules(
      'Data Analytics',
      'https://www.hackerrank.com/domains/sql',
      'HackerRank SQL',
      'https://roadmap.sh/data-analyst',
      'roadmap.sh/data-analyst',
      {
        setup: 'Master Excel formulas, XLOOKUP, Pivot Tables & basic data hygiene',
        core: 'Write SQL SELECT, GROUP BY, JOINs, CTEs & window functions',
        collections: 'Analyze datasets cleanly using Pandas filtering, merges & summaries',
        oopOrPatterns: 'Design crisp KPI dashboards in Power BI or Tableau (no chart clutter)',
        advanced: 'Translate business metrics (retention, churn, funnel) into concise recommendations',
        project: 'Publish a 1-page interactive portfolio dashboard with written insights',
      }
    ),
  },

  // ============== 17 CODING LANGUAGE ROADMAPS ==============
  {
    id: 'lang-python',
    title: 'Python',
    shortDesc: 'Complete Python track from fundamentals to OOP, async APIs, testing & automation.',
    category: 'languages',
    aliases: ['python', 'py', 'python3'],
    level: 'beginner',
    defaultHours: 2.5,
    accent: '#38bdf8',
    badge: 'Language · 10 Days',
    youtubeChannel: { label: 'YouTube: Python Course', url: ytSearch('Python full course beginners freeCodeCamp') },
    hackerrankUrl: 'https://www.hackerrank.com/domains/python',
    hackerrankLabel: 'HackerRank Python',
    docsUrl: 'https://docs.python.org/3/tutorial/',
    docsLabel: 'Python Official Docs',
    modules: buildLanguageModules(
      'Python',
      'https://www.hackerrank.com/domains/python',
      'HackerRank Python',
      'https://docs.python.org/3/tutorial/',
      'Python Docs',
      {
        setup: 'Install Python 3.12+, VS Code & venv; master strings, ints, floats & f-strings',
        core: 'Practice if/elif/else, for/while loops, enumerate(), zip() & range()',
        collections: 'Master lists, tuples, dicts, sets & list/dict comprehensions',
        oopOrPatterns: 'Learn classes, dataclasses, dunder methods, exceptions & decorators',
        advanced: 'Work with pathlib, JSON, requests/httpx, async/await & pytest',
        project: 'Build a CLI expense tracker or REST API client with pytest coverage',
      }
    ),
  },
  {
    id: 'lang-javascript',
    title: 'JavaScript',
    shortDesc: 'Modern ES2022+ JavaScript, DOM, closures, async/await, Fetch & browser APIs.',
    category: 'languages',
    aliases: ['javascript', 'js', 'ecmascript', 'vanilla js'],
    level: 'beginner',
    defaultHours: 2.5,
    accent: '#fbbf24',
    badge: 'Language · 10 Days',
    youtubeChannel: { label: 'YouTube: JavaScript Course', url: ytSearch('JavaScript full course modern ES6') },
    hackerrankUrl: 'https://www.hackerrank.com/domains/tutorials/10-days-of-javascript',
    hackerrankLabel: 'HackerRank 10 Days JS',
    docsUrl: 'https://javascript.info/',
    docsLabel: 'JavaScript.info',
    modules: buildLanguageModules(
      'JavaScript',
      'https://www.hackerrank.com/domains/tutorials/10-days-of-javascript',
      'HackerRank 10 Days JS',
      'https://javascript.info/',
      'JavaScript.info',
      {
        setup: 'Run JS in browser DevTools & Node.js; learn let/const, types & coercion quirks',
        core: 'Practice switch, loops, ternary expressions, truthy/falsy & strict equality (===)',
        collections: 'Master Arrays (map/filter/reduce), Objects, destructuring, spread & Map/Set',
        oopOrPatterns: 'Deep-dive scope, closures, hoisting, `this`, prototypes & ES classes',
        advanced: 'Master the event loop, Promises, async/await, Fetch API & DOM delegation',
        project: 'Build an interactive browser app using Fetch + localStorage + clean modular JS',
      }
    ),
  },
  {
    id: 'lang-typescript',
    title: 'TypeScript',
    shortDesc: 'Static types, narrowing, generics, utility types & strict full-stack TypeScript.',
    category: 'languages',
    aliases: ['typescript', 'ts'],
    level: 'intermediate',
    defaultHours: 2,
    accent: '#60a5fa',
    badge: 'Language · 10 Days',
    youtubeChannel: { label: 'YouTube: TypeScript Course', url: ytSearch('TypeScript full course beginners Matt Pocock') },
    hackerrankUrl: 'https://www.hackerrank.com/domains/tutorials/10-days-of-javascript',
    hackerrankLabel: 'HackerRank JS/TS Prep',
    docsUrl: 'https://www.typescriptlang.org/docs/handbook/',
    docsLabel: 'TS Handbook',
    modules: buildLanguageModules(
      'TypeScript',
      'https://www.hackerrank.com/domains/tutorials/10-days-of-javascript',
      'HackerRank JS',
      'https://www.typescriptlang.org/docs/handbook/',
      'TS Handbook',
      {
        setup: 'Enable `strict: true` in tsconfig.json; learn primitives, inference & literal types',
        core: 'Master union/intersection types, discriminated unions & type narrowing',
        collections: 'Type arrays, tuples, Records, enums & Readonly objects cleanly',
        oopOrPatterns: 'Master interfaces vs types, generics, constraints & utility types (Pick/Omit/Partial)',
        advanced: 'Add runtime validation with Zod, typed fetch wrappers & React prop types',
        project: 'Migrate a JS project cleanly to strict TypeScript with zero `any` types',
      }
    ),
  },
  {
    id: 'lang-java',
    title: 'Java',
    shortDesc: 'Core Java, OOP, Collections Framework, Streams, concurrency & backend fundamentals.',
    category: 'languages',
    aliases: ['java', 'jvm', 'spring boot'],
    level: 'beginner',
    defaultHours: 3,
    accent: '#fb923c',
    badge: 'Language · 10 Days',
    youtubeChannel: { label: 'YouTube: Java Course', url: ytSearch('Java full course beginners OOP collections') },
    hackerrankUrl: 'https://www.hackerrank.com/domains/java',
    hackerrankLabel: 'HackerRank Java',
    docsUrl: 'https://dev.java/learn/',
    docsLabel: 'dev.java',
    modules: buildLanguageModules(
      'Java',
      'https://www.hackerrank.com/domains/java',
      'HackerRank Java',
      'https://dev.java/learn/',
      'dev.java',
      {
        setup: 'Install JDK 21+, IntelliJ/VS Code; master JVM basics, primitives & Scanner I/O',
        core: 'Practice conditionals, switch expressions, loops & StringBuilder',
        collections: 'Master ArrayList, HashMap, HashSet, PriorityQueue & Comparable/Comparator',
        oopOrPatterns: 'Deep-dive Encapsulation, Inheritance, Polymorphism, Interfaces, Records & Exceptions',
        advanced: 'Explore Generics, Lambdas, Streams API, File I/O, Multithreading & JUnit',
        project: 'Build a clean Java CLI banking/library manager or intro Spring Boot REST API',
      }
    ),
  },
  {
    id: 'lang-c',
    title: 'C',
    shortDesc: 'Pointers, manual memory management, structs, file I/O & systems foundations.',
    category: 'languages',
    aliases: ['c', 'c language', 'clang', 'gcc'],
    level: 'beginner',
    defaultHours: 2.5,
    accent: '#94a3b8',
    badge: 'Language · 10 Days',
    youtubeChannel: { label: 'YouTube: C Programming', url: ytSearch('C programming full course pointers memory') },
    hackerrankUrl: 'https://www.hackerrank.com/domains/c',
    hackerrankLabel: 'HackerRank C',
    docsUrl: 'https://en.cppreference.com/w/c',
    docsLabel: 'C Reference',
    modules: buildLanguageModules(
      'C',
      'https://www.hackerrank.com/domains/c',
      'HackerRank C',
      'https://en.cppreference.com/w/c',
      'C Reference',
      {
        setup: 'Install GCC/Clang; understand compiling, linking, printf/scanf & primitive types',
        core: 'Practice control flow, bitwise operators, functions & header files (.h/.c)',
        collections: 'Master arrays, C-strings (null terminator!), pointers & pointer arithmetic',
        oopOrPatterns: 'Learn structs, unions, enums, dynamic memory (malloc/calloc/free) & leaks',
        advanced: 'Work with FILE* I/O, function pointers, Makefiles & Valgrind/ASan debugging',
        project: 'Build a dynamic linked-list contact manager or mini shell parser in C',
      }
    ),
  },
  {
    id: 'lang-cpp',
    title: 'C++',
    shortDesc: 'Modern C++20, STL containers, OOP, pointers/references, smart pointers & CP mastery.',
    category: 'languages',
    aliases: ['c++', 'cpp', 'cplusplus', 'stl'],
    level: 'intermediate',
    defaultHours: 3,
    accent: '#60a5fa',
    badge: 'Language · 10 Days',
    youtubeChannel: { label: 'YouTube: C++ & STL Course', url: ytSearch('C++ full course modern STL The Cherno') },
    hackerrankUrl: 'https://www.hackerrank.com/domains/cpp',
    hackerrankLabel: 'HackerRank C++',
    docsUrl: 'https://en.cppreference.com/w/',
    docsLabel: 'cppreference',
    modules: buildLanguageModules(
      'C++',
      'https://www.hackerrank.com/domains/cpp',
      'HackerRank C++',
      'https://en.cppreference.com/w/',
      'cppreference',
      {
        setup: 'Set up g++/clang++ with C++20 flags; learn fast I/O, types & references',
        core: 'Master loops, functions, overloading, const correctness & namespaces',
        collections: 'Master STL: vector, string, unordered_map, set, stack, priority_queue & <algorithm>',
        oopOrPatterns: 'Learn classes, RAII, constructors/destructors, templates & polymorphism',
        advanced: 'Explore smart pointers (unique_ptr/shared_ptr), move semantics & lambdas',
        project: 'Implement a mini key-value store or fast DSA benchmark suite in C++20',
      }
    ),
  },
  {
    id: 'lang-go',
    title: 'Go (Golang)',
    shortDesc: 'Simple, fast compiled backend language: structs, interfaces, goroutines & APIs.',
    category: 'languages',
    aliases: ['go', 'golang'],
    level: 'intermediate',
    defaultHours: 2.5,
    accent: '#2dd4bf',
    badge: 'Language · 10 Days',
    youtubeChannel: { label: 'YouTube: Go Full Course', url: ytSearch('Golang full course backend goroutines') },
    hackerrankUrl: 'https://www.hackerrank.com/domains/algorithms',
    hackerrankLabel: 'HackerRank Algorithms',
    docsUrl: 'https://go.dev/doc/',
    docsLabel: 'go.dev Docs',
    modules: buildLanguageModules(
      'Go',
      'https://www.hackerrank.com/domains/algorithms',
      'HackerRank Algorithms',
      'https://go.dev/doc/',
      'go.dev Docs',
      {
        setup: 'Install Go, initialize go.mod, run gofmt & learn short declarations and types',
        core: 'Practice if/for/switch, multiple returns & explicit idiomatic error handling',
        collections: 'Master slices, arrays, maps, structs & pointer vs value receivers',
        oopOrPatterns: 'Learn implicit interfaces, composition, embedding & package layout',
        advanced: 'Master goroutines, channels, select, context cancellation & net/http servers',
        project: 'Ship a concurrent URL health checker or JSON REST API with Go tests',
      }
    ),
  },
  {
    id: 'lang-rust',
    title: 'Rust',
    shortDesc: 'Ownership, borrowing, lifetimes, enums/Option/Result, traits, Cargo & safe systems.',
    category: 'languages',
    aliases: ['rust', 'rustlang', 'cargo'],
    level: 'advanced',
    defaultHours: 3,
    accent: '#fb923c',
    badge: 'Language · 10 Days',
    youtubeChannel: { label: 'YouTube: Rust Book Course', url: ytSearch('Rust programming full course ownership borrowing') },
    hackerrankUrl: 'https://www.hackerrank.com/domains/algorithms',
    hackerrankLabel: 'HackerRank Algorithms',
    docsUrl: 'https://doc.rust-lang.org/book/',
    docsLabel: 'The Rust Book',
    modules: buildLanguageModules(
      'Rust',
      'https://www.hackerrank.com/domains/algorithms',
      'HackerRank Algorithms',
      'https://doc.rust-lang.org/book/',
      'The Rust Book',
      {
        setup: 'Install rustup/Cargo; learn immutability by default, shadowing & expressions',
        core: 'Deep-dive Ownership, Move semantics, Borrowing & slices until the borrow checker clicks',
        collections: 'Master Vec, String/&str, HashMap, structs, enums & exhaustive `match`',
        oopOrPatterns: 'Learn Option<T>, Result<T, E>, `?` operator, traits & generics',
        advanced: 'Explore lifetimes, iterators, closures, serde JSON & tokio async basics',
        project: 'Build a blazing-fast CLI grep/todo tool or Axum REST API in Rust',
      }
    ),
  },
  {
    id: 'lang-sql',
    title: 'SQL',
    shortDesc: 'SELECT, JOINs, CTEs, window functions, indexing, transactions & query tuning.',
    category: 'languages',
    aliases: ['sql', 'postgres', 'postgresql', 'mysql', 'sqlite', 'database'],
    level: 'beginner',
    defaultHours: 2,
    accent: '#38bdf8',
    badge: 'Language · 10 Days',
    youtubeChannel: { label: 'YouTube: SQL Full Course', url: ytSearch('SQL PostgreSQL full course joins window functions') },
    hackerrankUrl: 'https://www.hackerrank.com/domains/sql',
    hackerrankLabel: 'HackerRank SQL',
    docsUrl: 'https://www.postgresql.org/docs/current/tutorial.html',
    docsLabel: 'PostgreSQL Tutorial',
    modules: buildLanguageModules(
      'SQL',
      'https://www.hackerrank.com/domains/sql',
      'HackerRank SQL',
      'https://www.postgresql.org/docs/current/tutorial.html',
      'PostgreSQL Tutorial',
      {
        setup: 'Set up SQLite or PostgreSQL; load a sample e-commerce dataset & run SELECT/WHERE',
        core: 'Practice ORDER BY, LIMIT, DISTINCT, GROUP BY, HAVING & aggregates',
        collections: 'Master INNER, LEFT, RIGHT, FULL & SELF JOINs plus NULL handling',
        oopOrPatterns: 'Learn subqueries, CTEs (WITH), UNION, CASE WHEN & normalization (1NF–3NF)',
        advanced: 'Master Window Functions (ROW_NUMBER, RANK, LAG/LEAD), B-tree indexes & EXPLAIN',
        project: 'Answer 15 real analytics questions on a multi-table schema with optimized indexes',
      }
    ),
  },
  {
    id: 'lang-html-css',
    title: 'HTML & CSS',
    shortDesc: 'Semantic HTML5, accessibility, Flexbox, CSS Grid, responsive UI & animations.',
    category: 'languages',
    aliases: ['html', 'css', 'html css', 'html5', 'css3', 'tailwind'],
    level: 'beginner',
    defaultHours: 2,
    accent: '#a78bfa',
    badge: 'Language · 10 Days',
    youtubeChannel: { label: 'YouTube: HTML & CSS Course', url: ytSearch('HTML CSS full course flexbox grid Kevin Powell') },
    hackerrankUrl: 'https://www.hackerrank.com/domains/tutorials/10-days-of-javascript',
    hackerrankLabel: 'HackerRank Web Prep',
    docsUrl: 'https://developer.mozilla.org/en-US/docs/Learn/HTML',
    docsLabel: 'MDN HTML/CSS',
    modules: buildLanguageModules(
      'HTML & CSS',
      'https://www.hackerrank.com/domains/tutorials/10-days-of-javascript',
      'HackerRank Web Prep',
      'https://developer.mozilla.org/en-US/docs/Learn/HTML',
      'MDN Docs',
      {
        setup: 'Learn semantic HTML5 tags, forms, labels, alt text & accessible landmarks',
        core: 'Master the Box Model, specificity, cascade, custom properties & typography',
        collections: 'Master Flexbox (1D layouts) & CSS Grid (2D layouts) with gap & auto-fit',
        oopOrPatterns: 'Build fluid responsive UIs with media/container queries & clamp()',
        advanced: 'Polish transitions, keyframe animations, focus rings & Tailwind CSS utility flow',
        project: 'Recreate a crisp responsive landing page & pricing matrix cleanly on mobile/desktop',
      }
    ),
  },
  {
    id: 'lang-kotlin',
    title: 'Kotlin',
    shortDesc: 'Null safety, data classes, coroutines, Android/Jetpack Compose & Ktor APIs.',
    category: 'languages',
    aliases: ['kotlin', 'android kotlin', 'compose'],
    level: 'beginner',
    defaultHours: 2.5,
    accent: '#818cf8',
    badge: 'Language · 10 Days',
    youtubeChannel: { label: 'YouTube: Kotlin Course', url: ytSearch('Kotlin full course Jetpack Compose beginners') },
    hackerrankUrl: 'https://www.hackerrank.com/domains/algorithms',
    hackerrankLabel: 'HackerRank Algorithms',
    docsUrl: 'https://kotlinlang.org/docs/home.html',
    docsLabel: 'Kotlin Docs',
    modules: buildLanguageModules(
      'Kotlin',
      'https://www.hackerrank.com/domains/algorithms',
      'HackerRank Algorithms',
      'https://kotlinlang.org/docs/home.html',
      'Kotlin Docs',
      {
        setup: 'Install JDK + IntelliJ/Android Studio; learn val/var, inference & null safety (`?`, `?:`)',
        core: 'Practice `when`, ranges, loops & expression-bodied functions',
        collections: 'Master List/MutableList, Map, filter/map/groupBy & extension functions',
        oopOrPatterns: 'Learn data classes, sealed classes, objects & companion objects',
        advanced: 'Explore coroutines, Flow, structured concurrency & Compose UI basics',
        project: 'Build a clean Kotlin CLI or single-screen Jetpack Compose tracker app',
      }
    ),
  },
  {
    id: 'lang-swift',
    title: 'Swift',
    shortDesc: 'Optionals, structs/enums, protocols, async/await & SwiftUI app development.',
    category: 'languages',
    aliases: ['swift', 'ios', 'swiftui', 'apple'],
    level: 'beginner',
    defaultHours: 2.5,
    accent: '#fb923c',
    badge: 'Language · 10 Days',
    youtubeChannel: { label: 'YouTube: Swift & SwiftUI', url: ytSearch('Swift SwiftUI full course beginners Hacking with Swift') },
    hackerrankUrl: 'https://www.hackerrank.com/domains/algorithms',
    hackerrankLabel: 'HackerRank Algorithms',
    docsUrl: 'https://docs.swift.org/swift-book/',
    docsLabel: 'The Swift Book',
    modules: buildLanguageModules(
      'Swift',
      'https://www.hackerrank.com/domains/algorithms',
      'HackerRank Algorithms',
      'https://docs.swift.org/swift-book/',
      'Swift Docs',
      {
        setup: 'Learn let/var, type safety, optionals (`if let`, `guard let`) & string interpolation',
        core: 'Practice switch pattern matching, loops, closures & argument labels',
        collections: 'Master Arrays, Dictionaries, Sets & higher-order functional methods',
        oopOrPatterns: 'Understand value vs reference types (struct vs class), enums & protocols',
        advanced: 'Explore Codable JSON, Swift Concurrency (async/await) & SwiftUI state',
        project: 'Build a minimalist notes or habit tracker screen in Swift / SwiftUI',
      }
    ),
  },
  {
    id: 'lang-csharp',
    title: 'C#',
    shortDesc: 'Modern .NET, OOP, LINQ, async/await, ASP.NET Core Web APIs & Entity Framework.',
    category: 'languages',
    aliases: ['c#', 'csharp', 'dotnet', '.net', 'unity'],
    level: 'beginner',
    defaultHours: 2.5,
    accent: '#a78bfa',
    badge: 'Language · 10 Days',
    youtubeChannel: { label: 'YouTube: C# .NET Course', url: ytSearch('C# .NET full course LINQ ASP.NET Core') },
    hackerrankUrl: 'https://www.hackerrank.com/domains/algorithms',
    hackerrankLabel: 'HackerRank Algorithms',
    docsUrl: 'https://learn.microsoft.com/en-us/dotnet/csharp/',
    docsLabel: 'Microsoft C# Docs',
    modules: buildLanguageModules(
      'C#',
      'https://www.hackerrank.com/domains/algorithms',
      'HackerRank Algorithms',
      'https://learn.microsoft.com/en-us/dotnet/csharp/',
      'Microsoft C# Docs',
      {
        setup: 'Install .NET 8+ SDK; learn types, var, nullable references & top-level statements',
        core: 'Practice switch expressions, loops, methods & string interpolation',
        collections: 'Master List<T>, Dictionary<K,V>, HashSet<T> & LINQ queries',
        oopOrPatterns: 'Learn classes, records, interfaces, generics & dependency injection',
        advanced: 'Explore async/await Tasks, Minimal APIs, EF Core & xUnit testing',
        project: 'Build a clean ASP.NET Core Minimal API with CRUD + validation',
      }
    ),
  },
  {
    id: 'lang-php',
    title: 'PHP',
    shortDesc: 'Modern PHP 8+, Composer, OOP, PDO/SQL, REST APIs & Laravel fundamentals.',
    category: 'languages',
    aliases: ['php', 'laravel'],
    level: 'beginner',
    defaultHours: 2,
    accent: '#818cf8',
    badge: 'Language · 10 Days',
    youtubeChannel: { label: 'YouTube: PHP 8 Course', url: ytSearch('PHP 8 full course modern Laravel beginners') },
    hackerrankUrl: 'https://www.hackerrank.com/domains/algorithms',
    hackerrankLabel: 'HackerRank Practice',
    docsUrl: 'https://www.php.net/docs.php',
    docsLabel: 'PHP Manual',
    modules: buildLanguageModules(
      'PHP',
      'https://www.hackerrank.com/domains/algorithms',
      'HackerRank Practice',
      'https://www.php.net/docs.php',
      'PHP Docs',
      {
        setup: 'Install PHP 8.3+ & Composer; learn strict types, variables & echo/CLI scripts',
        core: 'Practice match expressions, loops, named arguments & array helpers',
        collections: 'Master indexed/associative arrays, array_map/filter & JSON encoding',
        oopOrPatterns: 'Learn classes, typed properties, namespaces, PSR-4 autoloading & exceptions',
        advanced: 'Use PDO prepared statements safely (zero SQL injection!) & explore Laravel routing',
        project: 'Build a clean JSON CRUD backend in modern PHP 8 with PDO & SQLite',
      }
    ),
  },
  {
    id: 'lang-ruby',
    title: 'Ruby',
    shortDesc: 'Expressive Ruby syntax, blocks/enumerables, OOP, RSpec & Rails web basics.',
    category: 'languages',
    aliases: ['ruby', 'rails', 'ruby on rails'],
    level: 'beginner',
    defaultHours: 2,
    accent: '#fb7185',
    badge: 'Language · 10 Days',
    youtubeChannel: { label: 'YouTube: Ruby & Rails', url: ytSearch('Ruby on Rails full course beginners') },
    hackerrankUrl: 'https://www.hackerrank.com/domains/ruby',
    hackerrankLabel: 'HackerRank Ruby',
    docsUrl: 'https://www.ruby-lang.org/en/documentation/',
    docsLabel: 'Ruby Docs',
    modules: buildLanguageModules(
      'Ruby',
      'https://www.hackerrank.com/domains/ruby',
      'HackerRank Ruby',
      'https://www.ruby-lang.org/en/documentation/',
      'Ruby Docs',
      {
        setup: 'Install Ruby & irb; learn symbols, strings, numbers & Ruby conventions',
        core: 'Practice unless/case, iterators (each, times, upto) & blocks',
        collections: 'Master Arrays, Hashes & Enumerable (map, select, reject, reduce)',
        oopOrPatterns: 'Learn classes, attr_accessor, modules/mixins & exception handling',
        advanced: 'Explore Bundler, file I/O, RSpec testing & intro Ruby on Rails MVC',
        project: 'Build a concise CLI task tracker or Rails resource app with tests',
      }
    ),
  },
  {
    id: 'lang-dart',
    title: 'Dart & Flutter',
    shortDesc: 'Null-safe Dart, async Futures/Streams & cross-platform Flutter UIs.',
    category: 'languages',
    aliases: ['dart', 'flutter'],
    level: 'beginner',
    defaultHours: 2.5,
    accent: '#38bdf8',
    badge: 'Language · 10 Days',
    youtubeChannel: { label: 'YouTube: Dart & Flutter', url: ytSearch('Dart Flutter full course beginners 2025 2026') },
    hackerrankUrl: 'https://www.hackerrank.com/domains/algorithms',
    hackerrankLabel: 'HackerRank Algorithms',
    docsUrl: 'https://dart.dev/docs',
    docsLabel: 'Dart Docs',
    modules: buildLanguageModules(
      'Dart & Flutter',
      'https://www.hackerrank.com/domains/algorithms',
      'HackerRank Algorithms',
      'https://dart.dev/docs',
      'Dart Docs',
      {
        setup: 'Install Flutter/Dart SDK; learn final/const, sound null safety & string interpolation',
        core: 'Practice pattern matching, loops, arrow functions & named parameters',
        collections: 'Master Lists, Sets, Maps, spread operators & collection-if/for',
        oopOrPatterns: 'Learn classes, mixins, abstract classes & Flutter Widget trees',
        advanced: 'Master Futures, async/await, Streams, HTTP JSON & state management',
        project: 'Build a crisp cross-platform Flutter study/habit app with local persistence',
      }
    ),
  },
  {
    id: 'lang-r',
    title: 'R',
    shortDesc: 'Tidyverse, dplyr, ggplot2 visualizations, statistical modeling & R Markdown.',
    category: 'languages',
    aliases: ['r', 'r language', 'rstudio', 'tidyverse'],
    level: 'beginner',
    defaultHours: 2,
    accent: '#2dd4bf',
    badge: 'Language · 10 Days',
    youtubeChannel: { label: 'YouTube: R & Tidyverse', url: ytSearch('R programming tidyverse ggplot2 full course') },
    hackerrankUrl: 'https://www.hackerrank.com/domains/ai',
    hackerrankLabel: 'HackerRank Stats/AI',
    docsUrl: 'https://r4ds.hadley.nz/',
    docsLabel: 'R for Data Science',
    modules: buildLanguageModules(
      'R',
      'https://www.hackerrank.com/domains/ai',
      'HackerRank Stats/AI',
      'https://r4ds.hadley.nz/',
      'R for Data Science',
      {
        setup: 'Install R + RStudio/Positron; learn vectors, types, NA handling & piping (`|>`)',
        core: 'Practice functions, vectorized ops & importing CSVs with readr',
        collections: 'Master data frames/tibbles, lists & dplyr (filter, mutate, summarise, join)',
        oopOrPatterns: 'Create publication-grade charts with ggplot2 layers & facets',
        advanced: 'Run linear models, hypothesis tests & reproducible Quarto reports',
        project: 'Publish a clean statistical analysis report with ggplot2 visualizations',
      }
    ),
  },
];

// Build ResourceLink[] cleanly for any module
export function moduleToResources(mod: RoadmapModuleDef, fallbackTrack?: RoadmapTrack): ResourceLink[] {
  const resources: ResourceLink[] = [];
  if (mod.ytQuery) {
    resources.push({
      label: 'YouTube tutorial',
      type: 'youtube',
      url: ytSearch(mod.ytQuery),
    });
  } else if (fallbackTrack) {
    resources.push({
      label: fallbackTrack.youtubeChannel.label.replace(/^YouTube:\s*/i, ''),
      type: 'youtube',
      url: fallbackTrack.youtubeChannel.url,
    });
  }

  const hrUrl = mod.hrUrl || fallbackTrack?.hackerrankUrl;
  const hrLabel = mod.hrLabel || fallbackTrack?.hackerrankLabel;
  if (hrUrl && hrLabel) {
    resources.push({
      label: hrLabel,
      type: 'hackerrank',
      url: hrUrl,
    });
  }

  const docUrl = mod.docUrl || fallbackTrack?.docsUrl;
  const docLabel = mod.docLabel || fallbackTrack?.docsLabel;
  if (docUrl && docLabel) {
    resources.push({
      label: docLabel,
      type: 'docs',
      url: docUrl,
    });
  }

  return resources;
}

// Smart fuzzy matcher so "ai engninee", "py", "dsa", "golang", etc. find the right roadmap immediately!
export function findMatchingTrack(query: string): RoadmapTrack | null {
  const q = query.trim().toLowerCase().replace(/[^a-z0-9+#\s]/g, '');
  if (!q) return null;

  // Exact title or alias match first
  for (const t of ROADMAP_TRACKS) {
    if (t.title.toLowerCase() === q || t.aliases.includes(q)) return t;
  }
  // Substring match
  for (const t of ROADMAP_TRACKS) {
    if (
      t.title.toLowerCase().includes(q) ||
      q.includes(t.title.toLowerCase()) ||
      t.aliases.some((a) => a.length >= 2 && (q.includes(a) || a.includes(q)))
    ) {
      return t;
    }
  }
  // Simple token overlap + typo resilience (handles "ai engninee" -> "ai engineer")
  const tokens = q.split(/\s+/).filter(Boolean);
  let best: { track: RoadmapTrack; score: number } | null = null;
  for (const t of ROADMAP_TRACKS) {
    const hay = `${t.title} ${t.aliases.join(' ')}`.toLowerCase();
    let score = 0;
    for (const tok of tokens) {
      if (hay.includes(tok)) score += 3;
      else if (tok.length >= 4 && hay.includes(tok.slice(0, 4))) score += 2;
      else if (tok.length >= 3 && hay.includes(tok.slice(0, 3))) score += 1;
    }
    if (score >= 2 && (!best || score > best.score)) {
      best = { track: t, score };
    }
  }
  return best?.track ?? null;
}

// Infer default YouTube + HackerRank resources for ANY custom subject/topic/exam
export function inferResourcesForTopic(exam: string, subject: string, topic: string, kind: DayKind): ResourceLink[] {
  const matched = findMatchingTrack(`${exam} ${subject}`);
  const cleanTopic = `${subject} ${topic}`.replace(/[—–]+/g, ' ').trim();
  const hrUrl =
    matched?.hackerrankUrl ||
    (/sql|dbms|database/i.test(`${exam} ${subject}`)
      ? 'https://www.hackerrank.com/domains/sql'
      : /python|ml|ai|machine/i.test(`${exam} ${subject}`)
        ? 'https://www.hackerrank.com/domains/python'
        : /java/i.test(subject)
          ? 'https://www.hackerrank.com/domains/java'
          : /c\+\+|cpp/i.test(subject)
            ? 'https://www.hackerrank.com/domains/cpp'
            : /\bc\b/i.test(subject)
              ? 'https://www.hackerrank.com/domains/c'
              : /js|javascript|react|web/i.test(`${exam} ${subject}`)
                ? 'https://www.hackerrank.com/domains/tutorials/10-days-of-javascript'
                : 'https://www.hackerrank.com/domains/algorithms');

  const hrLabel =
    matched?.hackerrankLabel ||
    (kind === 'practice' || kind === 'mock' ? 'HackerRank Practice' : 'HackerRank Track');

  const resources: ResourceLink[] = [
    {
      label: `YouTube: ${subject}`,
      type: 'youtube',
      url: ytSearch(`${cleanTopic} tutorial`),
    },
    {
      label: hrLabel,
      type: 'hackerrank',
      url: hrUrl,
    },
  ];

  if (matched?.docsUrl) {
    resources.push({
      label: matched.docsLabel,
      type: 'docs',
      url: matched.docsUrl,
    });
  } else {
    resources.push({
      label: 'roadmap.sh',
      type: 'docs',
      url: 'https://roadmap.sh/',
    });
  }

  return resources;
}

export const LANGUAGE_TRACKS = ROADMAP_TRACKS.filter((t) => t.category === 'languages');
export const CAREER_TRACKS = ROADMAP_TRACKS.filter((t) => t.category === 'careers');
