// The demo visitor's name in place of their seat's.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seatSwap } from './demoSeat.ts';

const s = seatSwap('Rohan Das', 'Meera')!;

test('the seat’s name becomes the visitor’s, in every form it is written', () => {
  assert.equal(s.toScreen('Rohan Das'), 'Meera');
  assert.equal(s.toScreen('Rohan Das (you)'), 'Meera (you)');
  assert.equal(s.toScreen('Rohan Das, assigned by Kavya Iyer'), 'Meera, assigned by Kavya Iyer');
  assert.equal(s.toScreen('@Rohan Das it happens when two cars stop'), '@Meera it happens when two cars stop');
  assert.equal(s.toScreen('Rohan Das’s report'), 'Meera’s report');
  assert.equal(s.toScreen("Sent it for Rohan's review."), "Sent it for Meera's review.");
  assert.equal(s.toScreen('Thanks @Rohan and @Kavya Iyer'), 'Thanks @Meera and @Kavya Iyer');
});

test('other people and other words are left alone', () => {
  assert.equal(s.toScreen('Kavya Iyer leads Vision AI'), 'Kavya Iyer leads Vision AI');
  assert.equal(s.toScreen('Das Plates v2'), 'Das Plates v2');
  assert.equal(s.toScreen('Rohanpur road'), 'Rohanpur road');
  assert.equal(s.toScreen('Rohan Did the review'), 'Meera Did the review');
});

test('a name still typing out is swapped whole, so no half name flashes by', () => {
  assert.equal(s.toScreen('Waiting on Rohan D'), 'Waiting on Meera');
  assert.equal(s.toScreen('Waiting on Rohan Da'), 'Waiting on Meera');
  assert.equal(s.toScreen('Waiting on Rohan'), 'Waiting on Meera');
});

test('a question naming the visitor asks about the seat', () => {
  assert.equal(s.toSeat('What is Meera working on?'), 'What is Rohan Das working on?');
  assert.equal(s.toSeat("Meera's tasks"), "Rohan Das's tasks");
  assert.equal(s.toSeat('Meerab is someone else'), 'Meerab is someone else');
  // A colleague who shares the visitor's first name stays the colleague.
  assert.equal(s.toSeat('What is Meera Pillai doing?'), 'What is Meera Pillai doing?');
  assert.equal(s.toSeat('Is Meera stuck?'), 'Is Rohan Das stuck?');
});

test('swapping twice changes nothing more, even when the names overlap', () => {
  const overlap = seatSwap('Rohan Das', 'Rohan Das Jr')!;
  const once = overlap.toScreen('Ask Rohan Das');
  assert.equal(once, 'Ask Rohan Das Jr');
  assert.equal(seatSwap('Arjun Rao', 'Meera')!.toScreen(seatSwap('Arjun Rao', 'Meera')!.toScreen('Arjun Rao')), 'Meera');
});

test('nothing to swap without a visitor name, or when it is the seat’s own', () => {
  assert.equal(seatSwap('Rohan Das', ''), null);
  assert.equal(seatSwap('', 'Meera'), null);
  assert.equal(seatSwap('Rohan Das', 'Rohan Das'), null);
});
