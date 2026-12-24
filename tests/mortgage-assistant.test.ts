import { afterEach, beforeEach, expect, jest, test } from '@jest/globals'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'

const mockPush = jest.fn()

jest.mock('next/router', () => ({
  useRouter: () => ({ push: mockPush }),
}))

const MortgageAssistant = require('../pages/mortgage-assistant')
  .default as typeof import('../pages/mortgage-assistant').default

beforeEach(() => {
  jest.spyOn(window, 'scrollTo').mockImplementation(() => {})
  sessionStorage.clear()
})

afterEach(() => {
  jest.restoreAllMocks()
})

test('assistant shows the conversation without results or calculator fields initially', () => {
  const html = renderToStaticMarkup(createElement(MortgageAssistant))

  expect(html).toContain('Mortgage Assistant')
  expect(html).toContain('Mortgage conversation')
  expect(html).not.toContain('Mortgage results')
  expect(html).not.toContain('name="price"')
  expect(html).not.toContain('Homewise')
})

test('starts at the welcome message and scrolls the chat only after interaction', async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  const chatScroll = jest.fn()
  HTMLElement.prototype.scrollIntoView = chatScroll
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)

  try {
    await act(async () => root.render(createElement(MortgageAssistant)))
    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 0,
      behavior: 'auto',
    })
    expect(chatScroll).not.toHaveBeenCalled()
    const calculate = Array.from(container.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Calculate mortgage repayments')
    )!
    await act(async () => calculate.click())
    expect(chatScroll).toHaveBeenCalled()
  } finally {
    act(() => root.unmount())
    container.remove()
  }
})

test.each([
  [
    'calculate mortgage',
    'mortgage_calc',
    "First, what's the purchase price of the property you're looking at?",
  ],
  ['can I afford a home?', 'affordability_check', 'Yes, check affordability'],
  ['what is a fixed rate?', 'general_question', "I'm here to help! Ask me any mortgage questions"],
  ['hello', 'unclear', 'Please choose an option below'],
])('routes a typed welcome request: %s', async (message, intent, expected) => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    json: async () => ({ intent }),
  } as Response)
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)

  try {
    await act(async () => root.render(createElement(MortgageAssistant)))
    const input = container.querySelector<HTMLInputElement>('input[aria-label="Message"]')!
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
    await act(async () => {
      setter.call(input, message)
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    const send = container.querySelector<HTMLButtonElement>('button[aria-label="Send message"]')!
    await act(async () => send.click())

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/classify-intent',
      expect.objectContaining({
        body: JSON.stringify({ message }),
      })
    )
    expect(container.textContent).toContain(message)
    expect(container.textContent).toContain(expected)
    if (intent === 'unclear') {
      expect(container.textContent).toContain('Calculate mortgage repayments')
      expect(container.textContent).toContain('Check if I can afford a property')
    }
  } finally {
    act(() => root.unmount())
    container.remove()
    fetchMock.mockRestore()
  }
})

test('keeps the typed request and options when intent classification fails', async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: false,
    json: async () => ({
      error: 'Please try again or choose an option.',
    }),
  } as Response)
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)

  try {
    await act(async () => root.render(createElement(MortgageAssistant)))
    const input = container.querySelector<HTMLInputElement>('input[aria-label="Message"]')!
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
    await act(async () => {
      setter.call(input, 'calculate mortgage')
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    const send = container.querySelector<HTMLButtonElement>('button[aria-label="Send message"]')!
    await act(async () => send.click())
    expect(container.querySelector('[role="alert"]')?.textContent).toContain('Please try again')
    expect(input.value).toBe('calculate mortgage')
    expect(container.textContent).toContain('Calculate mortgage repayments')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  } finally {
    act(() => root.unmount())
    container.remove()
    fetchMock.mockRestore()
  }
})

test('shows the appropriate units as the input advances', async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)

  try {
    await act(async () => root.render(createElement(MortgageAssistant)))
    const calculate = Array.from(container.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Calculate mortgage repayments')
    )!
    await act(async () => calculate.click())

    const input = container.querySelector<HTMLInputElement>('input[aria-label="Message"]')!
    const send = container.querySelector<HTMLButtonElement>('button[aria-label="Send message"]')!
    expect(input.previousElementSibling?.textContent).toBe('£')
    expect(input.parentElement?.nextElementSibling).toBe(send)
    expect(send.textContent).toBe('Send')
    expect(send.disabled).toBe(true)

    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
    await act(async () => {
      setter.call(input, '300000')
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await act(async () => send.click())
    expect(input.placeholder).toContain('deposit')
    expect(input.previousElementSibling?.textContent).toBe('£')
    expect(input.value).toBe('')

    await act(async () => {
      setter.call(input, '60000')
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await act(async () => send.click())
    expect(input.placeholder).toContain('term')
    expect(input.previousElementSibling).toBeNull()
    expect(input.nextElementSibling?.textContent).toBe('Years')
    expect(input.value).toBe('')

    await act(async () => {
      setter.call(input, '25')
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await act(async () => send.click())
    expect(input.placeholder).toContain('rate')
    expect(input.previousElementSibling).toBeNull()
    expect(input.nextElementSibling?.textContent).toBe('%')
    expect(input.value).toBe('')
  } finally {
    act(() => root.unmount())
    container.remove()
  }
})

test.each([
  ['price', []],
  ['deposit', ['300000']],
  ['term', ['300000', '60000']],
  ['rate', ['300000', '60000', '25']],
])('does not show the removed Go Back button at the %s step', async (_stage, values) => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)

  try {
    await act(async () => root.render(createElement(MortgageAssistant)))
    const calculate = Array.from(container.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Calculate mortgage repayments')
    )!
    await act(async () => calculate.click())
    const input = container.querySelector<HTMLInputElement>('input[aria-label="Message"]')!
    const sendButton = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Send message"]'
    )!
    expect(sendButton.nextElementSibling?.textContent).toBe('Start again')
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
    for (const value of values) {
      await act(async () => {
        setter.call(input, value)
        input.dispatchEvent(new Event('input', { bubbles: true }))
      })
      const send = container.querySelector<HTMLButtonElement>('button[aria-label="Send message"]')!
      await act(async () => send.click())
    }
    expect(
      Array.from(container.querySelectorAll('button')).some(
        (button) => button.textContent === 'Go Back'
      )
    ).toBe(false)
    expect(container.textContent).not.toContain('Change the interest rate')
    const reset = Array.from(container.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Start again')
    )!
    await act(async () => reset.click())
    expect(container.textContent).toContain('Calculate mortgage repayments')
    expect(container.querySelector<HTMLInputElement>('input[aria-label="Message"]')!.value).toBe('')
    expect(container.textContent).not.toContain("Now, what's your deposit?")
  } finally {
    act(() => root.unmount())
    container.remove()
  }
})

test('initial calculation links to affordability with its mortgage details', async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  const inputs = {
    price: 300000,
    deposit: 60000,
    termYears: 25,
    interestRate: 5,
  }
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    json: async () => ({
      state: 'complete',
      originalInputs: inputs,
      mortgageResults: {
        monthlyPayment: 1403,
        capitalPaid: 240000,
        interestPaid: 180000,
        totalCost: 420000,
      },
      ctaPrompt: {
        type: 'scenario_comparison',
        question: '',
        options: [],
      },
    }),
  } as Response)
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)

  try {
    await act(async () => root.render(createElement(MortgageAssistant)))
    expect(container.querySelector('a[href^="/mortgage-affordability"]')).toBeNull()
    const sendButton = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Send message"]'
    )!
    expect(sendButton.disabled).toBe(true)
    const calculate = Array.from(container.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Calculate mortgage repayments')
    )!
    await act(async () => calculate.click())

    for (const value of ['300000', '60000', '25', '5']) {
      const input = container.querySelector<HTMLInputElement>('input[aria-label="Message"]')!
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
      await act(async () => {
        setter.call(input, value)
        input.dispatchEvent(new Event('input', { bubbles: true }))
      })
      expect(sendButton.disabled).toBe(false)
      const send = container.querySelector<HTMLButtonElement>('button[aria-label="Send message"]')!
      await act(async () => send.click())
      expect(sendButton.disabled).toBe(true)
    }

    const link = container.querySelector<HTMLAnchorElement>('a[href^="/mortgage-affordability"]')!
    expect(link.textContent).toContain('Check affordability')
    const url = new URL(link.href)
    expect(Object.fromEntries(url.searchParams)).toEqual({
      price: '300000',
      deposit: '60000',
      term: '25',
      rate: '5',
    })
    expect(
      Array.from(container.querySelectorAll('button')).some(
        (element) => element.textContent === 'Check affordability'
      )
    ).toBe(false)
    const reset = Array.from(container.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Start again')
    )!
    await act(async () => reset.click())
    expect(container.querySelector('[aria-label="Mortgage results"]')).toBeNull()
    expect(container.textContent).toContain('Calculate mortgage repayments')
  } finally {
    act(() => root.unmount())
    container.remove()
    fetchMock.mockRestore()
  }
})

test('starting again ignores an outstanding calculation response', async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  let resolveResponse!: (response: Response) => void
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockImplementation(
    () =>
      new Promise<Response>((resolve) => {
        resolveResponse = resolve
      })
  )
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)

  try {
    await act(async () => root.render(createElement(MortgageAssistant)))
    const calculate = Array.from(container.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Calculate mortgage repayments')
    )!
    await act(async () => calculate.click())
    const input = container.querySelector<HTMLInputElement>('input[aria-label="Message"]')!
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
    for (const value of ['300000', '60000', '25', '5']) {
      await act(async () => {
        setter.call(input, value)
        input.dispatchEvent(new Event('input', { bubbles: true }))
      })
      const send = container.querySelector<HTMLButtonElement>('button[aria-label="Send message"]')!
      await act(async () => send.click())
    }

    const reset = Array.from(container.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Start again')
    )!
    await act(async () => reset.click())
    await act(async () =>
      resolveResponse({
        ok: true,
        json: async () => ({
          state: 'complete',
          originalInputs: {
            price: 300000,
            deposit: 60000,
            termYears: 25,
            interestRate: 5,
          },
          mortgageResults: {
            monthlyPayment: 1403,
            capitalPaid: 240000,
            interestPaid: 180000,
            totalCost: 420000,
          },
        }),
      } as Response)
    )

    expect(container.querySelector('[aria-label="Mortgage results"]')).toBeNull()
    expect(container.textContent).toContain('Calculate mortgage repayments')
  } finally {
    act(() => root.unmount())
    container.remove()
    fetchMock.mockRestore()
  }
})
