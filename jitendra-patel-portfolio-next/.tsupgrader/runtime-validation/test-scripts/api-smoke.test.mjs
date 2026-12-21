import assert from "node:assert/strict"
import { test } from "node:test"

const origin = "http://127.0.0.1:3000"

test("portfolio home route responds successfully", async () => {
  const response = await fetch(new URL("/", origin))
  assert.equal(response.status, 200)
})

test("studio route responds successfully", async () => {
  const response = await fetch(new URL("/studio", origin))
  assert.equal(response.status, 200)
})

test("assistant API rejects an empty question", async () => {
  const response = await fetch(new URL("/api/assistant", origin), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question: " " }),
  })

  assert.equal(response.status, 400)
  assert.deepEqual(await response.json(), {
    error: "Enter a question of up to 500 characters.",
  })
})

test("brief API rejects an invalid idea", async () => {
  const response = await fetch(new URL("/api/brief", origin), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idea: "short" }),
  })

  assert.equal(response.status, 400)
  assert.deepEqual(await response.json(), {
    error: "Check the idea and brief fields.",
  })
})
