import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Head from 'next/head'
import Link from 'next/link'
import {
  calculateMortgageDetails,
  MortgageValidationError,
} from '../utils/calculateMortgageDetails'

const currency = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'GBP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})
const money = (value: number) => currency.format(value)
const propertyPrice = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'GBP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

interface MortgageInputs {
  price: number
  deposit: number
  termYears: number
  interestRate: number
}

type Step = 'mortgage_summary' | 'household_income' | 'results'

const MortgageAffordability = () => {
  const router = useRouter()
  const { price, deposit, term, rate } = router.query
  const [step, setStep] = useState<Step>('mortgage_summary')
  const [details, setDetails] = useState({
    price: '',
    deposit: '',
    termYears: '',
    interestRate: '',
  })
  const [showDetailsError, setShowDetailsError] = useState(false)
  const [householdIncomeInput, setHouseholdIncomeInput] = useState('')
  const [grossAnnualIncomeInput, setGrossAnnualIncomeInput] = useState('')
  const [financesConfirmed, setFinancesConfirmed] = useState(false)
  const [expenses, setExpenses] = useState({
    childcare: 0,
    debts: 0,
    groceries: 0,
    utilities: 0,
    transport: 0,
    other: 0,
  })

  const householdIncome = Number(householdIncomeInput)
  const grossAnnualIncome = Number(grossAnnualIncomeInput)
  const totalMonthlyExpenses = Object.values(expenses).reduce(
    (total, expense) => total + expense,
    0
  )
  const disposableIncome = householdIncome - totalMonthlyExpenses
  const financesError =
    !Number.isFinite(grossAnnualIncome) ||
    grossAnnualIncome <= 0 ||
    grossAnnualIncome > Number.MAX_SAFE_INTEGER / 450
      ? 'Enter a valid annual gross income greater than zero.'
      : !Number.isFinite(householdIncome) ||
          householdIncome <= 0 ||
          householdIncome > Number.MAX_SAFE_INTEGER / 100
        ? 'Enter a valid monthly household income greater than zero.'
        : Object.values(expenses).some((expense) => !Number.isFinite(expense) || expense < 0) ||
            !Number.isFinite(totalMonthlyExpenses)
          ? 'Enter monthly costs that are zero or greater.'
          : ''
  const showFinancesError =
    financesError &&
    ((grossAnnualIncomeInput !== '' &&
      (!Number.isFinite(grossAnnualIncome) ||
        grossAnnualIncome <= 0 ||
        grossAnnualIncome > Number.MAX_SAFE_INTEGER / 450)) ||
      (grossAnnualIncomeInput !== '' && householdIncomeInput !== ''))

  useEffect(() => {
    if (!router.isReady) return
    setDetails({
      price: typeof price === 'string' ? price : '',
      deposit: typeof deposit === 'string' ? deposit : '',
      termYears: typeof term === 'string' ? term : '',
      interestRate: typeof rate === 'string' ? rate : '',
    })
  }, [router.isReady, price, deposit, term, rate])

  // Scroll to top when results are displayed
  useEffect(() => {
    if (step === 'results') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [step])

  const scenario: MortgageInputs = {
    price: Number(details.price),
    deposit: Number(details.deposit),
    termYears: Number(details.termYears),
    interestRate: Number(details.interestRate),
  }

  let detailsError = ''
  let monthlyPayment = 0
  if (Object.values(details).some((value) => value.trim() === '')) {
    detailsError = 'Enter all mortgage details to continue.'
  } else {
    try {
      monthlyPayment = calculateMortgageDetails(
        scenario.price,
        scenario.deposit,
        scenario.interestRate,
        scenario.termYears
      ).monthlyPayment
    } catch (error) {
      if (!(error instanceof MortgageValidationError)) throw error
      detailsError = error.message
    }
  }

  const isCurrentStep = (stepName: Step) => step === stepName
  const isCompletedStep = (stepName: Step) => {
    const steps: Step[] = ['mortgage_summary', 'household_income', 'results']
    return steps.indexOf(stepName) < steps.indexOf(step)
  }

  const remainingAfterMortgage = disposableIncome - monthlyPayment
  const affordabilityRatio = disposableIncome > 0 ? (monthlyPayment / disposableIncome) * 100 : null
  const safetyBuffer = Math.max(0, disposableIncome) * 0.1
  const maxMonthlyPayment = Math.max(0, disposableIncome - safetyBuffer)
  const incomeLoanLimit = grossAnnualIncome * 4.5
  const budgetLoanLimit =
    !detailsError && maxMonthlyPayment > 0
      ? (() => {
          const monthlyRate = scenario.interestRate / 100 / 12
          const numPayments = scenario.termYears * 12
          if (monthlyRate === 0) return maxMonthlyPayment * numPayments
          return (
            (maxMonthlyPayment * -Math.expm1(-numPayments * Math.log1p(monthlyRate))) / monthlyRate
          )
        })()
      : 0
  const maxPropertyPrice = Math.min(incomeLoanLimit, budgetLoanLimit) + scenario.deposit
  const loanAmount = scenario.price - scenario.deposit
  const fitsEstimate =
    disposableIncome > 0 && monthlyPayment <= maxMonthlyPayment && loanAmount <= incomeLoanLimit

  return (
    <>
      <Head>
        <title>Mortgage Affordability</title>
      </Head>
      <div className="min-h-screen flex flex-col bg-page-bg">
        <header className="bg-navy border-b border-navy">
          <div className="max-w-[1240px] mx-auto px-9 py-0 flex items-center justify-between gap-5 min-h-[80px]">
            <Link
              href="/mortgage-assistant"
              className="flex items-center gap-2.5 text-teal hover:opacity-80 text-[19px] font-[650]"
            >
              <div className="w-2 h-6 bg-teal rounded-sm" style={{ transform: 'skewY(-15deg)' }} />
              <span>Mortgage Affordability</span>
            </Link>
            <Link
              href="/mortgage-assistant"
              className="text-sm font-medium hover:opacity-80 transition text-teal"
            >
              Back to assistant →
            </Link>
          </div>
        </header>

        <main className="flex-1">
          <div className="max-w-2xl mx-auto px-6 py-6">
            <div className="mb-8">
              <p className="text-xs font-semibold tracking-wide mb-2 text-gray-500">
                AFFORDABILITY CHECK
              </p>
              <h1 className="text-3xl md:text-4xl font-bold text-navy">
                Can you afford this mortgage?
              </h1>
            </div>

            {/* Stepper */}
            <div className="mb-12">
              <div className="flex items-center gap-3 md:gap-4 text-xs md:text-sm">
                <button
                  onClick={() => setStep('mortgage_summary')}
                  className={`flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-full font-semibold text-white transition cursor-pointer hover:opacity-80 ${
                    isCurrentStep('mortgage_summary')
                      ? 'bg-navy'
                      : isCompletedStep('mortgage_summary')
                        ? 'bg-teal'
                        : 'bg-teal-light'
                  }`}
                >
                  {isCompletedStep('mortgage_summary') ? '✓' : '1'}
                </button>
                <span className="hidden md:inline text-gray-500">Mortgage details</span>

                <div
                  className={`flex-1 h-0.5 transition ${isCurrentStep('mortgage_summary') ? 'bg-teal-light' : 'bg-teal'}`}
                />

                <button
                  onClick={() => setStep('household_income')}
                  disabled={!!detailsError}
                  className={`flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-full font-semibold text-white transition cursor-pointer hover:opacity-80 ${
                    isCurrentStep('household_income')
                      ? 'bg-navy'
                      : isCompletedStep('household_income')
                        ? 'bg-teal'
                        : 'bg-teal-light'
                  }`}
                >
                  {isCompletedStep('household_income') ? '✓' : '2'}
                </button>
                <span className="hidden md:inline text-gray-500">Finances</span>

                <div
                  className={`flex-1 h-0.5 transition ${isCurrentStep('results') || isCompletedStep('results') ? 'bg-teal' : 'bg-teal-light'}`}
                />

                <button
                  onClick={() => setStep('results')}
                  disabled={!!detailsError || !!financesError || !financesConfirmed}
                  className={`flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-full font-semibold text-white transition cursor-pointer hover:opacity-80 ${
                    isCurrentStep('results')
                      ? 'bg-navy'
                      : isCompletedStep('results')
                        ? 'bg-teal'
                        : 'bg-teal-light'
                  }`}
                >
                  3
                </button>
                <span className="hidden md:inline text-gray-500">Results</span>
              </div>
            </div>

            {/* Step 1: Mortgage Summary */}
            {step === 'mortgage_summary' && (
              <form
                className="space-y-6"
                onSubmit={(event) => {
                  event.preventDefault()
                  if (detailsError) {
                    setShowDetailsError(true)
                    return
                  }
                  setShowDetailsError(false)
                  setStep('household_income')
                }}
                noValidate
              >
                <div className="rounded-lg p-6 md:p-8 border bg-white border-light">
                  <div className="space-y-4">
                    {(
                      [
                        {
                          key: 'price',
                          label: 'Property price (£)',
                          min: '0',
                          step: '0.01',
                        },
                        {
                          key: 'deposit',
                          label: 'Deposit (£)',
                          min: '0',
                          step: '0.01',
                        },
                        {
                          key: 'termYears',
                          label: 'Mortgage term (years)',
                          min: '1',
                          step: '1',
                        },
                        {
                          key: 'interestRate',
                          label: 'Annual interest rate (%)',
                          min: '0',
                          step: 'any',
                        },
                      ] as const
                    ).map(({ key, label, min, step: inputStep }) => (
                      <div key={key}>
                        <label htmlFor={key} className="block text-sm font-medium mb-2 text-navy">
                          {label}
                        </label>
                        <input
                          id={key}
                          name={key}
                          type="number"
                          min={min}
                          step={inputStep}
                          value={details[key]}
                          onChange={(event) =>
                            setDetails({
                              ...details,
                              [key]: event.target.value,
                            })
                          }
                          className="w-full px-4 py-3 rounded-lg text-sm border border-light text-navy"
                        />
                      </div>
                    ))}
                  </div>
                  {showDetailsError && detailsError && (
                    <p role="alert" className="text-sm text-red-error mt-4">
                      {detailsError}
                    </p>
                  )}
                </div>

                <div className="rounded-lg p-6 md:p-8 border bg-white border-light">
                  <p className="text-sm mb-2 text-gray-500">Estimated monthly repayment</p>
                  <div className="flex items-baseline gap-2">
                    <strong className="text-3xl md:text-4xl text-navy">
                      {detailsError ? '—' : money(monthlyPayment)}
                    </strong>
                    <span className="text-gray-500">/month</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => router.push('/mortgage-assistant')}
                    className="flex-1 py-3 md:py-4 rounded-lg font-medium transition bg-gray-300 text-navy hover:opacity-80"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 md:py-4 rounded-lg font-medium text-white bg-navy hover:opacity-90 transition"
                  >
                    Continue
                  </button>
                </div>
              </form>
            )}

            {/* Step 2: Household Income & Expenses */}
            {step === 'household_income' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg md:text-xl font-semibold mb-2 text-navy">
                    Your financial situation
                  </h3>
                  <p className="text-sm text-gray-500">
                    Help us understand your income and existing commitments
                  </p>
                </div>

                <div className="rounded-lg p-4 border bg-white border-light">
                  <label
                    htmlFor="grossAnnualIncome"
                    className="block text-sm font-medium mb-2 text-navy"
                  >
                    What is the combined annual income before tax of everyone applying for the
                    mortgage?
                  </label>
                  <p className="text-xs mb-4 text-gray-500">
                    Include your income and that of any other applicants, before tax.
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-500">£</span>
                    <input
                      type="number"
                      id="grossAnnualIncome"
                      name="grossAnnualIncome"
                      min="0"
                      step="any"
                      value={grossAnnualIncomeInput}
                      onChange={(e) => setGrossAnnualIncomeInput(e.target.value)}
                      placeholder="Annual income before tax"
                      className="flex-1 px-4 py-3 rounded-lg text-sm border border-light text-navy focus:outline-none focus:shadow-[0_0_0_2px_rgba(0,189,152,0.1),0_0_0_1px_#00BD98]"
                    />
                    <span className="text-sm text-gray-500">/year</span>
                  </div>
                </div>

                <div className="rounded-lg p-4 border bg-white border-light">
                  <label
                    htmlFor="householdIncome"
                    className="block text-sm font-medium mb-2 text-navy"
                  >
                    What is your total household income (after tax) per month?
                  </label>
                  <p className="text-xs mb-4 text-gray-500">
                    Monthly income that&apos;s available to spend after tax and national insurance
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-500">£</span>
                    <input
                      type="number"
                      id="householdIncome"
                      name="householdIncome"
                      min="0"
                      step="any"
                      value={householdIncomeInput}
                      onChange={(e) => setHouseholdIncomeInput(e.target.value)}
                      placeholder="Monthly income"
                      className="flex-1 px-4 py-3 rounded-lg text-sm focus:outline-none transition border border-light text-navy"
                      onFocus={(e) => {
                        e.target.style.outline = 'none'
                        e.target.style.boxShadow =
                          '0 0 0 2px rgba(0, 189, 152, 0.1), 0 0 0 1px #00BD98'
                      }}
                      onBlur={(e) => {
                        e.target.style.boxShadow = 'none'
                      }}
                    />
                    <span className="text-sm text-gray-500">/month</span>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-4 text-navy">
                    Your monthly costs after you move
                  </h3>
                  <p className="text-sm mb-4 text-gray-500">
                    Include all ongoing costs. Blank amounts count as £0.
                  </p>
                  <div className="space-y-3">
                    {(
                      [
                        {
                          name: 'groceries',
                          label: 'Groceries and essentials',
                          description: 'Food and household essentials.',
                        },
                        {
                          name: 'utilities',
                          label: 'Utilities and household bills',
                          description: 'Council tax, energy, water, phone and internet.',
                        },
                        {
                          name: 'transport',
                          label: 'Transport',
                          description:
                            'Fuel, public transport, insurance and running costs. Include car loan payments under debts.',
                        },
                      ] as const
                    ).map(({ name, label, description }) => (
                      <div key={name} className="rounded-lg p-4 border bg-white border-light">
                        <label htmlFor={name} className="text-sm font-medium text-navy">
                          {label}
                        </label>
                        <p className="text-xs mt-1 mb-2 text-gray-500">{description}</p>
                        <div className="flex items-center gap-2">
                          <span className="text-gray-500">£</span>
                          <input
                            type="number"
                            id={name}
                            name={name}
                            min="0"
                            step="any"
                            value={expenses[name] || ''}
                            onChange={(e) =>
                              setExpenses({
                                ...expenses,
                                [name]: Number(e.target.value),
                              })
                            }
                            placeholder="0"
                            className="flex-1 px-3 py-2 rounded text-sm border border-light text-navy focus:outline-none focus:shadow-[0_0_0_2px_rgba(0,189,152,0.1),0_0_0_1px_#00BD98]"
                          />
                          <span className="text-sm text-gray-500">/month</span>
                        </div>
                      </div>
                    ))}

                    <div className="rounded-lg p-4 border bg-white border-light">
                      <label htmlFor="childcare" className="text-sm font-medium text-navy">
                        Childcare costs
                      </label>
                      <p className="text-xs mt-1 mb-2 text-gray-500">
                        Nursery, nanny, or school fees you&apos;re currently paying
                      </p>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500">£</span>
                        <input
                          type="number"
                          id="childcare"
                          name="childcare"
                          min="0"
                          step="any"
                          value={expenses.childcare || ''}
                          onChange={(e) =>
                            setExpenses({
                              ...expenses,
                              childcare: Number(e.target.value),
                            })
                          }
                          placeholder="0"
                          className="flex-1 px-3 py-2 rounded text-sm focus:outline-none transition border border-light text-navy"
                          onFocus={(e) => {
                            e.target.style.boxShadow =
                              '0 0 0 2px rgba(0, 189, 152, 0.1), 0 0 0 1px #00BD98'
                          }}
                          onBlur={(e) => {
                            e.target.style.boxShadow = 'none'
                          }}
                        />
                        <span className="text-sm text-gray-500">/month</span>
                      </div>
                    </div>

                    <div className="rounded-lg p-4 border bg-white border-light">
                      <label htmlFor="debts" className="text-sm font-medium text-navy">
                        Existing debts or loans
                      </label>
                      <p className="text-xs mt-1 mb-2 text-gray-500">
                        Car loans, credit cards and other debt payments. Exclude amounts already
                        deducted from take-home pay or counted elsewhere.
                      </p>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500">£</span>
                        <input
                          type="number"
                          id="debts"
                          name="debts"
                          min="0"
                          step="any"
                          value={expenses.debts || ''}
                          onChange={(e) =>
                            setExpenses({
                              ...expenses,
                              debts: Number(e.target.value),
                            })
                          }
                          placeholder="0"
                          className="flex-1 px-3 py-2 rounded text-sm focus:outline-none transition border border-light text-navy"
                          onFocus={(e) => {
                            e.target.style.boxShadow =
                              '0 0 0 2px rgba(0, 189, 152, 0.1), 0 0 0 1px #00BD98'
                          }}
                          onBlur={(e) => {
                            e.target.style.boxShadow = 'none'
                          }}
                        />
                        <span className="text-sm text-gray-500">/month</span>
                      </div>
                    </div>

                    <div className="rounded-lg p-4 border bg-white border-light">
                      <label htmlFor="other" className="text-sm font-medium text-navy">
                        Other monthly commitments
                      </label>
                      <p className="text-xs mt-1 mb-2 text-gray-500">
                        Include other regular living costs and commitments not already entered, such
                        as subscriptions, insurance, support payments and housing payments that
                        continue after you move.
                      </p>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500">£</span>
                        <input
                          type="number"
                          id="other"
                          name="other"
                          min="0"
                          step="any"
                          value={expenses.other || ''}
                          onChange={(e) =>
                            setExpenses({
                              ...expenses,
                              other: Number(e.target.value),
                            })
                          }
                          placeholder="0"
                          className="flex-1 px-3 py-2 rounded text-sm focus:outline-none transition border border-light text-navy"
                          onFocus={(e) => {
                            e.target.style.boxShadow =
                              '0 0 0 2px rgba(0, 189, 152, 0.1), 0 0 0 1px #00BD98'
                          }}
                          onBlur={(e) => {
                            e.target.style.boxShadow = 'none'
                          }}
                        />
                        <span className="text-sm text-gray-500">/month</span>
                      </div>
                    </div>
                  </div>
                </div>

                {householdIncomeInput !== '' &&
                  householdIncome > 0 &&
                  Number.isFinite(householdIncome) && (
                    <div className="rounded-lg p-6 mb-2 bg-mint">
                      <p className="text-sm font-medium mb-1 text-navy">
                        Money left before the new mortgage payment
                      </p>
                      <p
                        className={`text-2xl font-bold ${disposableIncome > 0 ? 'text-teal' : 'text-red-error'}`}
                      >
                        {money(disposableIncome)} per month
                      </p>
                      <p className="text-xs mt-2 text-gray-500">
                        {money(householdIncome)} - {money(totalMonthlyExpenses)} ={' '}
                        {money(disposableIncome)}
                      </p>
                    </div>
                  )}

                {showFinancesError && (
                  <p role="alert" className="text-sm text-red-error">
                    {financesError}
                  </p>
                )}
                <div className="flex gap-3">
                  <button
                    onClick={() => setStep('mortgage_summary')}
                    className="flex-1 py-3 md:py-4 rounded-lg font-medium transition bg-gray-300 text-navy hover:opacity-80"
                  >
                    Back
                  </button>
                  <button
                    onClick={() => {
                      setFinancesConfirmed(true)
                      setStep('results')
                    }}
                    disabled={!!financesError}
                    className="flex-1 py-3 md:py-4 rounded-lg font-medium text-white hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition bg-navy"
                  >
                    Check Affordability
                  </button>
                </div>
              </div>
            )}

            {/* Results Page */}
            {step === 'results' && (
              <div className="space-y-8">
                <div className="text-center">
                  <p className="text-xs font-semibold tracking-wide mb-4 text-gray-500">
                    YOUR RESULTS
                  </p>
                  {disposableIncome <= 0 ? (
                    <h1 className="text-3xl md:text-4xl font-bold mb-2 text-navy">
                      No income remains for mortgage repayments
                    </h1>
                  ) : (
                    <>
                      <h1 className="text-3xl md:text-4xl font-bold mb-2 text-navy">
                        Your estimated property budget
                      </h1>
                      <div className="text-5xl md:text-6xl font-bold my-6 text-navy">
                        {money(maxPropertyPrice)}
                      </div>
                    </>
                  )}
                  <p className="text-lg mb-2 text-gray-500">
                    Your selected property: {propertyPrice.format(scenario.price)}
                  </p>
                  <button
                    onClick={() => setStep('mortgage_summary')}
                    className="mb-4 text-sm font-medium text-teal underline hover:opacity-80"
                  >
                    Change property details
                  </button>
                  {fitsEstimate ? (
                    <div>
                      <p className="text-sm font-bold text-teal">Within your estimated budget</p>
                      <p className="font-semibold text-teal">
                        This property looks affordable based on your finances.
                      </p>
                      <p className="text-sm text-gray-500">
                        Your estimated monthly repayment is within your budget and your borrowing is
                        within the indicative income limit.
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm text-red-error">
                      {disposableIncome <= 0
                        ? 'Your monthly costs meet or exceed your income.'
                        : 'This mortgage exceeds the budget or income guide based on the figures entered.'}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="rounded-lg p-6 border bg-white border-light">
                    <p className="text-xs font-semibold mb-2 text-gray-500">Monthly Payment</p>
                    <p className="text-2xl md:text-3xl font-bold text-navy">
                      {money(monthlyPayment)}
                    </p>
                  </div>
                  <div className="rounded-lg p-6 border bg-white border-light">
                    <p className="text-xs font-semibold mb-2 text-gray-500">Income after costs</p>
                    <p className="text-2xl md:text-3xl font-bold text-navy">
                      {money(disposableIncome)}
                    </p>
                  </div>
                  <div className="rounded-lg p-6 border bg-white border-light">
                    <p className="text-xs font-semibold mb-2 text-gray-500">Remaining Monthly</p>
                    <p
                      className={`text-2xl md:text-3xl font-bold ${remainingAfterMortgage > 0 ? 'text-teal' : 'text-red-error'}`}
                    >
                      {money(remainingAfterMortgage)}
                    </p>
                  </div>
                </div>

                <div className="rounded-lg p-6 border bg-white border-light">
                  <h3 className="font-semibold mb-4 text-navy">Affordability Breakdown</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500">Monthly take-home income</span>
                      <strong className="text-navy">{money(householdIncome)}</strong>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500">Monthly costs entered</span>
                      <strong className="text-navy">{money(totalMonthlyExpenses)}</strong>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500">Safety buffer (10% of surplus)</span>
                      <strong className="text-navy">{money(safetyBuffer)}</strong>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500">Monthly mortgage budget after buffer</span>
                      <strong className="text-navy">{money(maxMonthlyPayment)}</strong>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500">Borrowing guide (4.5× gross income)</span>
                      <strong className="text-navy">{money(incomeLoanLimit)}</strong>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500">Monthly mortgage payment</span>
                      <strong className="text-navy">{money(monthlyPayment)}</strong>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500">As % of income after costs</span>
                      <strong className="text-navy">
                        {affordabilityRatio === null
                          ? 'Not available'
                          : `${affordabilityRatio.toFixed(1)}%`}
                      </strong>
                    </div>
                    <div className="pt-3 border-t border-light">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500">Remaining after mortgage</span>
                        <strong
                          className={remainingAfterMortgage > 0 ? 'text-teal' : 'text-red-error'}
                        >
                          {money(remainingAfterMortgage)}
                        </strong>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500">Protected safety buffer</span>
                      <strong className="text-navy">{money(safetyBuffer)}</strong>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500">Additional monthly headroom</span>
                      <strong
                        className={
                          remainingAfterMortgage - safetyBuffer >= 0
                            ? 'text-teal'
                            : 'text-red-error'
                        }
                      >
                        {money(remainingAfterMortgage - safetyBuffer)}
                      </strong>
                    </div>
                  </div>
                  <p className="text-sm mt-4 text-gray-500">
                    The remaining amount includes the safety buffer. Negative headroom means the
                    remaining income falls short of that buffer.
                  </p>
                  <p className="text-sm mt-4 text-gray-500">
                    The property estimate adds your deposit to the lower of the 4.5× income guide
                    and the loan supported by your monthly budget at the chosen rate and term. It
                    assumes a 10% buffer from your surplus and only includes costs entered; allow
                    for omitted expenses, buying costs and rate changes. This is an illustration,
                    not a lender&apos;s decision or a mortgage offer.
                  </p>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setStep('household_income')}
                    className="flex-1 py-3 md:py-4 rounded-lg font-medium transition bg-gray-300 text-navy hover:opacity-80"
                  >
                    Edit my details
                  </button>
                  <button
                    onClick={() => router.push('/mortgage-assistant')}
                    className="flex-1 py-3 md:py-4 rounded-lg font-medium text-white bg-navy hover:opacity-90 transition"
                  >
                    Back to assistant
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </>
  )
}

export default MortgageAffordability
