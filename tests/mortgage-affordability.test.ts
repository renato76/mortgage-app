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

const MortgageAffordability = require('../pages/mortgage-affordability').default as typeof import('../pages/mortgage-affordability').default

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
    container.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
  })
}

test('requires valid mortgage details before continuing from a direct visit', () => {
  renderPage()

  expect(container.querySelector<HTMLInputElement>('input[name="price"]')!.value).toBe('')
  submitDetails()
  expect(container.querySelector('[role="alert"]')!.textContent).toContain('Enter all mortgage details')

  enter('price', '200000')
  enter('deposit', '210000')
  enter('termYears', '25')
  enter('interestRate', '0')
  submitDetails()
  expect(container.querySelector('[role="alert"]')!.textContent).toContain('deposit between zero and the property price')

  enter('deposit', '0')
  expect(container.textContent).toContain('£666.67')
  submitDetails()
  expect(container.textContent).toContain('Your financial situation')
})

test('prefills a passed scenario and recalculates when details are edited', () => {
  mockRouter.query = { price: '300000', deposit: '60000', term: '25', rate: '5' }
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
  mockRouter.query = { price: '300000', deposit: '60000', term: '25', rate: '5' }
  renderPage()

  const resultsStep = Array.from(container.querySelectorAll('button')).find((button) => button.textContent?.trim() === '3')!
  expect(resultsStep.disabled).toBe(true)
  submitDetails()
  enter('householdIncome', '3000')
  expect(resultsStep.disabled).toBe(true)

  enter('rent', '-100')
  expect(container.querySelector('[role="alert"]')?.textContent).toContain('monthly costs that are zero or greater')
  const check = Array.from(container.querySelectorAll('button')).find((button) => button.textContent?.trim() === 'Check Affordability')!
  expect(check.disabled).toBe(true)
  expect(resultsStep.disabled).toBe(true)

  enter('rent', '500')
  expect(check.disabled).toBe(false)
  act(() => check.click())
  expect(container.textContent).toContain('YOUR RESULTS')
  expect(resultsStep.disabled).toBe(false)
  expect(container.textContent).toContain('As % of disposable income')
})

test.each(['2000', '2500'])(
  'does not claim the mortgage is affordable when monthly costs are %s on a £2,000 income',
  (costs) => {
    mockRouter.query = { price: '300000', deposit: '60000', term: '25', rate: '5' }
    renderPage()
    submitDetails()
    enter('householdIncome', '2000')
    enter('rent', costs)
    const check = Array.from(container.querySelectorAll('button')).find((button) => button.textContent?.trim() === 'Check Affordability')!
    act(() => check.click())

    expect(container.textContent).toContain('No disposable income remains for mortgage repayments')
    expect(container.textContent).toContain('Not available')
    expect(container.textContent).not.toContain('You can afford this mortgage')
    expect(container.textContent).not.toContain('Excellent affordability')
    expect(container.textContent).not.toContain('You could buy a home worth up to')
  }
)
