/**
 * Mortgage guidance documents for RAG
 */

export interface Document {
  id: string
  title: string
  source: string
  content: string
  url: string
  category: string
  lastUpdated?: string
  dateIngested: string
  documentType?: 'consumer-guide' | 'regulation' | 'legislation'
  jurisdiction?: 'UK' | 'England' | 'Wales' | 'Scotland' | 'NI'
}

export const documents: Document[] = [
  {
    id: 'buying-timeline-001',
    title: 'Money Timeline: When Buying Property in England, Wales and Northern Ireland',
    source: 'MoneyHelper',
    url: 'https://www.moneyhelper.org.uk/en/homes/buying-a-home/money-timeline-when-buying-property-england-wales-n-ireland',
    category: 'first-time-buyers',
    lastUpdated: '2024-12-19',
    dateIngested: new Date().toISOString(),
    content: `A step-by-step guide to the home-buying process in England, Wales and Northern Ireland.

BEFORE YOU GET STARTED

Get Your Deposit Together
In most cases you need a minimum mortgage deposit of 5% of the property value. Low deposit options can mean higher mortgage interest rates, so you'll repay more long-term. Your deposit is usually made up of savings, equity from your current home, or both. Try to maximise your deposit as even small savings build up over time.

Check Eligibility for Home Buying Schemes
Many home buying schemes exist across the UK. Depending on where you live, you could get support like equity loans, mortgage guarantees, or shared ownership. You don't need to be a first-time buyer to benefit - some schemes are open to current homeowners.

PREPARING TO BUY A PROPERTY

Work Out What You Can Afford to Borrow
Use a mortgage affordability calculator to see how much you could borrow and likely monthly repayments. Create a budget and be realistic about essential living costs and home maintenance.

Check Your Credit Report Before Approaching Lenders
A good credit score improves chances of getting a mortgage. Lenders check your credit report when you apply. It's free and easy to access your credit report and score. If your score is low, consider reducing debt, registering to vote, or removing financial links.

Check if You Pay Stamp Duty or Land Transaction Tax
You may need to pay tax when buying a property - this can be significant. England and Northern Ireland: no Stamp Duty on properties under £125,000 (or £300,000 for first-time buyers if property costs less than £500,000). Wales: Land Transaction Tax due on properties over £225,000.

Get a Mortgage in Principle
A mortgage in principle (MIP), sometimes called an agreement or decision in principle, tells you how much the lender will offer and the interest rate you'll pay. It shows you're serious about buying and helps speed up the process. Usually valid for 30-90 days. You might be charged a mortgage booking fee (£100-£200) to reserve your chosen product.

FINDING A PROPERTY AND MAKING AN OFFER

Use a High Street Estate Agency
Estate agents can notify you about new properties, handle paperwork, monitor the buying chain, and liaise with solicitors. As a buyer you won't pay any fees. Sign up with multiple agents and explain what you're looking for.

Look Online
Use online property websites to filter by location, cost and bedrooms. Main property portals include Rightmove, Zoopla, OnTheMarket, and Prime Location. Online-only sites like PurpleBricks and Yopa let sellers advertise without agents.

Use a Property Auction
Auctions are popular for properties needing faster sales. Before bidding, view the property, check the legal pack, and pay for a building survey. If you win, pay a 10% deposit on auction day, with remainder due within 28 days.

Make an Offer
Make offers through the estate agent. Your offer is usually subject to contract (sale final once contracts exchanged) and subject to survey (allows consideration of any faults). If accepted, insist the agent take the property off the market to prevent gazumping.

WHAT TO DO WHEN YOUR OFFER IS ACCEPTED

How Long Does It Take to Buy a House or Flat?
On average, it can take two to three months with an estate agent. The whole process through auction can be completed in under 60 days. No typical timescale exists as buyers and sellers have different needs.

Hire a Solicitor or Conveyancer
Typical cost: around £2,000. Both solicitors and licenced conveyancers handle the legal side of property sales. They draft contracts, give legal advice, carry out local council searches, deal with Land Registry, and transfer money for the property purchase.`,
  },
  {
    id: 'first-time-buyer-guide-001',
    title: 'First-Time Home Buyer Guide',
    source: 'MoneyHelper',
    url: 'https://www.moneyhelper.org.uk/en/homes/buying-a-home/first-time-buyer-money-tips',
    category: 'first-time-buyers',
    lastUpdated: '2024-12-19',
    dateIngested: new Date().toISOString(),
    content: `A simple guide to understand the jargon and what first-time buyers need to know.

WHAT IS A FIRST-TIME BUYER?

A first-time buyer is someone who is buying their first home and has never owned a residential property in the UK or any other country. Even though it's called first-time 'buyer,' it really means first-time 'homeowner'. If you have inherited or been given a home, you might not be considered a first-time buyer and may miss out on special homebuying schemes and benefits.

WHAT IS A MORTGAGE?

A mortgage is a loan to buy a home or land. For example, with £12,500 in savings towards a £250,000 property, you can get a loan to cover the remaining £237,500 from a lender like a bank or building society. Your new home is used as 'security' against the mortgage, meaning the lender can repossess if you don't keep up repayments.

Mortgage Term: The length of time you have to pay back your loan and interest, ranging from 2 to 40 years. Longer terms mean lower monthly payments but potentially more interest over time.

Types of Mortgage:
- Repayment: Monthly payments clear the mortgage and interest
- Interest-only: Repayments pay off interest; you repay the loan as a lump sum at the end

Interest Rates: What your lender charges for borrowing money. Choose between:
- Fixed rate: Same payment each month, but won't benefit from interest rate drops
- Variable or tracker rate: Repayments change with Bank of England base rate

LTV (Loan to Value): The mortgage amount compared to the property value. For a £250,000 home with £25,000 deposit (10%) and £225,000 mortgage (90%), your LTV is 90%. Lower LTV means lower interest rates; cheapest rates typically available with 40% deposit (60% LTV).

WHAT DEPOSIT DO I NEED AS A FIRST-TIME BUYER?

Your deposit should be at least 5% or 10% of the home price. Larger deposits give you access to wider mortgage deals or lower interest rates, saving money long-term.

CHECK YOU CAN AFFORD YOUR MONTHLY REPAYMENTS

Create a budget before looking for a property, considering how much you can afford monthly while covering everyday costs like gas, electricity, and food. Budget for other buying costs: survey costs, solicitor/conveyancer fees, mortgage fees, insurance, and tax.

HOW TO GET A MORTGAGE AS A FIRST-TIME BUYER

You can apply directly from a bank/building society or using a regulated mortgage adviser/broker. Advisers are particularly helpful if you have a small deposit, are self-employed, or need a mortgage for shared ownership. You need to show proof of income, debts, and spending. Self-employed applicants need tax returns and business accounts for the last 2-3 years.

FREEHOLD vs LEASEHOLD

Freehold: You own both the house and the land it sits on.
Leasehold: You own the home but not the land, paying rent to the freeholder with service charges as extra costs.

For leasehold properties, the longer the lease the better. Anything under 90 years is considered short; 80 years is key. If the lease drops below 80 years after purchase, it may be hard to sell, remortgage, or extend. Most lenders won't consider a mortgage if the lease is less than 70 years.

STAMP DUTY AND LAND TAX FOR FIRST-TIME BUYERS

First-time buyers typically get 'First-time buyers' relief' paying zero or reduced rate tax.

England and Northern Ireland: No Stamp Duty on homes up to £300,000. For properties £300,001-£500,000, pay reduced 5% rate. Relief unavailable on homes over £500,000.

Scotland: No Land and Buildings Transaction Tax (LBTT) on homes up to £175,000.

Wales: Same tax as other buyers. No Land Transaction Tax (LTT) on properties costing up to £225,000.

BUYING SCHEMES AND HELP FOR FIRST-TIME BUYERS

Range of schemes available to help first-time buyers get on the housing ladder, particularly with small deposits. Talk to independent mortgage advisers about specialist first-time buyer mortgages and new-build buying schemes.`,
  },
  {
    id: 'how-to-apply-for-mortgage-001',
    title: 'How to Apply for a Mortgage',
    source: 'MoneyHelper',
    url: 'https://www.moneyhelper.org.uk/en/homes/buying-a-home/how-to-apply-for-a-mortgage',
    category: 'mortgage-application',
    lastUpdated: '2024-12-19',
    dateIngested: new Date().toISOString(),
    content: `A guide to applying for a mortgage, with information on what lenders need and how to prepare.

HOW DO LENDERS CHECK I CAN AFFORD A MORTGAGE?

Lenders work out your household income, including basic salary and other income from second jobs, freelancing, benefits, commission, or bonuses. They perform detailed affordability checks, taking all regular household bills and spending into account, plus any debts like loans and credit cards, to ensure you have enough left for monthly mortgage repayments.

Lenders must 'stress test' whether you could still afford repayments if interest rates rise or if you retire, go on maternity leave, or have a child. They'll make a credit check with a credit reference agency to look at your financial history and assess lending risk.

HOW TO PREPARE FOR YOUR APPLICATION

Before applying, contact the three main credit reference agencies and check your credit reports for incorrect information. You can check your score online through paid subscriptions or free services:
- Equifax
- Experian
- TransUnion Credit Karma

WHAT YOU NEED TO APPLY FOR A MORTGAGE

Collect these documents for your application:
- Utility bills
- Proof of benefits received
- P60 form from your employer
- Last three months' payslips
- Passport or driving licence (proof of identity)
- Bank statements of current account for last 3-6 months
- 2-3 years' accounts from accountant if self-employed
- Tax return form SA302 if earnings from multiple sources or self-employed
- Self-employed: provide supporting bank statements alongside SA302
- Proof of deposit (savings statements or completed gift letter form)

Be accurate: match application information exactly with your documents. Don't round up salary figures. Provide details of the property address, estate agent, and solicitor. Some lenders might request more paperwork. Note that printouts of online statements might not be acceptable - you need hard copies or copies certified by solicitor, bank, or utility provider.

HOW YOU SPEND YOUR MONEY

Show your outgoings, including credit card and loan borrowing, plus household bills, Council Tax, insurance policies, and general living costs like travel, childcare, and entertainment.

ARE YOU REMORTGAGING?

If increasing your mortgage size, you'll go through affordability checks. If you don't want to borrow additional money, more flexible arrangements exist. If applying for interest-only mortgages, show a credible repayment method in place plus meet income criteria. Not all lenders offer interest-only mortgages.

CALCULATE THE TOTAL COST OF YOUR MORTGAGE

The lender or broker will calculate this, but ensure they explain all charges and fees, including conditional charges like early repayment penalties. Brokers may charge advisory fees, receive lender commissions, or both. In-house bank and building society advisers don't normally charge advisory fees.

You'll see the total yearly cost as an Annual Percentage Rate of Charge (APRC), which includes fees like valuation and redemption. APRC helps compare different mortgage deals. Beyond monthly payments, budget for other costs: solicitor fees and Stamp Duty.

USING PRICE COMPARISON WEBSITES

Popular comparison websites include Money Saving Expert, MoneySupermarket, Moneyfacts, and Which?. Use multiple sites for best results as they don't all give the same results. Research the type of product and features you need before deciding. Remember that comparison websites are a good starting point but not exhaustive.`,
  },
  {
    id: 'remortgaging-to-cut-costs-001',
    title: 'Remortgaging to Get the Best Deal',
    source: 'MoneyHelper',
    url: 'https://www.moneyhelper.org.uk/en/homes/buying-a-home/remortgaging-to-cut-costs',
    category: 'remortgaging',
    lastUpdated: '2024-12-19',
    dateIngested: new Date().toISOString(),
    content: `A guide to remortgaging: switching mortgage deals to get better rates and potentially save hundreds or thousands per year.

WHAT IS REMORTGAGING?

A remortgage is getting a new mortgage with a different lender while staying in your current home. It's not the same as borrowing more money from your current lender. You can remortgage anytime, but fees might apply to switch deals.

HOW REMORTGAGING CAN SAVE YOU MONEY

When your initial mortgage deal ends and new deals become available, cheaper options may exist from other lenders. Your current lender might even offer a 'product transfer' - a new deal with the same lender.

If Your Fixed-Rate Has Ended: Introductory deals last 2-5 years. After, you typically move to Standard Variable Rate (SVR), which is usually higher than other available rates. When your deal ends, check if switching saves money. If little remains on your mortgage, switching savings might be too low.

Remortgage Examples: Depending on charges and interest rates, you could save significant money. For example, on a £200,000 mortgage over 20 years:
- Staying at 5%: Total cost £316,876
- Switching to 4.5%: Total cost £303,572 (£13,304 interest savings)
- Switching to 4.4% with £2,000 fee: Total cost £304,102 (£14,774 interest savings)

REMORTGAGING COSTS TO CONSIDER

Check New Deal Fees: New deals might have arrangement fees or product fees added to your mortgage.

Look for Early Repayment Charges: Check if exiting early from your current deal incurs penalties.

Check Administration Costs: Legal, valuation, and administration costs can add up. Some lenders offer to pay fees or provide cashback.

CAN YOU REMORTGAGE EARLY?

Most remortgage when fixed or discount rates end. While possible to remortgage anytime, lenders have strict affordability rules requiring proof of income and all outgoings. They'll assess how you'd cope with interest rate increases or lifestyle changes.

Before switching lenders, check remortgage costs and compare with your current lender's products to see if product transfers are available without affordability assessments.

If Moving House Soon: Think carefully before remortgaging with large early repayment charges. Consider deals with low or no early repayment charges. Most mortgages are 'portable' and can move to new properties, but this requires passing lender affordability checks. Watch out for additional borrowing needs and different renewal timescales.

WHEN TO REVIEW YOUR MORTGAGE

Review when interest rates change (affecting deal competitiveness), when your current deal ends (before moving to SVR), or annually as a 'horizon scan' if not tied to early repayment penalties.

Set a reminder 6 months before your fixed or discount deal reverts to SVR - you might save hundreds of pounds.

HOW REDUCING LOAN-TO-VALUE COULD HELP YOU GET A BETTER RATE

LTV (Loan-to-Value) is shown as a percentage - the amount of your property financed by your mortgage. Your LTV usually decreases the longer you repay or if your property value increases.

Lower LTV = cheaper deals. Calculate: (Outstanding mortgage ÷ Property value) × 100. Example: £250,000 mortgage ÷ £300,000 property value = 83% LTV.

Find your property value on Zoopla or Rightmove. When applying for remortgage, lenders do basic valuations (sometimes just external checks). If valuation seems too low, ask reconsideration with evidence of similar property sales or home improvements.

HOW REMORTGAGING COULD OFFER MORE FLEXIBILITY

Flexible features to consider:
- Overpayment options when you have spare cash
- Offset or current account mortgages where savings reduce interest paid permanently/temporarily with option to draw savings back

BE CAREFUL OF REMORTGAGING TO CONSOLIDATE DEBT

Avoid borrowing extra to clear other debts via remortgage. Though mortgage rates are lower than personal loans and credit cards, longer terms mean higher overall costs. Instead, prioritise clearing loans separately.

CHECK THE MARKET FOR MORTGAGE DEALS

Compare mortgages on MoneySavingExpert, MoneySuperMarket, Moneyfacts, and Which?. Use multiple comparison websites for best results. Research product types and features before deciding.

IF YOU ARE STRUGGLING TO REMORTGAGE

Common reasons for struggle:
1. Trapped by affordability rules - some borrowers stuck on expensive mortgages despite keeping payments current
2. Low credit rating - less likely to remortgage and get good deals
3. High LTV - property value drop reduces remortgage chances; negative equity (mortgage exceeds property value) causes problems
4. Dropped income - personal/household income loss since original mortgage
5. Missed payments or arrears - struggling to remortgage even under new FCA rules

If Rejected: Don't apply again immediately (weakens credit score). Check credit file for errors. Lenders expect good money management and sufficient monthly cash. Before applying: don't request credit, reduce spending, stay out of overdraft. Use budget planner to identify savings.

FLEXIBLE FEATURES

Consider flexible mortgages with overpayment options and offset accounts that let you use savings to reduce interest paid.`,
  },
  {
    id: 'retirement-interest-only-001',
    title: 'Retirement Interest-Only (RIO) Mortgage',
    source: 'MoneyHelper',
    url: 'https://www.moneyhelper.org.uk/en/homes/buying-a-home/retirement-interest-only-mortgages',
    category: 'retirement-mortgages',
    dateIngested: new Date().toISOString(),
    content: `A retirement interest-only mortgage (RIO mortgage) is a special type of home loan if you're an older borrower (over 50) whose needs aren't met by a standard mortgage. It can help by letting you mortgage your home in later life, or providing an alternative to equity release. It's similar to a lifetime mortgage where the loan is usually only paid off when you sell the house, die or move into long-term care, but you don't have the risk of compound interest.

WHO CAN GET A RIO MORTGAGE
Lenders set their own rules on who can apply. You might need to be a minimum age, typically over 50 or 55 (but some lenders have no lower age requirement), be mortgaging a property that is your main home, have a minimum amount of equity in your home, and prove you can afford the monthly interest repayments, now and after retirement.

HOW DOES A RETIREMENT INTEREST-ONLY MORTGAGE WORK
Like a standard interest-only mortgage, a RIO mortgage has two parts: the interest and the capital (the loan amount). Your monthly repayments cover the interest on the amount you borrowed, but the actual loan is usually only repaid when you sell your home. Most lenders don't apply a time limit to repay your loan before you retire, but some will. Some lenders let you pay extra towards clearing the loan capital.

ADVANTAGES AND DISADVANTAGES
Pros: You're more likely to have something to pass on as inheritance compared to a lifetime mortgage. It helps you free cash to fund retirement or other needs. It can be cheaper than a lifetime mortgage as there's usually no option of 'interest roll-up'. It can offer flexibility as some lenders have reviewable products (at 2, 5, 10 years) so you're not locked into a rate for life.

Cons: You still need to pass mortgage affordability checks to show you can afford the interest repayments. What you can borrow is based on your retirement income and LTV (loan to value) of the mortgage. Fee-free RIO mortgages are available, but some deals can include arrangement fees of up to £3,000. Your home is at risk if you do not keep up the repayments.

DIFFERENCE BETWEEN RIO AND LIFETIME MORTGAGES
RIOs may allow you to borrow a larger proportion of your home than a lifetime mortgage. This is because you make payments to maintain the balance, reducing the risk of negative equity. If you can afford to, a RIO may allow you to borrow up to 50-60% of the value of your home at age 50, while a lifetime mortgage will likely only offer you 10-20% at age 55. Applying for a RIO mortgage might be harder because you need to show you can afford the payments. With a RIO mortgage, you pay the interest each month. With a roll-up lifetime mortgage, you don't have to make monthly payments, so the interest can build up and increase what you owe.

HOW TO GET A RETIREMENT INTEREST-ONLY MORTGAGE
Retirement interest-only mortgages can be offered by traditional mortgage lenders, including high street banks and building societies. If you're coming towards the end of your current interest-only mortgage and want to stay in your home, talk to your lender to see if they'll extend your mortgage term into retirement. Talk to an independent mortgage broker or equity release adviser about your options.`,
  },
]

export const allDocuments = documents
