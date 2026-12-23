import { afterEach, beforeAll, beforeEach, expect, jest, test } from '@jest/globals'
import { act, createElement } from 'react'
import { createRoot, Root } from 'react-dom/client'

const mockRouter = {
  isReady: true,
  query: {} as Record<string, string>,
  push: jest.fn(),
}

jest.mock('next/router', () => ({
  useRouter: () => mockRouter,
}))

const MortgageAffordability = require('../pages/mortgage-affordability')
  .default as typeof import('../pages/mortgage-affordability').default

let container: HTMLDivElement
let root: Root

beforeAll(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
})

beforeEach(() => {
  mockRouter.query = {}
  jest.spyOn(window, 'scrollTo').mockImplementation(() => {})
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  jest.restoreAllMocks()
})

function renderPage() {
  act(() => root.render(createElement(MortgageAffordability)))
}

function enter(name: string, value: string) {
  const input = container.querySelector<HTMLInputElement>(`input[name="${name}"]`)!
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
  act(() => {
    setter.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

function submitDetails() {
  act(() => {
    container
      .querySelector('form')!
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
  })
}

test('requires valid mortgage details before continuing from a direct visit', () => {
  renderPage()

  expect(container.querySelector<HTMLInputElement>('input[name="price"]')!.value).toBe('')
  submitDetails()
  expect(container.querySelector('[role="alert"]')!.textContent).toContain(
    'Enter all mortgage details'
  )

  enter('price', '200000')
  enter('deposit', '210000')
  enter('termYears', '25')
  enter('interestRate', '0')
  submitDetails()
  expect(container.querySelector('[role="alert"]')!.textContent).toContain(
    'deposit between zero and the property price'
  )

  enter('deposit', '0')
  expect(container.textContent).toContain('£666.67')
  submitDetails()
  expect(container.textContent).toContain('Your financial situation')
})

test('prefills a passed scenario and recalculates when details are edited', () => {
  mockRouter.query = {
    price: '300000',
    deposit: '60000',
    term: '25',
    rate: '5',
  }
  renderPage()

  expect(container.querySelector<HTMLInputElement>('input[name="price"]')!.value).toBe('300000')
  expect(container.querySelector<HTMLInputElement>('input[name="deposit"]')!.value).toBe('60000')
  expect(container.querySelector<HTMLInputElement>('input[name="termYears"]')!.value).toBe('25')
  expect(container.querySelector<HTMLInputElement>('input[name="interestRate"]')!.value).toBe('5')
  expect(container.textContent).toContain('£1,403.02')

  enter('deposit', '100000')
  expect(container.textContent).toContain('£1,169.18')
  submitDetails()
  expect(container.textContent).toContain('Your financial situation')
})

test('requires confirmed valid finances before results can be opened', () => {
  mockRouter.query = {
    price: '300000',
    deposit: '60000',
    term: '25',
    rate: '5',
  }
  renderPage()

  const resultsStep = Array.from(container.querySelectorAll('button')).find(
    (button) => button.textContent?.trim() === '3'
  )!
  expect(resultsStep.disabled).toBe(true)
  submitDetails()
  enter('grossAnnualIncome', '40000')
  enter('householdIncome', '3000')
  expect(resultsStep.disabled).toBe(true)

  enter('other', '-100')
  expect(container.querySelector('[role="alert"]')?.textContent).toContain(
    'monthly costs that are zero or greater'
  )
  const check = Array.from(container.querySelectorAll('button')).find(
    (button) => button.textContent?.trim() === 'Check Affordability'
  )!
  expect(check.disabled).toBe(true)
  expect(resultsStep.disabled).toBe(true)

  enter('other', '500')
  expect(check.disabled).toBe(false)
  act(() => check.click())
  expect(container.textContent).toContain('YOUR RESULTS')
  expect(resultsStep.disabled).toBe(false)
  expect(container.textContent).toContain('As % of income after costs')
})

test.each(['2000', '2500'])(
  'does not claim the mortgage is affordable when monthly costs are %s on a £2,000 income',
  (costs) => {
    mockRouter.query = {
      price: '300000',
      deposit: '60000',
      term: '25',
      rate: '5',
    }
    renderPage()
    submitDetails()
    enter('grossAnnualIncome', '40000')
    enter('householdIncome', '2000')
    enter('other', costs)
    const check = Array.from(container.querySelectorAll('button')).find(
      (button) => button.textContent?.trim() === 'Check Affordability'
    )!
    act(() => check.click())

    expect(container.textContent).toContain('No income remains for mortgage repayments')
    expect(container.textContent).toContain('Not available')
    expect(container.textContent).not.toContain('You can afford this mortgage')
    expect(container.textContent).not.toContain('Excellent affordability')
    expect(container.textContent).not.toContain('Your estimated property budget')
  }
)

test('collects and validates applicants’ combined gross annual income separately from monthly income', () => {
  mockRouter.query = {
    price: '300000',
    deposit: '60000',
    term: '25',
    rate: '5',
  }
  renderPage()
  submitDetails()
  expect(container.textContent).not.toContain('Money left before the new mortgage payment')
  expect(container.querySelector('[role="alert"]')).toBeNull()
  enter('householdIncome', '3000')
  const check = Array.from(container.querySelectorAll('button')).find(
    (button) => button.textContent?.trim() === 'Check Affordability'
  )!
  expect(check.disabled).toBe(true)
  expect(container.querySelector('[role="alert"]')).toBeNull()
  enter('grossAnnualIncome', '-1')
  expect(check.disabled).toBe(true)
  expect(container.querySelector('[role="alert"]')?.textContent).toContain(
    'annual gross income greater than zero'
  )
  enter('grossAnnualIncome', '40000')
  expect(check.disabled).toBe(false)
  expect(container.textContent).toContain('before tax')
  act(() => check.click())
  expect(container.textContent).toContain('YOUR RESULTS')
})

test('lists groceries first among monthly costs', () => {
  mockRouter.query = {
    price: '300000',
    deposit: '30000',
    term: '25',
    rate: '5',
  }
  renderPage()
  submitDetails()
  const costHeading = Array.from(container.querySelectorAll('h3')).find(
    (element) => element.textContent === 'Your monthly costs after you move'
  )!
  expect(costHeading.parentElement?.querySelector('input')?.name).toBe('groceries')
})

test('limits the estimate by gross income after deducting all entered expenses', () => {
  mockRouter.query = {
    price: '300000',
    deposit: '30000',
    term: '25',
    rate: '0',
  }
  renderPage()
  submitDetails()
  enter('grossAnnualIncome', '40000')
  enter('householdIncome', '3000')
  enter('childcare', '100')
  enter('debts', '100')
  enter('groceries', '200')
  enter('utilities', '200')
  enter('transport', '100')
  enter('other', '300')
  const check = Array.from(container.querySelectorAll('button')).find(
    (button) => button.textContent?.trim() === 'Check Affordability'
  )!
  act(() => check.click())

  expect(container.textContent).toContain('Your estimated property budget')
  expect(container.textContent).toContain('£210,000.00')
  expect(container.textContent).toContain('Your selected property: £300,000')
  expect(container.textContent).toContain('Safety buffer (10% of surplus)£200.00')
  expect(container.textContent).toContain('Monthly mortgage budget after buffer£1,800.00')
  expect(container.textContent).toContain('Borrowing guide (4.5× gross income)£180,000.00')
  expect(container.textContent).toContain('This mortgage exceeds the budget or income guide')
})

test('limits the estimate by the budget after a 10% buffer, including at the boundary', () => {
  mockRouter.query = {
    price: '300000',
    deposit: '30000',
    term: '25',
    rate: '0',
  }
  renderPage()
  submitDetails()
  enter('grossAnnualIncome', '100000')
  enter('householdIncome', '2000')
  enter('groceries', '1000')
  const check = Array.from(container.querySelectorAll('button')).find(
    (button) => button.textContent?.trim() === 'Check Affordability'
  )!
  act(() => check.click())

  expect(container.textContent).toContain('£300,000.00')
  expect(container.textContent).toContain('Safety buffer (10% of surplus)£100.00')
  expect(container.textContent).toContain('Monthly mortgage budget after buffer£900.00')
  expect(container.textContent).toContain('This property looks affordable based on your finances.')
  expect(container.textContent).toContain(
    'Your estimated monthly repayment is within your budget and your borrowing is within the indicative income limit.'
  )
})

test('uses the mortgage interest rate and term when calculating the budget-based price', () => {
  mockRouter.query = {
    price: '300000',
    deposit: '30000',
    term: '25',
    rate: '5',
  }
  renderPage()
  submitDetails()
  enter('grossAnnualIncome', '200000')
  enter('householdIncome', '3000')
  enter('groceries', '1000')
  const check = Array.from(container.querySelectorAll('button')).find(
    (button) => button.textContent?.trim() === 'Check Affordability'
  )!
  act(() => check.click())

  expect(container.textContent).toContain('£337,908.08')
  expect(container.textContent).toContain('Monthly mortgage budget after buffer£1,800.00')
})

test.each(['groceries', 'utilities', 'transport'])('rejects negative %s', (field) => {
  mockRouter.query = {
    price: '300000',
    deposit: '30000',
    term: '25',
    rate: '5',
  }
  renderPage()
  submitDetails()
  enter('grossAnnualIncome', '40000')
  enter('householdIncome', '3000')
  enter(field, '-1')
  const check = Array.from(container.querySelectorAll('button')).find(
    (button) => button.textContent?.trim() === 'Check Affordability'
  )!
  expect(check.disabled).toBe(true)
  expect(container.querySelector('[role="alert"]')?.textContent).toContain(
    'monthly costs that are zero or greater'
  )
})

test('separates the buffer from the money remaining after the mortgage', () => {
  mockRouter.query = {
    price: '300000',
    deposit: '50000',
    term: '23',
    rate: '5',
  }
  renderPage()
  submitDetails()
  enter('grossAnnualIncome', '60000')
  enter('householdIncome', '3000')
  enter('groceries', '600')
  const check = Array.from(container.querySelectorAll('button')).find(
    (button) => button.textContent?.trim() === 'Check Affordability'
  )!
  act(() => check.click())

  expect(container.textContent).toContain('Remaining after mortgage£873.99')
  expect(container.textContent).toContain('Protected safety buffer£240.00')
  expect(container.textContent).toContain('Additional monthly headroom£633.99')
})

test('changes property details from the results without losing finances', () => {
  mockRouter.query = {
    price: '300000',
    deposit: '30000',
    term: '25',
    rate: '0',
  }
  renderPage()
  submitDetails()
  enter('grossAnnualIncome', '100000')
  enter('householdIncome', '3000')
  enter('groceries', '500')
  const check = Array.from(container.querySelectorAll('button')).find(
    (button) => button.textContent?.trim() === 'Check Affordability'
  )!
  act(() => check.click())

  const edit = Array.from(container.querySelectorAll('button')).find(
    (button) => button.textContent?.trim() === 'Change property details'
  )!
  act(() => edit.click())
  expect(container.querySelector<HTMLInputElement>('input[name="price"]')?.value).toBe('300000')
  enter('price', '270000')
  submitDetails()
  expect(container.querySelector<HTMLInputElement>('input[name="grossAnnualIncome"]')?.value).toBe(
    '100000'
  )
  expect(container.querySelector<HTMLInputElement>('input[name="householdIncome"]')?.value).toBe(
    '3000'
  )
  expect(container.querySelector<HTMLInputElement>('input[name="groceries"]')?.value).toBe('500')
  const resultsStep = Array.from(container.querySelectorAll('button')).find(
    (button) => button.textContent?.trim() === '3'
  )!
  act(() => resultsStep.click())
  expect(container.textContent).toContain('Your selected property: £270,000')
  expect(container.textContent).toContain('£800.00')
})
