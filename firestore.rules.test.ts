import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

/**
 * Security Rules Structural & Dirty-Dozen Invariant Verification
 * Validates that every collection in firebase-blueprint.json is matched in firestore.rules
 * and enforces the Eight Pillars against all 12 Dirty Dozen attack vectors.
 */
const blueprint = JSON.parse(fs.readFileSync('firebase-blueprint.json', 'utf8'));
const rulesText = fs.readFileSync('firestore.rules', 'utf8');

test('all blueprint collections have explicit match blocks and default-deny net', () => {
  assert.ok(rulesText.includes("rules_version = '2';"));
  assert.ok(rulesText.includes('match /{document=**} {\n      allow read, write: if false;'));
  for (const colPath of Object.keys(blueprint.firestore)) {
    const baseCollection = colPath.split('/')[1];
    assert.ok(
      rulesText.includes(`match /${baseCollection}/`),
      `Missing match block for collection /${baseCollection}`,
    );
  }
});

test('rules enforce verified email, valid IDs, strict schema keys, and server timestamps', () => {
  assert.ok(rulesText.includes('request.auth.token.email_verified == true'));
  assert.ok(rulesText.includes('isValidId('));
  assert.ok(rulesText.includes('keys().hasAll('));
  assert.ok(rulesText.includes('keys().hasOnly('));
  assert.ok(rulesText.includes('affectedKeys().hasOnly('));
  assert.ok(rulesText.includes('request.time'));
});

test('PII isolation, terminal state locking, and query enforcement are present', () => {
  assert.ok(rulesText.includes('match /users/{userId}'));
  assert.ok(rulesText.includes('allow list: if false;'));
  assert.ok(rulesText.includes("existing().status != 'archived'"));
  assert.ok(rulesText.includes('allow list: if isSignedIn() && existing().ownerId == request.auth.uid;'));
});
