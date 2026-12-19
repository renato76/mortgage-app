/**
 * Sample FCA mortgage guidance documents for RAG
 */

export interface Document {
  id: string
  title: string
  source: string
  content: string
  url?: string
  pageNumber?: number
  category?: string
}

export const fcaDocuments: Document[] = [
  {
    id: 'affordability-001',
    title: 'Mortgage Affordability Rules',
    source: 'FCA',
    category: 'affordability',
    url: 'https://www.fca.org.uk/consumers/mortgages',
    pageNumber: 1,
    content: `Lenders must carry out a reasonable assessment of affordability before offering a mortgage. This means they should:
    
1. Obtain sufficient information about your income, expenditure, and existing debts
2. Consider your ability to repay the mortgage in various interest rate scenarios
3. Assess whether you can repay if interest rates rise
4. Consider the impact of other financial obligations

Lenders cannot lend more than 4.5 times your annual income (with some exceptions). They must stress test at least 2% above the mortgage rate to ensure you can still afford payments if rates rise.

The affordability assessment should be proportionate to the mortgage size and your circumstances. If you're applying for a larger mortgage relative to your income, lenders may require more detailed affordability checks.`,
  },
  {
    id: 'self-employed-001',
    title: 'Self-Employed Mortgage Guidance',
    source: 'MoneyHelper',
    category: 'self-employed',
    url: 'https://www.moneyhelper.org.uk/en/homes/mortgages',
    pageNumber: 3,
    content: `Getting a mortgage as a self-employed person is possible, but you'll need to prove your income. 

Key points:
- Most lenders require 2-3 years of accounts or tax returns
- You may need certified accounts prepared by an accountant
- Some lenders only accept accounts from the last 2 years, while others want 3 years
- Your income is typically averaged over the period provided
- Lenders will examine your profit and loss account, balance sheet, and tax returns

Additional considerations:
- Ensure your accounts are filed on time with Companies House
- Irregular or declining income may affect lending decisions
- Some lenders are more flexible with self-employed borrowers than others
- You may need to provide personal bank statements to demonstrate deposits`,
  },
  {
    id: 'deposit-requirements-001',
    title: 'Deposit Requirements and First-Time Buyer Support',
    source: 'FCA',
    category: 'deposits',
    url: 'https://www.fca.org.uk/consumers/mortgages',
    pageNumber: 2,
    content: `Deposit requirements vary by lender, but most require between 5% and 20% of the property price.

Deposit tiers typically work as follows:
- 5-10% deposit: Available but may have higher interest rates and stricter affordability checks
- 10-15% deposit: More widely available with competitive rates
- 15-20% deposit: Best rates and terms generally available
- 20%+ deposit: Access to best available rates and products

Lenders consider deposits below 10% as higher risk, which may result in:
- Higher interest rates (1-3% more than top rates)
- Stricter affordability assessments
- Higher fees
- Requirements for 2-3 years of accounts if self-employed

First-time buyers with smaller deposits should:
- Save a larger deposit if possible
- Look for first-time buyer specific mortgages
- Consider government schemes where available
- Budget for higher insurance costs (Mortgage Protection Insurance may be required)`,
  },
  {
    id: 'interest-rate-stress-001',
    title: 'Understanding Mortgage Interest Rates and Stress Testing',
    source: 'FCA',
    category: 'interest-rates',
    url: 'https://www.fca.org.uk/consumers/mortgages',
    pageNumber: 5,
    content: `Fixed rate mortgages protect you from interest rate changes during the fixed period (typically 2, 3, 5, or 10 years).

After a fixed rate ends, you'll either:
1. Move to the lender's Standard Variable Rate (SVR) - usually higher
2. Remortgage to a new deal
3. Switch lenders

Stress testing requirements:
- Lenders must assess if you can afford payments if rates rise by 2% or more
- This applies even if you're on a fixed rate now
- The assessment is mandatory under FCA rules
- It aims to ensure you can cope with rate increases when your fixed rate ends

Average mortgage rates:
- Two-year fixed rates: typically 4.0% - 5.5%
- Five-year fixed rates: typically 3.8% - 5.2%
- Standard Variable Rates: typically 7.0% - 8.5%

Your actual rate depends on:
- Deposit size (loan-to-value ratio)
- Credit score
- Property type and location
- Lender's criteria
- Economic conditions`,
  },
  {
    id: 'affordability-calculator-001',
    title: 'Using Mortgage Affordability Calculators',
    source: 'MoneyHelper',
    category: 'affordability',
    url: 'https://www.moneyhelper.org.uk/en/homes/mortgages',
    pageNumber: 4,
    content: `Mortgage affordability calculators help you understand what you can borrow and your likely monthly payments.

What you need to calculate:
1. Property price or maximum price you're considering
2. Deposit amount available
3. Expected interest rate (use current rates as a guide)
4. Mortgage term (25-30 years typical)
5. Annual household income

The calculation:
- Loan amount = Property price - Deposit
- Monthly payment = Loan amount ÷ (Mortgage term in months) + interest
- Affordability ratio = Loan amount ÷ Annual income

Example:
- Property: £300,000
- Deposit: £50,000 (16.7%)
- Loan: £250,000
- Rate: 4.5%
- Term: 25 years
- Monthly payment: approximately £1,266
- Income needed: approximately £56,000-£62,500 (depending on lender criteria)

Remember: The mortgage payment is just one part of your housing costs. Also consider:
- Stamp Duty (0-15% depending on price and circumstances)
- Conveyancing fees (£500-£2,000)
- Property survey (£300-£1,500)
- Mortgage insurance (if deposit < 10%)
- Maintenance and repairs
- Council tax
- Utilities`,
  },
]

export const educationalContent: Document[] = [
  {
    id: 'faq-early-repayment-001',
    title: 'Early Repayment Penalties and Overpayment Options',
    source: 'FCA',
    category: 'repayment',
    pageNumber: 6,
    content: `Many mortgages include early repayment charges (ERCs) that apply if you repay the mortgage before the end of the fixed period.

Typical early repayment charges:
- Year 1: 3-5% of outstanding balance
- Year 2: 2-4% of outstanding balance
- Year 3: 1-3% of outstanding balance
- After 3+ years: Charges may reduce or disappear

Overpayment options:
- Many lenders allow overpayments up to 10% of your balance per year without penalty
- Overpaying can reduce your mortgage term and save interest
- Some lenders allow flexible mortgages with no ERCs
- Always check your mortgage offer for terms and conditions

Benefits of overpaying:
- Reduce total interest paid
- Shorten your mortgage term
- Build equity faster
- Improve financial security`,
  },
  {
    id: 'faq-remortgage-001',
    title: 'When to Remortgage and How to Switch Deals',
    source: 'MoneyHelper',
    category: 'remortgage',
    pageNumber: 7,
    content: `A remortgage means moving to a new mortgage deal, either with your current lender or a new one.

Reasons to remortgage:
1. Your fixed rate is ending (best within 3 months before end date)
2. Interest rates have fallen significantly
3. You want to access equity for home improvements
4. You want to change the mortgage term
5. Your circumstances have improved (better credit, higher income)

Steps to remortgage:
1. Check your credit score
2. Shop around for new deals (may take weeks)
3. Apply with your chosen lender
4. Arrange a property valuation
5. Complete underwriting and affordability checks
6. Exchange contracts and complete

Costs involved:
- Valuation fee: £150-£500
- Application fee: £100-£500
- Legal fees: £200-£500
- Broker fees: 0.5-1% of loan amount (some lenders pay these)

Timing tips:
- Remortgage before your current rate ends to avoid SVR
- Apply 3-6 months early to give time for processing
- Use expiry date as deadline to complete
- Avoid too many applications within short period (impacts credit)`,
  },
]

export const allDocuments = [...fcaDocuments, ...educationalContent]
