# Mortgage Assistant

A conversational UK mortgage assistant built with Next.js 15's Pages Router, React, and TypeScript. Chat naturally with an AI assistant to explore mortgage scenarios, compare options, and get detailed financial breakdowns through an intuitive conversational flow.

## Features

- **Conversational input collection:** Chat-based wizard collects property price, deposit, mortgage term, and interest rate with smart validation and easy error correction
- **Welcome intent selection:** Choose an option or type a request to start a repayment calculation, affordability check, or mortgage question. Typed figures are not yet carried into the selected journey.
- **Scenario comparison:** Compare different mortgage scenarios side-by-side with monthly repayment changes, total interest differences, and detailed comparison tables
- **Input validation:** Real-world constraints for property price (£50k-£2m), minimum deposit (10%), term (5-30 years), and interest rates (0.5-10%)
- **Scenario suggestions:** Bot suggests pre-filled scenarios (e.g., "What if I increase deposit by £10k?" or "5% interest rate and 25 year term")
- **Mobile-first responsive design:** Fully responsive UI with stacked input/button layout across all screen sizes
- **Modern chat interface:** Clean, minimalist chat bubbles inspired by contemporary messaging apps (no avatars)
- **Affordability prompts:** Users can enter or edit mortgage details on the affordability page; initial calculations and selected comparison scenarios prefill those details
- **Affordability estimate:** The target property price adds the deposit to the lower of 4.5 times gross applicant income or the loan supported by monthly income after entered costs and a 10% surplus buffer; it is illustrative, not a lender decision

### RAG (Retrieval-Augmented Generation)

- **Knowledge base search:** Semantic search across uploaded mortgage guidance documents (MoneyHelper, FCA, etc.)
- **Citations:** AI responses include clickable citations [1], [2], etc. linking to source documents
- **Multi-source support:** Retrieve and cite multiple documents with automatic deduplication
- **Admin panel:** Upload documents via URL or manual paste without touching code
- **Auto-ingest:** Documents are immediately indexed with OpenAI embeddings for RAG search
- **Source links:** External links to original documents for further reading

## Run locally

Requirements: Node.js and npm.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Add required API keys to `.env.local`:

   ```env
   OPENAI_API_KEY=your_openai_api_key
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   ADMIN_SECRET=test-admin-secret
   ```

   - `OPENAI_API_KEY`: OpenAI API key (read by server-side only, never commit)
   - `NEXT_PUBLIC_SUPABASE_URL`: Public Supabase project URL (safe for client)
   - `SUPABASE_SERVICE_ROLE_KEY`: Supabase service role key (server-side only, never commit)
   - `ADMIN_SECRET`: Token for admin panel authentication (use test value locally)

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000), then choose **Go to Mortgage Calculator**.

5. Access the admin panel: [http://localhost:3000/admin/documents](http://localhost:3000/admin/documents)
   - Login with token: `test-admin-secret`
   - Upload documents or paste content
   - Documents are immediately indexed for RAG search

Other available scripts:

```bash
npm run build
npm start
npm run lint
```

`npm start` serves a production build, so run `npm run build` first.

## Admin Panel

The admin panel (`/admin/documents`) allows uploading and managing mortgage guidance documents:

### Upload Documents

**Option 1: Fetch from URL**

- Paste any URL (MoneyHelper, FCA, gov.uk, etc.)
- System auto-extracts text and generates embeddings
- Immediately indexed for RAG search

**Option 2: Paste Content**

- Copy/paste text directly from websites
- Optionally provide source URL for clickable citations
- Choose category (first-time-buyers, affordability, remortgaging, etc.)

### Manage Documents

- **View documents:** See all uploaded documents with chunk counts and ingestion dates
- **Delete documents:** Remove documents and all associated chunks
- **Statistics:** View total document and chunk counts at a glance

### Authentication

- Bearer token authentication (set `ADMIN_SECRET` env var)
- Localhost: Use `test-admin-secret` from `.env.local`
- Production: Set strong random secret on Vercel

## How the calculator works

The form on `/mortgage-calculator` submits `price`, `deposit`, `interestRate`, and `termYears` as query parameters. For example:

```text
/mortgage-calculator?price=200000&deposit=20000&interestRate=5&termYears=30
```

`getServerSideProps` reads and validates those values, then calculates the loan amount, monthly repayment, total cost, capital paid, interest paid, and an annual remaining-balance schedule. The results component currently displays the first four figures; the remaining-balance schedule is calculated but not displayed.

The repayment calculation assumes a fixed annual interest rate and regular monthly repayments over the full term. It is an estimate and does not include fees, taxes, insurance, rate changes, or lender-specific affordability rules.

## How the chatbot works

1. The chat component (`Chatbot.tsx`) manages conversation state in React, including inputStage tracking for the multi-phase input collection
2. During input collection (price → deposit → term → rate), the component validates locally with sensible business rules
3. Smart input parser handles natural phrases like "deposit 90k" or "price 450000" without requiring exact keywords
4. "Start again" clears the conversation and results
5. Once all 4 values are collected, the chat posts them to `POST /api/chatbot` along with conversation history
6. The API route sends the request to OpenAI using the `gpt-4o-mini` model and provides `calculateMortgagePayment` and `compareMortgageScenario` function tools
7. When the assistant uses a tool, the API performs the calculation server-side and returns results
8. Results appear in the right panel; chat shows a dynamic benefit message explaining the comparison
9. After comparison results, an affordability prompt offers "Explore affordability" or "Try another scenario"
10. "Try another scenario" shows suggestion examples; "Explore affordability" lets users select a scenario to use on the affordability page

### Knowledge Questions (RAG)

For questions about mortgages not related to calculations (e.g., "What is an interest-only mortgage?"):

1. User types a knowledge question
2. Chat posts to `POST /api/rag/augment`
3. System retrieves relevant documents via semantic search (Supabase pgvector)
4. OpenAI generates answer grounded in retrieved context
5. Response includes citations [1], [2], etc. with clickable links to sources
6. User can click citations to scroll to source information

## Input validation

The chatbot validates all inputs before sending to OpenAI:

- **Property price:** £50,000 - £2,000,000 (typical UK market range)
- **Deposit:** Minimum 10% of property price (standard lender requirement)
- **Mortgage term:** 5-30 years (UK lender constraints)
- **Interest rate:** 0.5-10% (realistic market range including edge cases)

Validation happens client-side during input collection. If a value is out of range, the bot shows a helpful message with the valid range and asks the user to try again.

## Smart input parsing

The parser extracts numbers from natural phrases:

- "deposit 90k" → 90,000
- "price 450000" → 450,000
- "25 years" → 25
- "4.5 percent" → 4.5

Users can also enter values with K/M suffixes: "450k", "2.5m", etc.

## Project structure

```text
pages/
  index.tsx                              Home page with links to mortgage assistant
  mortgage-assistant.tsx                 Main app: chatbot + results panel with tabs
  mortgage-calculator.tsx                Mortgage results calculator
  admin/
    documents.tsx                        Admin panel for document management
  api/
    chatbot.ts                           OpenAI chat endpoint and calculation tools
    rag/
      augment.ts                         RAG: retrieve documents + generate answer
    admin/
      upload-document.ts                 Upload/ingest documents
      documents.ts                       List/delete documents

components/
  Chatbot/
    Chatbot.tsx                          Chat UI, input collection, validation
    MessageWithCitations.tsx             Message rendering with citations
  MortgageResults/                       Results display component
  admin/
    DocumentUploadForm.tsx               Document upload form

utils/
  calculateRemainingBalance.ts           Annual balance schedule helper
  rag/
    documents.ts                         Document definitions and types
    embeddings.ts                        OpenAI embedding and chunking
    retrieval.ts                         Supabase semantic search and storage

styles/
  assistant.module.css                   Responsive layout, chat styling, mobile breakpoints
```

## Current scope

- Results are held in client state and not persisted; refreshing the page clears chat history
- Chatbot requires valid `OPENAI_API_KEY` and Supabase credentials in `.env.local`; missing keys cause graceful error messages
- The affordability page accepts mortgage details directly or prefilled from a calculation or comparison, followed by income and expenses
- RAG system retrieves top 3 most similar documents; threshold can be adjusted in `/api/rag/augment`
- This is an informational calculator and knowledge assistant, not financial advice or a mortgage offer. Users should confirm figures with a qualified adviser or lender.
