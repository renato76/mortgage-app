import { afterEach, beforeAll, beforeEach, expect, jest, test } from '@jest/globals'
import type { NextApiRequest, NextApiResponse } from 'next'

const createCompletion = jest.fn<(request: unknown) => Promise<unknown>>()
let handler: typeof import('../pages/api/classify-intent').default
let originalKey: string | undefined

beforeAll(async () => {
  jest.doMock('openai', () => ({
    OpenAI: jest.fn().mockImplementation(() => ({
      chat: { completions: { create: createCompletion } },
    })),
  }))
  handler = (await import('../pages/api/classify-intent')).default
})

beforeEach(() => {
  originalKey = process.env.OPENAI_API_KEY
  process.env.OPENAI_API_KEY = 'test-key'
  createCompletion.mockReset()
})

afterEach(() => {
  if (originalKey === undefined) delete process.env.OPENAI_API_KEY
  else process.env.OPENAI_API_KEY = originalKey
  jest.restoreAllMocks()
})

async function request(body: unknown, method = 'POST') {
  const json = jest.fn<(body: Record<string, unknown>) => void>()
  const status = jest.fn().mockReturnThis()
  await handler({ method, body } as NextApiRequest, { status, json } as unknown as NextApiResponse)
  return {
    status: status.mock.calls[0]?.[0],
    body: json.mock.calls[0]?.[0],
  }
}

test.each(['mortgage_calc', 'affordability_check', 'general_question', 'unclear'])(
  'returns the validated %s intent',
  async (intent) => {
    createCompletion.mockResolvedValue({
      choices: [
        {
          message: {
            tool_calls: [
              {
                type: 'function',
                function: {
                  name: 'classifyIntent',
                  arguments: JSON.stringify({ intent }),
                },
              },
            ],
          },
        },
      ],
    })
    expect(await request({ message: 'Help with my mortgage' })).toEqual({
      status: 200,
      body: { intent },
    })
    expect(createCompletion).toHaveBeenCalledWith(
      expect.objectContaining({
        tool_choice: {
          type: 'function',
          function: { name: 'classifyIntent' },
        },
      })
    )
  }
)

test('rejects invalid requests without calling the model', async () => {
  expect((await request({ message: ' ' })).status).toBe(400)
  expect((await request({ message: 'x'.repeat(4001) })).status).toBe(400)
  expect((await request({}, 'GET')).status).toBe(405)
  expect(createCompletion).not.toHaveBeenCalled()
})

test.each(['not json', '{"intent":"other"}', '{"intent":"mortgage_calc","extra":true}'])(
  'rejects malformed or unsupported model output',
  async (argumentsValue) => {
    createCompletion.mockResolvedValue({
      choices: [
        {
          message: {
            tool_calls: [
              {
                type: 'function',
                function: {
                  name: 'classifyIntent',
                  arguments: argumentsValue,
                },
              },
            ],
          },
        },
      ],
    })
    expect(await request({ message: 'Calculate a mortgage' })).toEqual({
      status: 502,
      body: {
        error: expect.stringContaining('try again or choose an option'),
      },
    })
  }
)
